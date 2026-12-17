/* Pruebas del sitio exportado y de sus recorridos reales. Ver README.md. */
const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL || 'chromium'});
  const context = await browser.newContext({locale:'es-CO',reducedMotion:'reduce'});
  const page = await context.newPage();
  const results = {date:new Date().toISOString(),scope:process.argv.includes('--interactions')?'interactions':'complete',browser:await browser.version(),layouts:[],accessibility:[],interactions:[],errors:[],failures:[]};
  page.on('pageerror',e=>results.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') results.errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)results.failures.push(`${r.status()} ${r.url()}`);});
  page.on('requestfailed',r=>results.failures.push(`${r.url()} · ${r.failure()?.errorText}`));
  const output=path.resolve('docs/screenshots');
  await fs.mkdir(output,{recursive:true});
  const base=process.env.DEMO_URL || 'http://127.0.0.1:4173/dist/';
  const routes=['bienvenida','inicio','salud','registros','tendencias','comprender','bienestar','controles','circulo','familia','familia/ana','profesional','informe','perfil','preferencias','perfil?vista=family','preferencias?vista=family','perfil?vista=professional','preferencias?vista=professional','accesos?vista=family','accesos?vista=professional'];
  const sizes=[[320,568],[360,800],[390,844],[430,932],[768,1024],[1440,900]];
  const current=()=>page.locator('.screen:visible');
  async function ready() {
    await page.waitForFunction(()=> {
      const path=location.hash.slice(1).split('?')[0];
      const expected=path.startsWith('familia/')?'familiar':path;
      return document.querySelector('.screen:not([hidden])')?.dataset.screen===expected;
    });
  }
  async function arrived(pattern) {await page.waitForURL(pattern);await ready();}
  async function go(route,reload=true) {
    if(reload) {await page.goto('about:blank');await page.goto(`${base}#${route}`);await page.waitForLoadState('networkidle');}
    else {await page.evaluate(r=>{location.hash=r;},route);await page.waitForFunction(r=>location.hash===`#${r}`,route);}
    await ready();await current().locator('h1').waitFor();if(await page.locator('[data-action="simulation-pause"]').isEnabled())await page.locator('[data-action="simulation-pause"]').click();
    await page.waitForTimeout(30);
  }
  async function layout(route,width,mode='normal') {
    const box=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    if(box.scroll>box.width+1) {
      console.log(await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>document.documentElement.clientWidth+1).map(e=>({tag:e.tagName,class:e.className,right:e.getBoundingClientRect().right}))));
      await page.screenshot({path:'test-results/overflow.png',fullPage:true});
    }
    assert(box.scroll<=box.width+1,`Desbordamiento ${route}, ${width}px, ${mode}: ${box.scroll}`);
    assert.equal(await current().count(),1);
    results.layouts.push({route,width,mode,overflow:false});
  }
  async function axe(label) {
    const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    results.accessibility.push({label,violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  }
  async function editor(who='elena') {
    await go('circulo',false);
    await page.getByRole('button',{name:'Elegir qué comparto',exact:true}).click();
    await page.locator('#recipient').selectOption(who);
  }
  async function savePermissions() {
    await page.locator('#consent').check();
    await page.getByRole('button',{name:/^Confirmar permisos para /}).click();
    assert.equal(await page.locator('dialog[open]').count(),0);
  }
  try {
    for(const [width,height] of (process.argv.includes('--interactions') ? [] : sizes)) {
      await page.setViewportSize({width,height});
      for(const route of routes) {
        await go(route);await layout(route,width);
        if([390,1440].includes(width))await axe(`${route} · ${width}px`);
        if((route==='inicio') || ([390,1440].includes(width)&&['bienvenida','circulo','familia','profesional','tendencias','comprender'].includes(route)))await page.screenshot({path:path.join(output,`${route}-${width}.png`),fullPage:true});
        const broken=await current().locator('a[href^="#"]').evaluateAll(links=>links.map(a=>a.getAttribute('href').slice(1).split('?')[0].split('/')[0]).filter(route=>!document.querySelector(`[data-screen="${route}"]`)));
        assert.deepEqual(broken,[],`Enlaces inválidos en ${route}`);
      }
    }
    if(!process.argv.includes('--interactions'))results.interactions.push('126 combinaciones de pantalla y resolución, enlaces internos y carga directa');
    await page.setViewportSize({width:390,height:844});
    await go('inicio');
    await current().locator('[data-record="pressure"]').click();
    assert.match(await page.getByRole('dialog').innerText(),/118\/76/);
    await axe('detalle de registro');
    await page.getByRole('link',{name:'Ver su evolución'}).click();
    await arrived('**/#tendencias');
    assert.equal(await page.locator('#metric').inputValue(),'pressure');
    await page.getByRole('button',{name:'30 días',exact:true}).click();
    assert.equal(await page.locator('[data-period="month"]').getAttribute('aria-pressed'),'true');
    await page.locator('#metric').selectOption('sleep');
    assert.match(await page.locator('#chart-value').innerText(),/7 h 20/);
    await current().locator('.chart-data summary').click();
    assert.equal(await page.locator('#chart-table tbody tr').count(),11);
    await page.getByRole('button',{name:'90 días',exact:true}).click();
    assert.match(await page.locator('#chart-period-caption').innerText(),/16.*sept/);
    results.interactions.push('Detalles, indicadores, tabla y períodos de 7/30/90 días');

    await editor();
    await page.screenshot({path:path.join(output,'consentimiento-390.png'),fullPage:true});
    await axe('editor de consentimiento');
    await page.getByRole('button',{name:/^Confirmar permisos para /}).click();
    assert.equal(await page.locator('#consent-error').isVisible(),true);
    await page.getByRole('switch',{name:'Compartir tiempo de descanso'}).click();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'Elegir qué comparto');
    await editor();
    assert.equal(await page.getByRole('switch',{name:'Compartir tiempo de descanso'}).getAttribute('aria-checked'),'false');
    await page.getByRole('button',{name:'Revocar todo para esta persona'}).click();
    await savePermissions();
    await go('familia/ana',false);
    assert.match(await current().innerText(),/Sin información compartida/);
    assert.doesNotMatch(await current().innerText(),/118\/76|72 lpm|18 dic/);
    await go('profesional',false);
    if(await page.getByRole('button',{name:'Revisar a Ana',exact:true}).isVisible())await page.getByRole('button',{name:'Revisar a Ana',exact:true}).click();
    assert.match(await current().innerText(),/118\/76/);
    await editor('elena');
    await page.getByRole('switch',{name:'Compartir tiempo de descanso'}).click();
    await savePermissions();
    await go('familia/ana',false);
    assert.match(await current().innerText(),/7 h 20/);
    assert.doesNotMatch(await current().innerText(),/118\/76/);
    await editor('isabel');
    await page.getByRole('button',{name:'Revocar todo para esta persona'}).click();
    await savePermissions();
    await go('profesional',false);
    if(await page.getByRole('button',{name:'Revisar a Ana',exact:true}).isVisible())await page.getByRole('button',{name:'Revisar a Ana',exact:true}).click();
    assert.equal(await page.locator('#professional-chart').count(),0);
    assert.doesNotMatch(await current().innerText(),/118\/76|72 lpm/);
    await go('informe',false);
    assert.match(await current().innerText(),/Sin información compartida/);
    await go('familia/ana',false);
    assert.match(await current().innerText(),/7 h 20/);
    await page.getByRole('button',{name:'Un mensaje para Ana'}).click();
    await page.getByRole('button',{name:'Estoy aquí para ti. ¿Conversamos un rato?'}).click();
    await page.getByRole('button',{name:'Confirmar acompañamiento',exact:true}).click();
    assert.match(await page.locator('#toast').innerText(),/no se ha enviado/);
    await page.reload();
    assert.match(await current().innerText(),/118\/76/);
    assert.doesNotMatch(await current().innerText(),/7 h 20/);
    results.interactions.push('Consentimiento obligatorio, cancelar sin guardar, revocar, compartir, aislamiento por destinatario, recarga y mensaje simulado');

    await go('familia');
    await page.locator('.main-nav [data-nav="profile"]').click();
    await arrived('**/#perfil?vista=family');
    assert.match(await current().innerText(),/Elena Mendoza/);
    await page.getByRole('link',{name:'Tu experiencia Tamaño de texto, contraste y opciones de accesibilidad.'}).click();
    await arrived('**/#preferencias?vista=family');
    await page.reload();
    assert.match(await page.locator('#perspective-label').innerText(),/Familiar/);
    await page.getByRole('button',{name:/Cambiar perspectiva/}).click();
    await axe('selector de perspectivas');
    await page.getByRole('dialog').getByRole('link',{name:'Acompañamiento profesional Dar continuidad a una historia.'}).click();
    await arrived('**/#preferencias?vista=professional');
    await page.goBack();
    await arrived('**/#preferencias?vista=family');
    await go('inicio');
    await page.getByRole('link',{name:'Ver mi evolución',exact:true}).click();
    await arrived('**/#tendencias');
    await page.goBack();
    await arrived('**/#inicio');
    results.interactions.push('Cambio de perspectiva conservando preferencias, recarga y Atrás del navegador');

    await go('bienvenida');
    await page.getByRole('button',{name:'Iniciar recorrido · 1 minuto',exact:true}).click();
    for(const route of ['inicio','tendencias','comprender','circulo','familia','profesional']) {
      await arrived(`**/#${route}`);
      assert.equal(await page.locator('#tour-panel').isVisible(),true);
      await axe(`recorrido · ${route}`);
      await page.locator('#tour-panel').getByRole('button',{name:/Continuar|Finalizar recorrido/}).click();
    }
    assert.equal(await page.locator('#tour-panel').isVisible(),false);
    await go('bienvenida');
    await page.getByRole('button',{name:'Modo exposición · 3 escenas'}).click();
    await arrived('**/#inicio');
    await page.locator('#tour-panel').getByRole('button',{name:'Continuar'}).click();
    await arrived('**/#circulo');
    await page.getByRole('button',{name:'Anterior',exact:true}).click();
    await arrived('**/#inicio');
    await page.getByRole('button',{name:'Salir del recorrido'}).click();
    assert.equal(await page.locator('#tour-panel').isVisible(),false);
    results.interactions.push('Recorrido guiado completo, exposición, Anterior y salida a exploración libre');

    await go('bienestar');await page.locator('[data-wellbeing="pausa"]').click();
    assert.equal(await page.locator('[data-wellbeing="pausa"]').getAttribute('aria-pressed'),'true');
    await go('preferencias',false);
    for(const name of ['Texto más grande','Contraste reforzado','Menos movimiento','Una vista más sencilla'])await page.getByRole('switch',{name,exact:true}).click();
    for(const [width,height] of [[320,568],[768,1024],[1440,900]]) {
      await page.setViewportSize({width,height});
      for(const route of routes) {await go(route,false);await layout(route,width,'preferencias ampliadas');}
    }
    await go('perfil',false);
    await page.getByRole('button',{name:/Reiniciar demostración/}).click();
    await axe('confirmación de reinicio');
    await page.getByRole('button',{name:'Sí, reiniciar demostración'}).click();
    await arrived('**/#bienvenida');
    assert.equal(await page.locator('body').getAttribute('class'),null);
    await go('bienestar',false);
    assert.equal(await page.locator('[data-wellbeing="pausa"]').getAttribute('aria-pressed'),'false');
    await go('tendencias',false);
    assert.equal(await page.locator('#metric').inputValue(),'pulse');
    assert.equal(await page.locator('[data-period="week"]').getAttribute('aria-pressed'),'true');
    await editor();assert.equal(await page.getByRole('switch',{name:'Compartir presión arterial'}).getAttribute('aria-checked'),'true');
    await page.keyboard.press('Escape');
    results.interactions.push('Preferencias en todas las pantallas y reinicio completo de la experiencia');

    for(const [width,height] of [[320,568],[768,1024],[1440,900]]) {
      await page.setViewportSize({width,height});
      for(const route of routes) {
        await go(route);await page.addStyleTag({content:'html {font-size:200% !important}'});await layout(route,width,'texto al 200%');
      }
    }
    await go('inicio');
    await page.locator('body').evaluate(body=>{body.tabIndex=-1;body.focus();body.removeAttribute('tabindex');});
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.skip-link').evaluate(el=>el===document.activeElement),true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#main').evaluate(el=>el===document.activeElement),true);
    assert.match(page.url(),/#inicio$/);
    await page.getByRole('button',{name:/Cambiar perspectiva/}).click();
    for(let i=0;i<12;i++){await page.keyboard.press('Tab');assert(await page.evaluate(()=>!!document.activeElement.closest('dialog')));}
    await page.keyboard.press('Escape');
    assert(await page.locator('.perspective-button').evaluate(el=>el===document.activeElement));
    results.interactions.push('Texto 200%, salto al contenido, foco atrapado en diálogo, Escape y retorno del foco');

    const stored=await page.evaluate(async()=>({local:localStorage.length,session:sessionStorage.length,databases:(await indexedDB.databases()).length}));
    assert.deepEqual(stored,{local:0,session:0,databases:0});assert.equal((await context.cookies()).length,0);
    results.storage=stored;
    await page.goto('http://127.0.0.1:8000/#inicio');await page.getByRole('heading',{name:'Hola, Ana.'}).waitFor();await page.waitForLoadState('networkidle');
    await page.goto(pathToFileURL(path.resolve('dist/index.html')).href+'#inicio');
    await page.waitForLoadState('networkidle');
    await page.getByRole('link',{name:'Ver mi evolución',exact:true}).click();await page.locator('#trend-chart svg').waitFor();
    await context.setOffline(true);
    await page.getByRole('button',{name:'30 días',exact:true}).click();
    await page.getByRole('button',{name:/Cambiar perspectiva/}).click();
    await page.getByRole('dialog').getByRole('link',{name:'Mi familia Acompañar, con respeto y cercanía.'}).click();
    await page.getByRole('heading',{name:'Cerca, a su manera.'}).waitFor();
    await context.setOffline(false);
    await go('no-existe');assert.match(page.url(),/#bienvenida$/);
    await go('familia/no-existe');assert.match(page.url(),/#familia$/);
    results.interactions.push('Sin almacenamiento, Django, archivo local sin servidor, navegación sin conexión y rutas inexistentes');
    assert.deepEqual(results.errors,[],'Errores de consola');assert.deepEqual(results.failures,[],'Recursos fallidos');
    const violations=results.accessibility.filter(r=>r.violations.length);
    assert.deepEqual(violations,[],'Incidencias axe: ver docs/browser-results.json');
    console.log(`OK: ${results.layouts.length} revisiones de diseño, ${results.accessibility.length} auditorías axe y ${results.interactions.length} grupos de interacciones.`);
  } finally {
    await fs.writeFile('docs/browser-results.json',JSON.stringify(results,null,2));await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
