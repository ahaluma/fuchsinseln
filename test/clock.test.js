import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, START, clock, ready } from '../js/math.js';
import { span, time } from '../js/clock.js';
import { mark } from '../js/practice.js';
import { apply, fresh, store } from '../js/store.js';
const each = f => { for (let l = 0; l <= MAX.clock; l++) for (let i = 0; i < 2000; i++) { const t = clock(l); f(l, t, `${l} ${JSON.stringify(t)}`); } };

test('jede Zeit lässt sich mit den Zeigern einstellen und steht nicht schon da', () => each((l, t, j) => {
  if (t.choices) return; assert.ok(t.need >= 0 && Number.isInteger(t.need) && (t.need - t.start) % t.snap === 0, j); assert.ok((t.need - t.start) % 720 !== 0, j); assert.equal(!!t.day, l === 4); if (l === 4) assert.ok(t.need < 1440 && (t.need < 60 || t.need >= 780), j);
}));
test('später heißt später: erst in derselben Stunde, dann darüber hinaus', () => each((l, t, j) => {
  if (![5, 6, 7].includes(l)) return assert.equal(t.add, undefined); assert.equal(t.start + t.add, t.need, j); assert.ok(t.add > 0, j); const same = Math.floor(t.start / 60) === Math.floor(t.need / 60); if (l === 6) assert.ok(same && t.add < 60, j); if (l === 7) assert.ok(!same && t.add < 60 && t.need % 60 !== 0, j);
}));
test('bei der Dauer ist genau eine Karte richtig', () => each((l, t, j) => { if (l < 8) return assert.equal(t.choices, undefined); assert.equal(t.to - t.start, t.need, j); assert.equal(t.choices.length, 4, j); assert.equal(new Set(t.choices).size, 4, j); assert.ok(t.choices.includes(t.need) && t.choices.every(c => c > 0 && c % 5 === 0), j); assert.ok(Math.floor(t.to / 60) > Math.floor(t.start / 60), j); }));
test('jede Stufe hat mehr als sechs verschiedene Aufgaben', () => { for (let l = 0; l <= MAX.clock; l++) assert.ok(new Set(Array.from({ length: 600 }, () => mark(clock(l)))).size > 6, String(l)); });
test('Zeiten und Dauern werden richtig geschrieben', () => {
  assert.deepEqual([time(0), time(180), time(750), time(1425), time(65)], ['12:00', '3:00', '12:30', '11:45', '1:05']); assert.deepEqual([time(30, true), time(940, true), time(1440, true)], ['0:30', '15:40', '0:00']); assert.deepEqual([span(120), span(150), span(25), span(75, false)], ['2 h', '2 h 30 min', '25 min', '75 min']);
});
test('der Uhrenturm kommt ab 6 oder nach Stufe 6 der Hüpfsteine, alte Spielstände bekommen ihn passend zum Alter', () => {
  const P = fresh(0); assert.ok(!ready('clock', P)); P.age = 5; assert.ok(!ready('clock', P)); P.skills.steps.l = 5; assert.ok(ready('clock', P)); P.skills.steps.l = 0; P.age = 6; assert.ok(ready('clock', P)); assert.ok(START.clock.at(-1) < MAX.clock);
  const old = fresh(0); old.age = 9; old.skills.dive = { ...old.skills.dive, l: 5, solved: 7 }; delete old.skills.clock; apply({ slots: [old, {}, {}] }); assert.equal(store.slots[0].skills.clock.l, START.clock[5]); assert.deepEqual(store.slots[0].skills.dive, old.skills.dive);
});
