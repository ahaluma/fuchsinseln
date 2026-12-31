import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, START, fewest, market, nextCoin, ready } from '../js/math.js';
import { amount } from '../js/i18n.js';
import { mark } from '../js/practice.js';
import { apply, fresh, store } from '../js/store.js';
const each = f => { for (let l = 0; l <= MAX.market; l++) for (let i = 0; i < 2000; i++) f(l, market(l)); };

test('jeder Einkauf geht auf, und der Zahlenraum wächst langsam', () => {
  const top = [10, 20, 20, 99, 20, 100, 100, 990, 1000, 1000]; assert.equal(top.length, MAX.market + 1);
  each((l, t) => {
    const j = `${l} ${JSON.stringify(t)}`; assert.equal(t.price, t.goods.reduce((a, g) => a + g.p * g.n, 0), j); assert.equal(t.goal, t.paid ? t.paid - t.price : t.price, j);
    assert.ok(t.goal > 0 && t.goods.every(g => g.p > 0) && [t.goal, t.price, t.paid].every(Number.isInteger) && Math.max(t.price, t.paid) <= top[l], j); assert.equal(!!t.paid, [4, 5, 8].includes(l), j); assert.equal(t.cent, l > 5);
  });
});
test('keine angenommene Münze führt in eine Sackgasse', () => each((l, t) => {
  // Was die kleinste Münze teilt, lässt sich immer zu Ende legen. Das gilt nach jeder Münze, weil alle Münzen Vielfache der kleinsten sind.
  const [c] = t.coins; assert.ok(t.goal % c === 0 && t.coins.every(v => v % c === 0), JSON.stringify(t));
}));
test('der gezeigte Weg braucht die wenigsten Münzen und passt auf den Teller', () => {
  const best = (coins, n) => { const d = [0]; for (let v = 1; v <= n; v++) d[v] = Math.min(...coins.map(c => c <= v ? d[v - c] + 1 : Infinity)); return d; }, memo = {};
  each((l, t) => { let rest = t.goal, n = 0; while (rest) { rest -= nextCoin(t.coins, rest); n++; } assert.equal(n, fewest(t.coins, t.goal)); assert.ok(n + 3 < 12, JSON.stringify(t)); memo[t.coins] ??= best(t.coins, 1000); assert.equal(n, memo[t.coins][t.goal]); });
});
test('jede Stufe hat mehr als sechs verschiedene Einkäufe', () => { for (let l = 0; l <= MAX.market; l++) assert.ok(new Set(Array.from({ length: 600 }, () => mark(market(l)))).size > 6, String(l)); });
test('der Marktstand kommt ab 6 oder nach Stufe 5 der Waage, und mit 12 bleibt Luft nach oben', () => {
  const P = fresh(0); assert.ok(!ready('market', P)); P.age = 5; assert.ok(!ready('market', P)); P.skills.gate.l = 4; assert.ok(ready('market', P)); P.skills.gate.l = 0; P.age = 6; assert.ok(ready('market', P)); assert.ok(START.market.at(-1) < MAX.market);
});
test('alte Spielstände bekommen den Marktstand passend zum Alter und behalten den Rest', () => {
  const old = JSON.parse(JSON.stringify({ ...fresh(0), age: 9 })); delete old.skills.market; delete old.practice; old.skills.bridge = { l: 7, streak: 2, solved: 30, clean: 20, quit: 0 };
  apply({ slots: [old, {}, {}] }); assert.equal(store.slots[0].skills.market.l, START.market[5]); assert.deepEqual(store.slots[0].skills.bridge, old.skills.bridge);
});
test('Beträge haben das Komma der Sprache', () => { store.lang = 'de'; assert.equal(amount(250, true), '2,50'); assert.equal(amount(5, true), '0,05'); store.lang = 'en'; assert.equal(amount(125, true), '1.25'); assert.equal(amount(12), '12'); store.lang = null; });
