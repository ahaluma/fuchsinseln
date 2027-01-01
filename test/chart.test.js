import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, START, chart, ready } from '../js/math.js';
import { GROUPS } from '../js/next.js';
import { mark } from '../js/practice.js';
import { apply, fresh, store } from '../js/store.js';
const each = f => { for (let l = 0; l <= MAX.chart; l++) for (let i = 0; i < 2000; i++) { const t = chart(l); f(l, t, `${l} ${JSON.stringify(t)}`); } }, sum = a => a.reduce((x, y) => x + y, 0);

test('jede Säule passt in ganzen Kästchen ins Bild, und das Kind hat etwas zu tun', () => each((l, t, j) => {
  assert.equal(t.cols.length, 3); assert.ok(t.cols.some(c => c.open), j); for (const c of t.cols) { assert.ok(c.v > 0 && c.v % t.unit === 0 && c.v / t.unit <= t.rows, j); if (c.from) assert.ok(c.from <= t.rows, j); } if (t.show === 'net') assert.ok(sum(t.cols.map(c => c.v)) <= 20 && t.cols.every(c => c.open), j);
}));
test('Unterschied, Gesamtzahl und Mittelwert stimmen', () => each((l, t, j) => {
  const v = t.cols.map(c => c.v); if (t.show === 'minus') assert.equal(v[0] - v[1], v[2], j); if (t.show === 'sum') assert.equal(sum(v), t.total, j);
  if (t.show === 'level') { assert.equal(sum(t.cols.map(c => c.from)), sum(v), j); assert.equal(new Set(v).size, 1, j); } if (t.show === 'mean') { assert.equal(sum(v), 3 * t.mean, j); assert.equal(t.cols.filter(c => c.open).length, 1); assert.notEqual(t.cols.find(c => c.open).v, t.mean, j); }
}));
test('jede Stufe hat mehr als sechs verschiedene Aufgaben', () => { for (let l = 0; l <= MAX.chart; l++) assert.ok(new Set(Array.from({ length: 600 }, () => mark(chart(l)))).size > 6, String(l)); });
test('der Fischfang kommt ab 6 oder nach Stufe 4 der Trommel und versperrt keinen Weg', () => {
  const P = fresh(0); assert.ok(!ready('chart', P)); P.age = 5; assert.ok(!ready('chart', P)); P.skills.drum.l = 3; assert.ok(ready('chart', P)); P.skills.drum.l = 0; P.age = 6; assert.ok(ready('chart', P)); assert.ok(START.chart.at(-1) < MAX.chart); for (const g of ['river', 'wall', 'span']) assert.ok(!GROUPS[g].includes('chart') && !GROUPS[g].includes('luck'));
  const old = fresh(0); old.age = 9; delete old.skills.chart; delete old.skills.luck; old.skills.clock = { ...old.skills.clock, l: 4, solved: 5 }; apply({ slots: [old, {}, {}] }); assert.equal(store.slots[0].skills.chart.l, START.chart[5]); assert.equal(store.slots[0].skills.luck.l, START.luck[5]); assert.deepEqual(store.slots[0].skills.clock, old.skills.clock);
});
