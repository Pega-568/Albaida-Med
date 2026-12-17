const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');

(async()=>{
  const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chromium'});
  const result={date:new Date().toISOString(),case:'Salida del documento durante la introducción',errors:[]};
  try{
    const context=await browser.newContext({reducedMotion:'no-preference'});
    const page=await context.newPage();
    page.on('pageerror',error=>result.errors.push(error.message));
    await page.clock.install({time:new Date('2026-12-16T12:00:00Z')});
    await page.clock.pauseAt(new Date('2026-12-16T12:00:01Z'));
    await page.addInitScript(()=>{window.completed=0;addEventListener('albaida:intro-complete',()=>window.completed++);});
    await page.goto((process.env.DEMO_URL||'http://127.0.0.1:4173/dist/')+'#inicio');
    assert.equal(await page.locator('#studio-intro').isVisible(),true);
    await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
    assert.equal(await page.locator('#studio-intro').isHidden(),true);
    assert.equal(await page.locator('.app-shell').evaluate(element=>element.inert),false);
    await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    await page.clock.runFor(10000);
    assert.equal(await page.evaluate(()=>completed),1);
    await page.getByRole('button',{name:'Siguiente evento',exact:true}).click();
    assert.match(await page.locator('#simulation-state').innerText(),/3 de 12/);
    assert.deepEqual(result.errors,[]);
    result.status='passed';
    result.scope='Eventos de ciclo de vida despachados; no certifica restauración nativa de caché en otros navegadores.';
    console.log('OK: salida y retorno durante la apertura no dejan una capa inerte ni cierres duplicados.');
  }catch(error){result.status='failed';result.error=error.stack;throw error;}
  finally{await fs.writeFile('docs/identidad-albaida/intro-lifecycle-results.json',JSON.stringify(result,null,2));await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
