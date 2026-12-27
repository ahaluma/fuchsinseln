import test from 'node:test';
import assert from 'node:assert/strict';
import { has } from '../js/art.js';
import { BOATS, HOUSES, SHAPES, TEN, boatOf, boatsWaiting, houseWaiting, nextReward, stars, swapBoat, takeBoat } from '../js/stars.js';
import { apply, store } from '../js/store.js';
const slot = (solved, o = {}) => { apply({ slots: [{ map: 4, steps: 2, skills: { bridge: { l: 1, solved } }, ...o }, {}, {}] }); return store.slots[0]; };
test('jedes Sternbild hat genau zehn verschiedene Sterne, die ins Feld passen', () => {
  for (const [k, p] of Object.entries(SHAPES)) { assert.equal(p.length, TEN, k); for (const [x, y] of p) assert.ok(Math.abs(x) <= 50 && Math.abs(y) <= 50, k); for (let i = 0; i < TEN; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) >= 9, `${k} ${j}-${i}`); }
});
test('für jedes Boot und jedes Haus gibt es ein Bild', () => { for (const b of BOATS) assert.ok(has(b.k), b.k); HOUSES.forEach((_, i) => assert.ok(has('house' + i))); });
test('Boote kommen der Reihe nach als Geschenk und lassen sich danach wechseln', () => {
  const P = slot(29); assert.equal(boatsWaiting(P), 0); assert.equal(takeBoat(P), null); P.skills.garden.solved = 1; assert.equal(stars(P), 30); assert.equal(boatsWaiting(P), 1);
  assert.equal(takeBoat(P).k, 'motor'); assert.equal(boatsWaiting(P), 0); assert.equal(swapBoat(P).k, 'boat'); assert.equal(swapBoat(P).k, 'motor');
});
test('alte Spielstände bekommen Sterne für alles Gelöste, kaputte Werte schaden nicht', () => {
  const P = slot(160); assert.equal(boatsWaiting(P), 3); assert.equal(houseWaiting(P), 3); assert.equal(boatOf(P).k, 'boat'); assert.deepEqual(nextReward(P), { k: 'house4', at: 200 }); assert.equal(nextReward(slot(500)), null);
  const Q = slot(5, { boats: 99, boat: 7, house: 'x' }); assert.deepEqual([Q.boats, Q.boat, Q.house], [4, 3, 0]); assert.equal(boatsWaiting(Q), 0);
});
