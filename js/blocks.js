// Bausteine im Schrägbild: Würfelhaus, Zahlenplan, Umriss und Hammer.
import { num, spr } from './art.js';
import { INK, PAPER, at, box, dot, poly, stroke } from './pen.js';

/** Lage eines Feldes im Schrägbild: Mitte der Oberseite in Höhe z. a ist die halbe Breite eines Steins. */
export const iso = (x, y, z, w, d, a) => [(x - y - (w - d) / 2) * a, (x + y - (w + d) / 2 + 1) * a / 2 - z * a * .9];
/** Farben der Steine: oben, links, rechts. */
export const BRICKS = [['#ff6b5e', '#c94a40', '#e65a4e'], ['#ffd23f', '#d9a91c', '#efbd2b'], ['#7ed957', '#4fae33', '#66c444']];
/** Würfelhaus, Mitte des Bodens bei 0,0. tint: Farben je Turm von unten nach oben, sonst hat jedes Stockwerk seine eigene. roof: Dach und Fenster wachsen von 0 bis 1. mark(x, y): Zeichen auf einem Turm. */
export function house(ctx, h, a, { floor = true, roof = 0, mark, tint, tree, line = 2.5 } = {}) {
  const d = h.length, w = h[0].length, top = (x, y, z) => { const [X, Y] = iso(x, y, z, w, d, a); return [[X, Y - a / 2], [X + a, Y], [X, Y + a / 2], [X - a, Y]]; };
  if (floor) for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) poly(ctx, '#e9cf9c', line, ...top(x, y, 0));
  // Der Baum steht hinter der hinteren Ecke. Er zeigt, wie der Plan zur Baustelle liegt.
  if (tree) { const [X, Y] = iso(-.95, -.95, 0, w, d, a); spr(ctx, 'pine', X, Y, a / 62); }
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
    for (let z = 1; z <= h[y][x]; z++) {
      const t = top(x, y, z), b = top(x, y, z - 1), [O, L, R] = BRICKS[tint ? tint[y][x][z - 1] : (z - 1) % 3]; poly(ctx, L, line, t[3], t[2], b[2], b[3]); poly(ctx, R, line, t[2], t[1], b[1], b[2]); poly(ctx, O, line, ...t);
      if (roof) { const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = a * .2; for (const [m, k] of [[mid(t[3], b[2]), 1], [mid(t[2], b[1]), -1]]) poly(ctx, '#bfe6fa', line * .8, [m[0] - e, m[1] - e - k * e / 2], [m[0] + e, m[1] - e + k * e / 2], [m[0] + e, m[1] + e + k * e / 2], [m[0] - e, m[1] + e - k * e / 2]); }
    }
    if (roof && h[y][x]) { const t = top(x, y, h[y][x]), p = [t[0][0], t[0][1] + a * .5 - a * .8 * roof]; poly(ctx, '#6a5acd', line, t[3], t[2], p); poly(ctx, '#8a7bea', line, t[2], t[1], p); }
    const k = mark?.(x, y); if (!k) continue; const [X, Y] = iso(x, y, h[y][x], w, d, a), e = a * .13; dot(ctx, X, Y, a * .3, k === 'ok' ? '#7ed957' : PAPER, line);
    if (k === 'ok') stroke(ctx, a * .1, PAPER, [X - e, Y], [X - a * .02, Y + e], [X + e * 1.2, Y - e]); else { const u = k === 'up' ? 1 : -1; stroke(ctx, a * .1, '#e8435a', [X - e, Y + u * a * .05], [X, Y - u * a * .12], [X + e, Y + u * a * .05]); }
  }
}
/** Plan von oben mit Zahlen, in derselben Schräglage wie die Baustelle. */
export function plan(ctx, h, a) { const d = h.length, w = h[0].length; house(ctx, h.map(r => r.map(() => 0)), a, { tree: true }); for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) { const [X, Y] = iso(x, y, 0, w, d, a); num(ctx, h[y][x], X, Y, a * .82); } }
/** Feld unter dem Finger, auch wenn er eine Seite des Turms trifft. Vordere Türme zuerst. */
export function cellAt(h, a, px, py) {
  const d = h.length, w = h[0].length, cells = h.flatMap((row, y) => row.map((_, x) => [x, y])).sort((p, q) => q[0] + q[1] - p[0] - p[1]);
  return cells.find(([x, y]) => { const [X, Y] = iso(x, y, h[y][x], w, d, a), foot = iso(x, y, 0, w, d, a)[1], u = Math.abs(px - X) / a; return u <= 1 && py >= Y - (1 - u) * a / 2 && py <= foot + (1 - u) * a / 2; }) || null;
}
/** Umriss aus Quadraten, Mitte bei 0,0. tint: jedes Stockwerk hat seine Farbe wie im Haus. */
export function skyline(ctx, list, w, h, tint) { const s = Math.min(w / list.length, h / Math.max(3, ...list)), y = s * Math.max(3, ...list) / 2; stroke(ctx, 3, INK, [-s * list.length / 2 - 5, y], [s * list.length / 2 + 5, y]); list.forEach((n, x) => { for (let z = 0; z < n; z++) box(ctx, (x - list.length / 2) * s, y - (z + 1) * s, s, s, 2, BRICKS[tint ? z % 3 : 1][0], 2.5); }); }
/** Hammer, Mitte bei 0,0, etwa 60 groß. */
export const hammer = ctx => at(ctx, 0, 0, () => { box(ctx, -5, -14, 11, 46, 5, '#c98f5e', 3); box(ctx, -25, -30, 44, 21, 6, '#8fa3b5', 3); box(ctx, 17, -27, 9, 15, 3, '#6b7f92', 3); }, 1, .6);
