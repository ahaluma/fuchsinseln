import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, REGIONS, region } from '../js/lands.js';
import { HERDS, herd, roam } from '../js/wild.js';

test('freie Tiere verlassen ihren Bereich nie und laufen nicht über Schluchten', () => {
  for (const id in HERDS) {
    const c = REGIONS.find(r => r.isle === id), i = BASE.find(i => i.id === id), g = region(c, i), free = (x, y) => ((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2 < .6 && !g.gap(x, y, 30), zone = (x, y) => g.zone(x, y), list = herd(id, i, free, zone);
    assert.equal(list.length, HERDS[id].reduce((n, h) => n + h[4], 0), id); let way = 0;
    for (let t = 0; t < 6000; t++) { const old = list.map(a => a.x); roam(list, 1 / 30, free, zone); for (const [n, a] of list.entries()) { way += Math.abs(a.x - old[n]); if (t % 5 === 0) assert.ok(zone(a.x, a.y) === a.home && !g.gap(a.x, a.y, 20), a.k); } }
    assert.ok(way > 1000);
  }
});
