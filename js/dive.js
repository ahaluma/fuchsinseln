// Ballon und Taucher: ein senkrechter Zahlenstrahl mit der Wasserlinie als Null. Darüber fliegt der Ballon, darunter taucht das U-Boot.
import { drawFox, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp, size } from './core.js';
import { deci } from './i18n.js';
import { dive } from './math.js';
import { Obstacle, air } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a', WARM = '#ff5fa2';
/** Ballon mit der Mitte seines Korbs bei x,y, auf Wunsch mit dem Fuchs. */
export function balloon(ctx, x, y, s, seat = true, mood = 'smile') { if (seat) drawFox(ctx, G.P.look, mood, x, y + 20 * s, .36 * s); spr(ctx, 'balloon', x, y + 26 * s, s); }
/** U-Boot mit der Mitte seines Rumpfs bei x,y. */
function sub(ctx, x, y, s, mood) { spr(ctx, 'sub', x, y + 6 * s, s); ctx.save(); ctx.beginPath(); ctx.arc(x + 34 * s, y - 4 * s, 21 * s, 0, TAU); ctx.clip(); drawFox(ctx, G.P.look, mood, x + 34 * s, y + 32 * s, .36 * s); ctx.restore(); }

export class Balloon extends Obstacle {
  constructor(...a) {
    super('dive', ...a); this.task = this.fresh(dive); this.at = this.v = this.task.start; this.ride = 0; this.cave = 0; this.L = this.layout();
  }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { choices, ends } = this.task, slots = choices ? this.slots(choices.length, Math.max(50, 74 * s), Math.max(50, 62 * s)) : null, f = tall ? Math.min(38 * s, 34) : 38 * s;
    // Hochkant steht die Tafel über dem Zahlenstrahl, quer links daneben.
    const board = tall ? { x: W / 2, y: G.top + 12 + f * .95 } : { x: G.left + W * .16, y: Math.max(G.top + 96, H * .34) }, y0 = tall ? board.y + f * 1.2 + 78 * s : G.top + 108 * s, y1 = (slots ? slots.ty : H - G.bottom) - 34 * s;
    const r = Math.max(27, 32 * s), ex = W - G.right - r - 14, wall = choices ? W - G.right - 50 * s : ex - r - 12 - Math.max(44, 84 * s), x = tall ? G.left + Math.max(72, 84 * s) : W * .4, my = clamp(H * .56, y0 + 40, H - G.bottom - 2.9 * r - 12), gap = 2 * r + 14;
    return { s, f, tall, board, y0, y1, x, wall, cx: (x + wall) / 2 + 4 * s, r, up_: { x: ex, y: my - gap }, ok: { x: ex, y: my }, down_: { x: ex, y: my + gap }, k: Math.min(.82 * s, (wall - x) / 130), pair: !!ends, ...slots };
  }
  y(v) { const { lo, hi } = this.task, { y0, y1 } = this.L; return lerp(y1, y0, (v - lo) / (hi - lo)); }
  update(dt) { this.L = this.layout(); if (this.sail) return; this.v += (this.at - this.v) * (1 - Math.exp(-dt * 10)); }
  set(v) { const { lo, hi } = this.task; v = clamp(v, lo, hi); if (v === this.at) return false; if (v * this.at < 0 || !v !== !this.at) { sfx.splash(); burst(this.L.cx, this.y(0), 8, { cols: ['#fff', '#bfeaf5'], v: 160, life: .5 }); } else sfx.hop(); this.at = v; this.mood = 'smile'; this.moved = true; return true; }
  /** Der nächste Teilstrich zur Höhe y. */
  near_(y) { const { lo, hi, step } = this.task, { y0, y1 } = this.L; return Math.round(lerp(lo, hi, (y1 - y) / (y1 - y0)) / step) * step; }
  down(x, y) {
    if (this.busy) return; const L = this.L, { choices, step } = this.task, on = p => Math.hypot(p.x - x, p.y - y) < L.r + 6;
    if (choices) { const i = L.at.findIndex(p => Math.abs(p.x - x) < Math.max(50, 74 * L.s) / 2 + 6 && Math.abs(p.y - y) < Math.max(50, 62 * L.s) / 2 + 7); if (i >= 0) this.choose(i); return; }
    if (on(L.ok)) { if (this.moved) this.check(); else sfx.no(); return; }
    for (const [p, d] of [[L.up_, 1], [L.down_, -1]]) if (on(p)) { if (!this.set(this.at + d * step)) sfx.no(); return; }
    if (x > L.x - 70 * L.s && x < L.wall + 20 && y > L.y0 - 60 * L.s && y < L.y1 + 40 * L.s) { this.drag = { r: this }; this.set(this.near_(y)); }
  }
  move(x, y) { if (this.drag && !this.busy) this.set(this.near_(y)); }
  up() { this.drag = null; }
  async check() {
    this.busy = true; sfx.pick(); await this.wait(350); if (this.at === this.task.need) return this.win(this.at);
    this.miss(); sfx.boing(); this.told = this.at; await this.wait(1700); this.told = undefined; this.mood = 'smile'; this.busy = false;
  }
  async choose(i) {
    const v = this.task.choices[i]; this.busy = true; this.pick = i; sfx.pick(); await this.wait(350);
    // Die Schritte von unten nach oben zählen und mit der gewählten Zahl vergleichen.
    const { need, ends: [a, b] } = this.task; for (let k = 1; k <= v; k++) { this.steps = k; sfx.count(Math.min(k - 1, 9)); await this.wait(v > 9 ? 90 : 130); } await this.wait(350); if (v === need) return this.win(a, b);
    this.miss(); sfx.boing(); await this.wait(1500); this.steps = 0; this.pick = undefined; this.mood = 'smile'; this.busy = false;
  }
  async win(v) {
    this.mood = 'joy'; sfx.win(); const { wall, cx, s } = this.L, y = this.y(v); this.door = v; burst(wall + 20 * s, y, 20); for (let k = 1; k <= 24; k++) { this.cave = k / 24; await this.wait(16); }
    this.sail = true; this.v = v; await this.wait(250); for (let k = 1; k <= 50; k++) { const q = k / 50; this.ride = (wall + 6 * s - cx) * q * q * (3 - 2 * q); await this.wait(16); } burst(cx + this.ride, y - 20 * s, 14, { key: 'heart', s: .6, v: 200, g: 60, life: 1.2 }); await this.wait(650); this.finish(true, this.giftKey);
  }
  drawBack(ctx) {
    const { W, H, T } = G, K = this.look, { s, wall } = this.L, z = this.y(0), g = ctx.createLinearGradient(0, 0, 0, Math.max(z, H * .4)); g.addColorStop(0, K.sky[0]); g.addColorStop(1, K.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!K.sea && !K.space) { for (const [v, w, y, k] of [[8, .15, .13, .8], [5, .7, .24, .6]]) spr(ctx, 'cloud', (T * v + W * w) % (W + 200) - 100, H * y, k * s); }
    const w = ctx.createLinearGradient(0, z, 0, Math.max(H, z + 1)); w.addColorStop(0, '#35b0c6'); w.addColorStop(1, '#1b6791'); ctx.fillStyle = w; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, z + Math.sin(x * .05 + T * 2) * 2.5 * s); ctx.lineTo(W + 12, H); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3.5; ctx.beginPath(); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, z + Math.sin(x * .05 + T * 2) * 2.5 * s); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(0, z + 6, W, H); ctx.clip(); air(ctx, 10); ctx.restore();
    // Felswand, in der sich auf der richtigen Höhe eine Höhle öffnet
    ctx.fillStyle = K.cliff; ctx.beginPath(); ctx.moveTo(W, 0); for (let k = 0; k <= 12; k++) ctx.lineTo(wall + (k % 2 ? 7 : -3) * s, H * k / 12); ctx.lineTo(W, H); ctx.fill(); ctx.strokeStyle = K.line; ctx.lineWidth = 4; ctx.stroke();
    if (this.cave) { const y = this.y(this.door), q = this.cave, h = 46 * s * q; ctx.fillStyle = '#3a2c3f'; ctx.beginPath(); ctx.ellipse(wall + 34 * s, y, 40 * s * q, h, 0, 0, TAU); ctx.fill(); spr(ctx, 'chestOpen', wall + 46 * s, y + 26 * s, .5 * s * q); }
  }
  drawLine(ctx) {
    const { lo, hi, step, every, unit, terms, start, ends } = this.task, { x, y0, y1, s, k } = this.L, f = Math.max(17, 24 * s); ctx.lineCap = 'round'; ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 13 * s; ctx.beginPath(); ctx.moveTo(x, y0 - 12 * s); ctx.lineTo(x, y1 + 12 * s); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // Verdeckt eine wichtige Zahl die gewöhnliche daneben, bleibt nur die wichtige stehen.
    const own = [...(ends || (terms ? [start] : [])), ...(this.told === undefined ? [] : [this.told])], shut = v => own.some(o => Math.abs(this.y(o) - this.y(v)) < f * 1.35);
    for (let v = lo; v <= hi; v += step) { const y = this.y(v), big = v % every === 0, mid = !big && every / step > 5 && v % (every / 2) === 0; ctx.lineWidth = big ? 5 : 3; ctx.beginPath(); ctx.moveTo(x - (big ? 13 : mid ? 10 : 6) * s, y); ctx.lineTo(x + (big ? 13 : mid ? 10 : 6) * s, y); ctx.stroke(); if (big && !shut(v)) this.tag(ctx, v, x - 18 * s, y, f, '#fffaf0'); }
    if (terms && (this.told === undefined || Math.abs(this.y(start) - this.y(this.told)) > f * 1.35)) this.tag(ctx, start, x - 18 * s, this.y(start), f, '#ffe27a');
    if (ends) { for (const v of ends) { this.tag(ctx, v, x - 18 * s, this.y(v), f, '#ffe27a'); ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.strokeStyle = WARM; ctx.beginPath(); ctx.moveTo(x + 14 * s, this.y(v)); ctx.lineTo(this.L.cx + (v > 0 ? -68 : -30) * k, this.y(v)); ctx.stroke(); ctx.setLineDash([]); }
      for (let n = 0; n < (this.steps || 0); n++) { const a = this.y(ends[1] + n), b = this.y(ends[1] + n + 1); rr(ctx, x + 14 * s, b + 1, 15 * s, a - b - 2, 4); ctx.fillStyle = n < ends[0] - ends[1] ? '#ffd23f' : '#e8435a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); } return; }
    // Zeiger vom Fahrzeug zum Strahl
    const y = this.y(this.v), e = x + 15 * s; ctx.strokeStyle = ctx.fillStyle = WARM; ctx.lineWidth = 4 * s; ctx.setLineDash([8 * s, 7 * s]); ctx.beginPath(); ctx.moveTo(e + 12 * s, y); ctx.lineTo(this.L.cx + this.ride - 24 * k, y); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(e, y); ctx.lineTo(e + 16 * s, y - 10 * s); ctx.lineTo(e + 16 * s, y + 10 * s); ctx.fill(); if (this.told !== undefined) this.tag(ctx, this.told, x - 18 * s, y, f * 1.15, '#ffb3a8');
  }
  tag(ctx, v, right, y, f, col) { const t = deci(v, this.task.unit), w = f * (.62 * t.length + .55); rr(ctx, right - w, y - f * .68, w, f * 1.36, f * .45); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, t, right - w / 2, y, f); }
  drawBoard(ctx) {
    const { need, terms, ends, unit } = this.task, { board: { x, y }, f } = this.L, t = ends ? null : terms ? `${deci(terms[0], unit)} ${terms[1] < 0 ? '−' : '+'} ${deci(Math.abs(terms[1]), unit)}` : deci(need, unit), F = f * 1.2, w = ends ? F * 3.4 : F * (.58 * t.length + 1), h = F * 1.7;
    rr(ctx, x - w / 2, y - h / 2, w, h, F * .4); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); if (t) return num(ctx, t, x, y, F);
    // Wie weit ist es vom U-Boot zum Ballon?
    spr(ctx, 'balloon', x - F * 1.05, y + F * .5, F / 135); spr(ctx, 'sub', x + F * 1.05, y + F * .2, F / 190); num(ctx, '?', x, y - F * .12, F * .8, '#6b4fb0'); ctx.lineWidth = 3; ctx.strokeStyle = '#6b4fb0'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - F * .45, y + F * .45); ctx.lineTo(x + F * .45, y + F * .45); for (const d of [-1, 1]) { ctx.moveTo(x + d * F * .3, y + F * .32); ctx.lineTo(x + d * F * .45, y + F * .45); ctx.lineTo(x + d * F * .3, y + F * .58); } ctx.stroke();
  }
  drawShip(ctx) {
    const { ends } = this.task, { cx, k } = this.L, bob = this.busy ? 0 : Math.sin(G.T * 2) * 1.5; if (ends) { balloon(ctx, cx - 40 * k + this.ride * 1.25, this.y(ends[0]) + bob, k, true, this.mood); spr(ctx, 'sub', cx + 50 * k, this.y(ends[1]) + 6 * k - bob, k * .85); return; }
    const y = this.y(this.v) + bob; if (this.v < -this.task.step * .4) sub(ctx, cx + this.ride, y, k * .95, this.mood); else balloon(ctx, cx + this.ride, y, k, true, this.mood);
  }
  drawKeys(ctx) {
    const { up_, down_, ok, r, s } = this.L, { choices } = this.task;
    if (choices) { this.drawTray(ctx, this.L); choices.forEach((c, i) => { const p = this.L.at[i], w = Math.max(50, 74 * s), h = Math.max(50, 62 * s), hot = this.pick === i; rr(ctx, p.x - w / 2, p.y - h / 2, w, h, 14 * s); ctx.fillStyle = hot ? '#e3d8fa' : '#fff'; ctx.fill(); ctx.lineWidth = hot ? 5 : 3.5; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); num(ctx, deci(c), p.x, p.y, h * .56); }); return; }
    for (const [p, d] of [[up_, -1], [down_, 1]]) { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6 * s; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p.x - r * .4, p.y - d * r * .16); ctx.lineTo(p.x, p.y + d * r * .26); ctx.lineTo(p.x + r * .4, p.y - d * r * .16); ctx.stroke(); }
    const on = this.moved && !this.busy; spr(ctx, 'bOk', ok.x, ok.y, r / 42 * (on ? 1 + Math.sin(G.T * 5) * .04 : 1), { alpha: on ? 1 : .45 });
  }
  hint(ctx) {
    const { lo, hi, step, need, choices } = this.task, L = this.L, low = p => ({ x: p.x, y: p.y + 24 * L.s }); if (choices) { const c = this.demo(choices, need), p = L.at[choices.indexOf(c)]; if (p) this.guide(ctx, low(p), p); return; }
    if (this.reveals() && this.at === need) return this.guide(ctx, low(L.ok), L.ok);
    const all = Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step), v = this.demo(all, need); if (v !== null) this.guide(ctx, { x: L.cx, y: this.y(this.v) }, { x: L.cx, y: this.y(v) });
  }
  draw(ctx) {
    this.drawBack(ctx); this.drawLine(ctx); this.drawShip(ctx); this.drawBoard(ctx); this.drawKeys(ctx); const { cx, s, k } = this.L;
    if (this.help()) this.hint(ctx); else if (!this.won && !this.busy) spr(ctx, 'fly', cx + (this.task.ends ? 12 : 52) * k, this.y(this.v) - (70 + Math.sin(G.T * 2.3) * 10) * k, .6 * s);
  }
}
