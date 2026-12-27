// Hindernisse im Regenwald: Schmetterling (Spiegeln) und Trommel (Zählen und gleiche Gruppen nach Gehör).
import { num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, near, size } from './core.js';
import { drum, sameTile, wings } from './math.js';
import { Obstacle } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a', COLORS = ['#ff6b5e', '#3f8efc', '#ffd23f', '#7ed957'];

/* ---------- Schmetterling ---------- */
/** Das Kind legt den zweiten Flügel spiegelverkehrt. Danach trägt der Schmetterling den Fuchs hinüber. */
export class Wings extends Obstacle {
  constructor(...a) {
    super('wings', ...a); this.task = this.fresh(wings); this.tiles = this.task.choices.map((t, slot) => ({ t, slot, at: null, shake: 0 })); this.fly = 0; this.flap = 0; this.pick = null; this.L = this.layout(); this.tiles.forEach(q => Object.assign(q, this.target(q)));
  }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { rows, cols, axis } = this.task, cw = clamp(Math.min(W, H) * .125, 46, 74), slots = this.slots(this.task.choices.length, cw, cw), gy = Math.round(slots.ty - (tall ? H * .07 : 12)), gx = Math.round(W * .17), gap = W - 2 * gx;
    const head = tall ? G.top + this.btnR() * 2 + 34 : G.top + 14, mx = axis === 'y' ? 0 : .7, my = axis === 'x' ? 0 : .7, room = gy - head - (tall ? 30 * s : 8), c = Math.min((tall ? W * .84 : W * .58) / (cols + mx + .5), room / (rows + my + .5), 84 * s), h = (rows + my) * c, cy = head + room * .5;
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { s, cw, gy, gx, gap, c, mx, my, cx: W / 2, cy, x0: W / 2 - (cols + mx) * c / 2, y0: cy - h / 2, ...slots };
  }
  /** Mitte eines Feldes. An den Spiegelachsen sitzt der Körper des Schmetterlings. */
  cell(i) { const { rows, cols } = this.task, { x0, y0, c, mx, my } = this.L, r = Math.floor(i / cols), k = i % cols; return { x: x0 + (k + .5 + (k >= cols / 2 ? mx : 0)) * c, y: y0 + (r + .5 + (r >= rows / 2 ? my : 0)) * c }; }
  target(q) { return q.at === null ? this.L.at[q.slot] : this.cell(q.at); }
  free() { return this.task.blanks.filter(i => !this.tiles.some(q => q.at === i)); }
  update(dt) {
    this.L = this.layout(); for (const q of this.tiles) { q.shake = Math.max(0, q.shake - dt); if (q === this.drag?.r && this.drag.moved) continue; const t = this.target(q); near(q, t.x, t.y, dt, 16); }
    if (!this.busy) { this.fox.x = Math.max(36 * this.L.s, this.L.gx * .5); this.fox.y = this.L.gy; }
  }
  down(x, y) {
    if (this.busy) return; const { cw, c } = this.L, q = this.tiles.find(q => q.at === null && Math.abs(q.x - x) < cw / 2 + 7 && Math.abs(q.y - y) < cw / 2 + 7); if (q) return this.grab(q, x, y);
    const i = this.free().find(i => { const p = this.cell(i); return Math.abs(p.x - x) < c / 2 + 3 && Math.abs(p.y - y) < c / 2 + 3; }); if (i !== undefined && this.pick) this.put(this.pick, i);
  }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; if (!d.moved) { this.pick = this.pick === d.r ? null : d.r; const f = this.free(); if (this.pick && f.length === 1) this.put(d.r, f[0]); return; }
    this.pick = null; if (y > this.L.ty - 6) return; const f = this.free().map(i => ({ i, d: Math.hypot(this.cell(i).x - x, this.cell(i).y - y) })).sort((a, b) => a.d - b.d)[0]; if (f && f.d < this.L.c * 1.1) this.put(d.r, f.i);
  }
  async put(q, i) {
    this.pick = null; q.at = i; this.busy = true; this.mood = 'smile'; sfx.rod(.5); await this.wait(260);
    if (sameTile(q.t, this.task.cells[i])) { sfx.count(this.task.blanks.length - this.free().length); const p = this.cell(i); burst(p.x, p.y, 6, { cols: ['#fff', COLORS[q.t.c]], v: 130, life: .6 }); if (!this.free().length) return this.win(); this.busy = false; return; }
    this.miss(); q.shake = .7; sfx.no(); await this.wait(750); q.at = null; await this.wait(550); this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; sfx.win(); const { cx, cy, gy, s } = this.L; burst(cx, cy, 24); this.flap = 1; await this.wait(900); sfx.hop(); await this.glide(cx, Math.min(gy, cy + 30 * s), 420, 60 * s);
    this.ride = true; for (let i = 1; i <= 70; i++) { const k = i / 70; this.fly = k * k * (G.W * .75); this.lift_ = Math.sin(k * 9) * 14 * s + k * 40 * s; await this.wait(16); } await this.wait(150); this.finish(true, this.giftKey);
  }
  tile(ctx, t, x, y, c, rot = 0) {
    const h = c * .45; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); rr(ctx, -h, -h, 2 * h, 2 * h, h * .28); ctx.fillStyle = t.k ? '#fff' : COLORS[t.c]; ctx.fill(); if (t.k) { ctx.save(); ctx.clip(); ctx.beginPath(); const q = [[-h, -h], [h, -h], [h, h], [-h, h]]; for (const o of [3, 0, 1]) ctx.lineTo(...q[(t.k - 1 + o) % 4]); ctx.fillStyle = COLORS[t.c]; ctx.fill(); ctx.restore(); rr(ctx, -h, -h, 2 * h, 2 * h, h * .28); }
    ctx.lineWidth = Math.max(2.5, c * .05); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  }
  draw(ctx) {
    const { T } = G, L = this.L, { s, c, cx, cy, gy } = L, { rows, cols, axis, cells, blanks } = this.task; this.drawSky(ctx); spr(ctx, this.won || this.flap ? 'chestOpen' : 'chest', G.W - L.gx * .5, gy + 2, .85 * s);
    const sx = this.flap ? .82 + .18 * Math.cos(T * 14) : 1; ctx.save(); ctx.translate(cx + this.fly, cy - (this.lift_ || 0)); ctx.scale(sx, 1); ctx.translate(-cx, -cy);
    // Flügel und Körper
    const w = (cols + L.mx) * c / 2 + c * .3, h = (rows + L.my) * c / 2 + c * .3; ctx.lineWidth = 5; ctx.strokeStyle = '#6b4fb0'; ctx.fillStyle = '#cdb9f2';
    if (axis === 'y') for (const d of [-1, 1]) { rr(ctx, cx - w, d < 0 ? cy - h : cy + c * .1, 2 * w, h - c * .1, c * .5); ctx.fill(); ctx.stroke(); } else for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, cy - h * .7); ctx.bezierCurveTo(cx + d * w * .4, cy - h * 1.35, cx + d * w * 1.16, cy - h * 1.2, cx + d * w * 1.05, cy - h * .2); ctx.bezierCurveTo(cx + d * w * 1.2, cy + h * .4, cx + d * w * 1.05, cy + h * 1.3, cx, cy + h * .75); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    const body = (len, turn) => { ctx.save(); ctx.translate(cx, cy); if (turn) ctx.rotate(-Math.PI / 2); rr(ctx, -c * .17, -len, c * .34, 2 * len, c * .17); ctx.fillStyle = '#6b4a8f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); if (!turn || axis === 'y') { ctx.beginPath(); ctx.arc(0, -len, c * .25, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-c * .08, -len - c * .2); ctx.quadraticCurveTo(-c * .2, -len - c * .45, -c * .34, -len - c * .42); ctx.moveTo(c * .08, -len - c * .2); ctx.quadraticCurveTo(c * .2, -len - c * .45, c * .34, -len - c * .42); ctx.stroke(); ctx.fillStyle = '#fff'; for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * c * .09, -len, c * .055, 0, TAU); ctx.fill(); } } ctx.restore(); };
    if (axis === 'xy') body(w * .92, true); body(axis === 'y' ? w * .95 : h * .86, axis === 'y');
    cells.forEach((t, i) => { const p = this.cell(i); if (!blanks.includes(i)) return this.tile(ctx, t, p.x, p.y, c); if (this.tiles.some(q => q.at === i)) return; const e = c * .45; rr(ctx, p.x - e, p.y - e, 2 * e, 2 * e, e * .28); ctx.fillStyle = `rgba(255,255,255,${.5 + (this.pick ? .25 * Math.sin(T * 6) : 0)})`; ctx.fill(); ctx.setLineDash([7, 6]); ctx.lineWidth = 3.5; ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); ctx.setLineDash([]); });
    const rot = q => q.shake ? Math.sin(T * 40) * .14 : 0; for (const q of this.tiles) if (q.at !== null) this.tile(ctx, q.t, q.x, q.y, c, rot(q)); if (this.ride) this.drawFox(ctx); ctx.restore();
    this.drawTray(ctx, L); if (!this.ride) this.drawFox(ctx);
    for (const q of [...this.tiles].filter(q => q.at === null).sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) { if (q === this.pick) { const e = L.cw * .56; rr(ctx, q.x - e, q.y - e, 2 * e, 2 * e, 14); ctx.fillStyle = '#ffe27a'; ctx.fill(); } this.tile(ctx, q.t, q.x, q.y, L.cw, rot(q)); }
    if (this.help()) { const i = this.free()[0], off = this.tiles.filter(q => q.at === null), q = this.demo(off, off.find(q => sameTile(q.t, cells[i]))); if (q) this.guide(ctx, { x: q.x, y: q.y }, this.cell(i)); } else if (!this.won) spr(ctx, 'fly', this.fox.x + 40 * s, gy - (130 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}

/* ---------- Trommel ---------- */
/** Der Papagei trommelt, das Kind trommelt genauso oft nach. Bei großen Gruppen wählt es die Zahl aller Schläge. */
export class Drum extends Obstacle {
  constructor(...a) { super('drum', ...a); this.task = this.fresh(drum); this.n = this.task.a * this.task.b; this.count = 0; this.hit = this.own = -9; this.heard = false; this.log = 0; this.show = 0; this.busy = true; this.L = this.layout(); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, cards = this.task.cards, slots = cards ? this.slots(cards.length, clamp(W * .17, 56, 110), Math.max(60, 78 * s)) : this.slots(2, Math.max(104, 150 * s), Math.max(78, 116 * s)), gy = Math.round(Math.min(H * .46, slots.ty - H * .22)), gx = Math.round(W * (tall ? .27 : .3)), gap = Math.round(W * .3);
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; const look = this.look; this.look = { ...look, trees: [look.trees[0], '', '', ''] }; this.bg = this.paint(gx, gap, gy); this.look = look; }
    return { s, gy, gx, gap, cardW: clamp(W * .17, 56, 110), cardH: Math.max(60, 78 * s), px: gx + gap + (W - gx - gap) * .3, dx: gx + gap + (W - gx - gap) * .72, py: (gy + H * .06 + slots.ty) / 2, ...slots };
  }
  update() { this.L = this.layout(); if (!this.won && !this.walking) { this.fox.x = this.L.gx * .5; this.fox.y = this.L.gy; } if (!this.begun) { this.begun = true; this.wait(900).then(() => this.play()); } }
  /** Trommelt vor. Mit Bildern zum Mitzählen, damit es auch ohne Ton geht. */
  async play() {
    this.busy = this.playing = true; this.count = 0; this.show = 0; const { a, b, pace, uneven } = this.task;
    for (let i = 0; i < a; i++) { for (let k = 0; k < b; k++) { this.hit = G.T; sfx.drum(); burst(this.L.dx, this.L.gy - 60 * this.L.s, 2, { cols: ['#ffe27a', '#fff'], v: 120, life: .4 }); await this.wait(pace * (uneven ? .65 + Math.random() * .8 : 1)); } if (a > 1) await this.wait(620); }
    await this.wait(250); this.playing = false; this.heard = true; this.busy = false; this.idle = 0;
  }
  down(x, y) {
    if (this.busy) return; const { at, s, px, dx, gy, cardW, cardH } = this.L;
    if (x > px - 60 * s && x < dx + 60 * s && y > gy - 130 * s && y < gy + 20 * s) { this.play(); return; }
    if (this.task.cards) { const i = at.findIndex(p => Math.abs(p.x - x) < cardW / 2 + 6 && Math.abs(p.y - y) < cardH / 2 + 6); if (i >= 0) this.answer(this.task.cards[i]); return; }
    if (Math.hypot(x - at[0].x, y - at[0].y) < 72 * s + 8) { if (this.count >= this.task.max) { sfx.no(); return; } this.count++; this.own = G.T; this.mood = 'smile'; sfx.ding(); }
    else if (Math.hypot(x - at[1].x, y - at[1].y) < 48 * s + 8 && this.count) this.answer(this.count);
  }
  async answer(v) {
    this.busy = true; this.pickd = v; const step = Math.max(40, Math.min(240, 1500 / this.n)); for (let i = 1; i <= this.n; i++) { this.show = i; sfx.count(i % 11); await this.wait(step); } await this.wait(350); if (v === this.n) return this.win();
    this.miss(); sfx.no(); await this.wait(1500); this.pickd = null; this.mood = 'smile'; await this.play();
  }
  async win() {
    this.mood = 'joy'; sfx.win(); this.walking = true; const { gx, gap, gy, s } = this.L; for (let i = 1; i <= 40; i++) { this.log = i / 40; await this.wait(16); } sfx.rod(.1); burst(gx + gap / 2, gy, 16); await this.walk(gx + gap + 30 * s); await this.wait(350); this.finish(true, this.giftKey);
  }
  lamps(ctx, n, y, r, per, col) { for (let i = 0; i < n; i++) { const row = Math.floor(i / per), m = Math.min(per, n - row * per); ctx.beginPath(); ctx.arc(G.W / 2 + (i % per - (m - 1) / 2) * r * 2.5, y + row * r * 2.5, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); } return Math.ceil(n / per) * r * 2.5; }
  drumPic(ctx, x, y, k, hit, col) { const q = clamp(1 - (G.T - hit) * 5, 0, 1); ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + q * .09), k * (1 - q * .09)); rr(ctx, -46, -58, 92, 60, 18); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = '#ffe27a'; ctx.beginPath(); for (let i = -40; i < 40; i += 20) { ctx.moveTo(i, -44); ctx.lineTo(i + 10, -8); ctx.lineTo(i + 20, -44); } ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -56, 48, 17, 0, 0, TAU); ctx.fillStyle = q ? '#ffe27a' : '#fff4dc'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  draw(ctx) {
    const { W, H, T } = G, L = this.L, { s, gy, gx, gap, px, dx, at, py } = L, { a, b, cards } = this.task; this.drawSky(ctx);
    // Baumstamm als Brücke: erst senkrecht drüben, nach der Lösung liegt er über dem Wasser.
    ctx.save(); ctx.translate(gx + gap + 6 * s, gy + 8 * s); ctx.rotate((1 - this.log ** 2) * Math.PI / 2 * .96); rr(ctx, -gap - 22 * s, -13 * s, gap + 34 * s, 26 * s, 12 * s); ctx.scale(-1, 1); ctx.fillStyle = '#a5673f'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#6b4226'; ctx.stroke(); ctx.restore();
    const beat = clamp(1 - (T - this.hit) * 5, 0, 1); spr(ctx, `${this.look.drummer || 'parrot'}-${this.playing || this.walking ? 'joy' : 'smile'}`, px, gy + 2 - beat * 10 * s, .72 * s, { rot: beat * .12 }); this.drumPic(ctx, dx, gy + 2, .92 * s, this.hit, '#3f8efc');
    // Lampen: oben die Schläge des Papageis, erst nach der Antwort, darunter die eigenen.
    const per = a > 1 ? b : 10, rows = Math.ceil(this.n / per), r = Math.min(9 * s + 2, (W * .8) / (per * 2.5) / 1, (L.ty - gy - 24) / (2.5 * (rows + (cards ? 0 : 2)) + .6)), own = !cards && this.count, hh = (this.show ? rows * r * 2.5 : 0) + (own ? Math.ceil(own / 10) * r * 2.5 : 0);
    if (hh) { const w = Math.max(this.show ? per : 0, Math.min(10, own || 0), 4) * r * 2.5 + 26, y = clamp(py - hh / 2, gy + 14, L.ty - hh - 12); rr(ctx, W / 2 - w / 2, y - 8, w, hh + 16, 18); ctx.fillStyle = 'rgba(255,250,240,.94)'; ctx.fill(); let q = y + r * 1.25; if (this.show) q += rows * r * 2.5, this.lamps(ctx, this.show, y + r * 1.25, r, per, '#3f8efc'); if (own) this.lamps(ctx, own, q, r, 10, '#ff7fa8'); }
    this.drawTray(ctx, L);
    if (cards) cards.forEach((v, i) => { const p = at[i], w = L.cardW, h = L.cardH; rr(ctx, p.x - w / 2, p.y - h / 2, w, h, 18); ctx.fillStyle = this.pickd === v ? '#ffe27a' : '#fff'; ctx.globalAlpha = this.busy && this.pickd !== v ? .5 : 1; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, v, p.x, p.y, Math.min(h * .55, w * .5)); ctx.globalAlpha = 1; });
    else { ctx.globalAlpha = this.busy ? .45 : 1; this.drumPic(ctx, at[0].x, at[0].y + 40 * s, 1.35 * s, this.own, '#ff7fa8'); ctx.globalAlpha = 1; spr(ctx, 'bOk', at[1].x, at[1].y, .95 * s, { alpha: this.count && !this.busy ? 1 : .4 }); }
    this.drawFox(ctx);
    if (this.help()) { const q = this.demo(cards ? cards.map((_, i) => at[i]) : [at[0], at[1]], cards ? at[cards.indexOf(this.n)] : this.count < this.n ? at[0] : at[1]), p = !cards && this.reveals() && this.count > this.n ? { x: dx, y: gy - 40 * s } : q; this.guide(ctx, p, p); } else if (!this.won) spr(ctx, 'fly', this.fox.x + 50 * s, gy - (140 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}
