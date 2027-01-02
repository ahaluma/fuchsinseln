import test from 'node:test';
import assert from 'node:assert/strict';
import { FRIENDS } from '../js/friends.js';
import { BASE, LANDS, REGIONS, bridgeLand, region } from '../js/lands.js';
import { GROUPS } from '../js/next.js';
import { RIDES } from '../js/park.js';
import { HIGH, SITES } from '../js/sites.js';
import { inside } from '../js/way.js';

const ISLES = [...BASE, ...LANDS.flatMap(l => bridgeLand(l, BASE.find(i => i.id === l.start)).isles)], isle = id => ISLES.find(i => i.id === id), HALF = { bed: [77, 52], pond: [104, 52], well: [45, 18], tower: [60, 14], sort: [72, 8], glance: [84, 14], birds: [55, 8], knock: [45, 6], more: [78, 8], cubes: [70, 20], views: [60, 6], feed: [72, 8], check: [72, 8], memory: [66, 8], pairs: [70, 8], cargo: [66, 8], place: [74, 6], column: [52, 6], plan: [72, 8], order: [68, 6], rank: [78, 8], track: [94, 8], loop: [72, 14], route: [78, 8], scoop: [72, 6], nim: [68, 10], dice: [54, 6], turn: [84, 8], corners: [66, 10], fold: [44, 6], jug: [62, 10], weigh: [86, 8], pour: [64, 10] };
test('jedes Bauwerk steht ganz auf seiner Insel und nicht in einer Schlucht oder Felswand', () => {
  for (const o of SITES) {
    const i = isle(o.at), c = REGIONS.find(r => r.isle === o.at), g = c && region(c, i), [a, b] = HALF[o.set]; assert.ok(i && GROUPS[o.set].includes(o.by) && HIGH[o.set] && o.clear, o.id);
    for (const [x, y] of [[-a, 0], [a, 0], [0, -b], [0, b], [0, 0]]) { const X = i.x + o.x + x, Y = i.y + o.y + y; assert.ok(inside(i, X, Y, .95), `${o.id} ${x} ${y}`); assert.ok(!g?.gap(X, Y), `${o.id} in der Schlucht`); }
  }
});
test('Bauwerke verdecken weder Tiere noch Spielgeräte oder einander', () => {
  for (const o of SITES) { for (const f of FRIENDS.filter(f => f.at === o.at)) assert.ok(Math.hypot(f.x - o.x, f.y - o.y) > 90, `${o.id} ${f.k}`); for (const q of SITES) if (q !== o && q.at === o.at) assert.ok(Math.hypot(q.x - o.x, q.y - o.y) > 120, `${o.id} ${q.id}`); if (o.at === 'play') for (const r of RIDES) assert.ok(Math.hypot(r.x - o.x, r.y - o.y) > 90, `${o.id} ${r.k}`); }
});
test('Namen der Bauwerke sind eindeutig, und auf der Heimatinsel steht keines', () => { assert.equal(new Set(SITES.map(o => o.id)).size, SITES.length); assert.ok(SITES.every(o => o.place !== 'home' && o.at !== 'home')); });
test('an jedem Ort steht mindestens ein Beet und ein Brunnen, im Garten sind es seine eigenen Beete', () => { for (const p of new Set(SITES.map(o => o.place))) { const s = SITES.filter(o => o.place === p).map(o => o.set); assert.ok(s.includes('well') && (p === 'garden' || s.includes('bed')), p); } });
