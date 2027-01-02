import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLE, MAX } from '../js/math.js';
import { MAKE, RIGHT, fits } from '../js/isletasks.js';
import { cellAt, iso } from '../js/blocks.js';

const each = (kind, f) => { for (let l = 0; l <= MAX[kind]; l++) for (let i = 0; i < 1500; i++) f(MAKE[kind](l), l); }, sum = a => a.reduce((x, v) => x + v, 0);
test('jede Inselaufgabe hat eine Lösung, die der Prüfer annimmt', () => { assert.deepEqual(Object.keys(MAKE), ISLE); for (const k of ISLE) each(k, (t, l) => assert.ok(RIGHT[k](t, t.sol), `${k} ${l}`)); });
test('unter drei Karten stimmt genau eine, und alle sind verschieden', () => { for (const k of ['glance', 'birds', 'knock', 'more', 'views']) each(k, (t, l) => { assert.equal(t.choices.length, 3, `${k} ${l}`); assert.equal(new Set(t.choices.map(String)).size, 3); assert.equal(t.choices.filter(c => RIGHT[k](t, c)).length, 1, `${k} ${l} ${JSON.stringify(t)}`); }); });
test('Zahlen bleiben im Rahmen der Stufe', () => {
  const top = { glance: [3, 5, 6, 9, 19], birds: [4, 7, 9, 12, 15], knock: [3, 5, 7, 10, 11] }; for (const k in top) each(k, (t, l) => assert.ok(t.sol >= 1 && t.sol <= top[k][l], `${k} ${l} ${t.sol}`));
  each('birds', t => { let n = t.start; for (const d of t.steps) { n += d; assert.ok(n >= 1 && n <= 15); } }); each('more', t => { for (const a of [t.left, t.right]) assert.ok(a.every(v => v >= 1) && sum(a) <= 11); });
});
test('beim Sortieren passt jedes Ding in genau einen Korb, und kein Korb bleibt leer', () => each('sort', (t, l) => { for (const d of t.items) assert.equal(t.baskets.filter(b => fits(b, d)).length, 1, `${l}`); assert.equal(new Set(t.sol).size, t.baskets.length); assert.ok(!RIGHT.sort(t, t.sol.map(i => (i + 1) % t.baskets.length))); }));
test('im Bild des Würfelhauses ist kein Turm verdeckt, und falsche Farben oder Höhen zählen nicht', () => each('cubes', (t, l) => {
  for (let y = 0; y < t.d; y++) for (let x = 0; x < t.w; x++) { const n = t.h[y][x]; assert.ok(n <= t.top && (!y || n <= t.h[y - 1][x]) && (!x || n <= t.h[y][x - 1])); const [X, Y] = iso(x, y, n, t.w, t.d, 40); assert.deepEqual(cellAt(t.h, 40, X, Y), [x, y], `${l}`); }
  const a = t.sol.map(r => r.map(c => [...c])); a[0][0].pop(); assert.ok(!RIGHT.cubes(t, a)); const b = t.sol.map(r => r.map(c => c.map(() => 0))); assert.equal(RIGHT.cubes(t, b), t.cols < 2);
}));
