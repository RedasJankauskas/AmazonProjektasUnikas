const fs = require('node:fs');
const path = require('node:path');
const { Linter } = require('eslint');
const js = require('@eslint/js');
const sonarjs = require('eslint-plugin-sonarjs');
const globals = require('globals');
const escomplex = require('typhonjs-escomplex');

const linter = new Linter();
const languageOptions = { ecmaVersion: 2022, sourceType: 'module', globals: globals.browser };
const cc = 'sonarjs/cyclomatic-complexity';
const cog = 'sonarjs/cognitive-complexity';

function measure(root, filename) {
  const source = fs.readFileSync(path.join(root, 'data', filename), 'utf8');
  // Nulinis slenkstis leidžia gauti kiekvienos funkcijos balą.
  // Šių diagnostinių pranešimų neįtraukiame į kokybės radinius.
  const metrics = linter.verify(source, {
    languageOptions, plugins: { sonarjs },
    rules: { [cc]: ['warn', { threshold: 0 }], [cog]: ['warn', 999, 'metric'] }
  });
  const errors = metrics.filter(m => ![cc, cog].includes(m.ruleId));
  if (errors.length) throw Error(errors.map(m => m.message).join('\n'));
  const cyclomatic = metrics.filter(m => m.ruleId === cc)
    .reduce((sum, m) => sum + JSON.parse(m.message).cost, 0);
  const cognitive = Number(metrics.find(m => m.ruleId === cog).message);
  const mod = escomplex.analyzeModule(source, { newmi: true });
  const imports = new Set(mod.dependencies.filter(dep => dep.type === 'esm').map(dep => dep.path));
  const findings = linter.verify(source, { languageOptions, rules: js.configs.recommended.rules });
  if (findings.some(m => m.fatal)) throw Error('Failo nepavyko išanalizuoti: ' + filename);
  for (const m of findings) console.log(filename, m.line, m.ruleId, m.message);
  return { failas: filename, ciklomatinis: cyclomatic, kognityvinis: cognitive,
    MI: mod.maintainability, fanOut: imports.size, ESLint: findings.length };
}

const roots = process.argv.slice(2);
if (!roots.length) roots.push('versijos/pries', 'versijos/po');
for (const root of roots) {
  console.log('\nAnalizuojama: ' + root);
  console.table(['products.js','deliveryOptions.js'].map(file => measure(root, file)));
}
