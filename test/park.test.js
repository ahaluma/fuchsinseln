import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE } from '../js/lands.js';
import { AGAIN, GREEN, RIDES, SEATS, runs } from '../js/park.js';
import { circuit, track } from '../js/track.js';
const isle = BASE.find(i => i.id === 'play'), on = (x, y, k = .84) => (x / isle.rx) ** 2 + (y / isle.ry) ** 2 < k ** 2;
test('jedes Gerät steht auf der Insel, ist einzeln antippbar und hat eine Dauer', () => {
  assert.equal(new Set(RIDES.map(r => r.k)).size, RIDES.length);
  for (const r of RIDES) { for (const p of [r.stand, r.out || r.stand]) assert.ok(on(r.x + p[0], r.y + p[1]), r.k); assert.ok(r.dur > 0 && r.dur < 10 || ['saw', 'coaster'].includes(r.k), r.k); }
  for (const a of RIDES) for (const b of RIDES) if (a !== b) assert.ok(Math.hypot(a.x + a.hit[0] - b.x - b.hit[0], a.y + a.hit[1] - b.y - b.hit[1]) > 105, `${a.k} ${b.k}`);
  assert.ok(!SEATS.includes('coaster')); for (const [k, x, y] of GREEN) assert.ok(on(x, y, .88), `${k} ${x}`);
});
test('die Achterbahn fährt nach der Reparatur, bis wieder genug Aufgaben gelöst sind', () => {
  const P = n => ({ coaster: n, skills: { bridge: { solved: 20 } } });
  assert.equal(runs(P(null)), false); assert.equal(runs(P(20)), true); assert.equal(runs(P(21 - AGAIN)), true); assert.equal(runs(P(20 - AGAIN)), false);
});
test('Schienen: gleichmäßige Strecke, ein Looping dreht den Wagen einmal herum', () => {
  const t = track([[0, 0], [200, 0], ['loop', 400, 0, 100], [600, 0], [800, 0]]); let turn = 0, last = t.at(0).a; for (let s = 5; s <= t.len; s += 5) { const a = t.at(s).a; turn += Math.atan2(Math.sin(a - last), Math.cos(a - last)); last = a; } assert.ok(Math.abs(Math.abs(turn) - Math.PI * 2) < .2, turn);
  const c = circuit([[0, 0], [100, 50], [200, 0], [100, -50]]), a = c.at(0), b = c.at(c.len); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1);
});
