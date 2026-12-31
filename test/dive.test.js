import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, START, bridge, dive, gate, lift, magic, ready } from '../js/math.js';
import { deci } from '../js/i18n.js';
import { mark } from '../js/practice.js';
import { apply, fresh, store } from '../js/store.js';
const each = f => { for (let l = 0; l <= MAX.dive; l++) for (let i = 0; i < 2000; i++) f(l, dive(l), `${l}`); };

test('jedes Ziel liegt auf einem Strich des Zahlenstrahls und nicht beim Start', () => each((l, t) => {
  const j = `${l} ${JSON.stringify(t)}`, on = v => v >= t.lo && v <= t.hi && Number.isInteger(v / t.step); assert.ok(on(t.start) && on(0), j); assert.ok((t.hi - t.lo) / t.step <= 20 && (t.hi - t.lo) % t.every === 0, j);
  if (t.ends) { const [a, b] = t.ends; assert.ok(on(a) && on(b) && a > 0 && b < 0 && t.need === a - b, j); assert.equal(t.choices.filter(c => c === t.need).length, 1, j); assert.equal(new Set(t.choices).size, 4, j); assert.ok(t.choices.every(c => c > 0), j); return; }
  assert.ok(on(t.need) && t.need !== t.start, j); if (t.terms) { assert.equal(t.terms[0], t.start, j); assert.equal(t.terms[0] + t.terms[1], t.need, j); assert.ok(t.terms[1] !== 0, j); } else assert.ok(t.need % t.every !== 0, j);
}));
test('unter null geht es erst ab Stufe 5, Kommazahlen kommen zuletzt', () => each((l, t) => { assert.equal(t.lo < 0, l >= 4 && l !== 8, String(l)); assert.equal(t.unit === 10, l >= 8); }));
test('jede Stufe hat mehr als sechs verschiedene Aufgaben', () => { for (const [make, from, k] of [[dive, 0, 'dive'], [bridge, 15, 'bridge'], [gate, 16, 'gate'], [lift, 12, 'lift'], [magic, 17, 'magic']]) for (let l = from; l <= MAX[k]; l++) assert.ok(new Set(Array.from({ length: 600 }, () => mark(make(l)))).size > 6, `${k} ${l}`); });
test('Kommastufen rechnen in ganzen Teilen und kommen nur am Ende der Leiter', () => {
  for (const [make, k, first, unit] of [[bridge, 'bridge', 15, 10], [gate, 'gate', 16, 10], [lift, 'lift', 12, 10], [magic, 'magic', 17, 100]]) { assert.equal(START[k].at(-1), first - 1); for (let l = 0; l <= MAX[k]; l++) for (let i = 0; i < 200; i++) assert.equal(make(l).unit, l >= first ? unit : undefined, `${k} ${l}`); }
});
test('Zahlen haben das Komma der Sprache und ein richtiges Minus', () => { store.lang = 'de'; assert.deepEqual([deci(35, 100), deci(7, 10), deci(30, 10), deci(-15, 10), deci(-4), deci(12)], ['0,35', '0,7', '3', '−1,5', '−4', '12']); store.lang = 'en'; assert.equal(deci(35, 10), '3.5'); store.lang = null; });
test('Ballon und Taucher kommen ab 7 oder nach Stufe 7 der Hüpfsteine, und mit 12 bleibt Luft nach oben', () => {
  const P = fresh(0); assert.ok(!ready('dive', P)); P.age = 6; assert.ok(!ready('dive', P)); P.skills.steps.l = 6; assert.ok(ready('dive', P)); P.skills.steps.l = 0; P.age = 7; assert.ok(ready('dive', P)); for (const k of ['dive', 'bridge', 'gate', 'lift', 'magic']) assert.ok(START[k].at(-1) < MAX[k], k);
});
test('alte Spielstände bekommen Ballon und Taucher und behalten den Rest', () => {
  const old = fresh(0); old.age = 9; old.skills.bridge = { ...old.skills.bridge, l: 14, solved: 40 }; delete old.skills.dive; old.steps = 4; apply({ slots: [old, {}, {}] }); assert.equal(store.slots[0].skills.dive.l, START.dive[5]); assert.deepEqual(store.slots[0].skills.bridge, old.skills.bridge);
});
