import test from 'node:test';
import assert from 'node:assert/strict';
import { PETS, has } from '../js/art.js';
import { FRIENDS } from '../js/friends.js';
import { CLOSET, GIFTS, NO_PETS, RARE, SCARVES, WEAR, giftDue, growing, nextGift, pick, slotOf, unique, wear } from '../js/gifts.js';
import { LANDS, REGIONS } from '../js/lands.js';
import { LUX } from '../js/lux.js';
import { apply, store } from '../js/store.js';
test('jedes Geschenk hat ein Bild, keines steht zweimal in der Reihe, jedes Tier hat ein eigenes Andenken', () => {
  const all = [...GIFTS, ...RARE]; assert.equal(new Set(all).size, all.length); for (const k of [...all, 'star', 'giftGold']) assert.ok(has(k), k); for (const k of CLOSET) assert.ok(has(k), k); for (const k in WEAR) assert.ok(all.includes(k), k);
  assert.equal(new Set(FRIENDS.map(f => f.gift)).size, FRIENDS.length);
});
test('Geschenke wiederholen sich nie', () => { const bag = {}; for (let i = 0; i < GIFTS.length; i++) { const k = nextGift(bag); assert.ok(k && !bag[k]); bag[k] = 1; } assert.equal(nextGift(bag), null); });
test('Doppeltes in alten Spielständen wird gegen Neues getauscht', () => {
  const home = [['slide', 10, 20], ['slide', 90, 20], ['tent', 0, 0], ['slide', 50, 70], ['palm', 5, 5]].map(([k, x, y]) => ({ k, x, y }));
  apply({ slots: [{ bag: { slide: 4, tent: 1, palm: 3, crown: 2 }, home }, {}, {}] }); const P = store.slots[0], keys = P.home.map(h => h.k);
  assert.equal(keys.length, 5); assert.equal(new Set(keys).size, 5); assert.deepEqual([keys[0], keys[2], keys[4]], ['slide', 'tent', 'palm']); assert.ok(keys.every(k => P.bag[k] === 1 && !WEAR[k]));
  assert.ok(Object.values(P.bag).every(n => n === 1)); assert.equal(Object.keys(P.bag).length, 11); assert.deepEqual([P.home[1].x, P.home[3].y], [90, 70]);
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

test('nur jeder fünfte Stern bringt ein Geschenk', () => { const due = []; for (let n = 0; n <= 20; n++) if (giftDue(n)) due.push(n); assert.deepEqual(due, [5, 10, 15, 20]); });

const order = Object.keys(LUX), next = (P, r) => pick(P, order, r);
test('die ersten fünf Geschenke sind neu, dann wechseln sich Neues und Wachsen ab, immer nur ein Gegenstand wächst', () => {
  apply({ slots: [{}, {}, {}] }); const P = store.slots[0], got = []; for (let i = 0; i < 400; i++) got.push(next(P, () => .5));
  assert.ok(got.slice(0, 5).every(g => !g.grown)); const at = got.findIndex(g => g.grown === 10); assert.ok(at > 18 && at < 34, String(at)); assert.equal(got[at].key, 'slide');
  let k = null, n = 1; for (const g of got.filter(g => g.grown)) { if (n === 10 || !k) { k = g.key; n = 1; } assert.equal(g.key, k); assert.equal(g.grown, ++n); }
  const neu = got.filter(g => !g.grown && g.key !== 'star').map(g => g.key); assert.equal(new Set(neu).size, neu.length); assert.equal(neu.length, GIFTS.length + RARE.length); assert.ok(Object.values(P.bag).every(v => v === 1));
});
test('spätestens jedes fünfte Geschenk ist selten, bis alles Seltene da ist', () => {
  for (const r of [() => .999, Math.random]) { apply({ slots: [{}, {}, {}] }); const P = store.slots[0]; let since = 0, n = 0; while (n < RARE.length) { const g = next(P, r); since++; assert.ok(since <= 5); if (g.rare) { assert.ok(RARE.includes(g.key)); since = 0; n++; } } for (let i = 0; i < 40; i++) assert.ok(!next(P, r).rare); }
});
test('ist alles da und prächtig, gibt es Sterne', () => { apply({ slots: [{}, {}, {}] }); const P = store.slots[0]; for (let i = 0; i < 900; i++) next(P, Math.random); assert.equal(growing(P, order), null); assert.deepEqual(next(P, Math.random), { key: 'star' }); });
test('Qualität bleibt gespeichert, Ungültiges fällt weg, alte Spielstände beginnen bei eins', () => {
  apply({ slots: [{ bag: { slide: 1, tent: 1, cap: 1 }, grown: { slide: 7, tent: 99, kite: 4 } }, { bag: { slide: 4 } }, {}] }); assert.deepEqual(store.slots[0].grown, { slide: 7, tent: 10 }); assert.deepEqual(store.slots[1].grown, {});
  const once = JSON.stringify(store); apply(JSON.parse(once)); assert.equal(JSON.stringify(store), once);
});
test('kein Tier ist ein Geschenk, auch nicht als Andenken oder in einer Truhe', () => {
  const all = [...GIFTS, ...RARE, ...FRIENDS.map(f => f.gift), ...JSON.stringify([LANDS, REGIONS]).match(/"(?:gift|reward)":"\w+"/g).map(m => m.split('"')[3])];
  for (const k of [...PETS, ...FRIENDS.map(f => f.k), ...Object.keys(NO_PETS)]) assert.ok(!all.includes(k), k); for (const k of all) assert.ok(has(k), k);
});
test('Tiere in alten Spielständen werden an derselben Stelle ersetzt', () => {
  apply({ slots: [{ bag: { camel: 1, unicorn: 1, slide: 1 }, home: [{ k: 'camel', x: 5, y: 6 }, { k: 'slide', x: 90, y: 0 }], grown: { unicorn: 7 }, friends: ['camel'] }, {}, {}] }); const P = store.slots[0];
  assert.deepEqual(Object.keys(P.bag).sort(), ['crystal', 'lamp', 'rocket', 'slide']); assert.deepEqual(P.home[0], { k: 'lamp', x: 5, y: 6 }); assert.deepEqual(P.grown, { crystal: 7 }); assert.deepEqual(P.friends, ['camel']);
  const once = JSON.stringify(store); apply(JSON.parse(once)); assert.equal(JSON.stringify(store), once);
});
