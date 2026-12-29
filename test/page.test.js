import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const js = readdirSync(new URL('../js/', import.meta.url)).map(f => 'js/' + f).sort();

test('index.html lädt alle Dateien aus js/ vor, sw.js speichert sie', () => {
  assert.deepEqual([...read('index.html').matchAll(/rel="modulepreload" href="(.*?)"/g)].map(m => m[1]).sort(), js);
  assert.deepEqual([...read('sw.js').matchAll(/'(js\/.*?)'/g)].map(m => m[1]).sort(), js);
});
