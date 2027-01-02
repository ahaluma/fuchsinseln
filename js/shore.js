// Strandinsel: nach Plan legen, der Größe nach ordnen, der Erste bis Neunte.
import { num, rodColor, spr } from './art.js';
import { sfx } from './audio.js';
import { G, clamp, ease, near, size } from './core.js';
import { Stage } from './grove.js';
import { RIGHT } from './isletasks.js';
import { INK, PAPER, at, box, dot, oval, poly, stroke } from './pen.js';

export const BEACH = { sky: ['#6fc8f2', '#e2f5f5'], hills: ['#5cc3d6', '#35b0c6'], cliff: '#e5c98a', line: '#cfae6b', grass: '#f2dca6', trees: ['palm', 'palm', 'palm', 'palm'] };
/** Strandsachen, Mitte 0,0: Seestern, Muschel, Ball, Eimer. Jede hat ihre eigene Form, nicht nur eine eigene Farbe. */
export function find(ctx, k, r) {
  const l = Math.max(2, r * .1);
  if (k === 0) { poly(ctx, '#ff8f4a', l, ...Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return [Math.cos(a) * q, Math.sin(a) * q]; })); for (const d of [-1, 1]) dot(ctx, d * r * .15, -r * .05, r * .08, INK); }
  if (k === 1) { ctx.beginPath(); ctx.moveTo(-r * .25, r * .8); ctx.lineTo(-r * .95, -r * .1); ctx.arc(0, -r * .1, r * .95, Math.PI, 0); ctx.lineTo(r * .25, r * .8); ctx.closePath(); ctx.fillStyle = '#ff9ad0'; ctx.fill(); ctx.lineWidth = l; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); for (const x of [-.5, 0, .5]) stroke(ctx, l * .7, INK, [x * r * .2, r * .6], [x * r, -r * .75]); }
  if (k === 2) { dot(ctx, 0, 0, r * .92, PAPER); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .92, i * 2.094, i * 2.094 + 1.047); ctx.closePath(); ctx.fillStyle = ['#e8435a', '#3f8efc', '#ffd23f'][i]; ctx.fill(); } dot(ctx, 0, 0, r * .92, null, l); }
  if (k === 3) { ctx.beginPath(); ctx.arc(0, -r * .4, r * .62, Math.PI, 0); ctx.lineWidth = l; ctx.strokeStyle = INK; ctx.stroke(); poly(ctx, '#35b36b', l, [-r * .8, -r * .4], [r * .8, -r * .4], [r * .56, r * .9], [-r * .56, r * .9]); stroke(ctx, l * 1.6, '#ffd23f', [-r * .64, r * .1], [r * .64, r * .1]); }
}
/** Fahne am Anfang der Reihe, Fuß bei x und y. d: Seite, zu der sie weht. */
export const flag = (ctx, x, y, s, d = 1) => { stroke(ctx, 6 * s, INK, [x, y], [x, y - 92 * s]); poly(ctx, '#e8435a', 3 * s, [x, y - 92 * s], [x + 42 * s * d, y - 76 * s], [x, y - 60 * s]); };
/** Rosette mit dem gesuchten Platz. Sie braucht kein Wort und keinen Punkt hinter der Zahl. */
export const medal = (ctx, x, y, r, n) => { for (const d of [-1, 1]) poly(ctx, '#3f8efc', r * .1, [x + d * r * .15, y + r * .6], [x + d * r * .8, y + r * .5], [x + d * r * .75, y + r * 1.6], [x + d * r * .4, y + r * 1.3], [x + d * r * .1, y + r * 1.55]); dot(ctx, x, y, r, '#ffd23f', r * .13); dot(ctx, x, y, r * .74, PAPER); num(ctx, n, x, y, r * 1.05); };
class Shore extends Stage {
  constructor(kind, ...a) { super(kind, 'parrot', ...a); this.look = BEACH; }
  /** Platz zwischen Fuchs und Papagei, im Hochformat über ihnen. */
  field(S) { const x0 = S.tall ? 12 : S.fx + 62 * S.s, x1 = S.tall ? G.W - 12 : S.px - 62 * S.s, y1 = S.floor - 6; return { x0, x1, w: x1 - x0, mx: (x0 + x1) / 2, y0: S.top, y1, h: y1 - S.top }; }
}

/* ---------- Nach Plan legen ---------- */
export class Plan extends Shore {
  constructor(...a) { super('plan', ...a); this.items = this.task.items.map((k, slot) => ({ k, slot, at: null, shake: 0 })); this.open = this.task.hide ? 5 : 0; this.L = this.layout(); this.items.forEach(q => Object.assign(q, this.target(q))); }
  layout() {
    const c = clamp(66 * size(), 56, 92), L = this.slots(this.items.length, c, c), S = this.stage(L.ty), f = this.field(S), { w, h } = this.task;
    if (S.tall && h < 3) { const a = Math.min(f.w * .6 / w, (f.h * .34 - 20) / h, 60), B = Math.min((f.w - 16) / w, f.h * .58 / h, 108); return { ...L, ...S, c, a, B, kx: f.mx, ky: f.y0 + f.h * .17, gx: f.mx - w * B / 2, gy0: f.y0 + f.h * .69 - h * B / 2 }; }
    const a = Math.min((f.w * .35 - 20) / w, (f.h - 24) / h, 66), B = Math.min(f.w * .58 / w, f.h / h, 112); return { ...L, ...S, c, a, B, kx: f.x0 + f.w * .19, ky: f.y0 + f.h / 2, gx: f.x0 + f.w * .7 - w * B / 2, gy0: f.y0 + f.h / 2 - h * B / 2 };
  }
  mid(i) { const { gx, gy0, B } = this.L, { w } = this.task; return { x: gx + (i % w + .5) * B, y: gy0 + (Math.floor(i / w) + .5) * B }; }
  target(q) { return q.at === null ? this.L.at[q.slot] : this.mid(q.at); }
  cell(x, y) { const { gx, gy0, B } = this.L, { w, h } = this.task, a = Math.floor((x - gx) / B), b = Math.floor((y - gy0) / B); return a >= 0 && b >= 0 && a < w && b < h ? b * w + a : -1; }
  free(i) { return !this.items.some(q => q.at === i); }
  get hidden() { return this.task.hide && !this.open && !this.happy; }
  play(dt) { this.open = Math.max(0, this.open - dt); for (const q of this.items) { q.shake = Math.max(0, q.shake - dt); if (q === this.drag?.r && this.drag.moved) continue; const t = q.try || this.target(q); near(q, t.x, t.y, dt, 14); } }
  down(x, y) {
    if (this.busy) return; const L = this.L, q = this.items.find(q => q.at === null && Math.hypot(q.x - x, q.y - y) < L.c / 2 + 8); if (q) return this.grab(q, x, y);
    const i = this.cell(x, y); if (i >= 0) { if (this.held && this.free(i)) this.put(this.held, i); return; } if (this.task.hide && Math.abs(x - L.kx) < L.a * this.task.w / 2 + 14 && Math.abs(y - L.ky) < L.a * this.task.h / 2 + 14) { this.open = 3; sfx.pick(); }
  }
  /** Ziehen oder antippen: erst das Ding, dann das Feld. */
  up(x, y) { const d = this.drag; this.drag = null; if (!d || this.busy) return; if (!d.moved) { this.held = this.held === d.r ? null : d.r; return; } const i = this.cell(d.r.x, d.r.y); if (i >= 0 && this.free(i)) this.put(d.r, i); }
  async put(q, i) {
    this.held = null; if (this.task.plan[i] === q.k) { q.at = i; this.mood = 'smile'; const all = this.items.every(o => o.at !== null); sfx.count(this.items.filter(o => o.at !== null).length); if (all && RIGHT.plan(this.task, this.items.map(o => o.at))) this.win(); return; }
    this.busy = true; q.try = this.mid(i); await this.wait(350); this.miss(); q.shake = .8; sfx.no(); if (this.task.hide) this.open = 3; await this.wait(900); q.try = null; this.mood = 'smile'; this.busy = false; this.idle = 0;
  }
  draw(ctx) {
    const L = this.L, { a, B, kx, ky, r = B * .36 } = L, { w, h, plan } = this.task, W = w * a + 20, H = h * a + 20; this.drawSky(ctx); this.mound(ctx); box(ctx, kx - W / 2, ky - H / 2, W, H, 14, '#dff1fb', 4); if (this.hidden) num(ctx, '?', kx, ky, Math.min(W, H) * .5, '#8fb9cf');
    for (let i = 0; i < w * h; i++) { const x = i % w, y = Math.floor(i / w), X = kx - W / 2 + 10 + (x + .5) * a, Y = ky - H / 2 + 10 + (y + .5) * a, p = this.mid(i); if (!this.hidden) { box(ctx, X - a / 2 + 2, Y - a / 2 + 2, a - 4, a - 4, 7, '#f7e6b8', 2); if (plan[i] !== null) at(ctx, X, Y, () => find(ctx, plan[i], a * .34)); } box(ctx, p.x - B / 2 + 3, p.y - B / 2 + 3, B - 6, B - 6, 14, '#fbeec9', 3); }
    const put = q => at(ctx, q.x + (q.shake ? Math.sin(G.T * 40) * 5 : 0), q.y - (this.happy ? Math.abs(Math.sin(G.T * 7 + q.slot)) * 6 : 0), () => find(ctx, q.k, q.at === null && !q.try ? L.c * .36 : r)); this.items.filter(q => q.at !== null).forEach(put); this.drawCast(ctx); this.drawTray(ctx, L);
    if (this.held) dot(ctx, this.held.x, this.held.y, L.c * .52, '#ffe27a', 3); this.items.filter(q => q.at === null).sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r)).forEach(put);
    if (this.help()) { const open = this.items.filter(q => q.at === null), q = this.held || (this.reveals() ? open[0] : open[Math.floor(G.T / 2.2) % open.length]); if (q) { const spots = plan.map((_, i) => i).filter(i => this.free(i)), i = this.reveals() ? spots.find(i => plan[i] === q.k) : spots[Math.floor(G.T / 2.2) % spots.length]; this.guide(ctx, { x: q.x, y: q.y }, this.mid(i)); } }
  }
}

/* ---------- Der Größe nach: Bretter werden zur Treppe ---------- */
export class Order extends Shore {
  constructor(...a) { super('order', ...a); this.list = []; this.grow = 1; this.step = 0; this.wrong = null; this.L = this.layout(); }
  layout() {
    const n = this.task.v.length, s = size(), tall = G.H > G.W, cw = tall ? Math.min(104, (Math.min(G.W - 24, 920) - 18) / 3 - 14) : Math.min(132, (Math.min(G.W - 24 - G.left - G.right, 920) - 18) / n - 14), ch = Math.max(50, 62 * s), T = this.slots(n, cw, ch), S = this.stage(T.ty), f = this.field(S), w = Math.min((f.w - 70 * s) / n, 104), x = f.mx - w * n / 2 + 24 * s;
    return { ...T, ...S, cw, ch, w, x, u: S.tall ? f.y1 : S.gy - 2, k: Math.min(f.h - (S.tall ? 60 : 100) * s, 330) / Math.max(...this.task.v) };
  }
  get rest() { return this.task.v.filter(v => !this.list.includes(v)); }
  get next() { return (this.task.down ? Math.max : Math.min)(...this.rest); }
  play(dt) { this.grow = Math.min(1, this.grow + dt * 4); if (this.happy) this.step = Math.min(this.task.v.length, this.step + dt * 3.6); const { x, w, u, k, s } = this.L, n = this.list.length, i = Math.min(this.task.v.length - 1, Math.floor(this.step)); this.fox.x = this.happy ? x + (i + .5) * w : x - 34 * s; this.fox.y = this.happy ? u - this.list[i] * k - 4 : u; this.fox.hop = this.happy && this.step < n ? Math.sin(this.step % 1 * Math.PI) * 18 : 0; }
  down(x, y) { if (this.busy) return; const { at: seats, cw, ch } = this.L, i = seats.findIndex(p => Math.abs(p.x - x) < cw / 2 + 6 && Math.abs(p.y - y) < ch / 2 + 7); if (i >= 0 && !this.list.includes(this.task.v[i])) this.take(this.task.v[i]); }
  async take(v) {
    this.busy = true; this.grow = 0; if (v !== this.next) { this.wrong = v; this.miss(); sfx.no(); await this.wait(1100); this.wrong = null; this.grow = 1; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.list.push(v); sfx.rod(v / Math.max(...this.task.v)); await this.wait(260); if (RIGHT.order(this.task, this.list)) return this.win(); this.busy = false; this.idle = 0;
  }
  draw(ctx) {
    const L = this.L, t = this.task, { x, w, u, k, s } = L, N = t.v.length, max = Math.max(...t.v), n = this.list.length; this.drawSky(ctx); this.mound(ctx);
    // Gestrichelt ist die Treppe, wie sie werden soll: hinauf oder hinunter.
    ctx.setLineDash([8, 8]); for (let i = n; i < N; i++) { const h = max * k * (t.down ? N - i : i + 1) / N * .92; box(ctx, x + i * w + 3, u - h - 2, w - 6, h, 7, i === n ? 'rgba(255,250,240,.75)' : 'rgba(255,250,240,.35)', i === n ? 3.5 : 2); } ctx.setLineDash([]);
    const step = (v, i, q, dx = 0) => { const h = v * k * q; box(ctx, x + i * w + 3 + dx, u - h - 2, w - 6, h, 7, t.nums ? '#e8b878' : rodColor(v), 4); if (t.nums) num(ctx, v, x + (i + .5) * w + dx, u - Math.max(h / 2, 17) - 2, Math.min(w * .48, 34)); }; this.list.forEach((v, i) => step(v, i, i === n - 1 ? ease(this.grow) : 1)); if (this.wrong) step(this.wrong, n, ease(this.grow), Math.sin(G.T * 34) * 4);
    this.drawHost(ctx, this.happy ? 'joy' : 'smile', L.px, L.gy, .78 * s); this.drawFox(ctx); this.drawTray(ctx, L);
    t.v.forEach((v, i) => { const p = L.at[i], cw = L.cw, ch = L.ch; ctx.globalAlpha = this.list.includes(v) ? .2 : 1; box(ctx, p.x - cw / 2, p.y - ch / 2, cw, ch, 14, '#fff', 3); if (t.nums) num(ctx, v, p.x, p.y, ch * .58); else box(ctx, p.x - cw / 2 + 8, p.y - ch * .2, (cw - 16) * v / max, ch * .4, 6, rodColor(v), 3); ctx.globalAlpha = 1; });
    if (this.help()) { const r = this.rest, v = this.reveals() ? this.next : r[Math.floor(G.T / 2.2) % r.length], p = L.at[t.v.indexOf(v)]; this.guide(ctx, p, p); }
  }
}

/* ---------- Der Erste, Zweite, Dritte ---------- */
export class Rank extends Shore {
  constructor(...a) { super('rank', ...a); this.hit = this.bad = -1; this.told = 0; this.L = this.layout(); }
  layout() { const S = this.stage(G.H - G.bottom - 2), f = this.field(S), n = this.task.n, left = this.task.front === 'left', fs = clamp(f.h / 300, .6, .9), edge = 42 * fs + 14, w = Math.min((f.w - edge) / n, 112), x = f.mx - w * n / 2 + (left ? edge / 2 : -edge / 2), y = S.tall ? f.y1 - 24 : S.gy - 6, h = clamp(64 * S.s, 46, 84), sx = f.mx, sy = S.top + (S.tall ? 24 : 0); /* Im Hochformat sitzt eine lange Reihe schräg am Hang. So bleiben die Frösche groß genug zum Antippen. */ const rise = S.tall && n > 5 ? Math.min(w * 1.05, (f.h - h - 150) / n) : 0; return { ...S, f, fs, w, big: Math.min(Math.hypot(w, rise), 112), rise, left, x, y, flag: left ? x - 12 : x + w * n + 4, h, sx, sy }; }
  mid(i) { const { x, w, y, rise } = this.L; return { x: x + (i + .5) * w, y: y - (this.nr(i) - 1) * rise }; }
  nr(i) { return this.L.left ? i + 1 : this.task.n - i; }
  async down(x, y) {
    if (this.busy) return; const L = this.L, far = i => { const p = this.mid(i); return Math.hypot((p.x - x) * (L.rise ? 1 : 3), p.y - L.big * .4 - y); }, i = Array.from({ length: this.task.n }, (_, i) => i).sort((a, b) => far(a) - far(b))[0], p = this.mid(i); if (Math.abs(x - p.x) > Math.max(L.w * .6, L.rise && L.big * .6) || y > p.y + 30 || y < p.y - Math.max(L.rise ? 0 : 90, L.big * 1.4)) return; this.busy = true; if (RIGHT.rank(this.task, i)) { this.hit = i; sfx.pick(); for (let k = 1; k <= this.task.p; k++) { this.told = k; sfx.count(k - 1); await this.wait(170); } return this.win(); }
    // Der Papagei zählt vor, auf welchem Platz der angetippte Frosch wirklich sitzt.
    this.bad = i; this.miss(); sfx.no(); await this.wait(300); for (let k = 1; k <= this.nr(i); k++) { this.told = k; sfx.count(k - 1); await this.wait(260); } await this.wait(900); this.bad = -1; this.told = 0; this.mood = 'smile'; this.busy = false; this.idle = 0;
  }
  draw(ctx) {
    const L = this.L, t = this.task, { f, w, y, left, h, sx, sy, big, rise } = L, n = t.n; this.drawSky(ctx); this.mound(ctx); if (rise) { const a = this.mid(left ? 0 : n - 1), e = this.mid(left ? n - 1 : 0); stroke(ctx, 26, '#cfae6b', [a.x, a.y + 5], [e.x, e.y + 5]); stroke(ctx, 20, '#f2dca6', [a.x, a.y + 4], [e.x, e.y + 4]); } else oval(ctx, f.mx, y + 4, w * n / 2 + 26, 14, '#dfc384'); flag(ctx, L.flag, y + 6, L.fs, left ? -1 : 1);
    for (let k = n; k > 0; k--) { const i = left ? k - 1 : n - k, p = this.mid(i), on = this.hit === i; spr(ctx, 'frog-' + (on ? 'joy' : this.bad === i ? 'sad' : 'smile'), p.x, p.y - (on && this.happy ? Math.abs(Math.sin(G.T * 7)) * 16 : Math.max(0, Math.sin(G.T * 2 + i * .9)) * 3), Math.min(big / 122, .9)); if (k <= this.told) { const r = Math.min(big * .32, 20), Y = p.y - big * (rise ? .3 : 1.12) - 4; dot(ctx, p.x, Y, r, k === t.p ? '#7ed957' : PAPER, 3); num(ctx, k, p.x, Y, r * 1.2); } }
    // Schild: auf leichten Stufen die Reihe als Punkte, später nur Fahne, Richtung und Platz.
    const W = t.card ? h + n * h * .52 : h * 3.1, x = sx - W / 2; box(ctx, x, sy, W, h, 16, '#dff1fb', 4); flag(ctx, left ? x + h * .3 : x + W - h * .62, sy + h * .86, h / 125);
    if (t.card) for (let i = 0; i < n; i++) { const X = x + h * 1.05 + i * h * .52, on = i + 1 === t.p; if (on) box(ctx, X - h * .24, sy + h * .14, h * .48, h * .72, 9, '#ffe27a', 3); dot(ctx, X, sy + h / 2, h * .15, on ? '#58b368' : '#c5d6df', 2); }
    else { const d = left ? 1 : -1, ax = left ? x + h * 1.35 : x + W - h * 1.35, Y = sy + h / 2; stroke(ctx, 5, '#2f74c9', [ax - h * .25 * d, Y], [ax + h * .25 * d, Y]); stroke(ctx, 5, '#2f74c9', [ax + h * .08 * d, Y - h * .17], [ax + h * .26 * d, Y], [ax + h * .08 * d, Y + h * .17]); medal(ctx, left ? x + W - h * .62 : x + h * .62, sy + h * .4, h * .29, t.p); }
    this.drawCast(ctx); if (this.help()) { const i = this.reveals() ? left ? t.p - 1 : n - t.p : Math.floor(G.T / 2.2) % n, p = this.mid(i); this.guide(ctx, { x: p.x, y: p.y - 20 }, { x: p.x, y: p.y - 20 }); }
  }
}
