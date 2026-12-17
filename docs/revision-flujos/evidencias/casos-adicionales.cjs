/* Diagnóstico de revisión: no modifica las fuentes ni los resultados históricos. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const base = process.env.DEMO_URL || 'http://127.0.0.1:4173/dist/';

(async () => {
  const browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL || 'chromium' });
  const context = await browser.newContext({ locale: 'es-CO' });
  const page = await context.newPage();
  const results = { date: new Date().toISOString(), browser: browser.version(), cases: [] };
  const screen = () => page.locator('.screen:visible');
  async function go(fragment) {
    await page.goto(base + '#' + fragment);
    await screen().locator('h1').waitFor();
  }
  async function observe(id, description, run) {
    results.cases.push({ id, description, evidence: await run() });
  }
  try {
    await observe('C01', 'Solo la raíz HTTP es una vista Django; las pantallas usan fragmentos.', async () => {
      const root = await context.request.get('http://127.0.0.1:8000/');
      const pathRoute = await context.request.get('http://127.0.0.1:8000/tendencias/');
      assert.equal(root.status(), 200);
      assert.equal(pathRoute.status(), 404);
      return { root: root.status(), pathRoute: pathRoute.status() };
    });
    await observe('C02', 'Accesos sin vista o con vista personal redirige a familiar.', async () => {
      const observed = [];
      for (const route of ['accesos', 'accesos?vista=personal', 'accesos?vista=invalida']) {
        await go(route);
        await page.waitForURL('**/#accesos?vista=family');
        observed.push({ input: route, hash: await page.evaluate(() => location.hash) });
      }
      return observed;
    });
    await observe('C03', 'La ruta específica prevalece sobre una vista incompatible.', async () => {
      const observed = [];
      for (const [route, label] of [['inicio?vista=family', 'Personal'], ['familia/ana?vista=professional', 'Familiar'], ['informe?vista=family', 'Profesional']]) {
        await go(route);
        const mode = await page.locator('#perspective-label').innerText();
        assert(mode.includes(label));
        observed.push({ input: route, mode });
      }
      return observed;
    });
    await observe('C04', 'El alias familiar abre Ana; los segmentos sobrantes no se rechazan.', async () => {
      const observed = [];
      for (const route of ['familiar', 'inicio/sobrante', 'familia/ana/sobrante']) {
        await go(route);
        observed.push({ input: route, screen: await screen().getAttribute('data-screen') });
      }
      assert.deepEqual(observed.map(x => x.screen), ['familiar', 'inicio', 'familiar']);
      return observed;
    });
    await observe('C05', 'Cambiar de destinatario conserva borradores, pero Confirmar guarda solo el visible.', async () => {
      await go('circulo');
      await page.reload();
      await page.getByRole('button', { name: 'Elegir qué comparto', exact: true }).click();
      await page.getByRole('switch', { name: 'Compartir tiempo de descanso' }).click();
      await page.locator('#recipient').selectOption('isabel');
      await page.getByRole('switch', { name: 'Compartir tiempo de descanso' }).click();
      await page.locator('#consent').check();
      await page.getByRole('button', { name: 'Confirmar permisos', exact: true }).click();
      await go('familia/ana');
      assert.doesNotMatch(await screen().innerText(), /7 h 20/);
      await go('informe');
      assert.match(await screen().innerText(), /7 h 20/);
      return { elenaSleepApplied: false, isabelSleepApplied: true };
    });
    await observe('C06', 'La revocación filtra categorías; identidad e historia conceptual permanecen.', async () => {
      await go('circulo');
      await page.getByRole('button', { name: 'Elegir qué comparto', exact: true }).click();
      await page.locator('#recipient').selectOption('isabel');
      await page.getByRole('button', { name: 'Revocar todo para esta persona' }).click();
      await page.locator('#consent').check();
      await page.getByRole('button', { name: 'Confirmar permisos', exact: true }).click();
      await go('profesional');
      const text = await screen().innerText();
      assert.match(text, /Sin información compartida/);
      assert.match(text, /Ana Mendoza/);
      assert.doesNotMatch(text, /118\/76|72 lpm|7 h 20/);
      assert.equal(await page.locator('#professional-chart').count(), 0);
      return { filteredValues: true, identityVisible: true, conceptualHistoryPresent: await page.locator('.shared-history').count() === 1 };
    });
    await observe('C07', 'El recorrido permite continuar sin completar el consentimiento y se pierde al recargar.', async () => {
      await go('bienvenida');
      await page.getByRole('button', { name: 'Modo exposición · 3 escenas' }).click();
      await page.locator('#tour-panel').getByRole('button', { name: 'Continuar' }).click();
      await page.waitForURL('**/#circulo');
      await page.locator('#tour-panel').getByRole('button', { name: 'Continuar' }).click();
      await page.waitForURL('**/#profesional');
      await page.reload();
      assert.equal(await page.locator('#tour-panel').isVisible(), false);
      return { consentRequiredToAdvance: false, tourAfterReload: false };
    });
    await observe('C08', 'El selector desde Accesos abre el inicio de la perspectiva elegida.', async () => {
      await go('accesos?vista=professional');
      await page.getByRole('button', { name: /Cambiar perspectiva:/ }).click();
      await page.getByRole('dialog').getByRole('link', { name: 'Mi familia Acompañar, con respeto y cercanía.' }).click();
      await page.waitForURL('**/#familia');
      return { selected: 'family', destination: await page.evaluate(() => location.hash) };
    });
    await observe('C09', 'Sin JavaScript se muestra bienvenida y el aviso, sin activar otras pantallas.', async () => {
      const noJsContext = await browser.newContext({ javaScriptEnabled: false });
      try {
        const noJsPage = await noJsContext.newPage();
        await noJsPage.goto(base + '#inicio');
        assert.equal(await noJsPage.locator('[data-screen="inicio"]').isVisible(), false);
        assert.equal(await noJsPage.locator('noscript').isVisible(), true);
        return { requested: '#inicio', visible: 'bienvenida', noticeVisible: true };
      } finally { await noJsContext.close(); }
    });
    results.status = 'passed';
    console.log(`OK: ${results.cases.length} casos adicionales documentados.`);
  } catch (error) {
    results.status = 'failed'; results.error = error.stack;
    throw error;
  } finally {
    await fs.writeFile(path.join(__dirname, 'casos-adicionales.json'), JSON.stringify(results, null, 2) + '\n');
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
