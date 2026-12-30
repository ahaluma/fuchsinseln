// Wilde Tiere, die frei über eine Insel laufen: Herden in der Savanne, Koalas und Kängurus in Australien.
// Sie stellen keine Aufgaben und sind kein Geschenk. Ein Tipp, und sie freuen sich.
import { sfx } from './audio.js';
import { G, burst } from './core.js';
import { DARK, WILD } from './wildart.js';

/** Wer wo lebt: Tier, Bereich der Insel (x, y zur Mitte), Umkreis und Anzahl. */
export const HERDS = {
  savanna: [['zebra', -540, 190, 130, 2], ['zebra', -150, 230, 170, 3], ['giraffe', -520, -110, 120, 1], ['giraffe', 215, 180, 130, 1], ['rhino', 215, 270, 130, 1], ['rhino', -210, 110, 130, 1], ['lion', 210, -170, 120, 1], ['lioness', 240, -240, 130, 1], ['elephant', 560, 150, 110, 1], ['zebra', 570, -210, 90, 1]],
  aussie: [['roo', -500, 210, 140, 2], ['bearkoala', -430, -70, 90, 1], ['roo', 0, 230, 170, 2], ['bearkoala', 30, 120, 120, 1], ['roo', 480, 190, 120, 1]],
};
/** Klettern gern: so viele Koalas sitzen in Bäumen dieser Insel. */
export const CLIMB = { aussie: 5 };

/** Tiere einer Insel. `free(x, y)` sagt, ob dort Platz ist, `zone(x, y)` nennt den Bereich, den das Tier nie verlässt. */
export function herd(place, isle, free, zone, rnd = Math.random) {
  const out = []; for (const [k, X, Y, r, n] of HERDS[place] || []) { const cx = isle.x + X, cy = isle.y + Y, home = zone(cx, cy);
    for (let i = 0; i < n; i++) { const a = { k, cx, cy, r, home, face: rnd() < .5 ? -1 : 1, walk: rnd() * 9, rest: rnd() * 3, hop: 0, s: .72 + rnd() * .1 }; const p = spot(a, free, zone, rnd); if (!p) continue; Object.assign(a, p); a.tx = a.x; a.ty = a.y; out.push(a); } }
  return out;
}
function spot(a, free, zone, rnd) { for (let t = 0, n = a.x === undefined ? 900 : 40; t < n; t++) { const q = rnd() * 6.283, d = Math.sqrt(rnd()) * a.r, x = a.cx + Math.cos(q) * d, y = a.cy + Math.sin(q) * d * .75; if (free(x, y) && zone(x, y) === a.home && (a.x === undefined || way(a, x, y, free, zone))) return { x, y }; } return null; }
const way = (a, x, y, free, zone) => { const n = Math.ceil(Math.hypot(x - a.x, y - a.y) / 18); for (let i = 1; i <= n; i++) { const X = a.x + (x - a.x) * i / n, Y = a.y + (y - a.y) * i / n; if (!free(X, Y) || zone(X, Y) !== a.home) return false; } return true; };
export function roam(list, dt, free, zone, rnd = Math.random) {
  for (const a of list) { a.hop = Math.max(0, a.hop - dt); if (a.hop) continue; const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), v = WILD[a.k].v; a.go = d > 3; if (a.go) { const m = Math.min(d, v * dt); a.x += dx / d * m; a.y += dy / d * m; a.walk += m; if (Math.abs(dx) > 6) a.face = Math.sign(dx); } else if ((a.rest -= dt) < 0) { a.rest = 1.5 + rnd() * 5; const p = spot(a, free, zone, rnd); if (p) { a.tx = p.x; a.ty = p.y; } } }
}
/** Tipp auf ein Tier: Es hüpft, und Herzen steigen auf. */
export function petWild(list, X, Y, sx, sy) { const a = list.filter(a => Math.abs(a.x - X) < 46 && Y < a.y + 8 && Y > a.y - WILD[a.k].box[3] * a.s).sort((a, b) => b.y - a.y)[0]; if (!a) return false; a.hop = .55; sfx.pet(); burst(sx, sy - 20, 5, { key: 'heart', s: .45, v: 130, g: -40 }); return true; }
export function drawWild(ctx, spr, a) {
  const w = WILD[a.k], T = G.T, up = a.hop ? Math.sin(a.hop / .55 * Math.PI) * 26 : w.hop && a.go ? Math.abs(Math.sin(a.walk * .045)) * 26 : 0; spr(ctx, 'w-shade', a.x, a.y, a.s * w.box[0] / 170, { alpha: 1 - up / 60 });
  ctx.save(); ctx.translate(a.x, a.y - up); ctx.scale(a.s * a.face, a.s); const bob = a.go && !w.hop ? Math.abs(Math.sin(a.walk * .09)) * 2.5 : Math.sin(T * 2 + a.cx + a.walk) * .8;
  const legs = far => { if (!w.legs) return; const [xs, h, t, c, hoof, stripes] = w.legs; ctx.lineCap = 'round'; for (const i of far ? [1, 3] : [0, 2]) { const q = a.go ? Math.sin(a.walk * .09 + (i === 0 || i === 3 ? 0 : Math.PI)) : a.hop ? .6 * (i < 2 ? -1 : 1) : 0, x = xs[i], fx = x + q * h * .32, fy = -t * .5 - (a.go ? Math.max(0, Math.cos(a.walk * .09 + (i === 0 || i === 3 ? 0 : Math.PI))) * 5 : 0); ctx.beginPath(); ctx.moveTo(x, -h - 6); ctx.lineTo(fx, fy); ctx.lineWidth = t; ctx.strokeStyle = c; ctx.stroke(); if (stripes) { ctx.setLineDash([.1, 13]); ctx.lineCap = 'butt'; ctx.setLineDash([5, 8]); ctx.strokeStyle = DARK; ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round'; } if (far) { ctx.strokeStyle = 'rgba(43,34,51,.16)'; ctx.stroke(); } ctx.beginPath(); ctx.arc(fx, fy + t * .08, t * .5, 0, Math.PI); ctx.fillStyle = hoof; ctx.fill(); } };
  legs(true); legs(false); spr(ctx, 'w-' + a.k, 0, -bob, 1); ctx.restore();
}
