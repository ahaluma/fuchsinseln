import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, LANDS, LOOKS, REGIONS, bridgeLand, region } from '../js/lands.js';
import { FRIENDS } from '../js/friends.js';
import { kindAt } from '../js/math.js';
const built = LANDS.map(l => ({ l, ...bridgeLand(l, BASE.find(i => i.id === l.start)) })), all = [...BASE, ...built.flatMap(b => b.isles)], byId = Object.fromEntries(all.map(i => [i.id, i]));
// Rand einer Insel in Richtung der anderen, mit derselben Welle wie in world.js
const wob = (i, a) => 1 + .055 * Math.sin(3 * a + i.x) + .035 * Math.sin(5 * a + i.y);
const edge = i => Array.from({ length: 90 }, (_, n) => { const a = n / 90 * Math.PI * 2, w = wob(i, a); return [i.x + Math.cos(a) * i.rx * w, i.y + Math.sin(a) * i.ry * w]; });
const gap = (a, b) => { let d = Infinity; for (const [x, y] of edge(a)) for (const [X, Y] of edge(b)) d = Math.min(d, Math.hypot(x - X, y - Y)); return d; };
test('Namen der Inseln und Brücken sind eindeutig, alte Brücken heißen weiter b0 bis b8', () => {
  const ids = built.flatMap(b => b.bridges.map(q => q.id)); assert.equal(new Set(ids).size, ids.length); assert.equal(Object.keys(byId).length, all.length);
  assert.deepEqual(ids.filter(i => i[0] === 'b'), ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8']);
  for (const l of LANDS) assert.ok(LOOKS[l.look] && BASE.some(i => i.id === l.start));
});
test('Inseln überdecken sich nicht und Brücken haben eine brauchbare Länge', () => {
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) assert.ok(gap(all[a], all[b]) > 55, `${all[a].id} ${all[b].id}`);
  for (const q of built.flatMap(b => b.bridges)) { const d = gap(byId[q.a], byId[q.b]); assert.ok(d < 215, `${q.id} ${d}`); }
  for (const i of all) assert.ok(i.x - i.rx * 1.1 > 0 && i.y - i.ry * 1.1 > 0 && i.x + i.rx * 1.1 < 6500 && i.y + i.ry * 1.1 + 62 < 4400, i.id);
});
test('eine Landschaft lässt sich an jede andere Insel hängen', () => {
  const from = { id: 'x', x: 1000, y: 1000 }, { isles, bridges } = bridgeLand({ id: 'q', start: 'x', look: 'schnee', reward: 'igloo', path: [{ x: 470, y: 130 }, { x: 910, y: 40 }] }, from);
  assert.equal(bridges[0].a, 'x'); assert.equal(bridges.at(-1).reward, 'igloo'); assert.equal(bridges.filter(b => b.reward).length, 1); assert.deepEqual([isles[0].x, isles[0].y], [1470, 1130]);
});
test('große Landschaften: Hindernisse verbinden zwei Bereiche, alles ist erreichbar und nichts steht in einer Schlucht', () => {
  const used = new Set(built.flatMap(b => b.bridges.map(q => q.id)));
  for (const c of REGIONS) {
    const i = byId[c.isle], g = region(c, i), seen = new Set(['low']), on = p => ((p.x - i.x) / i.rx) ** 2 + ((p.y - i.y) / i.ry) ** 2 < .85 ** 2;
    for (const l of g.links) { assert.ok(!used.has(l.id)); used.add(l.id); assert.notEqual(l.ca, l.cb, l.id); for (const p of [l.pi, l.qi]) assert.ok(on(p) && !g.gap(p.x, p.y), l.id); }
    for (const z of seen) for (const l of g.links) { if (l.ca === z) seen.add(l.cb); if (l.cb === z) seen.add(l.ca); }
    for (const k of g.chests) { assert.ok(on(k) && !g.gap(k.x, k.y, 20) && seen.has(g.zone(k.x, k.y)), k.id); }
    for (const l of g.links) assert.ok(seen.has(l.ca) && seen.has(l.cb), l.id);
  }
});
test('die Zaubermaschine kommt erst ab 6 oder wenn das Kind sicher bis 10 zählt', () => {
  const kid = (age, steps = 0, magic = 0) => ({ age, skills: { steps: { l: steps }, magic: { l: magic } } }), spots = [...REGIONS.flatMap(r => r.obstacles), ...FRIENDS].filter(o => o.by === 'magic');
  assert.ok(spots.length > 3); for (const o of spots) { assert.ok(['steps', 'pattern'].includes(o.soon), o.id || o.k); for (const P of [kid(5), kid(4), kid(null), kid(5, 3, 1)]) assert.equal(kindAt(P, o), o.soon); for (const P of [kid(6), kid(9), kid(5, 4), kid(5, 0, 2)]) assert.equal(kindAt(P, o), 'magic'); }
  assert.equal(kindAt(kid(5), { by: 'lift' }), 'lift'); const l = REGIONS.map(r => region(r, BASE.find(i => i.id === r.isle))).flatMap(r => r.links).filter(l => l.by === 'magic'); assert.ok(l.length && l.every(l => l.soon));
});
