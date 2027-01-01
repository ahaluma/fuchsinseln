import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, START, luck, ready } from '../js/math.js';
import { mark } from '../js/practice.js';
import { fresh } from '../js/store.js';
const each = f => { for (let l = 0; l <= MAX.luck; l++) for (let i = 0; i < 2000; i++) { const t = luck(l); f(l, t, `${l} ${JSON.stringify(t)}`); } };

test('genau ein Beutel ist richtig', () => each((l, t, j) => {
  if (!t.bags) return assert.ok(l > 2, j); assert.equal(t.bags.length, 3); const q = t.bags.map(([a, b]) => a / (a + b));
  if (t.show === 'sure') { assert.deepEqual(q.map((v, i) => (t.ask === 'yes' ? v === 1 : t.ask === 'no' ? v === 0 : v > 0 && v < 1) ? i : -1).filter(i => i >= 0), [t.need], j); return; }
  assert.ok(q.every((v, i) => i === t.need || v < q[t.need]), j); const n = new Set(t.bags.map(([a, b]) => a + b)).size; assert.equal(n, l === 1 ? 1 : 3, j); if (l === 2) assert.ok(t.bags.some(b => b[0] > t.bags[t.need][0]), j);
}));
test('jeder Beutel lässt sich durch Dazulegen passend füllen und passt noch nicht', () => each((l, t, j) => {
  if (t.show === 'fair') { assert.ok(new Set(t.balls).size > 1 && Math.max(...t.balls) <= 12, j); return; } if (t.show !== 'fill') return;
  const [p, q] = t.need, [a, b] = t.balls; assert.notEqual(a * q, p * (a + b), j); let ok = false; for (let k = 1; k * p <= 12 && k * (q - p) <= 12; k++) ok ||= k * p >= a && k * (q - p) >= b; assert.ok(ok, j);
}));
test('beim Bruch ist genau eine Karte richtig', () => each((l, t, j) => { if (t.show !== 'chance') return; const [a, b] = t.balls, v = t.choices.map(([x, y]) => x / y); assert.equal(v.length, 4, j); assert.equal(new Set(v).size, 4, j); assert.deepEqual(t.need, [a, a + b], j); assert.equal(v.filter(x => x === a / (a + b)).length, 1, j); }));
test('Mützen und Schals sind je verschieden', () => each((l, t, j) => { if (t.show !== 'outfits') return; for (const k of [t.hats, t.scarves]) assert.ok(k.length > 1 && k.length < 4 && new Set(k).size === k.length, j); }));
test('jede Stufe hat mehr als sechs verschiedene Aufgaben', () => { for (let l = 0; l <= MAX.luck; l++) assert.ok(new Set(Array.from({ length: 600 }, () => mark(luck(l)))).size > 6, String(l)); });
test('der Glücksbeutel kommt ab 8 oder nach Stufe 3 im Wasserwerk', () => { const P = fresh(0); P.age = 7; assert.ok(!ready('luck', P)); P.skills.water.l = 2; assert.ok(ready('luck', P)); P.skills.water.l = 0; P.age = 8; assert.ok(ready('luck', P)); assert.ok(START.luck.at(-1) < MAX.luck); });
