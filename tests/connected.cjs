/* Flujos 0.3.0 desde la UI: reloj controlado, sin exponer el estado de la app. */
const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const data = require('../demo/data/scenarios.json');

(async () => {
  const output=path.resolve('docs/v0.3.0'); await fs.mkdir(path.join(output,'capturas'),{recursive:true});
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chromium'});
  const context=await browser.newContext({locale:'es-CO',reducedMotion:'reduce'});
  const page=await context.newPage();
  const results={date:new Date().toISOString(),version:data.brand.version,browser:browser.version(),steps:[],checks:[],accessibility:[],layouts:[],errors:[],failures:[]};
  page.on('pageerror',e=>results.errors.push(e.stack));
  page.on('console',m=>{if(m.type()==='error')results.errors.push(m.text());});
  page.on('requestfailed',r=>results.failures.push(`${r.url()}: ${r.failure()?.errorText}`));
  page.on('response',r=>{if(r.status()>=400)results.failures.push(`${r.status()}: ${r.url()}`);});
  const base=process.env.DEMO_URL||'http://127.0.0.1:4173/dist/';
  const current=()=>page.locator('.screen:visible');
  async function go(route){await page.evaluate(r=>{location.hash=r;},route);const screen=route.split('?')[0].startsWith('familia/')?'familiar':route.split('?')[0];await page.waitForFunction(s=>document.querySelector('.screen:not([hidden])')?.dataset.screen===s,screen);}
  const step=(n,text)=>results.steps.push({step:n,result:'passed',description:text});
  async function advance(){await page.getByRole('button',{name:'Siguiente evento',exact:true}).click();}
  async function permissions(who,selection){await go('circulo');await page.getByRole('button',{name:'Elegir qué comparto',exact:true}).click();await page.locator('#recipient').selectOption(who);for(const [key,value]of Object.entries(selection)){const toggle=page.locator(`[data-sharing="${key}"]`);if((await toggle.getAttribute('aria-checked')==='true')!==value)await toggle.click();}await page.locator('#consent').check();await page.getByRole('button',{name:/^Confirmar permisos para /}).click();}
  async function professional(){await go('profesional');if(await page.getByRole('button',{name:'Revisar a Ana',exact:true}).isVisible())await page.getByRole('button',{name:'Revisar a Ana',exact:true}).click();}
  async function axe(label) {
    const playing=await page.getByRole('button',{name:'Pausar simulación',exact:true}).isEnabled();
    if(playing)await page.getByRole('button',{name:'Pausar simulación',exact:true}).click();
    await page.clock.resume();
    try {
      const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      results.accessibility.push({label,violations:audit.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
    } finally {
      await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
      if(playing)await page.getByRole('button',{name:'Reanudar simulación',exact:true}).click();
    }
  }
  async function snapshot(){return page.evaluate(()=>({clock:document.querySelector('#simulation-state').textContent,latest:document.querySelector('#personal-records').textContent,ids:[...document.querySelectorAll('#records-list tr[data-record-id]')].map(r=>r.dataset.recordId),interactions:document.querySelectorAll('#personal-interactions li').length,review:document.querySelector('#personal-review-state [data-review-state]').dataset.reviewState}));}
  async function layout(label,width){const box=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));results.layouts.push({label,width,overflow:box.scroll>box.width+1});assert(box.scroll<=box.width+1,`${label} ${width}px: ${box.scroll}/${box.width}`);}
  try {
    await page.clock.install({time:new Date('2026-12-16T12:00:00Z')});await page.clock.pauseAt(new Date('2026-12-16T12:00:01Z'));
    await page.goto(base+'#inicio');await page.locator('#family-overview a').waitFor({state:'attached'});
    if(await page.locator('#studio-intro').isVisible())await page.keyboard.press('Escape');
    await page.locator('#studio-intro').waitFor({state:'hidden'});
    step(1,'Abrir demostrador');
    const initial=await snapshot();assert.equal(initial.ids.length,64);assert.equal(initial.interactions,0);assert.match(initial.clock,/Actualización automática.*0 de 12/);step(2,'Estado inicial conocido de Ana');
    assert.equal(await page.getByRole('button',{name:'Reanudar simulación',exact:true}).isVisible(),false);step(3,'La actualización comienza automáticamente al entrar');
    await page.clock.runFor(4000);await page.getByRole('button',{name:'Pausar simulación',exact:true}).click();
    assert.equal((await snapshot()).ids.length,65);assert.match(await page.locator('#personal-records [data-record="sleep"]').innerText(),/7 h 30/);step(4,'Nuevo descanso disponible, sin generar otros indicadores artificialmente');
    await go('tendencias');await page.locator('#metric').selectOption('sleep');await page.locator('.screen:visible .chart-data summary').click();assert.match(await page.locator('#chart-table tbody tr').last().innerText(),/7 h 30/);step(5,'Tendencia y tabla incorporan el mismo nuevo registro');
    await permissions('elena',{pulse:true});step(6,'Autorizar ritmo cardíaco a Elena');
    await go('familia');await page.getByRole('link',{name:'Ver lo que Ana comparte',exact:true}).click();await page.waitForURL('**/#familia/ana');step(7,'Seleccionar a Ana desde la perspectiva familiar');
    assert.match(await current().locator('[data-category="pulse"]').innerText(),/72 lpm/);step(8,'Elena consulta indicador autorizado');
    await advance();step(9,'Avanzar al registro de ritmo cardíaco');
    assert.match(await current().locator('[data-category="pulse"] .shared-latest').innerText(),/74 lpm/);assert.equal(await current().locator('tr[data-record-id="event-02-pulse"]').count(),1);step(10,'Actualización familiar con valor, momento e historial compartidos');
    await page.getByRole('button',{name:'Un mensaje para Ana',exact:true}).click();await page.getByRole('button',{name:'Estoy aquí para ti. ¿Conversamos un rato?',exact:true}).click();await axe('mensaje seleccionado antes de confirmar');
    await page.getByRole('button',{name:'Confirmar acompañamiento',exact:true}).evaluate(button=>{button.click();button.click();});
    assert.equal(await page.locator('#personal-interactions li').count(),1);step(11,'Confirmar acompañamiento una sola vez');
    await professional();assert.match(await current().locator('[data-category="pulse"] .shared-latest').innerText(),/74 lpm/);assert.equal(await current().locator('[data-category="sleep"]').count(),0);step(12,'Seleccionar a Ana en perspectiva profesional');step(13,'Isabel conserva permisos independientes y no recibe descanso');
    await page.getByRole('button',{name:'Registrar revisión simulada',exact:true}).click();assert.equal(await page.locator('#professional-content [data-review-state]').getAttribute('data-review-state'),'reviewed');step(14,'Registrar revisión de los IDs actualmente autorizados');
    await go('inicio');step(15,'Regresar al inicio personal');
    assert.equal(await page.locator('#personal-interactions li').count(),2);assert.match(await page.locator('#personal-interactions').innerText(),/Elena Mendoza/);assert.match(await page.locator('#personal-interactions').innerText(),/Dra. Isabel Torres/);step(16,'Ana consulta mensaje y revisión con secuencia estable');
    await advance();assert.equal(await page.locator('#personal-review-state [data-review-state]').getAttribute('data-review-state'),'reviewed');
    await advance();step(17,'Generar un registro nuevo de ritmo cardíaco autorizado');
    assert.equal(await page.locator('#personal-review-state [data-review-state]').getAttribute('data-review-state'),'pending');step(18,'El seguimiento vuelve a pendiente; actividad no autorizada no lo había cambiado');
    await permissions('elena',{pulse:false});step(19,'Revocar ritmo cardíaco a Elena');
    for(const route of ['familia/ana','accesos?vista=family']){await go(route);assert.equal(await current().locator('[data-category="pulse"]').count(),0);assert.equal(await current().locator('tr[data-record-id$="pulse"]').count(),0);assert.doesNotMatch(await current().innerText(),/86 lpm|74 lpm|Ritmo cardíaco/);}
    step(20,'Sin último valor, historial, detalle, tendencia ni tabla revocados para Elena');
    await professional();assert.match(await current().locator('[data-category="pulse"] .shared-latest').innerText(),/86 lpm/);step(21,'Isabel conserva el pulso y su revisión pendiente');

    // Cancelación, cambio de destinatario con borrador y confirmación explícita.
    await go('circulo');await page.getByRole('button',{name:'Elegir qué comparto',exact:true}).click();await page.locator('#recipient').selectOption('elena');await page.locator('[data-sharing="sleep"]').click();await page.locator('#recipient').selectOption('isabel');assert.equal(await page.locator('#recipient').inputValue(),'elena');assert.equal(await page.locator('.draft-warning').isVisible(),true);await axe('borrador pendiente al cambiar destinatario');await page.getByRole('button',{name:'Seguir editando a Elena',exact:true}).click();assert.equal(await page.locator('[data-sharing="sleep"]').getAttribute('aria-checked'),'true');await page.locator('#recipient').selectOption('isabel');await page.getByRole('button',{name:'Descartar cambios y ver a Isabel',exact:true}).click();assert.equal(await page.locator('#recipient').inputValue(),'isabel');await page.getByRole('button',{name:'Cancelar',exact:true}).click();await go('familia/ana');assert.equal(await current().locator('[data-category="sleep"]').count(),0);results.checks.push('Borrador protegido, descarte explícito y cancelación sin aplicar');

    // Autorizar historia no revisada, revisar y revocar categorías sin rastros en informes.
    await permissions('isabel',{sleep:true});await professional();assert.equal(await current().locator('[data-review-state]').getAttribute('data-review-state'),'pending');await page.getByRole('button',{name:'Registrar revisión simulada',exact:true}).click();
    await permissions('isabel',{pulse:false,sleep:false});await professional();assert.equal(await current().locator('[data-review-state]').getAttribute('data-review-state'),'reviewed');
    for(const route of ['profesional','informe','accesos?vista=professional']){await go(route);assert.equal(await current().locator('[data-category="pulse"], [data-category="sleep"]').count(),0);assert.equal(await current().locator('tr[data-record-id$="pulse"], tr[data-record-id$="sleep"]').count(),0);assert.doesNotMatch(await current().innerText(),/86 lpm|7 h 30/);}
    await permissions('isabel',{pressure:false,controls:false});await professional();assert.equal(await current().locator('[data-review-state]').getAttribute('data-review-state'),'empty');assert.equal(await current().locator('#professional-chart').count(),0);await go('informe');assert.match(await current().innerText(),/Sin información compartida/);results.checks.push('Nueva autorización pendiente, revisión, revocación completa y ausencia de datos derivados');

    // Reproducción al navegar, foco y expansión preservados durante nuevos eventos.
    await permissions('elena',{pulse:true});await permissions('isabel',{pulse:true,pressure:true,controls:true});await go('familia/ana');await page.locator('#family-metric').selectOption('pulse');await current().locator('[data-detail-key="elena-pulse"] summary').click();await page.locator('#family-metric').focus();
    await page.getByRole('button',{name:'Reanudar simulación',exact:true}).click();await page.locator('#family-metric').focus();await page.clock.runFor(12000);assert.equal(await page.locator('#family-metric').evaluate(el=>el===document.activeElement),true);assert.equal(await current().locator('[data-detail-key="elena-pulse"]').getAttribute('open'),'');await go('perfil?vista=family');await page.clock.runFor(4000);assert.match(await page.locator('#simulation-state').innerText(),/Actualización automática/);await page.getByRole('button',{name:'Pausar simulación',exact:true}).click();const paused=await page.locator('#simulation-state').innerText();await page.clock.runFor(8000);assert.equal(await page.locator('#simulation-state').innerText(),paused);results.checks.push('Un reloj continúa al navegar; pausa, foco y tablas abiertas se conservan');

    // Estados conectados en móvil/escritorio, incluidos detalles abiertos.
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:900});
      for(const route of ['inicio','familia/ana','profesional','informe']){await go(route);if(route==='profesional'&&await page.getByRole('button',{name:'Revisar a Ana',exact:true}).isVisible())await page.getByRole('button',{name:'Revisar a Ana',exact:true}).click();await layout(route,width);if([390,1440].includes(width)){await axe(`${route} conectado ${width}`);await page.screenshot({path:path.join(output,'capturas',`${route.replace('/','-')}-${width}.png`),fullPage:true});}}
    }
    const beforeContinuous=(await snapshot()).ids.length;await page.getByRole('button',{name:'Reanudar simulación',exact:true}).click();await page.clock.runFor(60000);assert.match(await page.locator('#simulation-state').innerText(),/Actualización automática.*Día [2-9]/);assert.equal(await page.getByRole('button',{name:'Siguiente evento',exact:true}).isDisabled(),false);assert.equal((await snapshot()).ids.length,beforeContinuous+15);await axe('simulación continua en otro día');results.checks.push('El guion continúa en otro día, con registros únicos y sin detenerse');

    await go('bienestar');await page.locator('[data-wellbeing="pausa"]').click();await go('preferencias');for(const key of ['large-text','high-contrast','reduce-motion','simplified'])await page.locator(`[data-preference="${key}"]`).click();await go('perfil');await page.getByRole('button',{name:/Reiniciar demostración/}).click();await page.getByRole('button',{name:'Sí, reiniciar demostración',exact:true}).click();await page.waitForURL('**/#bienvenida');step(22,'Reiniciar la experiencia');
    assert.deepEqual(await snapshot(),initial);assert.equal(await page.locator('body').getAttribute('class'),null);assert.equal(await page.locator('#metric').inputValue(),'pulse');assert.equal(await page.locator('[data-period="week"]').getAttribute('aria-pressed'),'true');step(23,'Reloj, registros, permisos, revisión, interacciones y preferencias originales');
    await page.clock.runFor(4000);await go('perfil');await page.getByRole('button',{name:/Reiniciar demostración/}).click();await page.getByRole('button',{name:'Sí, reiniciar demostración',exact:true}).click();assert.deepEqual(await snapshot(),initial);await page.clock.runFor(20000);assert.equal((await snapshot()).ids.length,initial.ids.length+5);results.checks.push('Reiniciar mantiene un único reloj automático: cinco eventos en veinte segundos');
    await go('inicio');await advance();await page.reload();if(await page.locator('#studio-intro').isVisible())await page.keyboard.press('Escape');await page.locator('#studio-intro').waitFor({state:'hidden'});assert.deepEqual(await snapshot(),initial);results.checks.push('Recarga restaura el escenario original');
    assert.deepEqual(results.errors,[]);assert.deepEqual(results.failures,[]);assert(results.accessibility.every(a=>!a.violations.length),'Incidencias axe: ver connected-results.json');results.status='passed';
    console.log(`OK: ${results.steps.length} pasos integrales, ${results.checks.length} grupos adicionales, ${results.layouts.length} diseños y ${results.accessibility.length} auditorías axe.`);
  }catch(error){results.status='failed';results.error=error.stack;await page.screenshot({path:path.join(output,'fallo-connected.png'),fullPage:true}).catch(()=>{});throw error;}
  finally{await fs.writeFile(path.join(output,'connected-results.json'),JSON.stringify(results,null,2));await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
