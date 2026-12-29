import test from 'node:test';
import assert from 'node:assert/strict';
import { RARE, pick } from '../js/gifts.js';
import { visitors } from '../js/friends.js';
import { AGAIN, canFly, works } from '../js/space.js';
import { apply, store } from '../js/store.js';
const slot = o => { apply({ slots: [o, {}, {}] }); return store.slots[0]; };
test('zur Raumstation geht es nur mit der Rakete', () => { assert.ok(!canFly(slot({}))); assert.ok(canFly(slot({ bag: { rocket: 1 } }))); });
test('das erste goldene Paket enthält immer die Rakete, wenn sie noch fehlt', () => {
  for (const bag of [{}, { volcano: 1, ufo: 1 }]) for (let i = 0; i < 20; i++) { const P = slot({ bag: { ...bag } }); let g; do g = pick(P, [], Math.random); while (!g.rare); assert.equal(g.key, 'rocket'); }
  const P = slot({ bag: { rocket: 1 } }); let g; do g = pick(P, [], Math.random); while (!g.rare); assert.ok(RARE.includes(g.key) && g.key !== 'rocket');
});
test('ein repariertes Teil läuft, bis das Kind genug andere Aufgaben gelöst hat', () => {
  const P = slot({ skills: { bridge: { l: 1, solved: 10 } } }); assert.ok(!works(P, 'panel')); P.space.panel = 10; assert.ok(works(P, 'panel') && !works(P, 'tower'));
  P.skills.bridge.solved += AGAIN - 1; assert.ok(works(P, 'panel')); P.skills.bridge.solved++; assert.ok(!works(P, 'panel'));
});
test('der Stand der Station bleibt gespeichert, Ungültiges fällt weg', () => {
  const P = slot({ space: { panel: 4, tower: 'x', seen: 1, foo: 3 } }); assert.deepEqual(P.space, { seen: 1, panel: 4 }); assert.deepEqual(slot({ space: null }).space, {}); assert.deepEqual(slot({}).space, {});
});
test('der Roboter bleibt auf der Station', () => { for (let i = 0; i < 100; i++) assert.ok(!visitors(slot({ friends: ['robot', 'bear'] })).includes('robot')); });
