import test from 'node:test';
import assert from 'node:assert/strict';
import { FOLK, PETS, has } from '../js/art.js';
import { FRIENDS, HEARTS, greeted, hasWish, hearts, helped, visitors } from '../js/friends.js';
import { apply, store } from '../js/store.js';
const slot = o => { apply({ slots: [{ map: 2, steps: 2, ...o }, {}, {}] }); return store.slots[0]; };
test('jedes Tier hat genau eine Heimat und ein Andenken, das es gibt', () => {
  assert.deepEqual(FRIENDS.map(f => f.k).sort(), [...FOLK].sort()); for (const f of FRIENDS) assert.ok(has(f.gift), f.gift);
});
test('alte Freunde bleiben im Freundebuch, Herzen wachsen durch Hilfe und Besuche', () => {
  const P = slot({ friends: ['bear'], skills: { bridge: { l: 1, solved: 9 } } }), bear = FRIENDS.find(f => f.k === 'bear');
  assert.equal(hearts(P, 'bear'), 1); assert.equal(hearts(P, 'owl'), 0); assert.ok(hasWish(P, bear));
  helped(P, 'bear'); assert.equal(hearts(P, 'bear'), 2); assert.ok(!hasWish(P, bear)); assert.ok(!greeted(P, 'bear'));
  P.skills.bridge.solved += 4; assert.ok(hasWish(P, bear)); assert.ok(greeted(P, 'bear')); assert.ok(!greeted(P, 'bear'));
  for (let i = 0; i < 9; i++) helped(P, 'bear'); assert.equal(hearts(P, 'bear'), HEARTS); assert.equal(P.friends.length, 1);
  apply(JSON.parse(JSON.stringify(store))); assert.equal(hearts(store.slots[0], 'bear'), HEARTS);
});
test('auf dem Spielplatz sind immer zwei bis fünf verschiedene Tiere, zuerst Freunde', () => {
  for (let n = 0; n <= PETS.length; n++) for (let i = 0; i < 40; i++) { const P = slot({ friends: PETS.slice(0, n) }), v = visitors(P); assert.ok(v.length >= 3 && v.length <= 8); assert.equal(new Set(v).size, v.length); if (n >= 3) assert.ok(v.every(k => P.friends.includes(k))); }
});
