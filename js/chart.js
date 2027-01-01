// Fischfang: Das Kind zählt den Fang und stapelt ihn zu Säulen. Später stehen Kästchen für mehrere Fische, oder die Säulen werden ausgeglichen.
import { drawFox, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, size } from './core.js';
import { chart, shuffle } from './math.js';
import { Obstacle } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a', COLS = ['#ff6b5e', '#3f8efc', '#ffd23f'], GREY = '#a9b8c6';
/** Fisch der Art k: 0 = Streifen, 1 = Punkte, 2 = glatt. */
export function fish(ctx, x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.fillStyle = COLS[k];
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-31, -12); ctx.lineTo(-31, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(3, 0, 25, 15, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.85)';
  if (k === 0) for (const a of [-13, -2]) ctx.fillRect(a, -16, 5, 32); if (k === 1) for (const [a, b] of [[-11, -4], [-2, 5], [-3, -8]]) { ctx.beginPath(); ctx.arc(a, b, 3.2, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.beginPath(); ctx.ellipse(3, 0, 25, 15, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(16, -4, 3, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
}
/** Je Gruppe eine Taste für weniger und eine für mehr, dazu der Haken. Auf schmalen Bildschirmen steht er darunter. */
export function stepKeys(n, left = 0) {
  const { W, H } = G, s = size(), tall = H > W, tw = Math.min(W - 24 - G.left - G.right, left ? 1000 : 920), gap = W < 360 ? 6 : Math.max(8, 14 * s), r = Math.min(Math.max(24, 27 * s), (W - (left ? 12 : 30) - left - 2 * gap) / 12), gw = 4 * r + (tall ? 0 : (left ? 8 : 22) * s), all = n * gw + (n - 1) * gap, th = (tall ? 4 * r + 12 : 2 * r) + 20, ty = H - G.bottom - th - 10, y = ty + 10 + r, x0 = W / 2 - all / 2 + (tall || !left ? left / 2 : left / 2 + 26 * s);
  return { s, tall, tw, tx: (W - tw) / 2, th, ty, r, gw, all, groups: Array.from({ length: n }, (_, i) => { const x = x0 + i * (gw + gap); return { x: x + gw / 2, less: { x: x + r, y }, more: { x: x + gw - r, y } }; }), ok: tall ? { x: W / 2, y: y + 2 * r + 12 } : { x: x0 + all + gap * 1.6 + r, y } };
}
/** Runde Taste mit Plus oder Minus. */
export function signKey(ctx, p, r, col, more, on = true) { ctx.globalAlpha = on ? 1 : .35; ctx.beginPath(); ctx.arc(p.x, p.y, r - 2, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x, p.y, r * .6, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = r * .17; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x - r * .32, p.y); ctx.lineTo(p.x + r * .32, p.y); if (more) { ctx.moveTo(p.x, p.y - r * .32); ctx.lineTo(p.x, p.y + r * .32); } ctx.stroke(); ctx.globalAlpha = 1; }
export const okKey = (ctx, p, r, on) => spr(ctx, 'bOk', p.x, p.y, r / 42 * (on ? 1 + Math.sin(G.T * 5) * .04 : 1), { alpha: on ? 1 : .4 });

export class Chart extends Obstacle {
  constructor(...a) {
    super('chart', ...a); const t = this.task = this.fresh(chart); this.h = t.cols.map(c => (c.open ? c.from || 0 : c.v) / t.unit);
    this.pile = t.show === 'net' ? shuffle(Math.random, t.cols.flatMap((c, k) => Array.from({ length: c.v }, () => ({ k, a: Math.random() - .5, b: Math.random() - .5, off: false })))) : []; this.L = this.layout();
  }
  /** Kästchen, die beim Ausgleichen gerade in keiner Säule stehen. */
  get spare() { return this.task.show === 'level' ? this.task.cols.reduce((a, c, i) => a + c.from - this.h[i], 0) : 0; }
  get scale() { return this.task.unit === 1 || this.misses > 0; }
  right(i) { return this.h[i] * this.task.unit === this.task.cols[i].v; }
  layout() {
    const { W, H } = G, left = W < 360 ? 24 : 34 * Math.max(.8, size()), K = stepKeys(3, left), { s, tall, ty, all, groups } = K, top = G.top + 10, info = tall ? { x: G.left + 66, y: top, w: W - 78 - G.left - G.right, h: clamp((ty - top) * .3, 104, 220) } : { x: G.left + 12, y: G.top + Math.max(76, 88 * s), w: Math.min(groups[0].x - K.gw / 2 - left - 26 - G.left, 330 * s), h: 0 }; if (!tall) info.h = Math.min(ty - info.y - 14, info.w * 1.15);
    const py = tall ? info.y + info.h + 10 : top, ph = ty - 10 - py, px = groups[0].x - K.gw / 2 - left - 2, pw = all + left + 8, foot = 30 * Math.max(.8, s), base = py + ph - foot - 6, rh = Math.min((base - py - 22 * Math.max(.8, s)) / this.task.rows, 46 * s), cw = Math.min(groups[0].x * 9, K.gw * .62), gy = ty - 8, key = `${W}x${H}x${gy}`;
    if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    const nx = 6 * Math.sqrt(info.w / Math.max(60, info.h - (this.task.unit > 1 ? 34 : 0)) / 1.6), n = this.pile.length, per = clamp(Math.round(nx * Math.sqrt(n / 22)), 2, n || 2);
    return { ...K, info, px, py, pw, ph, base, rh, cw, foot, gy, left, per, lines: Math.ceil(n / per), fx: tall ? G.left + 36 : (px + pw + W - G.right) / 2 + 4, fy: tall ? info.y + info.h + 4 : gy };
  }
  update() { this.L = this.layout(); if (!this.busy) { this.fox.x = this.L.fx; this.fox.y = this.L.fy; } }
  /** Auf schmalen Bildschirmen steht der Fuchs klein neben der Tafel. */
  drawFox(ctx) { const f = this.fox, { s, tall } = this.L; drawFox(ctx, G.P.look, this.mood, f.x, f.y, (tall ? .62 : .92) * s, { sy: 1 + Math.sin(G.T * 3) * .015 }); }
  spot(i) { const { info, per, lines } = this.L, h = info.h - (this.task.unit > 1 ? 34 : 0), w = info.w - 12, q = this.pile[i], cx = w / per, cy = (h - 10) / lines; return { x: info.x + 6 + (i % per + .5) * cx + q.a * cx * .14, y: info.y + 5 + (Math.floor(i / per) + .5) * cy + q.b * cy * .16, s: Math.min(cx / 71, cy / 35, 1) }; }
  set(i, v) { const c = this.task.cols[i], to = clamp(v, 0, Math.min(this.task.rows, this.task.show === 'level' ? this.h[i] + this.spare : 99)); if (!c.open || to === this.h[i]) { if (v !== this.h[i]) sfx.no(); return; } this.h[i] = to; this.told = false; this.moved = true; this.mood = 'smile'; sfx.count(Math.max(0, to - 1)); }
  row(y) { return Math.ceil((this.L.base - y) / this.L.rh); }
  down(x, y) {
    if (this.busy) return; const L = this.L, on = p => Math.hypot(p.x - x, p.y - y) < L.r + 3; if (on(L.ok)) { if (this.ready) this.check(); else sfx.no(); return; }
    for (const [i, g] of L.groups.entries()) if (this.task.cols[i].open) { if (on(g.less)) return this.set(i, this.h[i] - 1); if (on(g.more)) return this.set(i, this.h[i] + 1); }
    const i = L.groups.findIndex(g => Math.abs(g.x - x) < L.gw / 2); if (i >= 0 && this.task.cols[i].open && y > L.py && y < L.base + L.foot) { const v = Math.max(0, this.row(y)); this.set(i, v === this.h[i] && this.task.show !== 'level' ? v - 1 : v); this.drag = { r: this, i }; return; }
    const f = this.pile.findIndex((q, k) => { const p = this.spot(k); return Math.abs(p.x - x) < 34 * p.s && Math.abs(p.y - y) < 20 * p.s; }); if (f >= 0) { this.pile[f].off = !this.pile[f].off; sfx.tap(); }
  }
  move(x, y) { const d = this.drag; if (!d || this.busy) return; const v = clamp(this.row(y), 0, this.task.rows); if (d.y === undefined) d.y = y; if (Math.abs(y - d.y) > 8 && v !== this.h[d.i]) this.set(d.i, v); }
  up() { this.drag = null; }
  get ready() { return this.moved && !this.busy && !this.spare; }
  async check() {
    this.busy = true; sfx.pick(); await this.wait(250); if (this.h.every((_, i) => this.right(i))) return this.win();
    this.miss(); this.told = true; sfx.boing(); await this.wait(1100); this.mood = 'smile'; this.busy = false;
  }
  async win() { this.mood = 'joy'; this.happy = G.T; sfx.win(); for (const g of this.L.groups) burst(g.x, this.L.base - 40, 9); await this.wait(1500); this.finish(true, this.giftKey); }
  drawInfo(ctx) {
    const { info: { x, y, w, h }, s, tall } = this.L, { show, unit, total, mean, cols } = this.task, cy = y + (h - (unit > 1 ? 34 : 0)) / 2, X = x + w / 2;
    if (show === 'net') { // Netz mit Maschen
      rr(ctx, x, y, w, h, 18); ctx.fillStyle = '#d8f1f6'; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(36,64,90,.13)'; ctx.lineWidth = 2; ctx.beginPath(); for (let a = -h; a < w; a += 22) { ctx.moveTo(x + a, y); ctx.lineTo(x + a + h, y + h); ctx.moveTo(x + a + h, y); ctx.lineTo(x + a, y + h); } ctx.stroke(); ctx.restore();
    } else { rr(ctx, x, y, w, h, 18); ctx.fillStyle = '#fffaf0'; ctx.fill(); } ctx.lineWidth = 4; ctx.strokeStyle = show === 'net' ? '#8a5a3b' : INK; rr(ctx, x, y, w, h, 18); ctx.stroke();
    this.pile.forEach((q, i) => { const p = this.spot(i); ctx.globalAlpha = q.off ? .3 : 1; fish(ctx, p.x, p.y, p.s, q.k); ctx.globalAlpha = 1; if (q.off) { ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = Math.max(3, 6 * p.s); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x - 9 * p.s, p.y); ctx.lineTo(p.x - 2 * p.s, p.y + 8 * p.s); ctx.lineTo(p.x + 11 * p.s, p.y - 9 * p.s); ctx.stroke(); } });
    const line = (parts, cy = y + (h - (unit > 1 ? 34 : 0)) / 2) => { const u = Math.min(w / (parts.reduce((a, p) => a + (typeof p === 'number' ? 2.1 : p.length * .62 + .35), 0) + .6), h * .3, 44 * s); let a = X - u * parts.reduce((q, p) => q + (typeof p === 'number' ? 2.1 : p.length * .62 + .35), 0) / 2; for (const p of parts) { const d = u * (typeof p === 'number' ? 2.1 : p.length * .62 + .35); if (typeof p === 'number') fish(ctx, a + d / 2 + u * .05, cy, u / 31, p); else num(ctx, p, a + d / 2, cy, u * 1.15); a += d; } };
    if (show === 'minus') line([0, '−', 1, '=', '?']); if (show === 'sum') if (tall) line([0, '+', 1, '+', 2, '=', String(total)]); else { line([0, '+', 1, '+', 2], y + (h - 34) * .33); line(['=', String(total)], y + (h - 34) * .72); }
    if (show === 'nums') cols.forEach((c, i) => { const q = tall ? { x: x + w * (i + .5) / 3, y: cy } : { x: X, y: y + (h - 34) * (i + .5) / 3 }, f = Math.min(30 * Math.max(s, .8), h * .17); if (tall) { fish(ctx, q.x, q.y - f * .7, f / 25, i); num(ctx, String(c.v), q.x, q.y + f * .75, f * 1.05); } else { fish(ctx, q.x - f * 1.2, q.y, f / 27, i); num(ctx, String(c.v), q.x + f * 1.1, q.y, f * 1.15); } });
    if (show === 'level' || show === 'mean') { // Drei gleich hohe Säulen: So soll es am Ende aussehen.
      const u = Math.min(h * .12, w * (show === 'mean' ? .072 : .1), 26 * s), Y = show === 'level' ? y + h * .41 : cy + u * 1.5, a0 = show === 'mean' ? X - u * 5.6 : X - u * 3; for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) { rr(ctx, a0 + c * u * 2.1, Y - k * u, u * 1.7, u, u * .2); ctx.fillStyle = COLS[c]; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
      if (show === 'mean') num(ctx, `= ${mean}`, X + u * 3.6, Y - u * .5, u * 2.2); else { const n = this.spare, q = Math.min(u * 1.5, w / 11); rr(ctx, x + w * .08, y + h * .62, w * .84, h * .3, 10); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(36,64,90,.4)'; ctx.stroke(); ctx.setLineDash([]); for (let i = 0; i < n; i++) { const row = Math.floor(i / 9), k = Math.min(9, n - row * 9); rr(ctx, X + (i % 9 - k / 2) * q * 1.08, y + h * .77 + (row - (n > 9 ? 1 : .5)) * q * .85, q, q * .75, 3); ctx.fillStyle = GREY; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); } }
    }
    if (unit > 1) { const f = 22, a = X - 48, b = y + h - 21; rr(ctx, x + 8, y + h - 38, w - 16, 32, 10); ctx.fillStyle = '#fff'; ctx.fill(); rr(ctx, a - 14, b - 9, 26, 18, 4); ctx.fillStyle = GREY; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, `= ${unit}`, a + 45, b, f); ctx.save(); ctx.filter = 'none'; fish(ctx, a + 95, b, .48, show === 'net' ? 2 : 0); ctx.restore(); }
  }
  drawChart(ctx) {
    const { px, py, pw, ph, base, rh, cw, foot, groups, left, s } = this.L, { rows, cols, unit, show, mean } = this.task, x0 = px + left, f = clamp(rh * .62, 10, 20 * Math.max(s, .8)), step = rh < 17 ? 2 : 1;
    rr(ctx, px, py, pw, ph, 18); ctx.fillStyle = '#fffdf7'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(36,64,90,.16)'; ctx.beginPath(); for (let k = 1; k <= rows; k++) { ctx.moveTo(x0, base - k * rh); ctx.lineTo(px + pw - 8, base - k * rh); } ctx.stroke();
    if (this.scale) for (let k = step; k <= rows; k += step) num(ctx, String(k * unit), px + left * .55, base - k * rh, Math.min(f, left * .5));
    cols.forEach((c, i) => {
      const x = groups[i].x, n = this.h[i], bad = this.told && c.open && !this.right(i), hop = this.happy ? Math.max(0, Math.sin((G.T - this.happy) * 7 - i)) * 6 : 0;
      if (c.open && !this.won) { rr(ctx, x - cw / 2 - 3, base - rows * rh, cw + 6, rows * rh, 6); ctx.fillStyle = 'rgba(255,226,122,.2)'; ctx.fill(); if (!n) { ctx.setLineDash([6, 5]); rr(ctx, x - cw / 2, base - rh, cw, rh, 5); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(36,64,90,.4)'; ctx.stroke(); ctx.setLineDash([]); } }
      for (let k = 0; k < n; k++) { rr(ctx, x - cw / 2, base - (k + 1) * rh - hop, cw, rh, Math.min(5, rh * .2)); ctx.fillStyle = show === 'minus' && i === 2 ? '#b79cf0' : COLS[i]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); }
      if (this.told && c.open) { const F = clamp(f * 1.2, 15, 24), t = String(n * unit), Y = Math.max(py + F * .8, base - n * rh - F * .85), w = F * (t.length * .6 + .7); rr(ctx, x - w / 2, Y - F * .65, w, F * 1.3, 6); ctx.fillStyle = bad ? '#ffb3a8' : '#d9f5c9'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); num(ctx, t, x, Y, F); }
      if (show === 'minus' && i === 2) num(ctx, '?', x, base + foot * .55, foot * .8); else fish(ctx, x, base + foot * .55, foot / 40, i);
    });
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, base - rows * rh - 4); ctx.lineTo(x0, base); ctx.lineTo(px + pw - 8, base); ctx.stroke();
    if (show === 'mean') { ctx.setLineDash([10, 7]); ctx.strokeStyle = '#6b4fb0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, base - mean * rh); ctx.lineTo(px + pw - 8, base - mean * rh); ctx.stroke(); ctx.setLineDash([]); }
  }
  hint(ctx) {
    const { groups, ok } = this.L, { cols, unit } = this.task, tap = p => this.guide(ctx, { x: p.x, y: p.y + 22 }, p), open = cols.map((c, i) => i).filter(i => cols[i].open);
    if (!this.reveals()) return tap(this.task.show === 'level' && !this.spare ? groups[Math.floor(G.T / 2.2) % 3].less : groups[open[Math.floor(G.T / 2.2) % open.length]].more);
    const d = open.map(i => [i, cols[i].v / unit - this.h[i]]), a = d.find(e => e[1] < 0) || d.find(e => e[1] > 0); tap(!a ? ok : a[1] < 0 ? groups[a[0]].less : groups[a[0]].more);
  }
  draw(ctx) {
    const L = this.L; this.drawSky(ctx); this.drawInfo(ctx); this.drawChart(ctx); this.drawFox(ctx); this.drawTray(ctx, L);
    this.task.cols.forEach((c, i) => { if (!c.open) return; const col = this.task.show === 'minus' ? '#b79cf0' : COLS[i]; signKey(ctx, L.groups[i].less, L.r, col, false, this.h[i] > 0); signKey(ctx, L.groups[i].more, L.r, col, true, this.h[i] < this.task.rows && (this.task.show !== 'level' || this.spare > 0)); }); okKey(ctx, L.ok, L.r, this.ready);
    if (this.help()) this.hint(ctx); else if (!this.won && !this.busy && !L.tall) spr(ctx, 'fly', this.fox.x + 40 * L.s, this.fox.y - (200 + Math.sin(G.T * 2.3) * 10) * L.s, .7 * L.s);
  }
}
