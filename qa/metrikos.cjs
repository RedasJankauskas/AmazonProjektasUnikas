const fs = require('node:fs');
const path = require('node:path');
const {Linter} = require('eslint');
const js = require('@eslint/js');
const sonar = require('eslint-plugin-sonarjs');
const globals = require('globals');
const escomplex = require('typhonjs-escomplex');
const groups = require('./files.cjs');
const lang = {ecmaVersion:2022,sourceType:'module',globals:globals.browser};
const cc = 'sonarjs/cyclomatic-complexity', cog = 'sonarjs/cognitive-complexity';
function measure(root,file) {
  const code = fs.readFileSync(path.join(root,file),'utf8');
  const lint = new Linter();
  const metrics = lint.verify(code,{languageOptions:lang,plugins:{sonarjs:sonar},
    rules:{[cc]:['warn',{threshold:0}],[cog]:['warn',999,'metric']}});
  if(metrics.some(m=>![cc,cog].includes(m.ruleId))) throw Error(JSON.stringify(metrics));
  const values = metrics.filter(m=>m.ruleId===cc).map(m=>JSON.parse(m.message).cost);
  const report = escomplex.analyzeModule(code,{newmi:true});
  const findings = lint.verify(code,{languageOptions:lang,rules:js.configs.recommended.rules});
  if (findings.some(m=>m.fatal)) throw Error(JSON.stringify(findings));
  return {file, CC:values.reduce((a,b)=>a+b,0), maxCC:Math.max(...values),
    Cog:Number(metrics.find(m=>m.ruleId===cog).message), MI:report.maintainability,
    fanOut:new Set(report.dependencies.map(d=>d.path)).size, ESLint:findings.length};
}
if(!process.argv[2]) throw Error('Nurodyk projekto aplanką.');
const root = path.resolve(process.argv[2]);
for (const [area,files] of Object.entries(groups(root))) {
  const rows = files.map(file=>measure(root,file));
  const sum = key => rows.reduce((v,r)=>v+r[key],0);
  console.log(area); console.table(rows);
  console.log('Visa sritis: CC',sum('CC'),'maxCC',Math.max(...rows.map(r=>r.maxCC)),
    'Cog',sum('Cog'),'ESLint',sum('ESLint'));
}
