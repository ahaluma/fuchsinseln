import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, LANDS, REGIONS, bridgeLand, region } from '../js/lands.js';
import { inside, waterways } from '../js/way.js';
const isles = [...BASE.map(i => ({ ...i })), ...LANDS.flatMap(l => bridgeLand(l, BASE.find(i => i.id === l.start)).isles)], by = Object.fromEntries(isles.map(i => [i.id, i]));
for (const i of isles) i.drop = i.high ? 62 : 20;
for (const c of REGIONS) by[c.isle].region = region(c, by[c.isle]);
const route = waterways(isles), low = isles.filter(i => !i.high);
/** Stelle am Anleger einer Insel. */
const land = i => i.region ? { x: i.x - i.region.s * i.rx * .8, y: i.y } : { x: i.x, y: i.y + i.ry * .4 };

test('Inseln passen in das Bitmuster der Wegsuche', () => assert.ok(isles.length <= 32));
test('zwischen allen Inseln gibt es einen Wasserweg, der keine andere Insel überquert', () => {
  for (const A of low) for (const B of low) if (A !== B) {
    const a = land(A), pts = [a, ...route(a, land(B))], name = `${A.id} ${B.id}`; assert.deepEqual(pts.at(-1), land(B)); let len = 0;
    for (let k = 1; k < pts.length; k++) { const p = pts[k - 1], q = pts[k], d = Math.hypot(q.x - p.x, q.y - p.y), n = Math.ceil(d / 8); len += d;
      for (let j = 0; j <= n; j++) { const x = p.x + (q.x - p.x) * j / n, y = p.y + (q.y - p.y) * j / n; for (const i of isles) if (i !== A && i !== B) assert.ok(!inside(i, x, y, 1.02), `${name} über ${i.id}`); else if (inside(i, x, y) && i.region) assert.equal(i.region.zone(x, y), 'low', `${name} durch ${i.id}`); } }
    const air = Math.hypot(a.x - land(B).x, a.y - land(B).y); assert.ok(len < air * 1.45 + 900, `${name}: Umweg ${Math.round(len)} statt ${Math.round(air)}`);
  }
});
test('freie Fahrt bleibt gerade, und auf der eigenen Insel läuft der Fuchs direkt', () => {
  assert.equal(route({ x: 3300, y: 2700 }, { x: 3200, y: 2900 }).length, 1); assert.equal(route({ x: 2000, y: 1900 }, { x: 2800, y: 2000 }).length, 1);
});
