// Treppe an der Felswand: Blöcke, deren Länge genau zu ihrer Zahl passt. Block 3 ist dreimal so lang wie Block 1.
import { num, rodColor, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, near, size } from './core.js';
import { blockFits, fillRows, stairs } from './math.js';
import { Obstacle } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a';

/** Jede Stufe liegt an der Wand an. Ist ein Block zu kurz, fehlt vorn ein Stück, ist er zu lang, ragt er über die Stufe darunter. */
export class Stairs extends Obstacle {
  constructor(...a) {
    super('stairs', ...a); this.task = this.fresh(stairs); this.blocks = this.task.choices.map((v, slot) => ({ v, slot, row: null, shake: 0 })); this.order = this.task.rows.map(() => []); this.pick = null; this.lit = -1;
    this.L = this.layout(); this.blocks.forEach(q => Object.assign(q, this.target(q)));
  }
  layout() {
    const { W, H } = G, s = size(), { rows, choices } = this.task, n = rows.length, tw = Math.min(W - 24 - G.left - G.right, 920), cliff = Math.max(64, W * .2), u = Math.min((W - cliff - 78 * s) / rows[0], 66 * s, (tw - 32) / Math.max(...choices));
    // Auswahl und Treppe haben denselben Maßstab. Reicht die Höhe nicht, werden alle Blöcke flacher, nie kürzer.
    let h = Math.min(76 * s, Math.max(58 * s, u * 1.15)) + 2, at, th, count; do {
      h -= 2; at = []; count = 1; let x = 0; const lines = [[]]; for (const v of choices) { const w = v * u, need = Math.max(w, 40); if (x && x + need > tw - 32) { lines.push([]); x = 0; } lines.at(-1).push({ w, need }); x += need + 16; } count = lines.length; th = count * (h + 14) + 14;
      lines.forEach((l, k) => { let X = W / 2 - (l.reduce((a, q) => a + q.need, 0) + 16 * (l.length - 1)) / 2; for (const q of l) { at.push({ x: X + (q.need - q.w) / 2, y: H - G.bottom - 10 - th + 14 + k * (h + 14) }); X += q.need + 16; } });
    } while (h > 24 && th + n * h + 150 * s + G.top + 24 > H);
    const ty = H - G.bottom - th - 10, gy = Math.round(ty - Math.min(H * .05, 34)), wall = Math.round(Math.min(W - cliff, W / 2 + rows[0] * u / 2 + 40 * s));
    const key = `${W}x${H}x${gy}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, u, h, n, at, th, ty, tx: (W - tw) / 2, tw, gy, wall, top: gy - n * h };
  }
  sum(i) { return this.order[i].reduce((a, q) => a + q.v, 0); }
  rest(i) { return this.task.rows[i] - this.sum(i); }
  open() { return this.task.open.filter(i => this.rest(i) > 0); }
  free() { return this.blocks.filter(q => q.row === null); }
  /** Linke obere Ecke eines Blocks. Stufen werden von der Wand aus gefüllt. */
  target(q) {
    if (q.row === null) return this.L.at[q.slot]; const { wall, gy, u, h } = this.L, l = this.order[q.row], before = l.slice(0, l.indexOf(q)).reduce((a, o) => a + o.v, 0); return { x: wall - (before + q.v) * u, y: gy - (q.row + 1) * h };
  }
  slot(i) { const { wall, gy, u, h } = this.L, w = this.rest(i) * u; return { x: wall - this.task.rows[i] * u, y: gy - (i + 1) * h, w, h }; }
  update(dt) {
    this.L = this.layout(); for (const q of this.blocks) { q.shake = Math.max(0, q.shake - dt); if (q === this.drag?.r && this.drag.moved) continue; const t = this.target(q); near(q, t.x, t.y, dt, 16); }
    if (!this.busy) { this.fox.x = Math.max(30 * this.L.s, this.L.wall - this.task.rows[0] * this.L.u - 44 * this.L.s); this.fox.y = this.L.gy; }
  }
  down(x, y) {
    if (this.busy) return; const { u, h } = this.L, q = [...this.blocks].reverse().find(q => { const w = q.v * u, e = Math.max(7, (48 - w) / 2); return x > q.x - e && x < q.x + w + e && y > q.y - 6 && y < q.y + h + 6; }); if (q) return this.grab(q, x, y);
    const i = this.rowAt(x, y); if (i !== undefined && this.pick) this.put(this.pick, i);
  }
  /** Offene Stufe an einer Stelle, mit etwas Rand für kleine Finger. */
  rowAt(x, y, reach = 0) { const { wall, h } = this.L; return this.open().map(i => ({ i, d: Math.abs(this.slot(i).y + h / 2 - y) })).filter(o => o.d < h * .5 + 8 + reach && x > this.slot(o.i).x - 30 - reach && x < wall + 20 + reach).sort((a, b) => a.d - b.d)[0]?.i; }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; const q = d.r;
    if (!d.moved) { if (q.row !== null) { this.off(q); return; } this.pick = this.pick === q ? null : q; const o = this.open(); if (this.pick && o.length === 1) this.put(q, o[0]); return; }
    this.pick = null; const { u, h } = this.L; if (q.row !== null) this.off(q); if (y > this.L.ty - 6) return; const i = this.rowAt(q.x + q.v * u / 2, q.y + h / 2, h); if (i !== undefined) this.put(q, i);
  }
  off(q) { const l = this.order[q.row]; l.splice(l.indexOf(q), 1); q.row = null; sfx.leaf(); }
  async put(q, i) {
    this.pick = null; this.busy = true; this.mood = 'smile'; const fits = blockFits(this.rest(i), q.v, this.free().filter(o => o !== q).map(o => o.v)); q.row = i; this.order[i].push(q); await this.wait(200); sfx.rod(q.v / this.task.rows[0]); await this.wait(160); const rest = this.rest(i);
    if (rest === 0) { burst(this.slot(i).x, this.slot(i).y + this.L.h / 2, 8, { cols: ['#fff', rodColor(q.v)], v: 140, life: .6 }); if (!this.open().length) return this.win(); }
    else if (!fits) { this.miss(); q.shake = 1; if (rest < 0) sfx.boing(); else sfx.no(); await this.wait(1300); this.off(q); await this.wait(350); this.mood = 'smile'; }
    this.busy = false;
  }
  async win() {
    this.mood = 'joy'; await this.wait(250); const { wall, u, h, gy, n, s } = this.L, left = i => wall - this.task.rows[i] * u;
    for (let i = 0; i < n; i++) { this.lit = i; sfx.count(i * 2); const x = i < n - 1 ? (left(i) + left(i + 1)) / 2 : Math.min(left(i) + 24 * s, wall - 6); await this.glide(x, gy - (i + 1) * h, 300, 30 * s); await this.wait(60); }
    sfx.win(); await this.walk(wall + 34 * s); this.chest = true; burst(this.chestX(), gy - n * h - 30 * s, 24); await this.wait(550); this.finish(true, this.giftKey);
  }
  chestX() { const { wall, s } = this.L; return Math.min(G.W - 34 * s, wall + 92 * s); }
  /** Nächster richtiger Handgriff. Geht es mit den gelegten Blöcken nicht auf, zeigt die Hand, welcher wieder weg muss. */
  hint() {
    const free = this.free(), open = this.open(), plan = fillRows(open.map(i => this.rest(i)), free.map(q => q.v)), mid = q => ({ x: q.x + q.v * this.L.u / 2, y: q.y + this.L.h * .6 });
    const show = this.demo(free, plan ? free[plan[0][0]] : null); if (show) { const q = show, p = this.slot(open[0]); return [mid(q), { x: p.x + p.w / 2, y: p.y + p.h * .6 }]; }
    if (plan) return null; const q = this.blocks.find(q => q.row !== null); return q ? [mid(q), mid(q)] : null;
  }
  block(ctx, v, x, y, { fixed = false, rot = 0, glow = false } = {}) {
    const { u, h } = this.L, w = v * u, dot = v <= 20; ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (rot) ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
    rr(ctx, 1, 1, w - 2, h - 2, Math.min(h * .2, w * .25)); ctx.fillStyle = rodColor(v); ctx.fill(); ctx.lineWidth = glow ? 5 : 3; ctx.strokeStyle = glow ? '#fff' : fixed ? INK : 'rgba(36,64,90,.85)'; ctx.stroke();
    // Ein Punkt für jede Eins: So sieht man, dass Block 3 genau dreimal so lang ist wie Block 1.
    const t = String(v), f = Math.min(h * (dot ? .5 : .56), (w - 6) / (t.length * .6)), cy = dot ? h * .37 : h * .5, pw = Math.min(w - 5, f * (.62 * t.length + .55)); rr(ctx, w / 2 - pw / 2, cy - f * .6, pw, f * 1.2, f * .45); ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.fill(); num(ctx, v, w / 2, cy, f);
    if (dot) { ctx.fillStyle = INK; const r = Math.min(h * .115, u * .28); for (let i = 0; i < v; i++) { ctx.beginPath(); ctx.arc((i + .5) * u, h * .8, r, 0, TAU); ctx.fill(); } }
    ctx.restore();
  }
  draw(ctx) {
    const { W, T } = G, L = this.L, { s, gy, wall, top, h, u } = L, K = this.look; this.drawSky(ctx);
    // Felswand, oben wartet die Truhe
    ctx.fillStyle = K.line; ctx.fillRect(wall, top + 4, W, gy - top); ctx.fillStyle = K.cliff; ctx.fillRect(wall + 9 * s, top + 4, W, gy - top); ctx.fillStyle = K.line; for (let i = 1; i < L.n; i++) ctx.fillRect(wall + (i % 2 ? 26 : 50) * s, gy - i * h, 34 * s, 5); rr(ctx, wall - 4, top - 4, W, 20 * s, 8 * s); ctx.fillStyle = K.grass; ctx.fill();
    spr(ctx, this.chest ? 'chestOpen' : 'chest', this.chestX(), top + 2, .72 * s);
    this.task.rows.forEach((v, i) => {
      if (!this.task.open.includes(i)) { this.block(ctx, v, wall - v * u, gy - (i + 1) * h, { fixed: true, glow: this.lit === i }); return; }
      if (this.rest(i) <= 0) return; const p = this.slot(i), k = this.pick ? .3 + .2 * Math.sin(T * 6) : .28; rr(ctx, p.x + 3, p.y + 3, p.w - 6, h - 6, h * .2); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fill(); ctx.setLineDash([8, 7]); ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]);
    });
    this.drawTray(ctx, L);
    for (const q of [...this.blocks].sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) { if (q === this.pick) { rr(ctx, q.x - 6, q.y - 6, q.v * u + 12, h + 12, h * .25); ctx.fillStyle = '#ffe27a'; ctx.fill(); } this.block(ctx, q.v, q.x, q.y, { rot: q.shake ? Math.sin(T * 34) * .035 : 0, glow: q.row !== null && this.lit === q.row }); }
    this.drawFox(ctx);
    if (this.help()) { const g = this.hint(); if (g) this.guide(ctx, ...g); } else if (!this.won) spr(ctx, 'fly', this.fox.x + 40 * s, this.fox.y - (140 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}
