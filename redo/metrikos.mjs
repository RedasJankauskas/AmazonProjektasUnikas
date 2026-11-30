// Tik dviejų šiame darbe tiriamų funkcijų šaltinio teksto analizė.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const targets = [
  ['data/products.js', 'getProduct'],
  ['data/deliveryOptions.js', 'getDeliveryOption']
];
const rows = [];
for (const [path, name] of targets) {
  execFileSync(process.execPath, ['--check', path]);
  const source = readFileSync(path, 'utf8');
  // Abi eksportuotos funkcijos baigiasi atskiru, nuo eilutės pradžios rašomu }.
  const start = source.indexOf('export function ' + name + '(');
  const end = source.indexOf('\n}', start);
  if (start < 0 || end < 0) throw Error('Nerasta funkcija ' + name);
  const body = source.slice(start, end + 2);
  const count = pattern => [...body.matchAll(pattern)].length;
  rows.push({
    funkcija: name,
    netuscios_eilutes: body.split(/\r?\n/).filter(line => line.trim()).length,
    if_salygos: count(/\bif\s*\(/g),
    let_kintamieji: count(/\blet\s+/g),
    forEach_paieskos: count(/\.forEach\s*\(/g)
  });
}
console.table(rows);
console.log('Abiejų failų sintaksė patikrinta.');
