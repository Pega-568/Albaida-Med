/* Estado efímero: sin cookies, almacenamiento, solicitudes ni información de personas reales. */
(() => {
  'use strict';
  const data = JSON.parse(document.getElementById('demo-data').textContent);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const Model = window.VitalSimulation;
  const engine = Model.createController(data, { autoStart: false });
  let state = engine.state;
  const labels = { ...Object.fromEntries(Object.entries(data.metrics).map(([key, metric]) => [key, metric.label])), controls: 'Próximos controles' };
  const modeNames = { personal: 'Personal · Ana', family: 'Familiar · Elena', professional: 'Profesional · Isabel' };
  const routes = {
    bienvenida: ['Bienvenida', null], inicio: ['Inicio', 'home'], salud: ['Mi salud', 'health'],
    registros: ['Mis registros', 'health'], tendencias: ['Mis tendencias', 'health'], bienestar: ['Mi bienestar', 'health'],
    controles: ['Mis próximos controles', 'health'], circulo: ['Mi círculo', 'circle'], perfil: ['Perfil', 'profile'],
    preferencias: ['Tu experiencia', 'profile'], familia: ['Mi familia', 'home'], familiar: ['Información compartida', 'health'],
    profesional: ['Acompañamiento profesional', 'home'], informe: ['Informe de ejemplo', 'health'],
    comprender: ['Comprensión y orientación', 'health'], accesos: ['Accesos autorizados', 'circle']
  };
  const modal = $('#modal');
  let lastFocus = null;
  let lastFocusKey = null;
  let toastTimer;
  const sharedURL = route => `#${route}${state.mode === 'personal' ? '' : `?vista=${state.mode}`}`;
  const toast = (message) => {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').hidden = false;
    toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 6000);
  };
  const closeModal = () => { if (modal.open) modal.close(); };
  const openModal = (title, body, eyebrow = 'UN ESPACIO PARA TI') => {
    lastFocus = document.activeElement;
    lastFocusKey = lastFocus?.dataset.focusKey;
    $('#modal-eyebrow').textContent = eyebrow;
    $('#modal-content').innerHTML = `<h2 id="modal-title">${title}</h2>${body}`;
    if (!modal.open) modal.showModal();
    $('.icon-button', modal).focus();
  };
  modal.addEventListener('close', () => { const target=lastFocus?.isConnected?lastFocus:lastFocusKey?$(`[data-focus-key="${CSS.escape(lastFocusKey)}"]`):null; if(target?.getClientRects().length)target.focus(); });
  modal.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = $$('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]', modal).filter(el => el.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      const r = modal.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeModal();
    }
  });

  function updateNavigation(screen) {
    const mode = state.mode;
    $('a.avatar-small').textContent = {personal:'AM',family:'EM',professional:'IT'}[mode];
    $('a.avatar-small').setAttribute('aria-label', `${$('a.avatar-small').textContent} · Ver perfil de ${modeNames[mode]}`);
    const navConfig = {
      personal: [['inicio', 'Inicio'], ['salud', 'Mi salud'], ['circulo', 'Mi familia'], ['perfil', 'Perfil']],
      family: [['familia', 'Inicio'], ['familia/ana', 'Compartido'], ['accesos', 'Accesos'], ['perfil', 'Perfil']],
      professional: [['profesional', 'Inicio'], ['informe', 'Informe'], ['accesos', 'Accesos'], ['perfil', 'Perfil']]
    };
    $$('.main-nav>a').forEach((link, i) => {
      link.href = sharedURL(navConfig[mode][i][0]);
      $('span', link).textContent = navConfig[mode][i][1];
      $('use', link).setAttribute('href', `#i-${['home', mode === 'professional' ? 'file' : 'heart', mode === 'personal' ? 'users' : 'shield', 'user'][i]}`);
      if (link.dataset.nav === routes[screen][1]) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    $('#perspective-label').textContent = modeNames[mode];
    $('.perspective-button').setAttribute('aria-label', `Cambiar perspectiva: ${modeNames[mode]}`);
    $$('.settings-link, a.avatar-small').forEach(link => { link.href = sharedURL(link.classList.contains('settings-link') ? 'preferencias' : 'perfil'); });
    $('[data-screen="preferencias"] .back-link').href = sharedURL('perfil');
    $('[data-screen="perfil"] a[href^="#preferencias"]').href = sharedURL('preferencias');
    $('[data-screen="perfil"] [data-action="permissions"]').hidden = mode !== 'personal';
    const profile = $('.profile-summary');
    profile.innerHTML = `<span class="avatar">${{personal:'AM',family:'EM',professional:'IT'}[mode]}</span><div><h2>${{personal:state.people.ana.fullName,family:state.people.elena.fullName,professional:state.people.isabel.fullName}[mode]}</h2><p>${{personal:'48 años · Historia de ejemplo',family:'Hermana de Ana · Acompañamiento',professional:state.people.isabel.specialty}[mode]}</p><span class="simulation-label">Personaje ficticio · Sin cuenta real</span></div>`;
    const crumb = $('#breadcrumb');
    crumb.replaceChildren(document.createTextNode({ personal: 'Tu espacio personal', family: 'Tu espacio familiar', professional: 'Continuidad del cuidado' }[mode] + ' '));
    const slash = document.createElement('span'); slash.textContent = '/'; crumb.append(slash, document.createTextNode(routes[screen][0]));
  }

  function navigate(initial = false) {
    const [path, query] = (location.hash.slice(1) || 'bienvenida').split('?');
    let [route, personId] = path.split('/');
    const requestedMode = new URLSearchParams(query).get('vista');
    if (route === 'accesos' && !['family','professional'].includes(requestedMode)) { location.replace('#accesos?vista=family'); return; }
    state.mode = ['familia', 'familiar'].includes(route) ? 'family' : ['profesional', 'informe'].includes(route) ? 'professional' : ['perfil','preferencias','accesos'].includes(route) && modeNames[requestedMode] ? requestedMode : 'personal';
    if (route === 'familia' && personId) {
      if (personId === 'ana') { state.family = personId; route = 'familiar'; }
      else { location.replace('#familia'); return; }
    }
    if (!routes[route]) { location.replace('#bienvenida'); return; }
    closeModal();
    $$('.screen').forEach(screen => { screen.hidden = screen.dataset.screen !== route; });
    updateNavigation(route);
    if (route === 'informe') state.professionalSelected = true;
    renderAll();
    if (state.tour) { const index = tours[state.tour].findIndex(step => step[0] === route); if (index >= 0) state.step = index; }
    renderTour();
    document.title = `${routes[route][0]} · ${data.brand.name}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!initial) $('#main').focus({ preventScroll: true });
  }

  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const formatAt = (at, options = {}) => new Date(at).toLocaleString('es-CO', { timeZone: data.simulation.timeZone, day:'numeric', month:'short', hour:'2-digit', minute:'2-digit', hour12:false, ...options });
  const number = value => value.toLocaleString('es-CO', { maximumFractionDigits:2 });
  function valueText(record) {
    if (record.indicator === 'pressure') return record.value.join('/');
    if (record.indicator === 'sleep') { const minutes = Math.round(record.value * 60); return `${Math.floor(minutes/60)} h ${String(minutes%60).padStart(2,'0')} min`; }
    return number(record.value);
  }
  const unitText = record => record.indicator === 'sleep' ? '' : record.unit;
  const reading = record => `${valueText(record)} ${unitText(record)}`.trim();
  const plotValue = record => record.indicator === 'pressure' ? record.value[0] : record.value;
  const authorized = who => Object.keys(labels).filter(key => state.sharing[who]?.[key]);
  const permissionSummary = who => authorized(who).map(key => labels[key]).join(', ') || 'Sin información autorizada';
  const latestAuthorizedAt = who => Model.visibleRecords(state,who).at(-1)?.at;
  const reviewLabels = { empty:'Sin registros autorizados', pending:'Información pendiente de revisión', reviewed:'Información revisada' };
  const renderedHTML = new WeakMap();
  function replaceHTML(target, html) {
    if (!target || renderedHTML.get(target) === html) return;
    renderedHTML.set(target,html);
    const focus = target.contains(document.activeElement) ? document.activeElement : null;
    const focusKey = focus?.dataset.focusKey;
    const open = new Set($$('details[open][data-detail-key]',target).map(item=>item.dataset.detailKey));
    target.innerHTML = html;
    $$('details[data-detail-key]',target).forEach(item=>{item.open=open.has(item.dataset.detailKey);});
    if (focusKey) $(`[data-focus-key="${CSS.escape(focusKey)}"]`,target)?.focus({preventScroll:true});
  }
  function chartSVG(records, metric, target) {
    if (!records.length) return '<p class="empty-state">No hay registros disponibles en este intervalo.</p>';
    const values = records.map(plotValue), width = Math.max(250,Math.min(780,target.clientWidth||600));
    const height=230, left=44, right=16, top=20, bottom=36;
    const min=Math.min(...values)-(metric==='sleep'?0.4:2), max=Math.max(...values)+(metric==='sleep'?0.4:2);
    const first=Date.parse(records[0].at), last=Date.parse(records.at(-1).at);
    const x=i=>records.length===1 ? (width+left-right)/2 : left+(Date.parse(records[i].at)-first)/(last-first||1)*(width-left-right);
    const y=n=>top+(max-n)/(max-min)*(height-top-bottom);
    const points=values.map((n,i)=>`${x(i).toFixed(1)},${y(n).toFixed(1)}`);
    const ticks=[...new Set(width<400?[0,records.length-1]:[0,Math.floor(records.length/2),records.length-1])];
    const grid=[0,1,2,3].map(i=>{const n=min+(max-min)*i/3;return `<line class="grid" x1="${left}" y1="${y(n)}" x2="${width-right}" y2="${y(n)}"/><text x="${left-8}" y="${y(n)+4}" text-anchor="end">${number(n)}</text>`;}).join('');
    const label = metric==='pressure'?'Presión sistólica':labels[metric];
    const timeLabels=ticks.map(i=>`<text x="${x(i)}" y="${height-5}" text-anchor="${i===0?'start':i===records.length-1?'end':'middle'}">${escapeHTML(new Date(records[i].at).toLocaleDateString('es-CO',{timeZone:data.simulation.timeZone,day:'numeric',month:'short'}))}</text>`).join('');
    return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}: ${records.length} registros ficticios. Último valor ${number(values.at(-1))} ${data.metrics[metric].unit}. Tabla disponible.">${grid}<polyline class="chart-line" points="${points.join(' ')}"/>${values.map((n,i)=>`<circle cx="${x(i)}" cy="${y(n)}" r="${i===values.length-1?4:2.5}"><title>${formatAt(records[i].at)}: ${number(n)} ${data.metrics[metric].unit}</title></circle>`).join('')}${timeLabels}</svg>`;
  }
  function recordTable(records, metric) {
    return `<table><caption>${labels[metric]} · Registros ficticios disponibles</caption><thead><tr><th scope="col">Momento simulado</th><th scope="col">Valor</th><th scope="col">Procedencia y contexto</th></tr></thead><tbody>${records.map(r=>`<tr data-record-id="${r.id}"><th scope="row">${formatAt(r.at)}</th><td>${reading(r)}</td><td>${escapeHTML(r.source)}<small class="block">${escapeHTML(r.context)}</small></td></tr>`).join('')}</tbody></table>`;
  }
  function controlMarkup(detailed=false) {
    const c=data.control, person=state.people[c.professionalId];
    return `<div class="appointment-inline"><span class="date-block"><strong>${new Date(c.at).toLocaleDateString('es-CO',{timeZone:data.simulation.timeZone,day:'numeric'})}</strong><span>${new Date(c.at).toLocaleDateString('es-CO',{timeZone:data.simulation.timeZone,month:'short'})}</span></span><div><h3>${escapeHTML(c.title)}</h3><p>${formatAt(c.at)}</p><span>${escapeHTML(person.fullName)}</span></div></div>${detailed?`<p>${escapeHTML(c.place)} · ${escapeHTML(person.specialty)}</p><button class="button primary" data-action="prepare">Preparar mi encuentro ${icon('arrow')}</button>`:''}`;
  }
  function renderSimulation() {
    $('#simulation-time').textContent=formatAt(state.clock.now);
    $('#simulation-state').textContent=`${state.clock.finished?'Día completado':state.clock.playing?'Actualización automática':'En pausa'} · Día ${state.clock.cycle + 1} · Evento ${state.clock.index} de ${data.simulation.events.length}`;
    $('[data-action="simulation-play"]').disabled=state.clock.playing||state.clock.finished;
    $('[data-action="simulation-play"]').hidden=state.clock.playing;
    $('[data-action="simulation-pause"]').disabled=!state.clock.playing;
    $('[data-action="simulation-next"]').disabled=state.clock.finished;
  }
  function renderPersonal() {
    const records=Object.values(state.latest).filter(Boolean);
    replaceHTML($('#personal-records'),records.map(r=>`<button class="record-preview" data-action="record" data-record="${r.indicator}" data-focus-key="latest-${r.indicator}"><span class="record-label"><span class="mini-icon ${r.indicator}">${icon(data.metrics[r.indicator].icon)}</span>${labels[r.indicator]}</span><span class="record-value">${valueText(r)} <small>${unitText(r)}</small></span><span class="record-time">${formatAt(r.at)} ${icon('chevron')}</span><small class="record-source">${escapeHTML(r.source)}</small></button>`).join(''));
    $('#personal-update').textContent=`Datos ficticios · Último registro disponible: ${formatAt(state.records.at(-1).at)}. Cada indicador conserva su propio momento.`;
    replaceHTML($('#records-list'),records.map(r=>`<button class="record-row" data-action="record" data-record="${r.indicator}" data-focus-key="record-${r.indicator}"><span class="icon-tile ${r.indicator}">${icon(data.metrics[r.indicator].icon)}</span><span class="record-row-name"><strong>${labels[r.indicator]}</strong><small>${formatAt(r.at)} · ${escapeHTML(r.source)}</small></span><span class="record-row-value">${reading(r)}</span>${icon('chevron')}</button>`).join('')+`<details class="chart-data" data-detail-key="personal-all"><summary>Consultar el historial completo disponible</summary>${Object.keys(data.metrics).map(key=>recordTable(Model.visibleRecords(state,null,key),key)).join('')}</details>`);
    replaceHTML($('#home-control'),controlMarkup()); replaceHTML($('#control-content'),controlMarkup(true));
    const status=Model.reviewStatus(state);
    replaceHTML($('#personal-review-state'),`<p class="followup-state" data-review-state="${status.code}">${icon('file')}<span>${state.people.isabel.fullName}: <strong>${reviewLabels[status.code]}</strong>${status.last?`<small class="block">Última revisión simulada: ${formatAt(status.last.at)}</small>`:''}</span></p>`);
    replaceHTML($('#personal-interactions'),state.interactions.length?`<ol class="interaction-list">${state.interactions.slice(-8).map(item=>`<li data-interaction-id="${item.id}"><strong>${state.people[item.from].fullName} · ${item.type==='message'?'Acompañamiento':'Revisión registrada'}</strong><time datetime="${item.at}">${formatAt(item.at)} · ${item.sequence}</time><p>${escapeHTML(item.content)}</p><small>Solo dentro del demostrador${item.type==='review'?` · Estado actual: ${reviewLabels[status.code]}`:''}</small></li>`).join('')}</ol>`:'<p class="empty-state">Aquí aparecerán los mensajes que confirme Elena y las revisiones que registre Isabel dentro de esta historia ficticia.</p>');
  }
  function renderTrend() {
    const metric=state.metric, records=Model.series(state,metric,state.period), latest=state.latest[metric];
    $('#chart-value').textContent=latest?valueText(latest):'Sin registro'; $('#chart-unit').textContent=latest?unitText(latest):'';
    $('#chart-updated').textContent=latest?`Último registro · ${formatAt(latest.at)}`:'';
    $('#chart-legend-label').textContent=metric==='pressure'?'Presión sistólica':labels[metric];
    $('#chart-period-caption').textContent=records.length?`${formatAt(records[0].at)} · ${formatAt(records.at(-1).at)} · ${records.length} registros`:'Sin registros en este intervalo';
    replaceHTML($('#trend-chart'),chartSVG(records,metric,$('#trend-chart')));
    replaceHTML($('#chart-table'),recordTable(records,metric));
  }
  function sharedRecords(who) {
    const keys=authorized(who);
    if (!keys.length) return `<div class="empty-state">${icon('shield')}<h2>Sin información compartida.</h2><p>La vinculación permanece. Ana no ha autorizado categorías para esta persona; la ausencia de datos no permite valorar su salud.</p></div>`;
    return keys.map(key=>{
      if(key==='controls')return `<section class="shared-category" data-category="controls"><h3>${labels.controls}</h3>${controlMarkup()}</section>`;
      const records=Model.visibleRecords(state,who,key), r=records.at(-1);
      return `<section class="shared-category" data-category="${key}"><h3>${labels[key]}</h3>${r?`<p class="shared-latest" data-latest-id="${r.id}"><strong>${reading(r)}</strong><small class="block">${formatAt(r.at)} · ${escapeHTML(r.source)}</small><span>${escapeHTML(r.context)}</span></p><details class="chart-data" data-detail-key="${who}-${key}"><summary>Ver historial autorizado de ${labels[key].toLowerCase()}</summary>${recordTable(records,key)}</details>`:'<p>Aún no hay registros disponibles para esta categoría.</p>'}</section>`;
    }).join('');
  }
  function sharedChartMarkup(who) {
    const metrics=Object.keys(data.metrics).filter(key=>state.sharing[who][key]);
    if(!metrics.length)return '';
    const field=who==='elena'?'familyMetric':'professionalMetric';
    if(!metrics.includes(state[field]))state[field]=metrics[0];
    const id=who==='elena'?'family':'professional';
    return `<section class="chart-panel shared-trend"><h3>Evolución autorizada</h3><label class="field" for="${id}-metric">Indicador autorizado<select id="${id}-metric" data-shared-metric="${who}" data-focus-key="${id}-metric">${metrics.map(key=>`<option value="${key}" ${state[field]===key?'selected':''}>${labels[key]}</option>`).join('')}</select></label><div id="${id}-chart"></div><details class="chart-data" data-detail-key="${id}-chart-table"><summary>Consultar los datos del gráfico</summary>${recordTable(Model.series(state,state[field],'week',who),state[field])}</details><p class="data-caption">Últimos 7 días disponibles · Eje ajustado al intervalo mostrado · Sin interpretación clínica.</p></section>`;
  }
  function renderSharedCharts() {
    for(const [who,id,field] of [['elena','family','familyMetric'],['isabel','professional','professionalMetric']]) {
      const target=$(`#${id}-chart`);
      if(target)replaceHTML(target,chartSVG(Model.series(state,state[field],'week',who),state[field],target));
    }
  }
  function reviewMarkup() {
    const status=Model.reviewStatus(state);
    const currentIds=new Set(Model.visibleRecords(state,'isabel').map(r=>r.id));
    const reviews=state.reviews.map(r=>({...r,count:r.recordIds.filter(id=>currentIds.has(id)).length})).filter(r=>r.count);
    return `<section class="review-panel"><h3>Continuidad del seguimiento</h3><p data-review-state="${status.code}"><strong>${reviewLabels[status.code]}</strong><small class="block">${status.total} registros actualmente autorizados · ${status.pending} pendientes</small></p><button class="button primary" data-action="professional-review" data-focus-key="review-button" ${status.code!=='pending'?'disabled':''}>Registrar revisión simulada ${icon('check')}</button><p class="data-caption">La revisión cubre los registros autorizados disponibles ahora. Los nuevos pueden quedar pendientes.</p>${reviews.length?`<details class="shared-history" data-detail-key="reviews"><summary>Revisiones de esta sesión</summary><ol class="interaction-list">${reviews.map(r=>`<li><time>${formatAt(r.at)}</time><p>${escapeHTML(r.note)}</p><small>${r.count} registros de esa revisión permanecen autorizados.</small></li>`).join('')}</ol></details>`:''}</section>`;
  }
  function renderAuthorized() {
    const who=state.mode==='family'?'elena':'isabel', ana=state.people.ana;
    replaceHTML($('#access-content'),`<article class="control-detail"><h2>Autorizado para ${state.people[who].name}</h2><p>Vinculación existente · Acceso de solo lectura. ${permissionSummary(who)}.</p>${sharedRecords(who)}<p>Para cambiar los permisos, vuelve a la perspectiva personal de Ana.</p></article>`);
    const status=Model.reviewStatus(state);
    replaceHTML($('#professional-overview'),`<div class="section-heading"><h2>Personas vinculadas</h2><span class="quiet-label">Solo escenario ficticio</span></div><article class="family-profile-card"><div class="family-person-heading"><span class="avatar">${ana.initials}</span><div><h3>${ana.fullName} · ${ana.age} años</h3><p>${ana.story}</p></div></div><p>${reviewLabels[status.code]}</p><button class="button secondary" data-action="professional-select" data-focus-key="select-ana">Revisar a ${ana.name} ${icon('arrow')}</button></article>`);
    $('#professional-overview').hidden=state.professionalSelected;
    $('#professional-detail').hidden=!state.professionalSelected;
    replaceHTML($('#professional-content'),`<div class="section-heading"><h2>Resumen autorizado</h2><span class="quiet-label">${latestAuthorizedAt('isabel')?formatAt(latestAuthorizedAt('isabel')):'Sin actualizaciones autorizadas'}</span></div><article class="control-detail">${sharedRecords('isabel')}</article>${sharedChartMarkup('isabel')}${reviewMarkup()}<a href="#informe" class="button secondary">Ver informe de ejemplo ${icon('arrow')}</a>`);
    replaceHTML($('#report-content'),`<p>Información disponible hasta ${formatAt(state.clock.now)} · ${reviewLabels[status.code]}</p>${sharedRecords('isabel')}<p>${escapeHTML(data.reviewNote)}</p><p class="data-caption">Resumen ficticio. Los permisos actuales se aplican también a los historiales de este informe.</p>`);
  }
  function renderFamilyOverview() {
    const p=state.people.ana, at=latestAuthorizedAt('elena');
    replaceHTML($('#family-overview'),`<article class="family-profile-card"><div class="family-person-heading"><span class="avatar sage">${p.initials}</span><div><span class="eyebrow">TU HERMANA · PERSONAJE FICTICIO</span><h3>${p.name} <span>· ${p.age} años</span></h3></div></div><p>${p.story}</p><div class="shared-line">${icon('shield','small')}<span>${permissionSummary('elena')}</span></div><p class="updated-line">${at?`Último registro autorizado: ${formatAt(at)}`:'No hay actualizaciones de registros autorizadas'}</p><a href="#familia/ana" class="button secondary" data-focus-key="open-family">Ver lo que Ana comparte ${icon('arrow')}</a></article>`);
  }
  function renderFamily() {
    const p=state.people.ana;
    replaceHTML($('#family-person-content'),`<div class="person-detail-heading"><span class="avatar ${p.color}">${p.initials}</span><div><span class="eyebrow">HERMANA DE ELENA · PERFIL FICTICIO</span><h1 id="family-person-title">${p.fullName}</h1><p>${p.age} años · ${p.story}</p></div></div><div class="notice">${icon('shield')}<p>Vinculación existente. Ana decide qué compartir: ${permissionSummary('elena')}.</p></div><article class="shared-record"><h2>Información autorizada para Elena</h2>${sharedRecords('elena')}</article>${sharedChartMarkup('elena')}<div class="family-actions"><button class="button primary" data-action="message" data-focus-key="family-message">Un mensaje para Ana ${icon('message')}</button><a class="button secondary" href="#accesos?vista=family">Ver permisos ${icon('shield')}</a></div><p class="data-caption">Acompañamiento dentro del demostrador, sin envío real ni vigilancia continua.</p>`);
  }
  function renderAll() {
    renderSimulation(); renderPersonal(); renderTrend(); renderFamilyOverview(); renderFamily(); renderAuthorized(); renderSharedCharts();
  }

  function showPerspectives() {
    openModal('Cada forma de cuidar cuenta.', `<p>Explora otra mirada. Siempre puedes volver a tu espacio.</p><div class="modal-perspectives"><a href="#inicio"><span class="icon-tile sage">${icon('heart')}</span><span><strong>Mi salud</strong><small>Comprender y cuidar de mí.</small></span>${icon('chevron')}</a><a href="#familia"><span class="icon-tile sand">${icon('users')}</span><span><strong>Mi familia</strong><small>Acompañar, con respeto y cercanía.</small></span>${icon('chevron')}</a><a href="#profesional"><span class="icon-tile lavender">${icon('leaf')}</span><span><strong>Acompañamiento profesional</strong><small>Dar continuidad a una historia.</small></span>${icon('chevron')}</a></div>`, 'ELIGE UNA PERSPECTIVA');
    const shared = location.hash.slice(1).split('?')[0];
    if (['perfil','preferencias'].includes(shared)) $$('.modal-perspectives a').forEach((a,i) => { a.href = `#${shared}?vista=${['personal','family','professional'][i]}`; });
  }

  function showRecord(id) {
    const record=state.records.find(item=>item.id===id)||state.latest[id];
    if(!record||state.mode!=='personal')return;
    openModal(labels[record.indicator], `<div class="modal-record-value">${reading(record)}</div><div class="modal-meta"><span>${formatAt(record.at)}</span><span>${escapeHTML(record.source)}</span></div><p>${escapeHTML(record.context)}</p><p>${escapeHTML(data.metrics[record.indicator].description)}</p><p class="data-caption">Registro ${record.id} · Datos ficticios, sin evaluación clínica.</p><a class="button primary" href="#tendencias" data-metric-link="${record.indicator}">Ver su evolución ${icon('arrow')}</a>`, 'COMPRENDER MI REGISTRO');
  }
  function showPermissions(button) {
    if(state.mode!=='personal'){toast('Solo Ana puede cambiar sus permisos. Elige la perspectiva personal.');return;}
    const editor=state.editor;
    editor.recipient=button?.dataset.recipient||editor.recipient;
    editor.draft=structuredClone(state.sharing[editor.recipient]); editor.pendingRecipient=null;
    openModal('Tú eliges qué compartes.', '<div id="permissions-editor"></div>', 'CONSENTIMIENTO SIMULADO · ANA');
    renderPermissionEditor();
  }
  function renderPermissionEditor() {
    const e=state.editor, person=state.people[e.recipient];
    $('#permissions-editor').innerHTML=`<label class="field recipient-field" for="recipient">Persona vinculada<select id="recipient">${state.links.map(link=>`<option value="${link.recipient}" ${link.recipient===e.recipient?'selected':''}>${state.people[link.recipient].fullName} · ${link.perspective==='family'?'Familiar':'Profesional'}</option>`).join('')}</select></label><p>La vinculación permanece aunque no compartas categorías. Acceso autorizado: <strong>solo lectura</strong>.</p>${e.pendingRecipient?`<div class="draft-warning" role="alert"><p>Hay cambios sin confirmar para ${person.name}. Para ver a ${state.people[e.pendingRecipient].name}, confirma primero o descarta este borrador.</p><button class="button secondary" data-action="discard-recipient">Descartar cambios y ver a ${state.people[e.pendingRecipient].name}</button><button class="text-button" data-action="keep-recipient">Seguir editando a ${person.name}</button></div>`:''}<div class="modal-permissions">${Object.entries(labels).map(([key,title])=>`<div class="preference-row"><div><h3>${title}</h3><p>Consultar ${key==='controls'?'la agenda ficticia':'los registros existentes y los posteriores del escenario'}.</p></div><button type="button" class="toggle" role="switch" aria-label="Compartir ${title.toLowerCase()}" aria-checked="${!!e.draft[key]}" data-sharing="${key}"><span></span></button></div>`).join('')}</div><p class="permission-review"><strong>Se compartirá con ${person.name}:</strong> <span id="permission-selection"></span></p><label class="consent-check"><input id="consent" type="checkbox"> Confirmo que Ana autoriza esta selección en la demostración.</label><p id="consent-error" class="form-error" role="alert" hidden>Confirma el consentimiento para aplicar la selección.</p><div class="modal-actions"><button class="button primary" data-action="save-permissions">Confirmar permisos para ${person.name} ${icon('check')}</button><button class="button secondary" data-action="revoke-permissions">Revocar todo para esta persona</button><button class="text-button" data-action="close-modal">Cancelar</button></div><p class="data-caption">Solo cambia esta persona al confirmar. No se guarda al recargar.</p>`;
    updatePermissionSelection();
  }
  function updatePermissionSelection() {
    $('#permission-selection').textContent=Object.entries(state.editor.draft).filter(([,v])=>v).map(([key])=>labels[key]).join(', ')||'Ninguna información';
  }
  function changeRecipient(next, discard=false) {
    const e=state.editor;
    if(!discard&&Object.keys(labels).some(key=>e.draft[key]!==state.sharing[e.recipient][key])) {
      e.pendingRecipient=next; renderPermissionEditor(); $('[data-action="keep-recipient"]').focus(); return;
    }
    e.recipient=next; e.draft=structuredClone(state.sharing[next]);e.pendingRecipient=null;
    renderPermissionEditor();$('#recipient').focus();
  }
  function showMessage() {
    state.pendingMessage=null;
    openModal(`Un gesto de cercanía para ${state.people.ana.name}.`,`<p>Elige una frase y confírmala. Aparecerá en el inicio personal de Ana dentro de esta pestaña, sin transmisión real.</p><div class="message-choices">${data.messages.map(message=>`<button class="message-choice" data-action="select-message" data-message-id="${message.id}" aria-pressed="false">${escapeHTML(message.content)}</button>`).join('')}</div><p id="message-preview" class="data-caption">Aún no has elegido un mensaje.</p><div class="modal-actions"><button class="button primary" id="confirm-message" data-action="send-message" disabled>Confirmar acompañamiento</button><button class="text-button" data-action="close-modal">Cancelar</button></div>`,'ACOMPAÑAR CON CARIÑO');
  }

  const tours = {
    guided: [
      ['inicio','Conocer a Ana','Ana consulta sus registros ficticios. Pulsa «Siguiente evento» para generar el descanso de hoy.'],
      ['tendencias','Ver una tendencia','Cambia indicador o período y avanza otro evento: tarjetas, gráfico y tabla comparten registros.'],
      ['comprender','Poner los datos en contexto','La información ayuda a preparar preguntas y dar continuidad al seguimiento profesional.'],
      ['circulo','Compartir con autonomía','Autoriza el ritmo cardíaco a Elena y confirma para ella. Los permisos de Isabel son independientes.'],
      ['familia','Acompañar desde la familia','Selecciona a Ana, explora los datos autorizados y confirma un mensaje. Luego podrás verlo desde Ana.'],
      ['profesional','Dar continuidad al cuidado','Selecciona a Ana y registra una revisión. Finaliza y vuelve a su inicio para ver las interacciones.']
    ],
    presentation: [
      ['inicio','Conocer y comprender','Pulsa «Siguiente evento»: un nuevo registro actualiza el seguimiento compartido de Ana.'],
      ['circulo','Acompañar con permiso','Ana elige qué compartir, con quién y cuándo revocarlo.'],
      ['profesional','Conectar el cuidado','Selecciona a Ana y registra una revisión: quedará visible en su inicio. Tres escenas de avance manual.']
    ]
  };
  function renderTour() {
    const panel = $('#tour-panel');
    panel.hidden = !state.tour;
    if (!state.tour) return;
    const steps = tours[state.tour];
    const [,title,text] = steps[state.step];
    panel.innerHTML = `<div><span class="eyebrow">${state.tour === 'guided' ? 'RECORRIDO GUIADO · 30–60 S' : 'EXPOSICIÓN · 3 ESCENAS'} · ${state.step+1}/${steps.length}</span><h2>${title}</h2><p>${text}</p></div><div class="tour-controls">${state.step ? '<button class="button secondary" data-action="tour-back">Anterior</button>' : ''}<button class="button primary" data-action="tour-next">${state.step === steps.length-1 ? 'Finalizar recorrido' : 'Continuar'} ${icon('arrow')}</button><button class="text-button" data-action="tour-exit">Salir del recorrido</button></div>`;
  }
  function tourGo() {
    closeModal();
    const route = tours[state.tour][state.step][0];
    if (location.hash === `#${route}`) { renderTour(); $('#main').focus(); }
    else location.hash = route;
  }
  function resetDemo() {
    closeModal(); clearTimeout(toastTimer); clearTimeout(resizeTimer);
    engine.reset(); state=engine.state;
    if(data.simulation.autoplay)engine.play();
    document.body.removeAttribute('class');
    $$('[data-preference]').forEach(b=>b.setAttribute('aria-checked','false'));
    $$('[data-wellbeing]').forEach(b=>b.setAttribute('aria-pressed','false'));
    $$('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period==='week')));
    $('#metric').value='pulse';
    $('#wellbeing-feedback').textContent='Puedes cambiar de idea cuando quieras. Esta selección es demostrativa.';
    $('#preferences-feedback').textContent='Preferencias iniciales. Los cambios solo duran hasta recargar.';
    $$('.chart-data, .shared-history').forEach(d=>{d.open=false;});
    if(location.hash==='#bienvenida')navigate();else location.hash='bienvenida';
    toast('Demostración reiniciada. Registros, permisos e interacciones restablecidos; actualización automática activa.');
  }

  const actions = {
    perspectives: showPerspectives,
    'close-modal': closeModal,
    record: button => showRecord(button.dataset.recordId||button.dataset.record),
    permissions: showPermissions,
    'save-permissions': () => {
      if(!$('#consent').checked){$('#consent-error').hidden=false;$('#consent').focus();return;}
      const e=state.editor, who=e.recipient, selection=structuredClone(e.draft);
      closeModal(); engine.setPermissions(who,selection); e.draft=null; e.pendingRecipient=null;
      toast(`Permisos para ${state.people[who].name} actualizados en este demostrador.`);
    },
    'revoke-permissions': () => { state.editor.draft=Object.fromEntries(Object.keys(labels).map(key=>[key,false]));renderPermissionEditor();$('#consent').focus(); },
    'discard-recipient': () => changeRecipient(state.editor.pendingRecipient,true),
    'keep-recipient': () => {state.editor.pendingRecipient=null;renderPermissionEditor();$('#recipient').focus();},
    'simulation-play': () => {engine.play();toast('Reproducción del día ficticio iniciada. Puedes pausarla cuando quieras.');},
    'simulation-pause': () => {engine.pause();toast('Simulación en pausa.');},
    'simulation-next': () => {if(engine.advance())toast('Siguiente evento del día ficticio disponible.');},
    'professional-select': () => {state.professionalSelected=true;renderAuthorized();renderSharedCharts();$('#professional-detail-title').focus({preventScroll:true});},
    'professional-list': () => {state.professionalSelected=false;renderAuthorized();$('[data-action="professional-select"]').focus();},
    'professional-review': () => {if(engine.review()){toast('Revisión simulada registrada. Puedes consultarla en el inicio de Ana.');$('#professional-detail-title').focus({preventScroll:true});}},
    'start-tour': () => { state.tour = 'guided'; state.step = 0; tourGo(); },
    'start-presentation': () => { state.tour = 'presentation'; state.step = 0; tourGo(); },
    'tour-next': () => { if (++state.step === tours[state.tour].length) { state.tour = null; renderTour(); toast('Recorrido completado. Puedes seguir explorando o reiniciar desde Perfil.'); } else tourGo(); },
    'tour-back': () => { state.step = Math.max(0,state.step-1); tourGo(); },
    'tour-exit': () => { state.tour = null; renderTour(); $('#main').focus(); toast('Exploración libre activada.'); },
    'reset-demo': () => openModal('¿Volver al inicio de la historia?', '<p>Se restablecerán los permisos, preferencias de accesibilidad, gráfico y selecciones temporales. No hay información guardada.</p><div class="modal-actions"><button class="button primary" data-action="confirm-reset">Sí, reiniciar demostración</button><button class="button secondary" data-action="close-modal">Seguir explorando</button></div>', 'REINICIAR EXPERIENCIA'),
    'confirm-reset': resetDemo,
    help: () => openModal('Explora a tu ritmo.', `<p>Usa los cuatro destinos de navegación. En el teléfono están abajo; en escritorio, a la izquierda. La sección activa se indica con texto destacado y una marca.</p><p>Cambia entre Ana, Elena e Isabel desde el selector superior. El botón Atrás del navegador vuelve a la pantalla anterior. Escape cierra las ventanas.</p><p>Los permisos afectan solo a esta sesión. La recarga o el reinicio restablecen la historia. Ningún mensaje se envía.</p><div class="modal-actions"><button class="button primary" data-action="start-tour">Iniciar recorrido guiado</button><button class="button secondary" data-action="start-presentation">Modo exposición</button></div><a class="text-link" href="${sharedURL('preferencias')}">Opciones de accesibilidad →</a>`, 'AYUDA DE NAVEGACIÓN'),
    message: showMessage,
    'select-message': button => {
      state.pendingMessage=button.dataset.messageId;
      $$('.message-choice').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      $('#message-preview').textContent=`Selección: ${button.textContent}`;$('#confirm-message').disabled=false;
    },
    'send-message': () => {
      const id=state.pendingMessage; if(!id)return;
      $('#confirm-message').disabled=true;state.pendingMessage=null;
      const created=engine.sendMessage(id);closeModal();
      toast(created?'Acompañamiento confirmado para Ana dentro del demostrador; no se ha enviado por red.':'Este acompañamiento ya está registrado en este momento simulado.');
    },
    prepare: () => openModal('Una conversación con espacio para ti.', `<p>Estas ideas de ejemplo pueden ayudarte a explorar cómo sería preparar un encuentro.</p><ul class="checklist"><li>${icon('check')}<span>Mirar los registros que te gustaría comentar.</span></li><li>${icon('check')}<span>Pensar qué dudas quisieras conversar.</span></li><li>${icon('check')}<span>Elegir si alguien de tu círculo te acompaña.</span></li></ul><a class="button primary" href="#registros">Explorar mis registros ${icon('arrow')}</a><p class="data-caption">No se reserva ni se confirma una cita real.</p>`, 'TU PRÓXIMO ENCUENTRO'),
    about: () => openModal('Una ventana a lo que podemos ser.', `<div class="about-brand brand-stage">${window.AlbaidaBrand.markup()}</div><p>${data.brand.name} explora una forma cercana de comprender la información de salud, acompañar a la familia y dar continuidad al cuidado.</p><p>Versión ${data.brand.version}. Desarrollado por ${data.brand.developer}. Personas, registros, permisos, mensajes y citas son ficticios. No realiza evaluaciones médicas ni ofrece servicios sanitarios.</p><p>No solicita información personal ni conserva tus selecciones al recargar.</p><p>Desarrollado por</p><div class="studio-credit">${window.AlbaidaBrand.markup('markab')}</div><a class="button primary" href="#bienvenida">Volver a la bienvenida ${icon('arrow')}</a>`, 'CONOCER · COMPRENDER · ACOMPAÑAR'),
    'reset-preferences': () => {
      state.preferences={};
      $$('[data-preference]').forEach(button => { document.body.classList.remove(button.dataset.preference); button.setAttribute('aria-checked', 'false'); });
      $('#preferences-feedback').textContent = 'Preferencias restablecidas. Los cambios solo duran hasta recargar.';
      toast('Tu experiencia volvió a las preferencias iniciales.');
    }
  };

  document.addEventListener('click', event => {
    if (event.target.closest('.skip-link')) { event.preventDefault(); $('#main').focus(); return; }
    const action = event.target.closest('[data-action]');
    if (action && actions[action.dataset.action]) actions[action.dataset.action](action);
    const metricLink = event.target.closest('[data-metric-link]');
    if (metricLink) { state.metric = metricLink.dataset.metricLink; $('#metric').value = state.metric; }
    const period = event.target.closest('[data-period]');
    if (period) {
      state.period = period.dataset.period;
      $$('[data-period]').forEach(button => button.setAttribute('aria-pressed', String(button === period)));
      renderTrend();
    }
    const sharing = event.target.closest('[data-sharing]');
    if (sharing) { state.editor.draft[sharing.dataset.sharing] = !state.editor.draft[sharing.dataset.sharing]; sharing.setAttribute('aria-checked', String(state.editor.draft[sharing.dataset.sharing])); $('#consent').checked = false; updatePermissionSelection(); }
    const pref = event.target.closest('[data-preference]');
    if (pref) {
      const enabled = pref.getAttribute('aria-checked') !== 'true';
      state.preferences[pref.dataset.preference]=enabled; pref.setAttribute('aria-checked', String(enabled)); document.body.classList.toggle(pref.dataset.preference, enabled);
      $('#preferences-feedback').textContent = `${pref.getAttribute('aria-label')}: ${enabled ? 'activado' : 'desactivado'}. Este cambio se reinicia al recargar.`;
    }
    const wellbeing = event.target.closest('[data-wellbeing]');
    if (wellbeing) {
      state.wellbeing = state.wellbeing === wellbeing.dataset.wellbeing ? null : wellbeing.dataset.wellbeing;
      $$('[data-wellbeing]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.wellbeing === state.wellbeing)));
      $('#wellbeing-feedback').textContent = state.wellbeing ? 'Un pequeño paso elegido por ti. Puedes cambiarlo cuando quieras; no se guardará.' : 'Puedes cambiar de idea cuando quieras. Esta selección es demostrativa.';
    }
    if (event.target.closest('a[href^="#"]') && modal.open) closeModal();
  });
  $('#metric').addEventListener('change', event => { state.metric = event.target.value; renderTrend(); });
  document.addEventListener('change', event => { if(event.target.id==='recipient')changeRecipient(event.target.value); if(event.target.dataset.sharedMetric){const who=event.target.dataset.sharedMetric;state[who==='elena'?'familyMetric':'professionalMetric']=event.target.value;renderAll();} });
  window.addEventListener('hashchange', () => navigate());
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (!$('[data-screen="tendencias"]').hidden) renderTrend(); if (!$('[data-screen="profesional"]').hidden) renderSharedCharts(); }, 100); });
  // Las formas SVG decorativas nunca compiten con las etiquetas de los controles.
  $$('.icon, .brand-mark').forEach(svg => svg.setAttribute('aria-hidden', 'true'));
  engine.subscribe(current=>{state=current;renderAll();});
  let resumeOnShow=false;
  window.addEventListener('pagehide',()=>{resumeOnShow=state.clock.playing;engine.pause();});
  window.addEventListener('pageshow',event=>{if(event.persisted&&resumeOnShow)engine.play();});
  navigate(true);
  const beginAutomatic=()=>{if(data.simulation.autoplay)engine.play();};
  window.addEventListener('albaida:intro-complete',beginAutomatic,{once:true});
  if(document.getElementById('studio-intro').hidden)beginAutomatic();
})();
