import test from 'node:test';
import assert from 'node:assert/strict';
import { placesOf } from '../js/parents.js';
import { MAX } from '../js/math.js';
import { store } from '../js/store.js';
import { digits, texts } from '../js/i18n.js';
test('alle Sprachen haben dieselben Texte und für jede Stufe einen Namen', () => {
  for (const l of ['en', 'ne']) { assert.deepEqual(Object.keys(texts[l]), Object.keys(texts.de)); for (const k in texts.de) assert.equal(typeof texts[l][k], typeof texts.de[k]); }
  for (const l in texts) for (const k in MAX) assert.equal(texts[l][k].length, MAX[k] + 1, `${l} ${k}`);
});
test('jede Aufgabe nennt im Elternbereich mindestens einen Ort, und jeder Text der Anleitung ist übersetzt', () => {
  for (const k in MAX) { const p = placesOf(k); assert.ok(p.length, k); for (const l in texts) assert.ok(p.every(q => texts[l].places[q]), `${l} ${k}`); }
  for (const l in texts) { assert.equal(texts[l].guideText.length, texts.de.guideText.length); assert.ok(texts[l].guideText.every(([h, p]) => h && p)); }
});
test('Ziffern folgen der Sprache, die eigene Wahl gewinnt', () => {
  store.lang = 'ne'; assert.equal(digits(1047), '१०४७'); store.digits = 'latin'; assert.equal(digits(1047), '1047');
  store.lang = 'de'; store.digits = null; assert.equal(digits(25), '25'); store.digits = 'deva'; assert.equal(digits(25), '२५');
});
