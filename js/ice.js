// Eisinsel: den Weg zum Eisladen planen und Eisbecher nach Karte füllen.
import { num } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp, size } from './core.js';
import { DIR, RIGHT, shortest, trip } from './isletasks.js';
import { LOOKS } from './lands.js';
import { INK, PAPER, at, box, dot, oval, poly, stroke } from './pen.js';
import { Dock } from './pier.js';

const KINDS = ['#ff9ad0', '#8a5a3c', '#fff0b0', '#8fe0a8'], SNOW = LOOKS.schnee.scene;
/** Kugel Eis, Mitte bei x und y. Schokolade und Minze haben Streusel, damit nicht nur die Farbe zählt. */
export function scoop(ctx, x, y, r, i) { dot(ctx, x, y, r, KINDS[i], Math.max(1.5, r * .11)); at(ctx, x - r * .34, y - r * .36, () => oval(ctx, 0, 0, r * .24, r * .14, 'rgba(255,255,255,.65)'), 1, -.6); if (i % 2) for (const [a, b] of [[.3, -.3], [.1, .35], [-.35, .2]]) dot(ctx, x + a * r, y + b * r, r * .09, i === 1 ? '#ffe3c2' : '#5a3a28'); }
/** Waffel, Spitze unten bei x und y, Höhe h. */
export function cone(ctx, x, y, h) { const w = h * .42; poly(ctx, '#e8b060', Math.max(2, h * .035), [x - w, y - h], [x + w, y - h], [x, y]); for (const k of [-.45, .1]) for (const d of [-1, 1]) stroke(ctx, Math.max(1, h * .02), '#b97f35', [x + d * w * k, y - h], [x + d * w * (k + .45) * .6, y - h * .45]); }
/** Waffel mit Kugeln von unten nach oben. pop: wie hoch die letzte noch schwebt. */
export const tower = (ctx, list, x, y, h, r, pop = 0) => { cone(ctx, x, y, h); list.forEach((i, j) => scoop(ctx, x, y - h - r * .55 - j * r * 1.25 - (j === list.length - 1 ? pop * 14 : 0), r, i)); };
/** Eisladen, unten Mitte bei x und y. */
export const shop = (ctx, x, y, s) => at(ctx, x, y, () => { box(ctx, -44, -66, 88, 66, 6, '#fff4dc', 4); box(ctx, -32, -48, 64, 26, 4, '#bfe6fa', 3); for (let i = 0; i < 5; i++) poly(ctx, i % 2 ? PAPER : '#ff6b9a', 2.5, [-50 + i * 20, -78], [-30 + i * 20, -78], [-30 + i * 20, -58], [-40 + i * 20, -50], [-50 + i * 20, -58]); cone(ctx, 0, -70, 30); scoop(ctx, 0, -106, 15, 0); }, s);
/** Pfeil nach rechts, links, oben oder unten, Mitte bei x und y. */
export const arrow = (ctx, d, x, y, s) => at(ctx, x, y, () => { stroke(ctx, s * .24, '#2f74c9', [-s * .5, 0], [s * .42, 0]); stroke(ctx, s * .24, '#2f74c9', [s * .08, -s * .38], [s * .46, 0], [s * .08, s * .38]); }, 1, { r: 0, d: Math.PI / 2, l: Math.PI, u: -Math.PI / 2 }[d]);

/* ---------- Weg zum Eisladen ---------- */
export class Route extends Dock {
  constructor(...a) { super('route', 'seal', ...a); this.dress(SNOW); this.home(); this.see = [...this.task.start]; this.now = -1; }
  /** Auf leichten Stufen ist jeder Tipp gleich ein Schritt, sonst plant das Kind zuerst. */
  get keys() { return ['l', 'u', 'd', 'r', ...(this.task?.live ? [] : ['del', 'ok'])]; }
  home() { this.spot = [...this.task.start]; this.got = new Set(); }
  place(L) { L = super.place(L); const t = this.task, x0 = L.tall ? 12 : G.left + this.btnR() * 2 + 24, x1 = L.tall ? G.W - 12 : L.px - 58 * L.s, strip = t.live ? 0 : 42, y0 = L.tall ? L.top : G.top + 12, y1 = L.tall ? L.floor - 4 : L.gy - 6, a = Math.min((x1 - x0 - 16) / t.w, (y1 - y0 - strip - 16) / t.h, 118); return { ...L, a, mx: (x0 + x1) / 2, room: x1 - x0, strip: y0 + 18, ox: (x0 + x1) / 2 - a * t.w / 2, oy: (y0 + strip + y1) / 2 - a * t.h / 2 }; }
  mid([x, y]) { const { ox, oy, a } = this.L; return [ox + (x + .5) * a, oy + (y + .5) * a]; }
  act(d) {
    const t = this.task; if (!t.live) { if (this.typed.length >= t.max) return sfx.no(); this.typed.push(d); return sfx.count(this.typed.length); }
    const e = trip(t, [...this.typed, d]); if (e.stop) { this.bump = { d, t: 0 }; return sfx.no(); } this.typed.push(d); this.spot = e.end; sfx.hop(); if (RIGHT.route(t, this.typed)) return this.solved(); if (this.typed.length >= t.max) { this.typed = []; this.home(); this.miss(); this.mood = 'smile'; }
  }
  async check() {
    if (!this.typed.length) return sfx.no(); this.busy = true; const t = this.task, e = trip(t, this.typed);
    for (let i = 0; i < e.i; i++) { const q = trip(t, this.typed.slice(0, i + 1)); this.now = i; this.spot = q.end; if (q.got.size > this.got.size) sfx.pick(); else sfx.hop(); this.got = q.got; await this.wait(330); }
    if (RIGHT.route(t, this.typed)) return this.solved(); this.now = e.i;
    if (e.stop === 'hole') { this.spot = e.end; await this.wait(300); this.wade = true; sfx.splash?.(); const [x, y] = this.mid(e.end); burst(x, y, 18, { cols: ['#8fd8f2', '#d5f3ff'] }); } else if (e.stop) this.bump = { d: this.typed[e.i], t: 0 };
    await this.wrong(); if (e.stop) this.typed = this.typed.slice(0, e.i); this.bad = 0; this.now = -1; this.wade = false; this.home(); this.see = [...this.spot];
  }
  play(dt) { const k = 1 - Math.exp(-dt * 14); for (const i of [0, 1]) this.see[i] = lerp(this.see[i], this.spot[i], k); if (this.bump && (this.bump.t += dt) > .35) this.bump = null; }
  hint() {
    if (!this.reveals()) return this.key('ludr'[Math.floor(G.T / 2.2) % 4]); const t = this.task, e = trip(t, this.typed), rest = e.stop ? null : shortest(t, e.end, e.got); if (!rest || !t.live && this.typed.length + rest.length > t.max) return this.key('del'); return this.key(rest[0] || 'ok');
  }
  icon(ctx, d, x, y, w) { arrow(ctx, d, x, y, w * .6); }
  draw(ctx) {
    const L = this.L, t = this.task, { a, ox, oy, s } = L; this.drawSky(ctx); this.mound(ctx); box(ctx, ox - 8, oy - 8, t.w * a + 16, t.h * a + 16, 18, '#9fd6ee', 4);
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const X = ox + x * a, Y = oy + y * a, h = t.holes.some(p => p[0] === x && p[1] === y); box(ctx, X + 2, Y + 2, a - 4, a - 4, a * .16, h ? '#2f86b5' : (x + y) % 2 ? '#f3fbff' : '#e2f3fb', 2); if (h) { oval(ctx, X + a / 2, Y + a / 2, a * .32, a * .2, '#1f6a95'); oval(ctx, X + a * .42, Y + a * .44, a * .12, a * .04, 'rgba(255,255,255,.5)'); } }
    t.balls.forEach((p, i) => { if (!this.got.has(i)) { const [x, y] = this.mid(p); scoop(ctx, x, y + Math.sin(G.T * 3 + i) * 3, a * .22, i * 2); } }); const [zx, zy] = this.mid(t.goal); shop(ctx, zx, zy + a * .44, a / 122);
    const b = this.bump, k = b ? Math.sin(b.t / .35 * Math.PI) * .22 : 0, [fx, fy] = this.mid([this.see[0] + (b ? DIR[b.d][0] * k : 0), this.see[1] + (b ? DIR[b.d][1] * k : 0)]), z = a / 140 / s / .92, joy = this.happy ? Math.abs(Math.sin(G.T * 8)) * a * .12 : 0;
    ctx.save(); if (this.wade) ctx.globalAlpha = .55; const X = fx - (this.happy ? a * .2 : 0), Y = fy + a * (this.wade ? .56 : .4) - joy; ctx.translate(X, Y); ctx.scale(z, z); this.fox.x = this.fox.y = 0; this.drawFox(ctx); ctx.restore(); if (this.happy) tower(ctx, [0, ...t.balls.map((_, i) => i * 2)], X + a * .36, Y - a * .12, a * .28, a * .13);
    if (!t.live) { const n = t.max, w = Math.min(38, L.room / n); for (let i = 0; i < n; i++) { const x = L.mx + (i - (n - 1) / 2) * w, d = this.typed[i]; box(ctx, x - w / 2 + 2, L.strip - w / 2 + 2, w - 4, w - 4, 8, i === this.now ? this.bad ? '#ffb3a8' : '#ffe27a' : d ? PAPER : 'rgba(255,255,255,.55)', 2); if (d) arrow(ctx, d, x, L.strip, w * .5); } }
    this.drawHost(ctx, this.happy ? 'joy' : 'smile', L.px, L.gy, .78 * s); this.drawKeys(ctx);
  }
}

/* ---------- Eisbecher nach Karte ---------- */
export class Scoops extends Dock {
  constructor(...a) { super('scoop', 'seal', ...a); this.dress(SNOW); this.open = this.task.show === 'flash' ? 3.4 : 0; this.pop = 0; }
  get kinds() { return this.level === 0 ? 3 : 4; }
  get keys() { return [...Array.from({ length: this.kinds }, (_, i) => 's' + i), 'del', 'ok']; }
  place(L) { L = super.place(L); const x0 = L.tall ? 14 : L.fx + 58 * L.s, x1 = L.tall ? G.W - 14 : L.px - 58 * L.s, w = x1 - x0, y0 = L.tall ? L.top : G.top + 12, y1 = L.floor - 4, h = y1 - y0, m = Math.max(this.task.n, 4) + 1, r = Math.min(h / (m * 1.25 + 3.2), w * .12, 40); return { ...L, r, ch: r * 2.5, y0, y1, h, kx: x0 + w * .25, cw: w * .44, cup: x0 + w * .74 }; }
  act(k) { if (this.typed.length >= 8) return sfx.no(); this.typed.push(Number(k[1])); this.pop = 1; this.open = 0; sfx.count(this.typed.length); }
  /** Ein Tipp auf die umgedrehte Karte zeigt sie noch einmal. */
  touch(x, y) { const { kx, cw, y0, y1 } = this.L; if (this.task.show === 'flash' && Math.abs(x - kx) < cw / 2 && y > y0 && y < y1) { this.open = 2.4; sfx.pick(); } }
  async check() { if (!this.typed.length) return sfx.no(); this.busy = true; await this.wait(250); if (RIGHT.scoop(this.task, this.typed)) return this.solved(); this.open = 3; await this.wrong(); this.bad = 0; }
  play(dt) { this.pop = Math.max(0, this.pop - dt * 4); this.open = Math.max(0, this.open - dt); }
  hint() {
    const t = this.task, a = this.typed, n = a.length; if (!this.reveals()) return this.key('s' + Math.floor(G.T / 2.2) % this.kinds); if (t.card) return this.key(a.some((v, i) => v !== t.card[i]) ? 'del' : n < t.n ? 's' + t.card[n] : 'ok');
    const k = a.filter(v => v === t.c).length; return this.key(k > t.k || n - k > t.n - t.k ? 'del' : k < t.k ? 's' + t.c : n < t.n ? 's' + (t.c + 1) % 4 : 'ok');
  }
  icon(ctx, k, x, y, w) { scoop(ctx, x, y, w * .36, Number(k[1])); }
  draw(ctx) {
    const L = this.L, t = this.task, { kx, cw, y0, y1, h, r, ch, cup } = L; this.drawSky(ctx); this.mound(ctx); box(ctx, kx - cw / 2, y0, cw, h, 20, '#dff1fb', 4);
    if (t.show === 'count') {
      // Oben alle Kugeln zusammen, unten die eine Sorte.
      const s = Math.min(cw / 5, h / 5.4), y = y0 + h * .3, Y = y0 + h * .76, X = kx - s * .95; cone(ctx, X, y + s * 1.15, s * 1.2); [0, 1, 2].forEach(i => dot(ctx, X + (i - 1) * s * .44, y - s * (i === 1 ? .7 : .28), s * .36, '#fff', 2.5)); num(ctx, t.n, kx + s * .85, y, s * 1.35); stroke(ctx, 3, '#9cc7dc', [kx - cw * .38, y0 + h * .56], [kx + cw * .38, y0 + h * .56]); scoop(ctx, X, Y, s * .6, t.c); num(ctx, t.k, kx + s * .85, Y, s * 1.35);
    } else if (t.show === 'flash' && !this.open && !this.happy) num(ctx, '?', kx, y0 + h / 2, Math.min(90, h * .4), '#8fb9cf'); else tower(ctx, t.card, kx, y1 - 10, ch, r);
    oval(ctx, cup, y1 - 2, r * 1.7, 8, 'rgba(36,64,90,.15)'); tower(ctx, this.typed, cup + (this.bad ? Math.sin(G.T * 30) * 4 : 0), y1 - 6, ch, r, this.pop); this.drawCast(ctx); if (this.happy && t.show === 'count') this.board(ctx, `${t.k} + ${t.n - t.k} = ${t.n}`); this.drawKeys(ctx);
  }
}
