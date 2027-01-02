// Bahninsel: Gleise nach Maß verlegen und einen Rundkurs aus gleich vielen Schienen legen.
import { num, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, near, size } from './core.js';
import { deci, digits } from './i18n.js';
import { MAKE, RIGHT } from './isletasks.js';
import { Obstacle } from './obstacles.js';
import { INK, PAPER, at, box, dot, poly, stroke } from './pen.js';
import { Dock } from './pier.js';
import { wagon } from './track.js';

const sum = a => a.reduce((x, v) => x + v, 0);
/** Beschriftung je Einheit: `bit` für ein Stück, `all` für die ganze Strecke. Gerechnet wird in ganzen Zahlen der kleinsten Einheit. */
const UNIT = {
  m: { bit: v => `${v} m` }, cm: { bit: v => `${v} cm`, all: n => [n >= 100 && `${Math.floor(n / 100)} m`, n % 100 && `${n % 100} cm`].filter(Boolean).join(' ') },
  dm: { bit: v => v === 10 ? '1 dm' : `${v} cm`, all: n => `${n} cm` }, km: { bit: v => v === 1000 ? '1 km' : `${v} m`, all: n => `${Math.floor(n / 1000)} km ${n % 1000} m` }, kmk: { bit: v => v === 1000 ? '1 km' : `${v} m`, all: n => `${deci(n, 1000)} km` },
  mk: { bit: v => v === 100 ? '1 m' : `${v} cm`, all: n => `${deci(n, 100)} m` }, mm: { bit: v => v === 10 ? '1 cm' : `${v} mm`, all: n => `${deci(n, 10)} cm` },
};
/** Ein Gleisstück von der Seite, links oben bei x und y. */
export function rail(ctx, x, y, w, h, label, f) {
  const n = Math.max(1, Math.round(w / (h * 1.1))); for (let i = 0; i < n; i++) box(ctx, x + w * (i + .5) / n - h * .26, y + h * .28, h * .52, h * .62, 2, '#a5673f', 2); box(ctx, x + 1, y, w - 2, h * .36, 3, '#c9d6e2', 2.5);
  if (label) { const W = digits(label).length * f * .58 + 10; if (W < w - 4) { box(ctx, x + w / 2 - W / 2, y + h * .5 - f * .2, W, f * 1.25, 6, PAPER, 2); num(ctx, label, x + w / 2, y + h * .5 + f * .42, f); } }
}
/** Dampflok, fährt nach rechts, unten Mitte bei 0,0. */
export function loco(ctx) {
  box(ctx, -40, -62, 34, 48, 5, '#e8435a', 4); box(ctx, -46, -70, 46, 11, 5, '#3f8efc', 3.5); box(ctx, -32, -53, 18, 18, 4, '#dff1fb', 3); box(ctx, -8, -44, 48, 30, 10, '#e8435a', 4); box(ctx, 18, -66, 13, 24, 3, '#6a6ab0', 3.5); dot(ctx, 40, -30, 6, '#ffd23f', 3); poly(ctx, '#6a6ab0', 3, [36, -14], [54, -4], [36, -4]); for (const x of [-26, 2, 26]) { dot(ctx, x, -9, 9, '#ffd23f', 3.5); dot(ctx, x, -9, 2.5, INK); }
}

/* ---------- Gleise nach Maß ---------- */
/** Stücke verlegen, bis die Lücke geschlossen ist. Dann fährt die Bahn hinüber. Ein zu langes Stück springt zurück. */
export class Track extends Obstacle {
  constructor(...a) { super('track', ...a); this.task = this.fresh(MAKE.track); this.laid = []; this.go = 0; this.extra = null; this.one = this.task.from !== undefined; this.L = this.layout(); this.stock = this.task.pieces.map((v, slot) => ({ v, slot, ...this.L.at[slot] })); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, gx = Math.round(W * .2), gap = W - 2 * gx, n = this.task.pieces.length, cw = clamp((Math.min(W - 24 - G.left - G.right, 920) - 18) / n - 14, 80, 190), ch = Math.max(54, 64 * s), T = this.slots(n, cw, ch), gy = Math.round(T.ty * (tall ? .6 : .64)), key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { ...T, s, cw, ch, gx, gap, gy, u: gap / this.task.n, d: clamp(30 * s, 20, 40), k: Math.min(s * .85, gx / 200) };
  }
  name(v) { return UNIT[this.task.unit].bit(v); }
  get lies() { return sum(this.laid); }
  update(dt) { this.L = this.layout(); for (const q of this.stock) { if (q === this.drag?.r && this.drag.moved) continue; const t = this.L.at[q.slot]; near(q, t.x, t.y, dt, 16); } }
  down(x, y) {
    if (this.busy) return; const { cw, ch, gx, gap, gy, d } = this.L, q = this.stock.find(q => Math.abs(q.x - x) < cw / 2 + 5 && Math.abs(q.y - y) < ch / 2 + 7); if (q) return this.grab(q, x, y); if (this.laid.length && x > gx && x < gx + gap && Math.abs(y - gy - d / 2) < 44) { this.laid.pop(); sfx.boing(); }
  }
  up(x, y) { const d = this.drag; this.drag = null; if (!d || this.busy || d.moved && y > this.L.ty - 6) return; if (d.moved) Object.assign(d.r, this.L.at[d.r.slot]); this.lay(d.r.v); }
  async lay(v) {
    const now = this.lies + v, n = this.task.n; this.mood = 'smile'; if (now > n || this.one && now !== n) { this.busy = true; this.extra = v; sfx.rod(.4); await this.wait(350); this.miss(); sfx.boing(); await this.wait(1500); this.extra = null; this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.laid.push(v); sfx.rod(now / n); if (RIGHT.track(this.task, this.laid)) this.ride();
  }
  async ride() { this.busy = true; this.happy = true; this.mood = 'joy'; const { gx, gap, gy, d } = this.L; burst(gx + gap / 2, gy, 18); await this.wait(400); for (let i = 1; i <= 80; i++) { this.go = i / 80; if (i % 12 === 0) sfx.tap(); await this.wait(16); } sfx.win(); burst(gx + gap + 30, gy - d, 24); await this.wait(900); this.finish(true, this.giftKey); }
  hint() { const left = this.task.n - this.lies, v = this.one ? left : Math.max(...this.task.pieces.filter(v => v <= left)); return this.demo(this.stock, this.stock.find(q => q.v === v)); }
  /** Maßband in der Schlucht oder die gesuchte Länge auf einem Schild. */
  measure(ctx) {
    const { gx, gy, gap, u, d, s, ty } = this.L, { from, n, unit } = this.task, y = gy + d + 10 * s, f = clamp(u * .42, 13, 24 * s + 4);
    if (this.one) { const h = Math.min(f * 2.1, ty - y - 5), m = from ? Math.min(u * .35, 14) : 8; box(ctx, gx - m, y, gap + 2 * m, h, 6, '#ffe27a', 3); for (let i = 0; i <= n; i++) { const x = gx + i * u; stroke(ctx, 3, INK, [x, y + 1], [x, y + h * .32]); if (i < n) stroke(ctx, 1.5, INK, [x + u / 2, y + 1], [x + u / 2, y + h * .18]); num(ctx, from + i, x, y + h * .66, f); } return; }
    const t = UNIT[unit].all(n), F = Math.min(30 * s + 4, (gap - 60) / (digits(t).length * .58)), w = digits(t).length * F * .58 + 24, Y = y + F * .8; stroke(ctx, 4, PAPER, [gx + 6, Y], [gx + gap - 6, Y]); for (const [x, e] of [[gx + 6, 1], [gx + gap - 6, -1]]) stroke(ctx, 4, PAPER, [x + 10 * e, Y - 8], [x, Y], [x + 10 * e, Y + 8]); box(ctx, gx + gap / 2 - w / 2, Y - F * .72, w, F * 1.44, 12, PAPER, 4); num(ctx, t, gx + gap / 2, Y, F);
  }
  draw(ctx) {
    const L = this.L, { gx, gy, gap, u, d, s, k } = L, { pieces } = this.task, f = clamp(18 * s, 13, 22), Y = gy - d * .36; this.drawSky(ctx); this.measure(ctx);
    rail(ctx, -20, Y, gx + 20, d); rail(ctx, gx + gap, Y, G.W - gx - gap + 20, d); const hx = gx + gap + gx * .5, j = this.happy ? Math.abs(Math.sin(G.T * 8)) * 10 * s : 0; spr(ctx, `cat-${this.happy ? 'joy' : 'smile'}`, hx, Y - 2 - j, .7 * k);
    let x = gx; for (const v of this.laid) { rail(ctx, x, Y, v * u, d, this.name(v), f); x += v * u; }
    if (this.extra) { const w = this.extra * u, r = this.mood === 'oh' ? Math.sin(G.T * 40) * 3 : 0; rail(ctx, x, Y + r, w, d, this.name(this.extra), f); ctx.globalAlpha = .55 + Math.sin(G.T * 9) * .25; const a = Math.min(x + w, gx + gap), b = Math.max(x + w, gx + gap); box(ctx, a, gy - d * .5, b - a, d * 1.1, 5, '#e8435a'); ctx.globalAlpha = 1; }
    const X = gx - 52 * k + this.go ** 1.3 * (gap * .97), jog = this.go && this.go < 1 ? Math.abs(Math.sin(G.T * 14)) * 2 : 0; this.fox.x = X - 104 * k; this.fox.y = Y - 42 * k - jog; ctx.save(); ctx.translate(this.fox.x, this.fox.y); ctx.scale(.7 * k / s, .7 * k / s); ctx.translate(-this.fox.x, -this.fox.y); this.drawFox(ctx); ctx.restore(); wagon(ctx, { x: X - 104 * k, y: Y - jog, a: 0 }, k, '#3f8efc'); at(ctx, X, Y - jog, () => loco(ctx), k);
    this.drawTray(ctx, L); const max = Math.max(...pieces); for (const q of this.stock) { const p = L.at[q.slot], on = this.drag?.moved && q === this.drag.r; box(ctx, p.x - L.cw / 2, p.y - L.ch / 2, L.cw, L.ch, 14, '#fff', 3); const w = Math.max(18, (L.cw - 18) * (this.one ? q.v / max : Math.sqrt(q.v / max))); rail(ctx, q.x - w / 2, q.y - L.ch * .34, w, L.ch * .28); if (!on) num(ctx, this.name(q.v), q.x, q.y + L.ch * .2, Math.min(L.ch * .4, 26, L.cw / (this.name(q.v).length * .62))); }
    if (this.help()) { const a = this.hint(); if (a) this.guide(ctx, { x: a.x, y: a.y }, { x: Math.min(x + a.v * u / 2, gx + gap), y: gy }); }
  }
}

/* ---------- Rundkurs: Umfang und Fläche ---------- */
/** Antippen oder ziehen legt ein Rechteck von der Ecke links unten aus. Der Haken schickt die Bahn los. */
export class Loop extends Dock {
  constructor(...a) { super('loop', 'cat', ...a); this.r = null; this.run = 0; this.L = this.layout(); }
  get keys() { return ['ok']; }
  place(L) {
    L = super.place(L); const { n } = this.task, cols = n / 2 - 1, rows = Math.floor(n / 4) + (n < 12 ? 1 : 0), h = L.sf * 1.5, side = L.sf * 4.6 + 24, x0 = L.tall ? 16 : L.sx + side + 14, x1 = L.tall ? G.W - 16 : L.px - 62 * L.s, y0 = L.tall ? G.top + 14 + h * 2 + 26 : G.top + 24, y1 = L.floor - (L.tall ? 18 : 14), u = Math.min((x1 - x0 - 20) / cols, (y1 - y0) / rows, 84); return { ...L, cols, rows, u, side, ox: (x0 + x1) / 2 - cols * u / 2, oy: (y0 + y1) / 2 + rows * u / 2 };
  }
  get used() { return this.r ? 2 * (this.r[0] + this.r[1]) : 0; }
  pull(x, y) { const L = this.L, a = Math.round((x - L.ox) / L.u), b = Math.round((L.oy - y) / L.u); if (x < L.ox - 20 || x > L.ox + (L.cols + .6) * L.u || y > L.oy + 20 || y < L.oy - (L.rows + .6) * L.u) return; const r = [clamp(a, 1, L.cols), clamp(b, 1, L.rows)]; if (String(r) !== String(this.r)) { this.r = r; sfx.pick(); } }
  touch(x, y) { this.dragging = true; this.pull(x, y); }
  move(x, y) { if (this.dragging && !this.busy) this.pull(x, y); }
  up() { this.dragging = false; }
  async check() { if (!this.r) return sfx.no(); this.busy = true; await this.wait(250); if (RIGHT.loop(this.task, this.r)) { this.riding = true; await this.wait(1900); return this.solved(); } await this.wrong(); this.bad = 0; }
  play(dt) { if (this.riding) this.run = Math.min(1, this.run + dt / 1.8); }
  hint() { const L = this.L, [a, b] = this.reveals() ? this.task.sol : [1 + Math.floor(G.T / 2.2) % 2, 1], ok = this.reveals() && this.r && RIGHT.loop(this.task, this.r); return ok ? this.key('ok') : { x: L.ox + a * L.u, y: L.oy - b * L.u }; }
  draw(ctx) {
    const L = this.L, { u, ox, oy, cols, rows, sf, sx } = L, { n, area, most } = this.task, r = this.r, used = this.used; this.drawSky(ctx); this.mound(ctx); box(ctx, ox - 14, oy - rows * u - 14, cols * u + 28, rows * u + 28, 16, '#b7dc8c', 4);
    if (r) { const [a, b] = r; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) box(ctx, ox + i * u + 2, oy - (j + 1) * u + 2, u - 4, u - 4, 5, '#ffe27a', 1.5); const p = [[ox, oy], [ox + a * u, oy], [ox + a * u, oy - b * u], [ox, oy - b * u], [ox, oy]]; stroke(ctx, 14, this.bad ? '#e8435a' : '#a5673f', ...p); stroke(ctx, 7, '#eef4f8', ...p); }
    for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) dot(ctx, ox + i * u, oy - j * u, i || j ? 5.5 : 9, i || j ? PAPER : '#ffd23f', 2.5);
    if (r && (this.riding || this.happy)) { let left = this.run * used, x = 0, y = 0, d = 1; for (const [l, dx, dy] of [[r[0], 1, 0], [r[1], 0, -1], [r[0], -1, 0], [r[1], 0, 1]]) { const q = Math.min(l, left); x += dx * q; y += dy * q; if (q && dx) d = dx; left -= q; if (left <= 0) break; } const k = clamp(u / 110, .3, .6); ctx.save(); ctx.translate(ox + x * u, oy + y * u + 9); ctx.scale(d * k, k); loco(ctx); ctx.restore(); }
    // Oben, wie viele Schienen es gibt, darunter, wie viele Felder der Kurs umschließen soll.
    const h = sf * 1.5, y = G.top + 14, count = this.level < 2 || this.misses || this.happy, line = (y, icon, t, good) => { box(ctx, sx, y, L.side, h, 14, good ? '#c9f0b4' : PAPER, 4); icon(sx + sf * .85, y + h / 2); num(ctx, t, sx + sf * 1.4 + (L.side - sf * 1.4) / 2, y + h / 2, Math.min(sf, (L.side - sf * 1.8) / (digits(t).length * .6))); };
    line(y, (X, Y) => rail(ctx, X - sf * .55, Y - sf * .3, sf * 1.1, sf * .7), count && r ? `${used} / ${n}` : String(n), used === n); const tile = (X, Y) => box(ctx, X - sf * .4, Y - sf * .4, sf * .8, sf * .8, 5, '#ffe27a', 2.5), have = r ? r[0] * r[1] : 0;
    if (area) line(y + h + 8, tile, count && r ? `${have} / ${area}` : String(area), have === area); if (most) { line(y + h + 8, tile, count && r ? String(have) : ' ', this.happy); const X = sx + L.side - sf * .75, Y = y + h * 1.5 + 8; stroke(ctx, 5, '#2f9e44', [X, Y + sf * .42], [X, Y - sf * .4]); stroke(ctx, 5, '#2f9e44', [X - sf * .3, Y - sf * .1], [X, Y - sf * .42], [X + sf * .3, Y - sf * .1]); }
    this.drawCast(ctx); this.drawKeys(ctx);
  }
}
