import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, store } from '../js/store.js';
import { forAge } from '../js/math.js';
test('alte Spielstände behalten Fortschritt, neue Aufgaben starten passend zum Alter', () => {
  const old = age => ({ age, map: 2, steps: 2, skills: { bridge: { l: 2, streak: 1, solved: 9, clean: 8 }, garden: { l: 1 }, animals: { l: 1 } }, bridges: { b1: [4, 3] } });
  apply({ slots: [old(5), old(9), old(null)] }); const want = forAge(store.slots[1].skills, 9);
  for (const s of store.slots) { assert.equal(s.skills.bridge.l, 2); assert.equal(s.skills.bridge.solved, 9); assert.deepEqual(s.bridges, { b1: [4, 3] }); }
  assert.deepEqual(store.slots.map(s => [s.skills.steps.l, s.skills.gate.l]), [[0, 0], [want.steps.l, want.gate.l], [0, 0]]); assert.ok(want.steps.l > 3);
  store.slots[1].skills.steps.l = 1; apply(JSON.parse(JSON.stringify(store))); assert.equal(store.slots[1].skills.steps.l, 1);
});
