import fs from 'node:fs';
import assert from 'node:assert/strict';
const pl=JSON.parse(fs.readFileSync(new URL('../src/locales/pl.json',import.meta.url)));
const en=JSON.parse(fs.readFileSync(new URL('../src/locales/en.json',import.meta.url)));
assert.deepEqual(Object.keys(pl).sort(),Object.keys(en).sort());
assert.ok(Object.values(en).every(value=>typeof value==='string' && value.length>0));
console.log(`Locale parity: ${Object.keys(pl).length} keys`);
