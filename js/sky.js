// Nachthimmel: alle Sternbilder, dazu die Gesamtzahl der Sterne und die nächste Belohnung. Ein Tipp zählt ein Sternbild vor.
import { num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, clamp, go } from './core.js';
import { TEN, constellation, nextReward, starAt, stars } from './stars.js';

export class Sky extends Scene {
  constructor(back) { super(); this.back = back; this.page = this.pages() - 1; this.dots = Array.from({ length: 70 }, (_, i) => [Math.abs(Math.sin(i * 12.9) * 43758) % 1, Math.abs(Math.sin(i * 78.2) * 12543) % 1, i % 3]); }
  get n() { return stars(G.P); }
  /** Ein Feld pro volles Sternbild und eines für das angefangene. */
  fields() { return Math.floor(this.n / TEN) + 1; }
  pages() { return Math.ceil(this.fields() / 6); }
  buttons() {
    const b = [this.corner('bBack', () => go(this.back))], r = b[0].r, y = G.H - G.bottom - r - 12;
    if (this.page > 0) b.push({ key: 'bBack', r, x: G.left + r + 12, y, act: () => this.turn(-1) }); if (this.page < this.pages() - 1) b.push({ key: 'bNext', r, x: G.W - G.right - r - 12, y, act: () => this.turn(1) }); return b;
  }
  turn(d) { this.page = clamp(this.page + d, 0, this.pages() - 1); this.on = null; }
  cards() {
    const r = this.btnR(), top = G.top + r * 2 + 26, bot = G.H - G.bottom - r * 2 - 30, w = G.W - G.left - G.right, h = bot - top, c = w > h ? 3 : 2, q = 6 / c, s = Math.min(w / c, h / q);
    return Array.from({ length: 6 }, (_, k) => ({ i: this.page * 6 + k, x: G.left + w / 2 + (k % c - (c - 1) / 2) * Math.min(w / c, s * 1.25), y: top + h / 2 + (Math.floor(k / c) - (q - 1) / 2) * Math.min(h / q, s * 1.1), s: s / 124 }));
  }
  lit(i) { return clamp(this.n - i * TEN, 0, TEN); }
  down(x, y) { const c = this.cards().find(c => Math.abs(c.x - x) < 58 * c.s && Math.abs(c.y - y) < 58 * c.s); if (!c || !this.lit(c.i)) return; this.on = { i: c.i, t: 0, k: -1 }; }
  update(dt) { const o = this.on; if (!o) return; o.t += dt; const k = Math.floor(o.t / .42); if (k !== o.k && k < this.lit(o.i)) { o.k = k; sfx.count(k); } if (o.t > this.lit(o.i) * .42 + 1.2) this.on = null; }
  draw(ctx) {
    const { W, H, T, P } = G, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2450'); g.addColorStop(1, '#39508f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [a, b, c] of this.dots) { ctx.globalAlpha = .25 + .25 * Math.sin(T * 1.5 + a * 40); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a * W, b * H, 1 + c * .6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    const r = this.btnR(), y = G.top + r + 12, f = r * 1.15; spr(ctx, 'spark', W / 2 - f * .9, y, r / 17); num(ctx, this.n, W / 2 + f * .1, y, f, '#ffd23f', 'left');
    for (const c of this.cards()) {
      const n = this.lit(c.i), o = this.on?.i === c.i ? this.on : null; ctx.globalAlpha = n || c.i === this.fields() - 1 ? 1 : .35; constellation(ctx, c.i, c.x, c.y, c.s, n, { T, count: o ? o.k : -1 }); ctx.globalAlpha = 1;
      if (o && o.k >= 0) { const [a, b] = starAt(c.i, o.k), x = c.x + a * c.s, Y = c.y + b * c.s - 20 * c.s, q = 15 * c.s; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x, Y, q, 0, 7); ctx.fill(); num(ctx, o.k + 1, x, Y, q * 1.25); }
    }
    // Was als Nächstes kommt, als Bild mit der Zahl der Sterne, die es braucht.
    const N = nextReward(P); if (N) { const h = r * 1.7, w = h * 3.7, x = W / 2 - w / 2, Y = H - G.bottom - h - 14; rr(ctx, x, Y, w, h, h / 2); ctx.fillStyle = 'rgba(255,250,240,.16)'; ctx.fill(); spr(ctx, N.k + '-shadow', x + h * .9, Y + h * (N.k.startsWith('house') ? .9 : .78), h / (N.k.startsWith('house') ? 260 : 165)); spr(ctx, 'spark', x + h * 2.05, Y + h / 2, h / 42); num(ctx, N.at, x + h * 2.4, Y + h / 2, h * .5, '#ffd23f', 'left'); }
  }
}
