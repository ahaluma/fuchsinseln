import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, LANDS, LOOKS, bridgeLand } from '../js/lands.js';
import { FRIENDS, visitors } from '../js/friends.js';
import { PARTS, works } from '../js/sea.js';
import { AGAIN } from '../js/station.js';
import { apply, store } from '../js/store.js';
const slot = o => { apply({ slots: [o, {}, {}] }); return store.slots[0]; };
test('ein repariertes Teil unter Wasser läuft, bis genug andere Aufgaben gelöst sind', () => {
  const P = slot({ skills: { bridge: { l: 1, solved: 10 } } }); for (const k in PARTS) { assert.ok(!works(P, k)); P.sea[k] = 10; assert.ok(works(P, k)); } P.skills.bridge.solved += AGAIN; for (const k in PARTS) assert.ok(!works(P, k));
});
test('der Stand der Unterwasserstation bleibt gespeichert, Ungültiges fällt weg', () => {
  assert.deepEqual(slot({ sea: { door: 4, crane: -1, seen: 1, foo: 3 } }).sea, { seen: 1, door: 4 }); assert.deepEqual(slot({ sea: null }).sea, {}); assert.deepEqual(slot({}).sea, {}); assert.deepEqual(slot({ sea: { seen: 1 }, space: { panel: 2 } }).space, { panel: 2 });
});
test('der Krake bleibt unten, seine Kulisse gibt es', () => { assert.ok(FRIENDS.some(f => f.k === 'octopus' && f.place === 'sea') && LOOKS.meer.scene.sea); for (let i = 0; i < 100; i++) assert.ok(!visitors(slot({ friends: ['octopus', 'bear'] })).includes('octopus')); });
test('das U-Boot liegt im Wasser', () => { for (const i of [...BASE, ...LANDS.flatMap(l => bridgeLand(l, BASE.find(b => b.id === l.start)).isles)]) for (const x of [1310, 1400, 1518]) assert.ok(((x - i.x) / i.rx) ** 2 + ((1960 - i.y) / i.ry) ** 2 > 1.12 ** 2, i.id); });
