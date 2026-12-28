import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, fresh, guest, store } from '../js/store.js';
import { forAge } from '../js/math.js';
test('alte Spielstände behalten Fortschritt, neue Aufgaben starten passend zum Alter', () => {
  const old = age => ({ age, map: 2, steps: 2, skills: { bridge: { l: 2, streak: 1, solved: 9, clean: 8 }, garden: { l: 1 }, animals: { l: 1 } }, bridges: { b1: [4, 3] } });
  apply({ slots: [old(5), old(9), old(null)] }); const want = forAge(store.slots[1].skills, 9);
  for (const s of store.slots) { assert.equal(s.skills.bridge.l, 2); assert.equal(s.skills.bridge.solved, 9); assert.deepEqual(s.bridges, { b1: [4, 3] }); }
  assert.deepEqual(store.slots.map(s => [s.skills.steps.l, s.skills.gate.l]), [[0, 0], [want.steps.l, want.gate.l], [0, 0]]); assert.ok(want.steps.l > 3);
  store.slots[1].skills.steps.l = 1; apply(JSON.parse(JSON.stringify(store))); assert.equal(store.slots[1].skills.steps.l, 1);
});

test('Waage und Zaubermaschine behalten in alten Spielständen ihre Aufgabe, die Umrechnung läuft nur einmal', () => {
  const skills = { bridge: { l: 5 }, garden: { l: 1 }, animals: { l: 1 }, gate: { l: 11, solved: 3 }, magic: { l: 9, solved: 3 } }; apply({ slots: [{ age: 9, map: 5, steps: 2, skills }, { age: 9, map: 5, steps: 2, skills: { bridge: { l: 5 } } }, {}] });
  const at = i => ['bridge', 'gate', 'magic'].map(k => store.slots[i].skills[k].l), want = forAge(store.slots[1].skills, 9); assert.deepEqual(at(0), [5, 12, 13]); assert.deepEqual(at(1), [5, want.gate.l, want.magic.l]);
  apply(JSON.parse(JSON.stringify(store))); assert.deepEqual(at(0), [5, 12, 13]);
});
test('Eltern spielen als Gast mit Stufen passend zum Alter und ohne Platz im Spielstand', () => {
  apply({ slots: [] }); const before = JSON.stringify(store), P = guest(8);
  assert.deepEqual(P.skills, forAge(fresh(0).skills, 8)); P.bag.tent = 1; P.skills.bridge.solved = 9; P.name = 'x';
  assert.equal(JSON.stringify(store), before); assert.equal(guest(null).skills.bridge.l, 0); assert.equal(guest(8).skills.bridge.solved, 0);
});
