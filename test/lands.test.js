import test from 'node:test';
import assert from 'node:assert/strict';
import { FRIENDS } from '../js/friends.js';
import { inside } from '../js/way.js';
import { BASE, LANDS, LOOKS, REGIONS, bridgeLand, region } from '../js/lands.js';
const built = LANDS.map(l => ({ l, ...bridgeLand(l, BASE.find(i => i.id === l.start)) })), all = [...BASE, ...built.flatMap(b => b.isles)], byId = Object.fromEntries(all.map(i => [i.id, i]));
// Rand einer Insel in Richtung der anderen, mit derselben Welle wie in world.js
const wob = (i, a) => 1 + .055 * Math.sin(3 * a + i.x) + .035 * Math.sin(5 * a + i.y);
const edge = i => Array.from({ length: 90 }, (_, n) => { const a = n / 90 * Math.PI * 2, w = wob(i, a); return [i.x + Math.cos(a) * i.rx * w, i.y + Math.sin(a) * i.ry * w]; });
const gap = (a, b) => { let d = Infinity; for (const [x, y] of edge(a)) for (const [X, Y] of edge(b)) d = Math.min(d, Math.hypot(x - X, y - Y)); return d; };
test('Namen der Inseln und Brücken sind eindeutig, alte Brücken behalten ihren Namen, b5 bleibt frei', () => {
  const ids = built.flatMap(b => b.bridges.map(q => q.id)); assert.equal(new Set(ids).size, ids.length); assert.equal(Object.keys(byId).length, all.length);
  assert.deepEqual(ids.filter(i => i[0] === 'b'), ['b0', 'b1', 'b2', 'b3', 'b4', 'b10', 'b11', 'b12', 'b6', 'b7', 'b8', 'b9', 'b13', 'b14']);
  for (const l of LANDS) assert.ok(LOOKS[l.look] && BASE.some(i => i.id === l.start));
});
test('Inseln überdecken sich nicht und Brücken haben eine brauchbare Länge', () => {
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) assert.ok(gap(all[a], all[b]) > 55, `${all[a].id} ${all[b].id}`);
  for (const q of built.flatMap(b => b.bridges)) { const d = gap(byId[q.a], byId[q.b]); assert.ok(d < 215, `${q.id} ${d}`); }
  for (const i of all) assert.ok(i.x - i.rx * 1.1 > 0 && i.y - i.ry * 1.1 > 0 && i.x + i.rx * 1.1 < 8700 && i.y + i.ry * 1.1 + 62 < 4400, i.id);
});
test('Zusätzliche Brücken ergeben Rundwege, kreuzen sich nicht und führen über keine andere Insel', () => {
  const rim = (i, to) => { const a = Math.atan2((to.y - i.y) / i.ry, (to.x - i.x) / i.rx), w = wob(i, a) * .95; return { x: i.x + Math.cos(a) * i.rx * w, y: i.y + Math.sin(a) * i.ry * w }; }, side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  for (const { l, bridges } of built.filter(b => b.l.more)) {
    const q = bridges.map(b => ({ ...b, p: rim(byId[b.a], byId[b.b]), q: rim(byId[b.b], byId[b.a]) })); assert.equal(new Set(q.map(b => [b.a, b.b].sort().join())).size, q.length);
    for (const a of q) { for (const i of all) if (i.id !== a.a && i.id !== a.b) for (let t = 0; t <= 1; t += .1) assert.ok(!inside(i, a.p.x + (a.q.x - a.p.x) * t, a.p.y + (a.q.y - a.p.y) * t, 1.05), `${a.id} ${i.id}`); for (const b of q) if (a !== b) assert.ok(!(side(a.p, a.q, b.p) * side(a.p, a.q, b.q) < 0 && side(b.p, b.q, a.p) * side(b.p, b.q, a.q) < 0), `${a.id} ${b.id}`); }
    // Fehlt eine zusätzliche oder eine umgangene Brücke, kommt der Fuchs trotzdem überall hin.
    for (const [id] of l.more) { const seen = new Set([l.start]); for (const k of seen) for (const b of bridges) if (b.id !== id) { if (b.a === k) seen.add(b.b); if (b.b === k) seen.add(b.a); } assert.equal(seen.size, l.path.length + 1); }
  }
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
test('jede Landschaft hat einen eigenen Grundriss und behält alle Namen aus alten Spielständen', () => {
  const want = { desert: 'w0 w1 w2 w3 w4 w5 w6', snow: 'n0 n1 n2 n3 n4 n5 n6 n7', jungle: 'r0 r1 r2 r3 r4 r5 r6 r7', dino: 'j0 j1 j2 j3 j4 j5 j6 j7', aussie: 'a0 a1 a2 a3 a4 a5 a6', savanna: 's0 s1 s2 s3 s4 s5 s6 s7', nepal: 'h0 h1 h2 h3 h4 h5 h6 h7' };
  const wall = ['gate', 'stairs', 'shapes'], land = Object.fromEntries(REGIONS.map(c => [c.isle, region(c, byId[c.isle])])); for (const k in want) assert.equal(land[k].links.map(l => l.id).join(' '), want[k]);
  for (const c of REGIONS) for (const o of c.obstacles) assert.equal(o.wall !== undefined, wall.includes(o.by), o.id);
  // Anteil der Insel, der in beiden Grundrissen gleich ist: Graben oder Wand an derselben Stelle, auch gespiegelt.
  const map = (g, f) => { const s = new Set(); for (let u = -.8; u <= .8; u += .04) for (let v = -.7; v <= .7; v += .05) if (g.gap(g.isle.x + f * u * g.isle.rx, g.isle.y + v * g.isle.ry)) s.add(u.toFixed(2) + v.toFixed(2)); return s; }, all = Object.values(land);
  for (const a of all) for (const b of all) if (a !== b) for (const f of [1, -1]) { const A = map(a, 1), B = map(b, f), same = [...A].filter(k => B.has(k)).length / new Set([...A, ...B]).size; assert.ok(same < .6, `${a.isle.id} ${b.isle.id} ${same.toFixed(2)}`); }
});
test('jeder Weg an Land bleibt im Bereich und führt um Gräben und Wände herum', () => {
  for (const c of REGIONS) { const g = region(c, byId[c.isle]), pts = g.links.flatMap(l => [l.pi, l.qi]); for (const a of pts) for (const b of pts) if (a !== b && g.zone(a.x, a.y) !== 'low' && g.zone(a.x, a.y) === g.zone(b.x, b.y)) { const way = [a, ...g.walk(a, b)]; for (let k = 1; k < way.length; k++) for (let q = 0; q <= 20; q++) { const x = way[k - 1].x + (way[k].x - way[k - 1].x) * q / 20, y = way[k - 1].y + (way[k].y - way[k - 1].y) * q / 20; assert.ok(!g.gap(x, y), `${c.isle} ${Math.round(x)},${Math.round(y)}`); } } }
});
test('Tierfreunde stehen frei, und neben ihnen ist Platz für den Fuchs', () => {
  for (const c of REGIONS) { const i = byId[c.isle], g = region(c, i); for (const f of FRIENDS.filter(f => f.at === c.isle)) { const x = i.x + f.x, y = i.y + f.y; assert.ok(!g.gap(x, y, 20) && !g.gap(x + 80, y + 45, 5) && inside(i, x + 80, y + 45, .97), f.k); assert.equal(g.zone(x, y), g.zone(x + 80, y + 45), f.k); } }
});
test('Wahrzeichen stehen frei und nicht vor einem Hindernis', () => {
  for (const c of REGIONS) { const g = region(c, byId[c.isle]); for (const m of g.marks) { assert.ok(!g.gap(m.x, m.y, 20), m.k); for (const l of g.links) for (const p of [l.pi, l.qi]) assert.ok(Math.hypot(p.x - m.x, p.y - m.y) > 75, `${m.k} ${l.id}`); } }
});
