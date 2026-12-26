import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, LANDS, LOOKS, bridgeLand } from '../js/lands.js';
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
  for (const i of all) assert.ok(i.x - i.rx * 1.1 > 0 && i.y - i.ry * 1.1 > 0 && i.x + i.rx * 1.1 < 4900 && i.y + i.ry * 1.1 + 62 < 4400, i.id);
});
test('eine Landschaft lässt sich an jede andere Insel hängen', () => {
  const from = { id: 'x', x: 1000, y: 1000 }, { isles, bridges } = bridgeLand({ ...LANDS[2], id: 'q' }, from);
  assert.equal(bridges[0].a, 'x'); assert.equal(bridges.at(-1).reward, 'igloo'); assert.equal(bridges.filter(b => b.reward).length, 1); assert.deepEqual([isles[0].x, isles[0].y], [1470, 1130]);
});
