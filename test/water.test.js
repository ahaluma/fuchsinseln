import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, START, ready, water } from '../js/math.js';
import { mark } from '../js/practice.js';
import { apply, fresh, store } from '../js/store.js';
const each = f => { for (let l = 0; l <= MAX.water; l++) for (let i = 0; i < 2000; i++) f(l, water(l), i); }, val = ([a, b]) => a / b, same = (a, b) => Math.abs(a - b) < 1e-9;

test('im Rohr gibt es genau einen Strich, der zur Tafel passt', () => each((l, t) => {
  if (t.mode !== 'fill') return; const j = `${l} ${JSON.stringify(t)}`, [a, b] = t.terms, v = val(a) + (b ? (t.op === '+' ? 1 : -1) * val(b) : 0);
  assert.ok(Number.isInteger(t.need) && t.need >= 1 && t.need <= t.d && t.d <= 10, j); assert.ok(same(v, t.need / t.d), j); assert.ok(t.terms.every(([x, y]) => x > 0 && x <= y), j); assert.equal(!!b, l === 7 || l === 8, j);
}));
test('bei Karten und Fässern ist genau eine Wahl richtig', () => each((l, t) => {
  if (t.mode === 'fill') return; const j = `${l} ${JSON.stringify(t)}`; assert.equal(new Set(t.choices.map(String)).size, t.choices.length, j);
  if (t.mode === 'tanks') { const v = t.choices.map(val), m = Math.max(...v); assert.equal(v.length, 3); assert.equal(v.filter(x => m - x < .07).length, 1, j); assert.ok(same(val(t.tanks[2]), m) && t.choices.includes(t.tanks[2]) && m < 1, j); return; }
  assert.ok(t.choices.length >= 3, j);
  if (t.mode === 'rest') { assert.equal(t.choices.filter(c => same(val(c) + t.have / t.d, 1)).length, 1, j); assert.ok(t.choices.every(([a, d]) => a > 0 && a < d && d === t.d), j); }
  else { assert.equal(t.choices.filter(c => same(c, val(t.terms[0]) * t.n)).length, 1, j); assert.ok(t.n <= 100 && t.choices.every(c => Number.isInteger(c) && c > 0 && c <= t.n), j); }
}));
test('ab Stufe 3 gibt es mehr als sechs verschiedene Aufgaben', () => { for (let l = 0; l <= MAX.water; l++) { const n = new Set(Array.from({ length: 800 }, () => mark(water(l)))).size; assert.ok(n > (l < 2 ? 2 : 6), `${l} ${n}`); } });
test('das Wasserwerk kommt ab 7 oder nach Stufe 5 im Garten, und mit 12 bleibt Luft nach oben', () => {
  const P = fresh(0); assert.ok(!ready('water', P)); P.age = 6; assert.ok(!ready('water', P)); P.skills.garden.l = 4; assert.ok(ready('water', P)); P.skills.garden.l = 0; P.age = 7; assert.ok(ready('water', P)); assert.ok(START.water.at(-1) < MAX.water);
});
test('alte Spielstände bekommen das Wasserwerk passend zum Alter und behalten den Rest', () => {
  const old = fresh(0); old.age = 10; old.skills.market = { ...old.skills.market, l: 5, solved: 9 }; delete old.skills.water; apply({ slots: [old, {}, {}] }); assert.equal(store.slots[0].skills.water.l, START.water[6]); assert.deepEqual(store.slots[0].skills.market, old.skills.market);
});
