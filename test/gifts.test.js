import test from 'node:test';
import assert from 'node:assert/strict';
import { has } from '../js/art.js';
import { FRIENDS } from '../js/friends.js';
import { CLOSET, GIFTS, SCARVES, WEAR, nextGift, slotOf, unique, wear } from '../js/gifts.js';
import { apply, store } from '../js/store.js';
test('jedes Geschenk hat ein Bild, keines steht zweimal in der Reihe, jedes Tier hat ein eigenes Andenken', () => {
  assert.equal(new Set(GIFTS).size, GIFTS.length); for (const k of [...GIFTS, 'star']) assert.ok(has(k), k); for (const k of CLOSET) assert.ok(has(k), k); for (const k in WEAR) assert.ok(GIFTS.includes(k), k);
  assert.equal(new Set(FRIENDS.map(f => f.gift)).size, FRIENDS.length);
});
test('Geschenke wiederholen sich nie', () => { const bag = {}; for (let i = 0; i < GIFTS.length; i++) { const k = nextGift(bag); assert.ok(k && !bag[k]); bag[k] = 1; } assert.equal(nextGift(bag), null); });
test('Doppeltes in alten Spielständen wird gegen Neues getauscht', () => {
  const home = [['slide', 10, 20], ['slide', 90, 20], ['tent', 0, 0], ['slide', 50, 70], ['palm', 5, 5]].map(([k, x, y]) => ({ k, x, y }));
  apply({ slots: [{ bag: { slide: 4, tent: 1, palm: 3, crown: 2 }, home }, {}, {}] }); const P = store.slots[0], keys = P.home.map(h => h.k);
  assert.equal(keys.length, 5); assert.equal(new Set(keys).size, 5); assert.deepEqual([keys[0], keys[2], keys[4]], ['slide', 'tent', 'palm']); assert.ok(keys.every(k => P.bag[k] === 1 && !WEAR[k]));
  assert.ok(Object.values(P.bag).every(n => n === 1)); assert.equal(Object.keys(P.bag).length, 10); assert.deepEqual([P.home[1].x, P.home[3].y], [90, 70]);
  const once = JSON.stringify(P); apply(JSON.parse(JSON.stringify(store))); assert.equal(JSON.stringify(store.slots[0]), once);
});
test('ist schon alles gesammelt, fällt Doppeltes weg', () => { const bag = Object.fromEntries(GIFTS.map(k => [k, 2])), P = { bag, home: [{ k: 'slide', x: 1, y: 1 }, { k: 'slide', x: 2, y: 2 }] }; unique(P); assert.equal(P.home.length, 1); assert.ok(Object.values(P.bag).every(n => n === 1)); });
test('der Fuchs trägt an jeder Stelle höchstens eine Sache, ein zweiter Tipp zieht sie aus', () => {
  const look = store.slots[2].look; assert.equal(look.neck, 'scarf2'); assert.ok(wear(look, 'cap')); assert.ok(wear(look, 'crown')); assert.equal(look.hat, 'crown'); assert.ok(wear(look, 'pearls')); assert.equal(look.neck, 'pearls'); assert.ok(!wear(look, 'pearls')); assert.equal(look.neck, null);
  wear(look, 'scarf4'); assert.equal(look.scarf, 4); assert.equal(new Set(CLOSET).size, Object.keys(WEAR).length + SCARVES.length); for (const k of CLOSET) assert.ok(['hat', 'eyes', 'neck', 'feet'].includes(slotOf(k)));
});
test('alte Kleidung bleibt an, ungültige verschwindet', () => {
  apply({ slots: [{ look: { scarf: 3, hat: 'crown' } }, { look: { scarf: 9, hat: 'boots', eyes: 5, neck: null, feet: 'boots' } }, {}] });
  assert.deepEqual(store.slots[0].look, { scarf: 3, hat: 'crown', eyes: null, neck: 'scarf3', feet: null }); assert.deepEqual(store.slots[1].look, { scarf: 1, hat: null, eyes: null, neck: null, feet: 'boots' });
});
