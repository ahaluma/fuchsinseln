import test from 'node:test';
import assert from 'node:assert/strict';
import { RARE, pick } from '../js/gifts.js';
import { visitors } from '../js/friends.js';
import { AGAIN, works } from '../js/space.js';
import { apply, store } from '../js/store.js';
const slot = o => { apply({ slots: [o, {}, {}] }); return store.slots[0]; };
test('die Rakete gehört wie das erste Boot jedem Kind, auch in alten Spielständen', () => { for (const o of [{}, { bag: {} }, { bag: { slide: 1 }, home: [{ k: 'slide', x: 1, y: 2 }] }, null]) assert.equal(slot(o).bag.rocket, 1); assert.ok(!RARE.includes('rocket')); });
test('goldene Pakete enthalten nie die Rakete', () => {
  for (let i = 0; i < 40; i++) { const P = slot({}); let g; do g = pick(P, [], Math.random); while (!g.rare); assert.ok(RARE.includes(g.key)); }
});
test('ein repariertes Teil läuft, bis das Kind genug andere Aufgaben gelöst hat', () => {
  const P = slot({ skills: { bridge: { l: 1, solved: 10 } } }); assert.ok(!works(P, 'panel')); P.space.panel = 10; assert.ok(works(P, 'panel') && !works(P, 'tower'));
  P.skills.bridge.solved += AGAIN - 1; assert.ok(works(P, 'panel')); P.skills.bridge.solved++; assert.ok(!works(P, 'panel'));
});
test('der Stand der Station bleibt gespeichert, Ungültiges fällt weg', () => {
  const P = slot({ space: { panel: 4, tower: 'x', seen: 1, foo: 3 } }); assert.deepEqual(P.space, { seen: 1, panel: 4 }); assert.deepEqual(slot({ space: null }).space, {}); assert.deepEqual(slot({}).space, {});
});
test('der Roboter bleibt auf der Station', () => { for (let i = 0; i < 100; i++) assert.ok(!visitors(slot({ friends: ['robot', 'bear'] })).includes('robot')); });
test('auch der Mars merkt sich seine Teile, und der Marsfreund bleibt dort', () => {
  assert.deepEqual(slot({ mars: { rover: 4, dome: -1, dish: 2, foo: 1 } }).mars, { rover: 4, dish: 2 }); for (let i = 0; i < 100; i++) assert.ok(!visitors(slot({ friends: ['alien', 'bear'] })).includes('alien'));
});
test('auch das Steinschloss merkt sich seine Teile', () => { assert.deepEqual(slot({ castle: { spring: 4, lamp: -1, chime: 2, foo: 1 } }).castle, { spring: 4, chime: 2 }); assert.deepEqual(slot({}).castle, {}); });
