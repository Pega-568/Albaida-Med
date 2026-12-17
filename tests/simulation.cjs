const { test } = require('node:test');
const assert = require('node:assert/strict');
const data = require('../demo/data/scenarios.json');
const Model = require('../static/js/simulation.js');

function fixture() {
  const tasks = new Map(); let serial = 0;
  const engine = Model.createController(data, {
    autoStart: false, repeat: false,
    setTimeout: callback => { const id = ++serial; tasks.set(id, callback); return id; },
    clearTimeout: id => tasks.delete(id)
  });
  return { engine, tasks, fire() { const [id, callback] = tasks.entries().next().value; tasks.delete(id); callback(); } };
}
test('inicio conocido: registros pasados y copias independientes por pestaña', () => {
  const a = fixture(), b = fixture();
  assert.equal(a.engine.state.clock.playing, false);
  assert.equal(a.engine.state.records.length, 64);
  assert(a.engine.state.records.every(r => Date.parse(r.at) <= Date.parse(a.engine.state.clock.now)));
  a.engine.advance();
  assert.equal(b.engine.state.records.length, 64);
  assert.equal(data.initialRecords.length, 64);
});
test('secuencia completa: sin registros duplicados ni eventos futuros visibles', () => {
  const { engine } = fixture();
  for (let i = 0; i < data.simulation.events.length; i++) {
    engine.advance();
    assert.equal(engine.state.records.length, 65 + i);
    assert(engine.state.records.every(r => Date.parse(r.at) <= Date.parse(engine.state.clock.now)));
    assert.equal(new Set(engine.state.records.map(r => r.id)).size, engine.state.records.length);
  }
  assert.equal(engine.advance(), false);
  assert.equal(engine.state.records.length, 76);
  assert.equal(engine.state.clock.finished, true);
});
test('reproducir repetidamente y avanzar manualmente conserva un solo reloj', () => {
  const f = fixture(); f.engine.play(); f.engine.play(); f.engine.play();
  assert.equal(f.tasks.size, 1);
  f.engine.advance(); assert.equal(f.tasks.size, 1); assert.equal(f.engine.state.clock.index, 1);
  f.fire(); assert.equal(f.tasks.size, 1); assert.equal(f.engine.state.clock.index, 2);
  f.engine.pause(); assert.equal(f.tasks.size, 0);
  assert.equal(f.engine.state.clock.playing, false);
});
test('fin de reproducción: evento final se aplica una sola vez y el reloj se cancela', () => {
  const f = fixture(); f.engine.play();
  while (f.tasks.size) f.fire();
  assert.equal(f.engine.state.clock.index, 12);
  assert.equal(f.engine.state.clock.playing, false);
  assert.equal(f.engine.play(), false);
  assert.equal(f.tasks.size, 0);
});
test('frecuencias/contextos distintos: descanso único, presión puntual y pasos diarios', () => {
  const records = data.simulation.events.flatMap(e => e.records);
  assert.equal(records.filter(r => r.indicator === 'sleep').length, 1);
  assert.equal(records.filter(r => r.indicator === 'pressure').length, 2);
  assert(records.filter(r => r.indicator === 'pulse').length > 2);
  const steps = records.filter(r => r.indicator === 'activity').map(r => r.value);
  assert.deepEqual(steps, [...steps].sort((a,b) => a-b));
  assert(records.every(r => r.context && r.source && r.deviceId));
});
test('historial, último registro y series pertenecen a los mismos registros fechados', () => {
  const { engine } = fixture(); engine.advance(); engine.advance();
  for (const metric of Object.keys(data.metrics)) {
    const series = Model.series(engine.state, metric, 'week');
    assert.equal(series.at(-1).id, engine.state.latest[metric].id);
    assert(series.every((r,i) => !i || Date.parse(r.at) >= Date.parse(series[i-1].at)));
    assert(series.every(r => engine.state.records.some(saved => saved.id === r.id)));
  }
});
test('autorización aplica a historia y registros futuros, independientemente por destinatario', () => {
  const { engine } = fixture();
  assert.equal(Model.visibleRecords(engine.state, 'elena', 'pulse').length, 0);
  engine.setPermissions('elena', {...engine.state.sharing.elena, pulse: true});
  const before = Model.visibleRecords(engine.state, 'elena', 'pulse').length;
  engine.advance(); engine.advance();
  assert.equal(Model.visibleRecords(engine.state, 'elena', 'pulse').length, before + 1);
  engine.setPermissions('elena', {});
  assert.equal(Model.visibleRecords(engine.state, 'elena').length, 0);
  assert(Model.visibleRecords(engine.state, 'isabel', 'pulse').length > 0);
});
test('mensajes sin duplicación, con emisor/destinatario y orden estable en el mismo momento', () => {
  const { engine } = fixture();
  assert.equal(engine.sendMessage('conversar'), true);
  assert.equal(engine.sendMessage('conversar'), false);
  assert.equal(engine.sendMessage('no-existe'), false);
  engine.review();
  assert.deepEqual(engine.state.interactions.map(i => i.type), ['message','review']);
  assert.deepEqual(engine.state.interactions.map(i => i.sequence), [1,2]);
  assert(engine.state.interactions.every(i => i.to === 'ana' && i.at === data.simulation.start));
});
test('revisión cubre IDs existentes; nuevos registros autorizados vuelven a pendiente', () => {
  const { engine } = fixture();
  assert.equal(Model.reviewStatus(engine.state).code, 'pending');
  assert.equal(engine.review(), true);
  assert.equal(engine.review(), false);
  assert.equal(Model.reviewStatus(engine.state).code, 'reviewed');
  engine.advance(); // descanso no autorizado: no altera la revisión
  assert.equal(Model.reviewStatus(engine.state).code, 'reviewed');
  engine.advance(); // nuevo pulso autorizado
  assert.equal(Model.reviewStatus(engine.state).code, 'pending');
  assert.equal(Model.reviewStatus(engine.state).pending, 1);
});
test('nueva autorización, revocación y reautorización recalculan cobertura de revisión', () => {
  const { engine } = fixture(); engine.review();
  engine.setPermissions('isabel', {...engine.state.sharing.isabel, sleep: true});
  assert.equal(Model.reviewStatus(engine.state).code, 'pending');
  engine.setPermissions('isabel', {...engine.state.sharing.isabel, sleep: false});
  assert.equal(Model.reviewStatus(engine.state).code, 'reviewed');
  engine.setPermissions('isabel', {});
  assert.equal(Model.reviewStatus(engine.state).code, 'empty');
  assert.equal(engine.review(), false);
  assert.equal(Model.visibleRecords(engine.state, 'isabel').length, 0);
  assert(engine.state.reviews.every(r => !('values' in r) && r.recordIds.length));
});
test('intervalos no inventan puntos y pueden quedar vacíos', () => {
  const state = Model.createState(data); state.clock.now = '2027-06-01T00:00:00-05:00';
  assert.deepEqual(Model.series(state,'pulse','week'), []);
  state.records = state.records.slice(0,1);
  assert.equal(Model.visibleRecords(state,null).length, 1);
});
test('reinicio exacto: datos, reloj, permisos, interacciones, revisiones, UI y preferencias', () => {
  const f = fixture(), initial = structuredClone(f.engine.state);
  f.engine.sendMessage('abrazo'); f.engine.review(); f.engine.advance();
  f.engine.setPermissions('elena', {}); f.engine.state.preferences['large-text'] = true;
  f.engine.state.mode='professional'; f.engine.state.metric='sleep'; f.engine.play();
  f.engine.reset();
  assert.equal(f.tasks.size, 0);
  assert.deepEqual(f.engine.state, initial);
});

test('modo automático continuo: un reloj y nuevos días sin borrar permisos o interacciones', () => {
  const tasks=new Map();let serial=0;
  const engine=Model.createController(data,{setTimeout:callback=>{const id=++serial;tasks.set(id,callback);return id;},clearTimeout:id=>tasks.delete(id)});
  assert.equal(engine.state.clock.playing,true);assert.equal(tasks.size,1);
  engine.setPermissions('elena',{...engine.state.sharing.elena,pulse:true});engine.sendMessage('abrazo');engine.review();
  let previous=Date.parse(engine.state.clock.now);
  for(let i=0;i<27;i++){
    const [id,callback]=tasks.entries().next().value;tasks.delete(id);callback();
    assert(Date.parse(engine.state.clock.now)>previous);previous=Date.parse(engine.state.clock.now);
    assert.equal(tasks.size,1);assert.equal(engine.state.clock.finished,false);
  }
  assert.equal(engine.state.clock.cycle,2);assert.equal(engine.state.records.length,91);
  assert.equal(new Set(engine.state.records.map(r=>r.id)).size,91);
  assert.equal(engine.state.sharing.elena.pulse,true);assert.equal(engine.state.interactions.length,2);
  assert.equal(Model.reviewStatus(engine.state).code,'pending');
  engine.reset();assert.equal(tasks.size,1);assert.equal(engine.state.clock.playing,true);assert.equal(engine.state.records.length,64);
  engine.dispose();assert.equal(tasks.size,0);
});
