/* Ejecuta la suite existente y guarda evidencia nueva junto a esta revisión. */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const projectRoot = path.resolve(__dirname, '../../..');
process.chdir(projectRoot);
const filename = path.join(projectRoot, 'tests/browser.cjs');
const source = fs.readFileSync(filename, 'utf8')
  .replace("path.resolve('docs/screenshots')", "path.resolve('docs/revision-flujos/evidencias/capturas')")
  .replace("'docs/browser-results.json'", "'docs/revision-flujos/evidencias/browser-results.json'")
  .replace("'test-results/overflow.png'", "'docs/revision-flujos/evidencias/overflow.png'");
const runner = new Module(filename, module);
runner.filename = filename;
runner.paths = Module._nodeModulePaths(path.dirname(filename));
runner._compile(source, filename);
