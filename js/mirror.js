// Spiegelinsel: Dinge verwandeln, Formen fangen und Spiegelachsen durch Falten finden.
import { num } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp } from './core.js';
import { Pick, Stage, thing } from './grove.js';
import { FORM, RIGHT, folds, remake, suits } from './isletasks.js';
import { INK, PAPER, at, box, dot, poly, stroke } from './pen.js';
import { formPath } from './shapes.js';

/** Fliederwiese im Abendlicht. */
export const LILAC = { sky: ['#a9c8f5', '#f6e9fb'], hills: ['#cbb8ea', '#b9a2e0'], cliff: '#a98fc9', line: '#8f74b3', grass: '#d8c8f0', trees: ['tree3', 'tree', 'tree3', 'tree'] };
const DYE = ['#ff6b5e', '#3f8efc', '#ffd23f', '#7ed957'], BRIGHT = ['#ff6b5e', '#3f9bea', '#ffc933', '#7ed957', '#a06be0', '#ff9a4d'];
const ring = n => Array.from({ length: n }, (_, i) => [Math.sin(i * 2 * Math.PI / n), -Math.cos(i * 2 * Math.PI / n)]);
const CORNER = { triangle: [[0, -1], [.87, .5], [-.87, .5]], halfsquare: [[-.7, -.85], [.8, .65], [-.7, .65]], square: [[-.75, -.75], [.75, -.75], [.75, .75], [-.75, .75]], rectangle: [[-1, -.55], [1, -.55], [1, .55], [-1, .55]], rhombus: [[0, -1], [.6, 0], [0, 1], [-.6, 0]], trapezoid: [[-.5, -.55], [.5, -.55], [1, .55], [-1, .55]], pentagon: ring(5), hexagon: ring(6) };
/** Form mit Ecken, Mitte 0,0, Umkreis r. */
export const shape = (ctx, k, r, col, line = 4) => k === 'circle' ? dot(ctx, 0, 0, r * .85, col, line) : poly(ctx, col, line, ...CORNER[k].map(([x, y]) => [x * r, y * r]));
/** Was eine Maschine tut: Farbklecks, leere Form oder kleiner und großer Kreis. Ohne Angabe ein Fragezeichen. Mitte 0,0. */
export function rule(ctx, m, r) {
  if (!m) return num(ctx, '?', 0, 0, r * 1.7);
  if (m.c !== undefined) return poly(ctx, DYE[m.c], 3, ...Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2, q = r * (.8 + .16 * Math.sin(a * 5)); return [Math.cos(a) * q, Math.sin(a) * q]; }));
  if (m.k) { formPath(ctx, m.k, r * .85); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); return; }
  const [a, b] = m.g ? [.24, .52] : [.52, .24]; dot(ctx, -r * .68, 0, r * a, '#c3d0e4', 3); dot(ctx, r * .66, 0, r * b, '#c3d0e4', 3); stroke(ctx, 3.5, INK, [-r * .1, -r * .18], [r * .1, 0], [-r * .1, r * .18]);
}
/** Maschine mit ihrem Zeichen, unten Mitte bei x und y. */
export const maker = (ctx, x, y, s, m, on) => at(ctx, x, y, () => { box(ctx, -46, -92, 92, 92, 13, '#b9a2e6', 4); box(ctx, -34, -80, 68, 62, 10, PAPER, 3); at(ctx, 0, -49, () => rule(ctx, m, 24)); for (const d of [-1, 1]) dot(ctx, d * 32, -4, 7, '#ffd23f', 3); }, s, on ? Math.sin(G.T * 40) * .02 : 0);

/* ---------- Dinge verwandeln ---------- */
export class Turn extends Pick {
  constructor(...a) { super('turn', 'turtle', ...a); this.look = LILAC; this.bgKey = null; this.L = this.layout(); this.go = 0; }
  get total() { return 0; }
  play(dt) { if (this.happy) this.go = Math.min(1, this.go + dt / 1.3); }
  face(ctx, v, w, h) { const r = Math.min(w, h) * .36; if (this.task.out) rule(ctx, v, r); else thing(ctx, v, r); }
  scene(ctx, L) {
    const t = this.task, n = t.m.length + 2, x0 = L.tall ? 8 : L.fx + 62 * L.s, x1 = L.tall ? G.W - 8 : L.px - 66 * L.s, d = (x1 - x0) / n, s = Math.min(d / 104, L.h / 170, 1.5), y = L.tall ? L.cy + 50 * s : L.gy - 26 * s, X = i => x0 + d * (i + .5), my = y - 49 * s, r = Math.min(36 * s, d * .4); this.mound(ctx);
    box(ctx, x0 + 3, y, x1 - x0 - 6, 18 * s, 9 * s, '#8fa3b5', 4); for (let i = 0; i < n * 3; i++) dot(ctx, lerp(x0 + 16, x1 - 16, i / (n * 3 - 1)), y + 9 * s, 3, PAPER);
    const own = this.pick === null ? null : t.choices[this.pick], m = t.m.map(q => q || (this.happy ? own : null)), past = clamp(Math.round(this.go * (n - 1)), 0, m.length), put = (v, x) => at(ctx, x, my, () => thing(ctx, v, r));
    if (!this.happy) { put(t.from, X(0)); if (t.out) put(t.out, X(n - 1)); else { box(ctx, X(n - 1) - r, my - r, 2 * r, 2 * r, 12, 'rgba(255,255,255,.65)', 4); num(ctx, '?', X(n - 1), my, r * 1.2); } } else if (t.out) { ctx.globalAlpha = .35; put(t.out, X(n - 1)); ctx.globalAlpha = 1; }
    if (this.happy) put(remake(t.from, m.slice(0, past)), lerp(X(0), X(n - 1), this.go)); m.forEach((q, i) => maker(ctx, X(i + 1), y + 2, s, q, this.happy && this.go < 1));
    for (let i = 0; i < n - 1; i++) { const a = (X(i) + X(i + 1)) / 2, k = 8 * s; poly(ctx, '#ffd23f', 3, [a - k * .6, my - 62 * s - k], [a + k, my - 62 * s], [a - k * .6, my - 62 * s + k]); }
  }
}

/** Gerüst ohne Auswahl unten: Das Kind tippt direkt auf die Bühne. */
class Open extends Stage {
  constructor(...a) { super(...a); this.look = LILAC; this.list = []; this.bad = null; this.L = this.layout(); }
  layout() { const S = this.stage(G.H - G.bottom - 2), x0 = S.tall ? 12 : S.fx + 60 * S.s, x1 = S.tall ? G.W - 12 : S.px - 62 * S.s, y0 = S.tall ? S.top : G.top + 12, y1 = S.tall ? S.floor - 2 : S.gy - 8; return this.place({ ...S, x0, y0, w: x1 - x0, h: y1 - y0 }); }
  async slip(bad, ms = 1100) { this.busy = true; this.bad = bad; this.miss(); sfx.no(); await this.wait(ms); this.bad = null; this.mood = 'smile'; this.busy = false; this.idle = 0; }
  /** Punkte zeigen, wie viele schon gefunden sind und wie viele noch fehlen. */
  tally(ctx, x, y, gap, r, n, col) { for (let i = 0; i < n; i++) dot(ctx, x + (this.L.tall ? i - (n - 1) / 2 : 0) * gap, y + (this.L.tall ? 0 : i - (n - 1) / 2) * gap, r, i < this.list.length ? col : 'rgba(255,255,255,.8)', 2.5); }
}

/* ---------- Formen fangen ---------- */
export class Corners extends Open {
  constructor(...a) { super('corners', 'turtle', ...a); }
  /** Quer steht die Tafel links, hoch darüber. */
  place(L) {
    const { tall, x0, y0, w, h } = L, n = this.task.list.length, bw = tall ? Math.min(w, 300) : Math.min(w * .26, 150), bh = tall ? Math.min(h * .2, 92) : h, X = tall ? x0 : x0 + bw + 12, Y = tall ? y0 + bh + 10 : y0, W = tall ? w : w - bw - 12, H = tall ? h - bh - 10 : h, rows = [1, 2, 3, 4].reduce((a, k) => { const q = k => Math.min(W / Math.ceil(n / k), H / k); return q(k) > q(a) ? k : a; }, 1), cols = Math.ceil(n / rows), cw = W / cols, ch = H / rows;
    return { ...L, bw, bh, bx: tall ? (G.W - bw) / 2 + (tall ? 0 : 0) : x0, r: Math.min(cw * .46, ch * .42), seat: i => { const q = Math.floor(i / cols), m = Math.min(cols, n - q * cols); return { x: X + cw * (i % cols + .5 + (cols - m) / 2), y: Y + ch * (q + .5) + Math.sin(G.T * 1.5 + i * 2) * 3 }; } };
  }
  async down(x, y) {
    if (this.busy) return; const L = this.L, far = i => Math.hypot(L.seat(i).x - x, L.seat(i).y - y), i = this.task.list.map((_, i) => i).sort((a, b) => far(a) - far(b))[0]; if (far(i) > Math.max(30, L.r * 1.15) || this.list.includes(i)) return; if (!suits(this.task.want, this.task.list[i].k)) return this.slip(i);
    this.list.push(i); sfx.count(this.list.length); const p = L.seat(i); burst(p.x, p.y, 8); if (RIGHT.corners(this.task, this.list)) return this.win();
  }
  hint() { const { list, want } = this.task, i = this.reveals() ? list.findIndex((f, i) => suits(want, f.k) && !this.list.includes(i)) : Math.floor(G.T / 2.2) % list.length; return this.L.seat(Math.max(0, i)); }
  draw(ctx) {
    const L = this.L, { want, list, sol } = this.task, { tall, bx, bw, bh, y0, r } = L; this.drawSky(ctx); this.mound(ctx); box(ctx, bx, y0, bw, bh, 20, PAPER, 4); const q = tall ? bh * .36 : Math.min(bw * .32, bh * .2), cx = tall ? bx + bw * .24 : bx + bw / 2, cy = tall ? y0 + bh / 2 : y0 + bh * .3;
    at(ctx, cx, cy, () => {
      if (want.k) return shape(ctx, want.k, q, '#b9a2e6', 5); if (want.right) { stroke(ctx, 8, INK, [-q * .7, -q], [-q * .7, q * .7], [q, q * .7]); stroke(ctx, 5, '#ff6b5e', [-q * .7, 0], [0, 0], [0, q * .7]); return dot(ctx, -q * .35, q * .35, 5, '#ff6b5e'); }
      num(ctx, want.n, 0, 0, q * 1.1); for (const [a, b] of ring(want.n)) dot(ctx, a * q * 1.05, b * q * 1.05, Math.max(5, q * .17), '#ff6b5e', 2.5);
    });
    if (tall) this.tally(ctx, bx + bw * .68, cy, Math.min(34, bw * .5 / sol.length), Math.min(12, bw * .2 / sol.length), sol.length, '#7ed957'); else this.tally(ctx, cx, y0 + bh * .74, Math.min(28, bh * .42 / sol.length), Math.min(10, bh * .17 / sol.length), sol.length, '#7ed957');
    list.forEach((f, i) => {
      const p = L.seat(i), got = this.list.includes(i), bad = this.bad === i; at(ctx, p.x + (bad ? Math.sin(G.T * 40) * 5 : 0), p.y - (got && this.happy ? Math.abs(Math.sin(G.T * 8 + i)) * 8 : 0), () => {
        if (got) dot(ctx, 0, 0, r * 1.1, 'rgba(126,217,87,.55)'); at(ctx, 0, 0, () => { shape(ctx, f.k, r * f.s, BRIGHT[f.c]); if ((got || bad) && !want.k && FORM[f.k][0]) for (const [x, y] of CORNER[f.k]) dot(ctx, x * r * f.s, y * r * f.s, 5, '#fff', 2.5); }, 1, f.rot * Math.PI / 180);
      });
    });
    this.drawCast(ctx); if (this.help()) { const p = this.hint(); this.guide(ctx, p, p); }
  }
}

/* ---------- Falten ---------- */
/** Figur an einer Linie falten: Die obere Hälfte klappt um. k: 0 offen, 1 ganz gefaltet. */
export function folded(ctx, p, r, deg, k, col = '#ff9ac4') {
  const a = deg * Math.PI / 180, L = r * 3, pts = p.map(([x, y]) => [x * r, y * r]), half = (up, flip, fill) => at(ctx, 0, 0, () => { ctx.scale(1, flip); ctx.beginPath(); ctx.rect(-L, up ? -L : 0, L * 2, L); ctx.clip(); ctx.rotate(-a); poly(ctx, fill, 4, ...pts); }, 1, a), q = Math.cos(k * Math.PI);
  half(false, 1, col); half(true, Math.abs(q) < .02 ? .02 : q, q < 0 ? 'rgba(255,214,110,.88)' : col);
}
export class Fold extends Open {
  constructor(...a) { super('fold', 'turtle', ...a); this.now = null; }
  place(L) { const { tall, x0, y0, w, h } = L, row = tall ? 34 : 0, R = Math.min((h - row) / 2 - 16, w / 2 - (tall ? 16 : 44)); return { ...L, R, r: R * .66, mx: x0 + w / 2 - (tall ? 0 : 14), my: y0 + row + (h - row) / 2, tx: tall ? x0 + w / 2 : x0 + w / 2 + R + 30, ty: tall ? y0 + 14 : y0 + h / 2 }; }
  knob(w, k = 1) { const { mx, my, R } = this.L, a = w * Math.PI / 180; return { x: mx + Math.cos(a) * R * k, y: my + Math.sin(a) * R * k }; }
  async down(x, y) {
    if (this.busy) return; const t = this.task, far = w => Math.min(...[1, -1].map(k => Math.hypot(this.knob(w, k).x - x, this.knob(w, k).y - y))), w = [...t.w].sort((a, b) => far(a) - far(b))[0]; if (far(w) > 44 || this.list.includes(w)) return;
    this.busy = true; this.now = { w, t: 0 }; sfx.hop(); await this.wait(900); if (!folds(t.p, w)) { await this.slip(w, 1300); this.now = null; return; }
    this.list.push(w); sfx.rod(this.list.length / t.sol.length); burst(this.L.mx, this.L.my, 14); await this.wait(600); this.now = null; if (RIGHT.fold(t, this.list)) return this.win(); this.busy = false; this.idle = 0;
  }
  play(dt) { if (this.now) this.now.t = Math.min(1, this.now.t + dt * 1.3); }
  hint() { const { w, sol } = this.task; return this.knob(this.reveals() ? sol.find(v => !this.list.includes(v)) ?? w[0] : w[Math.floor(G.T / 2.2) % w.length]); }
  draw(ctx) {
    const { mx, my, R, r, tx, ty } = this.L, t = this.task, line = (w, wide, col) => { const a = this.knob(w), b = this.knob(w, -1); stroke(ctx, wide, col, [a.x, a.y], [b.x, b.y]); }, on = w => this.list.includes(w); this.drawSky(ctx); this.mound(ctx); dot(ctx, mx, my, R + 14, 'rgba(255,255,255,.6)');
    for (const w of t.w) if (!on(w)) line(w, this.now?.w === w ? 5 : 2.5, this.now?.w === w ? this.bad === w ? '#e8435a' : INK : 'rgba(110,85,165,.4)');
    at(ctx, mx, my, () => { if (this.now) folded(ctx, t.p, r, this.now.w, this.now.t); else poly(ctx, '#ff9ac4', 4, ...t.p.map(([x, y]) => [x * r, y * r])); }, 1, this.happy ? Math.sin(G.T * 6) * .06 : 0);
    for (const w of this.list) line(w, 5, '#f0b400'); for (const w of t.w) for (const k of [1, -1]) { const p = this.knob(w, k); dot(ctx, p.x, p.y, 12, on(w) ? '#ffc933' : this.bad === w ? '#ffb3a8' : '#fff', 3.5); }
    this.tally(ctx, tx, ty, 30, 11, t.sol.length, '#ffc933'); this.drawCast(ctx); if (this.help()) { const p = this.hint(); this.guide(ctx, p, p); }
  }
}
