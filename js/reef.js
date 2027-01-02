// Krakeninsel: Perlen nehmen gegen den Kraken und mit zwei Würfeln alle Möglichkeiten finden.
import { num } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp } from './core.js';
import { pips } from './grove.js';
import { RIGHT, pearls, ways } from './isletasks.js';
import { INK, PAPER, at, box, dot, oval, stroke } from './pen.js';
import { Dock } from './pier.js';
import { BEACH } from './shore.js';

const PINK = '#ff9ad0', GOLD = '#ffc933', SIDE = ['#e8435a', '#3f8efc'], sum = a => a.reduce((x, v) => x + v, 0);
/** Perle, Mitte bei x und y. */
export const pearl = (ctx, x, y, r, col = PINK) => { dot(ctx, x, y, r, col, Math.max(1.5, r * .14)); oval(ctx, x - r * .32, y - r * .36, r * .24, r * .16, 'rgba(255,255,255,.85)'); };
/** Würfel mit n Augen, Mitte bei x und y, halbe Kante r, side: 0 rot, 1 blau. */
export const die = (ctx, n, x, y, r, side) => { box(ctx, x - r, y - r, 2 * r, 2 * r, r * .3, SIDE[side], Math.max(2, r * .09)); for (const [a, b] of pips(n)) dot(ctx, x + a * r, y + b * r, r * .17, '#fff'); };

/* ---------- Perlen nehmen ---------- */
/** Abwechselnd 1 bis k Perlen nehmen. Wer die letzte nimmt, gewinnt. Das Kind beginnt und kann immer gewinnen. */
export class Nim extends Dock {
  constructor(...a) { super('nim', 'octopus', ...a); this.dress(BEACH); this.turns = []; this.gone = []; }
  get keys() { return Array.from({ length: this.task?.k || 2 }, (_, i) => 'n' + (i + 1)); }
  get rest() { return this.task.n - sum(this.turns); }
  place(L) { L = super.place(L); const x0 = L.tall ? 12 : L.fx + 56 * L.s, x1 = L.tall ? G.W - 12 : L.px - 62 * L.s, y0 = L.tall ? L.top : G.top + 12, y1 = L.floor - 4; return { ...L, w: x1 - x0, mx: (x0 + x1) / 2, my: (y0 + y1) / 2 + 16, h: y1 - y0 - 32, y0 }; }
  take(v, mine) { const n = this.rest; for (let i = 0; i < v; i++) this.gone.push({ i: n - 1 - i, t: 0, mine }); this.turns.push(v); sfx.count(v); }
  async act(key) {
    const v = Number(key[1]), { k, clever } = this.task; if (v > this.rest) return sfx.no(); this.busy = true; this.mood = 'smile'; this.take(v, 1); await this.wait(650); if (RIGHT.nim(this.task, this.turns)) return this.solved();
    this.think = true; await this.wait(750); this.think = false; const left = this.rest; this.take(clever && pearls(left, k) || 1 + Math.floor(Math.random() * Math.min(k, left)), 0); await this.wait(650); if (this.rest) { this.busy = false; this.idle = 0; return; }
    // Der Krake hat die letzte Perle. Beim nächsten Versuch liegen die Perlen in Gruppen, an denen sich der Trick entdecken lässt.
    this.cheer = true; await this.wrong(); this.cheer = false; this.bad = 0; this.turns = []; this.gone = [];
  }
  play(dt) { for (const q of this.gone) q.t += dt * 2; }
  hint() { const r = this.rest, { k } = this.task; return this.key('n' + (this.reveals() ? pearls(r, k) || 1 : 1 + Math.floor(G.T / 2.2) % Math.min(r || 1, k))); }
  icon(ctx, key, x, y, w) { const n = Number(key[1]), r = Math.min(w * .1, 10); ctx.globalAlpha = n > this.rest ? .3 : 1; num(ctx, n, x, y - w * .14, w * .46); for (let j = 0; j < n; j++) pearl(ctx, x + (j - (n - 1) / 2) * r * 2.1, y + w * .28, r); ctx.globalAlpha = 1; }
  /** Platz jeder Perle. Nach einer verlorenen Runde liegen immer k + 1 zusammen. */
  rows() {
    const { mx, my, w, h } = this.L, { n, k } = this.task, tall = this.L.tall; if (!this.misses) { const per = tall ? 6 : 9, rows = Math.ceil(n / per), cols = Math.min(per, n), r = Math.min(w * .86 / cols / 2.2, h * .76 / rows / 2.4, 27), d = r * 2.2; return { r, at: i => { const q = Math.floor(i / per), m = Math.min(per, n - q * per); return [mx + (i % per - (m - 1) / 2) * d, my + (q - (rows - 1) / 2) * d * 1.1]; } }; }
    const per = k + 1, sets = Math.ceil(n / per), rows = Math.min(tall ? 5 : 3, sets), lanes = Math.ceil(sets / rows), cols = lanes * (per + .8) - .8, r = Math.min(w * .86 / cols / 2.2, h * .8 / rows / 2.6, 27), d = r * 2.2; return { r, per, at: i => { const q = Math.floor(i / per); return [mx + (Math.floor(q / rows) * (per + .8) + i % per - (cols - 1) / 2) * d, my + (q % rows - (rows - 1) / 2) * d * 1.18]; } };
  }
  draw(ctx) {
    const L = this.L, { mx, my, w, h, s, px, gy } = L, R = this.rows(), { r } = R; this.drawSky(ctx); this.mound(ctx); box(ctx, mx - w / 2, my - h / 2, w, h, Math.min(h * .45, 70), '#dfc384', 4);
    if (R.per) for (let q = 0; q * R.per < this.rest; q++) { const m = Math.min(R.per, this.rest - q * R.per), [a, y] = R.at(q * R.per), [b] = R.at(q * R.per + m - 1); box(ctx, a - r * 1.2, y - r * 1.2, b - a + r * 2.4, r * 2.4, r, m === R.per ? 'rgba(255,255,255,.6)' : 'rgba(255,226,122,.95)', 2); }
    for (let i = 0; i < this.rest; i++) pearl(ctx, ...R.at(i), r, i ? PINK : GOLD); this.drawHost(ctx, this.happy || this.cheer ? 'joy' : 'smile', px, gy - (this.cheer ? Math.abs(Math.sin(G.T * 8)) * 10 * s : 0), .78 * s); this.drawFox(ctx);
    for (const g of this.gone) if (g.t < 1) { const [x, y] = R.at(g.i), q = g.t * g.t; pearl(ctx, lerp(x, g.mine ? L.fx : px, q), lerp(y, gy - 50 * s, q) - Math.sin(g.t * Math.PI) * 40, r, g.i ? PINK : GOLD); }
    if (this.think) { box(ctx, px - 42 * s, gy - 178 * s, 84 * s, 44 * s, 18 * s, PAPER, 3); for (let i = 0; i < 3; i++) dot(ctx, px + (i - 1) * 20 * s, gy - 156 * s - Math.max(0, Math.sin(G.T * 8 - i)) * 4, 4.5 * s, INK); }
    box(ctx, mx - 30, L.y0 - 4, 60, 36, 12, PAPER, 3); num(ctx, this.rest, mx, L.y0 + 14, 24); this.drawKeys(ctx);
  }
}

/* ---------- Zwei Würfel ---------- */
/** Die Würfel antippen, bis sie zur Zahl passen, und alle Möglichkeiten finden. Rot 1 und Blau 3 ist etwas anderes als Rot 3 und Blau 1. */
export class Dice extends Dock {
  constructor(...a) { super('dice', 'octopus', ...a); this.dress(BEACH); this.v = [1, 1]; this.list = []; this.twice = -1; this.roll = [0, 0]; }
  get keys() { return ['ok']; }
  place(L) {
    L = super.place(L); const n = ways(this.task).length, x0 = L.tall ? 14 : L.fx + 56 * L.s, x1 = L.tall ? G.W - 14 : L.px - 62 * L.s, w = x1 - x0, y0 = L.tall ? L.top : G.top + 12, h = L.floor - 6 - y0, sh = clamp(h * .2, 38, 60);
    if (L.tall) { const r = Math.min(w * .15, h * .15, 62), cols = 3, rows = Math.ceil(n / cols), cw = w / cols, hh = Math.min((h * .5 - 14) / rows, 62); return { ...L, r, sh, top: y0, signx: G.W / 2, dx: [G.W / 2 - r * 1.5, G.W / 2 + r * 1.5], dy: y0 + sh + 18 + r, slot: i => [x0 + (i % cols + .5) * cw, y0 + sh + r * 2 + 36 + (Math.floor(i / cols) + .5) * hh], cw: cw - 8, hh: hh - 8 }; }
    const r = Math.min(w * .11, (h - sh - 24) / 2, 62), cx = x0 + w * .29, cols = 2, rows = Math.ceil(n / cols), cw = w * .2, hh = Math.min(h / rows, 66); return { ...L, r, sh, top: y0, signx: cx, dx: [cx - r * 1.4, cx + r * 1.4], dy: y0 + sh + (h - sh) / 2 + 4, slot: i => [x0 + w * .6 + (i % cols + .5) * cw, y0 + h / 2 + (Math.floor(i / cols) - (rows - 1) / 2) * hh], cw: cw - 8, hh: hh - 8 };
  }
  touch(x, y) { const { dx, dy, r } = this.L, i = dx.findIndex(X => Math.abs(X - x) < r + 10 && Math.abs(dy - y) < r + 12); if (i < 0) return; this.v[i] = this.v[i] % 6 + 1; this.roll[i] = 1; sfx.count(this.v[i]); }
  async check() {
    this.busy = true; const k = this.v.join(''), t = this.task, old = this.list.indexOf(k); if (!ways(t).includes(k) || old >= 0) { this.twice = old; await this.wrong(); this.bad = 0; this.twice = -1; return; }
    this.list.push(k); sfx.rod(this.list.length / ways(t).length); const [x, y] = this.L.slot(this.list.length - 1); burst(x, y, 12); await this.wait(350); if (RIGHT.dice(t, this.list)) return this.solved(); this.busy = false; this.idle = 0;
  }
  play(dt) { this.roll = this.roll.map(r => Math.max(0, r - dt * 5)); }
  hint() { const { dx, dy } = this.L, i = Math.floor(G.T / 2.2) % 2; if (!this.reveals()) return { x: dx[i], y: dy }; const k = ways(this.task).find(k => !this.list.includes(k)), j = [0, 1].find(j => Number(k?.[j]) !== this.v[j]); return j === undefined || !k ? this.key('ok') : { x: dx[j], y: dy }; }
  draw(ctx) {
    const L = this.L, t = this.task, { r, sh, top, signx, dx, dy, cw, hh } = L, f = sh * .7, W = f * 5.4; this.drawSky(ctx); this.mound(ctx); box(ctx, signx - W / 2, top, W, sh, 14, '#ffe27a', 4); const y = top + sh / 2, X = k => signx - W / 2 + f * k;
    for (const i of [0, 1]) box(ctx, X(.5 + i * 1.5), y - f * .36, f * .72, f * .72, 6, SIDE[i], 2.5); num(ctx, t.op, X(1.6), y, f * .9); num(ctx, '=', X(3.1), y, f * .9); num(ctx, t.n, X(4.3), y, f);
    dx.forEach((x, i) => at(ctx, x + (this.bad && this.twice < 0 ? Math.sin(G.T * 40) * 4 : 0), dy - Math.sin(this.roll[i] * Math.PI) * 12, () => die(ctx, this.v[i], 0, 0, r, i), 1, this.roll[i] * .3)); num(ctx, t.op, signx, dy, r * .75);
    ways(t).forEach((_, i) => { const [x, y] = L.slot(i), k = this.list[i], q = Math.min(hh * .36, cw * .2), z = this.twice === i ? Math.sin(G.T * 40) * 4 : 0; box(ctx, x - cw / 2 + z, y - hh / 2, cw, hh, 10, k ? this.twice === i ? '#ffb3a8' : '#fff4dc' : 'rgba(255,255,255,.5)', k ? 3 : 2); if (k) for (const j of [0, 1]) die(ctx, Number(k[j]), x + z + (j ? 1 : -1) * cw * .22, y, q, j); });
    this.drawCast(ctx); this.drawKeys(ctx);
  }
}
