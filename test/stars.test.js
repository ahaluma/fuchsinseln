import test from 'node:test';
import assert from 'node:assert/strict';
import { has } from '../js/art.js';
import { BOATS, HOUSES, SHAPES, TEN, boatOf, boatsWaiting, chooseHut, houseWaiting, hutOf, nextReward, stars, takeBoat, chooseBoat } from '../js/stars.js';
import { apply, store } from '../js/store.js';
const slot = (solved, o = {}) => { apply({ slots: [{ map: 4, steps: 2, skills: { bridge: { l: 1, solved } }, ...o }, {}, {}] }); return store.slots[0]; };
test('jedes Sternbild hat genau zehn verschiedene Sterne, die ins Feld passen', () => {
  for (const [k, p] of Object.entries(SHAPES)) { assert.equal(p.length, TEN, k); for (const [x, y] of p) assert.ok(Math.abs(x) <= 50 && Math.abs(y) <= 50, k); for (let i = 0; i < TEN; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) >= 9, `${k} ${j}-${i}`); }
});
test('für jedes Boot und jedes Haus gibt es ein Bild', () => { for (const b of BOATS) assert.ok(has(b.k), b.k); HOUSES.forEach((_, i) => assert.ok(has('house' + i))); });
test('Boote kommen der Reihe nach als Geschenk und lassen sich danach wechseln', () => {
  const P = slot(49); assert.equal(boatsWaiting(P), 0); assert.equal(takeBoat(P), null); P.skills.garden.solved = 1; assert.equal(stars(P), 50); assert.equal(boatsWaiting(P), 1);
  assert.equal(takeBoat(P).k, 'motor'); assert.equal(boatsWaiting(P), 0); assert.ok(chooseBoat(P, 0)); assert.equal(boatOf(P).k, 'boat'); assert.ok(!chooseBoat(P, 2) && !chooseBoat(P, -1)); assert.equal(P.boat, 0);
});
test('alte Spielstände bekommen Sterne für alles Gelöste, kaputte Werte schaden nicht', () => {
  const P = slot(160); assert.equal(boatsWaiting(P), 2); assert.equal(houseWaiting(P), 1); assert.equal(boatOf(P).k, 'boat'); assert.deepEqual(nextReward(P), { k: 'house2', at: 200 }); assert.equal(nextReward(slot(5000)), null);
  const Q = slot(5, { boats: 99, boat: 77, house: 'x' }); assert.deepEqual([Q.boats, Q.boat, Q.house], [BOATS.length, BOATS.length - 1, 0]); assert.equal(boatsWaiting(Q), 0);
});
test('wer nach den früheren, kleineren Abständen schon mehr hat, behält alles', () => {
  const P = slot(160, { boats: 4, boat: 3, house: 3 }); assert.deepEqual([P.boats, P.boat, P.house], [4, 3, 3]); assert.equal(boatOf(P).k, 'pirate'); assert.equal(boatsWaiting(P), 0); assert.equal(houseWaiting(P), 0);
  P.skills.bridge.solved = 350; assert.equal(boatsWaiting(P), 1); assert.equal(takeBoat(P).k, 'sail');
});
test('zwischen zwei Belohnungen für Sterne liegen mindestens 50 Sterne, und die nächste ist eine, die das Kind noch nicht hat', () => {
  const at = [...BOATS.slice(1).map(b => b.at), ...HOUSES.slice(1)].sort((a, b) => a - b); at.forEach((n, i) => assert.ok(n - (at[i - 1] || 0) >= 50, String(n)));
  assert.deepEqual(nextReward(slot(60, { boats: 4, boat: 3, house: 2 })), { k: 'sail', at: 350 });
});
test('jedes erreichte Haus lässt sich aufstellen, ein noch fehlendes nicht, und die Wahl übersteht den Neustart', () => {
  const P = slot(1000, { house: 4 }); assert.equal(houseWaiting(P), 1); assert.equal(hutOf(P), 4); assert.ok(chooseHut(P, 1)); assert.equal(hutOf(P), 1); assert.ok(!chooseHut(P, 5) && !chooseHut(P, -1)); assert.equal(hutOf(P), 1); assert.equal(P.house, 4);
  assert.equal(slot(1000, { house: 4, hut: 1 }).hut, 1); for (const hut of [4, 5, -1, 'x', 1.5, undefined]) assert.equal(slot(1000, { house: 4, hut }).hut, null);
  P.house = 5; assert.ok(chooseHut(P, 5)); assert.equal(P.hut, null); assert.equal(slot(9, { house: 9 }).house, HOUSES.length - 1);
});
