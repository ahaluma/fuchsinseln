import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, animals, bridge, drum, garden, gate, lift, magic, stairs, steps, wings } from '../js/math.js';
import { BETWEEN, KEEP, cleanPractice, due, learn, mark, newPractice, repeated, today, unlike } from '../js/practice.js';
import { apply, store } from '../js/store.js';
const make = { bridge, garden, animals, steps, gate, lift, magic, wings, drum, stairs };

test('keine der letzten sechs Aufgaben kommt wieder, solange es auf der Stufe genug verschiedene gibt', () => {
  for (const k in make) for (let l = 0; l <= MAX[k]; l++) {
    const pool = new Set(Array.from({ length: 1500 }, () => mark(make[k](l)))).size, p = newPractice(), seen = [], gap = pool > KEEP * 3 ? KEEP : pool > 1 ? 1 : 0;
    for (let i = 0; i < 60; i++) { const m = mark(unlike(p, () => make[k](l))); assert.ok(!gap || !seen.slice(-gap).includes(m), `${k} ${l} ${pool}`); seen.push(m); assert.ok(p.recent.length <= KEEP); }
  }
});
test('dieselbe Aufgabe mit anderer Auswahl gilt als gleich', () => { assert.equal(mark({ gap: 5, fixed: [2], rods: [3, 1] }), mark({ gap: 5, fixed: [2], rods: [4, 3] })); assert.notEqual(mark({ gap: 5, fixed: [2] }), mark({ gap: 5, fixed: [3] })); });
test('eine gelernte Stufe kommt nach 2, 5 und 10 Tagen wieder, dann nicht mehr', () => {
  const p = newPractice(); learn(p, 3, 100); const days = [];
  for (let d = 100; d < 140; d++) { p.run = BETWEEN; const l = due(p, 4, d); if (l !== null) { assert.equal(l, 3); days.push(d - 100); repeated(p, l, true, d); } }
  assert.deepEqual(days, [2, 5, 10]); assert.deepEqual(p.learned, {});
});
test('zwischen zwei Wiederholungen liegen gewöhnliche Aufgaben, nur leichtere Stufen kommen zurück', () => {
  const p = newPractice(); learn(p, 1, 0); learn(p, 2, 0); learn(p, 6, 0); assert.equal(due(p, 4, 3), null); p.run = BETWEEN; assert.equal(due(p, 4, 1), null); assert.equal(due(p, 4, 3), 1); repeated(p, 1, true, 3); assert.equal(due(p, 4, 3), null); p.run = BETWEEN; assert.equal(due(p, 4, 3), 2); assert.equal(due(p, 2, 3), null);
});
test('misslingt eine Wiederholung, beginnen die Fristen neu, nach langer Pause reicht eine', () => {
  const p = newPractice(); learn(p, 1, 0); repeated(p, 1, true, 2); repeated(p, 1, false, 5); p.run = BETWEEN; assert.deepEqual(p.learned[1], [5, 0]); assert.equal(due(p, 4, 6), null); assert.equal(due(p, 4, 7), 1); repeated(p, 1, true, 40); assert.deepEqual(p.learned, {});
});
test('der Tag wechselt um Mitternacht auf der Uhr des Geräts', () => { assert.equal(today(new Date(2027, 0, 2, 0, 1)) - today(new Date(2027, 0, 1, 23, 59)), 1); assert.equal(today(new Date(2027, 0, 1, 0, 1)), today(new Date(2027, 0, 1, 23, 59))); });
test('alte und beschädigte Spielstände laden, Gemerktes bleibt erhalten', () => {
  apply({ slots: [{ skills: { bridge: { l: 4, solved: 9 } } }, { practice: { bridge: { recent: ['a1', 7, 'b2'], learned: { 2: [50, 1], 3: ['x', 0], 4: [9e9, 0], y: [1, 1] }, run: -4 }, garden: 5 } }, {}] });
  assert.deepEqual(store.slots[0].practice.bridge, newPractice()); assert.deepEqual(store.slots[1].practice.bridge, { recent: ['a1', 'b2'], learned: { 2: [50, 1], 4: [today(), 0] }, run: 0 }); assert.deepEqual(store.slots[1].practice.garden, newPractice());
  const once = JSON.stringify(store); apply(JSON.parse(once)); assert.equal(JSON.stringify(store), once); assert.deepEqual(cleanPractice(null), newPractice());
});
