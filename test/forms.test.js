import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX } from '../js/math.js';
import { texts } from '../js/i18n.js';
import { cut, extent, fills, outline, pattern, patternWays, readings, shapes } from '../js/forms.js';
import { mark } from '../js/practice.js';
const each = (kind, n, f) => { for (let l = 0; l <= MAX[kind]; l++) for (let i = 0; i < n; i++) f(l); };

test('jedes Muster hat genau eine Lösung, und die liegt zur Auswahl', () => each('pattern', 1500, l => {
  const t = pattern(l), j = `${l} ${JSON.stringify(t)}`, ways = patternWays(t); assert.equal(ways.length, 1, j); assert.deepEqual(ways[0], t.seq, j);
  const left = [...t.choices]; for (const i of t.missing) { const k = left.indexOf(t.seq[i]); assert.ok(k >= 0, j); left.splice(k, 1); }
  assert.ok(left.length >= 1 && left.every(v => !t.missing.some(i => t.seq[i] === v)), j); assert.ok(!t.missing.includes(0) && t.seq.length <= 7, j);
  if (l < 7) assert.ok(t.seq.every(v => v % 11 === 0), j);
}));
test('kein Muster hat eine zweite Antwort, die sich gut begründen lässt', () => {
  assert.equal(readings({ seq: [33, 33, 44, 33, 33, 44, 33], missing: [1, 2], choices: [33, 44, 0] }).length, 2); assert.equal(readings({ seq: [22, 44, 22, 44, 22, 44], missing: [3], choices: [44, 0] }).length, 1);
  each('pattern', 1500, l => { const t = pattern(l), ways = readings(t); assert.equal(ways.length, 1, JSON.stringify(t)); assert.deepEqual(ways[0], t.missing.map(i => t.seq[i])); });
});
test('auf den ersten Stufen ist genau ein Stein richtig und nur einer oder zwei sind falsch', () => { for (let i = 0; i < 300; i++) { assert.equal(pattern(0).choices.length, 2); assert.equal(pattern(0).missing[0], 5); assert.equal(shapes(0).choices.length, 2); } });
test('einzelne Formen: genau ein Stein passt', () => { for (let l = 0; l < 4; l++) for (let i = 0; i < 800; i++) { const t = shapes(l); assert.equal(t.choices.filter(c => c.form === t.form).length, 1); assert.equal(new Set(t.choices.map(c => c.form)).size, t.choices.length); assert.ok(l === 3 ? t.choices.every(c => c.turn > 0) : t.choices.every(c => !c.turn)); } });
test('zusammengesetzte Formen: nur die richtigen Steine füllen das Loch, und es bleibt ein ganzer Umriss', () => {
  for (let l = 4; l <= MAX.shapes; l++) for (let i = 0; i < 400; i++) {
    const t = shapes(l), j = `${l} ${JSON.stringify(t)}`, ways = fills(t.hole, t.choices), parts = l < 6 ? 2 : 3, { w, h } = extent(t.hole);
    assert.ok(ways.length > 0 && outline(t.hole), j); assert.equal(new Set(ways.map(q => q.map(u => u.i).sort().join())).size, 1, j); assert.ok(ways.every(q => q.length === parts), j); assert.ok(w <= 4 && h <= 3, j); assert.ok(t.choices.length > parts);
    for (const p of t.choices) assert.ok(outline(p), j); const rest = ways[0].reduce((a, u) => cut(a, t.choices[u.i], u.dx, u.dy), t.hole); assert.equal(rest.length, 0, j);
  }
});
test('Umriss: Quadrat hat vier Ecken, Flächen mit nur einer gemeinsamen Ecke gelten nicht', () => {
  assert.equal(outline([[0, 0, 15]]).length, 4); assert.equal(outline([[0, 0, 15], [1, 0, 15]]).length, 4); assert.equal(outline([[0, 0, 12]]).length, 3); assert.equal(outline([[0, 0, 15], [1, 1, 15]]), null); assert.equal(outline([[0, 0, 15], [2, 0, 15]]), null);
});
test('ab der zweiten Stufe gibt es mehr als sechs verschiedene Aufgaben', () => { for (const [k, make] of [['pattern', pattern], ['shapes', shapes]]) for (let l = 1; l <= MAX[k]; l++) { const seen = new Set(Array.from({ length: 300 }, () => mark(make(l)))); assert.ok(seen.size > 6, `${k} ${l} ${seen.size}`); } });
test('jede Stufe hat in jeder Sprache einen Namen', () => { for (const l in texts) for (const k in MAX) { assert.ok(texts[l].where[k], `${l} ${k}`); assert.equal(texts[l][k].length, MAX[k] + 1, `${l} ${k}`); } });
