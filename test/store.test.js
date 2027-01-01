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
test('der Garten wird einmal auf die neuen Stufen umgerechnet, Blumen und Sterne bleiben', () => {
  const at = (l, more = {}) => ({ age: 6, map: 5, steps: 3, skills: { garden: { l, streak: 2, solved: 7, clean: 5 } }, beds: { d0: [2, 4] }, practice: { garden: { recent: [], learned: { 0: [50, 1], 1: [60, 0] }, run: 1 } }, ...more });
  const level = () => store.slots.map(s => s.skills.garden.l); apply({ slots: [at(1), at(2), at(3)] }); assert.deepEqual(level(), [2, 4, 8]);
  const s = store.slots[0]; assert.equal(s.skills.garden.solved, 7); assert.deepEqual(s.beds, { d0: [2, 4] }); assert.deepEqual(Object.keys(s.practice.garden.learned), ['0', '2']);
  const once = JSON.stringify(store); apply(JSON.parse(once)); assert.equal(JSON.stringify(store), once);
  apply({ slots: [at(1, { skills: { garden: { l: 1 } } }), at(3, { age: 8, skills: { garden: { l: 3 } } }), at(1, { age: null, skills: { garden: { l: 0, solved: 1 } } })] }); assert.deepEqual(level(), [2, 7, 0]);
});
test('Gegenstände merken sich das Antippen nicht über den Neustart, sonst wackeln sie lange weiter', () => {
  apply({ slots: [{ bag: { lantern: 1 }, home: [{ k: 'lantern', x: 3, y: 4, t: 900 }] }] }); assert.deepEqual(store.slots[0].home, [{ k: 'lantern', x: 3, y: 4 }]);
});
test('der Umbau der Inseln behält alle gelösten Hindernisse, nur der Standort beginnt zu Hause', () => {
  const old = { map: 5, steps: 4, bridges: { w3: [2, 3], h2: true }, made: { w3: 'bridge', h3: 'pattern' }, chests: { 'w-c0': true }, friends: ['camel'], pos: { x: 950, y: 3800 }, broken: 'w3' }; apply({ slots: [old] }); const s = store.slots[0];
  for (const k of ['bridges', 'made', 'chests', 'friends']) assert.deepEqual(s[k], old[k]); assert.equal(s.pos, null); assert.equal(s.broken, null); s.pos = { x: 1, y: 2 }; apply(JSON.parse(JSON.stringify(store))); assert.deepEqual(store.slots[0].pos, { x: 1, y: 2 });
});
