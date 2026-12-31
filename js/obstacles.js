// Weitere Hindernisse der großen Landschaften: Hüpfsteine (Zahlenreihen) und Felsentor mit Waage (Gleichgewicht).
import { drawFox, num, rodColor, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp, near, size } from './core.js';
import { deci } from './i18n.js';
import { LOOKS } from './lands.js';
import { gate, steps, subset } from './math.js';
import { Puzzle } from './puzzles.js';

const TAU = Math.PI * 2;
/** Punkte zum Abzählen, in Fünferreihen. */
export const dots = (ctx, v, x, y, r) => { ctx.fillStyle = '#24405a'; for (let i = 0; i < v; i++) { const row = Math.floor(i / 5), n = Math.min(5, v - row * 5); ctx.beginPath(); ctx.arc(x + (i % 5 - (n - 1) / 2) * r * 2.7, y + row * r * 2.8, r, 0, TAU); ctx.fill(); } };

/** Aufsteigende Luftblasen für Aufgaben unter Wasser. */
export function air(ctx, n = 14) { const { W, H, T } = G, s = size(); ctx.lineWidth = 2; for (let i = 0; i < n; i++) { const y = H * 1.05 - (T * (26 + i % 4 * 9) + i * 97) % (H * 1.1), x = (i * 137.5 + 40) % W + Math.sin(T * 1.6 + i) * 9; ctx.beginPath(); ctx.arc(x, y, (3 + i % 4 * 2.4) * s, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke(); } }
export class Obstacle extends Puzzle {
  constructor(kind, done, commit, gift, scene = LOOKS.wald.scene) { super(kind, done); this.commit = commit; this.giftKey = gift; this.look = scene; }
  tryWalk() {}
  /** Auswahl unten: gleich breite Felder, so viele Zeilen wie nötig. */
  slots(n, w, h) {
    const { W, H } = G, max = Math.min(W - 24 - G.left - G.right, 920), per = Math.max(1, Math.floor((max - 18) / (w + 14))), rows = Math.ceil(n / per), th = rows * (h + 14) + 14, ty = H - G.bottom - th - 10;
    return { th, ty, tx: (W - max) / 2, tw: max, at: Array.from({ length: n }, (_, i) => { const row = Math.floor(i / per), c = Math.min(per, n - row * per); return { x: W / 2 + (i % per - (c - 1) / 2) * (w + 14), y: ty + 14 + row * (h + 14) + h / 2 }; }) };
  }
  drawTray(ctx, L) { ctx.save(); ctx.shadowColor = 'rgba(11,53,80,.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; rr(ctx, L.tx, L.ty, L.tw, L.th, 30); ctx.fillStyle = 'rgba(255,250,240,.96)'; ctx.fill(); ctx.restore(); }
  drawSky(ctx) { const { W, H, T } = G, s = size(); ctx.drawImage(this.bg, 0, 0, W, H); if (this.look.space) return; if (this.look.sea) return air(ctx); spr(ctx, 'cloud', (T * 9 + W * .2) % (W + 200) - 100, H * .16, s); spr(ctx, 'cloud', (T * 6 + W * .75) % (W + 200) - 100, H * .09, .7 * s); }
  drawFox(ctx) { const s = size(), f = this.fox, shake = this.wet > G.T ? Math.sin(G.T * 50) * .12 : 0; drawFox(ctx, G.P.look, this.mood, f.x, f.y - f.hop, .92 * s, { rot: shake, sy: 1 + Math.sin(G.T * 3) * .015 }); }
  async glide(x, y, ms, hop) { const a = this.fox.x, b = this.fox.y, n = Math.max(1, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { this.fox.x = lerp(a, x, i / n); this.fox.y = lerp(b, y, i / n); this.fox.hop = Math.sin(i / n * Math.PI) * hop; await this.wait(16); } this.fox.hop = 0; }
  async walk(x) { const n = Math.max(1, Math.round(Math.abs(x - this.fox.x) / (34 * size()))), a = this.fox.x; for (let i = 1; i <= n; i++) { sfx.hop(); await this.glide(lerp(a, x, i / n), this.fox.y, 130, 12); } }
  move(x, y) { const d = this.drag; if (!d) return; if (Math.hypot(x - d.x, y - d.y) > 10) d.moved = true; if (d.moved) { d.r.x = x - d.ox; d.r.y = y - d.oy; } }
  grab(r, x, y) { this.drag = { r, x, y, ox: x - r.x, oy: y - r.y, moved: false }; sfx.pick(); }
}

/* ---------- Hüpfsteine ---------- */
export class Steps extends Obstacle {
  constructor(done, commit, gift, scene, kind = 'steps', make = steps) {
    super(kind, done, commit, gift, scene); this.task = this.fresh(make); this.stones = this.task.choices.map((v, slot) => ({ v, slot, at: null })); this.down_ = -1; this.L = this.layout(); this.stones.forEach(r => Object.assign(r, this.target(r)));
  }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, n = this.task.seq.length, gap = Math.min(W * (n > 5 ? .7 : .66), 820), gx = (W - gap) / 2, gy = Math.round(H * (tall ? .44 : .46)), pitch = gap / n, r = Math.min(pitch * .43, 56 * s), cw = Math.max(54, Math.min(2 * r + 8, 84)), ch = clamp(H * .13, 52, 78);
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { s, gap, gx, gy, pitch, r, cw, ch, top: gy + 14 * s, sea: gy + H * .2, ...this.slots(this.task.choices.length, cw, ch) };
  }
  pos(i) { const { gx, pitch, top } = this.L; return { x: gx + (i + .5) * pitch, y: top }; }
  target(r) { return r.at === null ? this.L.at[r.slot] : this.pos(r.at); }
  free() { return this.task.missing.filter(i => !this.stones.some(r => r.at === i)); }
  update(dt) {
    this.L = this.layout(); for (const r of this.stones) { if (r === this.drag?.r && this.drag.moved) continue; const t = this.target(r); near(r, t.x, t.y, dt); }
    if (!this.busy) { this.fox.x = this.L.gx - 40 * this.L.s; this.fox.y = this.L.gy; }
  }
  down(x, y) {
    if (this.busy) return; const { cw, ch, r } = this.L;
    const q = [...this.stones].reverse().find(q => q.at === null ? Math.abs(q.x - x) < cw / 2 + 7 && Math.abs(q.y - y) < ch / 2 + 7 : Math.abs(q.x - x) < r + 5 && y > q.y - r && y < q.y + 3 * r); if (q) this.grab(q, x, y);
  }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; const was = d.r.at, want = d.moved ? y < this.L.ty - 6 : was === null; d.r.at = null;
    if (!want) { if (was !== null) sfx.leaf(); return; }
    const f = this.free(); if (!f.length) return; d.r.at = d.moved ? f.reduce((a, b) => Math.abs(this.pos(b).x - x) < Math.abs(this.pos(a).x - x) ? b : a) : f[0]; this.mood = 'smile'; sfx.rod(.6); if (!this.free().length) this.run();
  }
  async run() {
    this.busy = true; const { task, L } = this; await this.wait(420);
    for (let i = 0; i < task.seq.length; i++) {
      const p = this.pos(i), q = this.stones.find(r => r.at === i); sfx.count(i); await this.glide(p.x, p.y + 4, 300, 46 * L.s);
      if (q && q.v !== task.seq[i]) {
        this.miss(); sfx.boing(); this.down_ = i; const y0 = this.fox.y; for (let k = 0; k <= 26; k++) { this.sunk = (k / 26) ** 2 * (L.sea - L.top + 90 * L.s); this.fox.y = y0 + this.sunk; await this.wait(16); }
        sfx.splash(); burst(p.x, L.sea, 22, { cols: ['#fff', '#bfeaf5'], v: 300 }); await this.wait(700);
        for (const r of this.stones) if (r.at !== null && r.v !== task.seq[r.at]) r.at = null; this.down_ = -1; this.sunk = 0; this.fox.x = L.gx - 40 * L.s; this.fox.y = L.gy; this.wet = G.T + .8; burst(this.fox.x, L.gy - 60 * L.s, 14, { cols: ['#bfeaf5'], v: 200, life: .6 }); await this.wait(800); this.mood = 'smile'; this.busy = false; return;
      }
    }
    this.mood = 'joy'; await this.glide(L.gx + L.gap + 36 * L.s, L.gy, 340, 50 * L.s); this.open = true; burst(this.chestX(), L.gy - 40 * L.s, 26); sfx.win(); await this.wait(650); this.finish(true, this.giftKey);
  }
  /** Von wo nach wo die Hand zeigt. */
  hint() { const i = this.free()[0], off = this.stones.filter(o => o.at === null), q = this.demo(off, off.find(o => o.v === this.task.seq[i])); if (!q) return null; const p = this.pos(i); return [{ x: q.x, y: q.y }, { x: p.x, y: p.y + this.L.r }]; }
  chestX() { const { gx, gap, s } = this.L; return gx + gap + Math.min(gx * .62, 210 * s); }
  /** Ein Stein ragt als Säule aus der Tiefe, in der Auswahl ist er eine Platte. */
  stone(ctx, x, y, r, v, foot) {
    const K = this.look; rr(ctx, x - r, y - r * .3, 2 * r, foot, r * .35); ctx.fillStyle = K.line; ctx.fill(); rr(ctx, x - r, y - r * .3, 2 * r, Math.min(foot, r * 2.1), r * .35); ctx.fillStyle = '#c3d0e4'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.85)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - r * .1, r * .86, r * .2, 0, 0, TAU); ctx.fillStyle = K.grass; ctx.fill(); this.face(ctx, v, x, y, r);
  }
  /** Was auf dem Stein steht: die Zahl, auf leichten Stufen mit Punkten. */
  face(ctx, v, x, y, r) {
    const t = deci(v, this.task.unit), fs = Math.min(r * .98, r * 1.75 / (t.length * .62)), pip = this.task.dots; num(ctx, t, x, y + r * (pip ? .72 : .95), pip ? fs * .85 : fs); if (pip) dots(ctx, v, x, y + r * 1.32, r * .1);
  }
  draw(ctx) {
    const { W, H, T } = G, L = this.L, { gy, r, s, sea } = L, { seq, missing } = this.task; this.drawSky(ctx);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sea + 10); ctx.clip();
    seq.forEach((v, i) => { const p = this.pos(i); if (!missing.includes(i)) return this.stone(ctx, p.x, p.y, r, v, sea - p.y + 40); const q = this.stones.find(o => o.at === i && !(o === this.drag?.r && this.drag.moved)); if (q) return this.stone(ctx, q.x, q.y + (this.down_ === i ? this.sunk : 0), r, q.v, sea - q.y + 40); rr(ctx, p.x - r, p.y - r * .3, 2 * r, r * 2.1, r * .35); ctx.fillStyle = `rgba(255,255,255,${.3 + .12 * Math.sin(T * 4)})`; ctx.fill(); ctx.setLineDash([9, 8]); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); });
    if (this.sunk) this.drawFox(ctx); ctx.restore();
    spr(ctx, this.open ? 'chestOpen' : 'chest', this.chestX(), gy + 2, .95 * s); this.drawTray(ctx, L); if (!this.sunk) this.drawFox(ctx);
    const loose = q => q.at === null || q === this.drag?.r && this.drag.moved; for (const q of [...this.stones].filter(loose).sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) { const k = L.ch / 2.4; this.stone(ctx, q.x, q.y - k * .75, Math.min(k, L.cw / 2), q.v, k * 2.1); }
    if (this.help()) { const g = this.hint(); if (g) this.guide(ctx, ...g); }
    else if (!this.won) spr(ctx, 'fly', this.fox.x + 62 * s, gy - (150 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}

/* ---------- Felsentor mit Waage ---------- */
export class Gate extends Obstacle {
  constructor(...a) {
    super('gate', ...a); this.task = this.fresh(gate); this.total = this.task.left.reduce((x, v) => x + v, 0); this.items = this.task.choices.map((v, slot) => ({ v, slot, on: false })); this.lift = 0; this.tilt = this.aim(); this.L = this.layout(); this.items.forEach(r => Object.assign(r, this.target(r)));
  }
  /** Mit Geheimnis-Kisten ist die Waage von Anfang an gerade. Ein Gewicht nimmt den Platz jeder Kiste ein, und erst dann zeigt sich, ob es gleich schwer ist. */
  get sum() { const { fixed, boxes, need } = this.task, on = this.items.filter(r => r.on).map(r => r.v); return [...fixed, ...(boxes ? Array(boxes).fill(on.length ? on[0] : need) : on)].reduce((a, v) => a + v, 0); }
  /** Das Gewicht, das noch fehlt. */
  get want() { return this.task.boxes ? this.task.need : this.total - this.sum; }
  /** Auch ein kleiner Unterschied soll die Waage sichtbar kippen. */
  lean(k, max) { const d = this.sum - this.total; return d ? Math.sign(d) * clamp(Math.abs(d) / this.total * k, .06, max) : 0; }
  aim() { return this.lean(.5, .26); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, w = 58 * s, h = 52 * s, cw = Math.max(54, w), ch = Math.max(50, h), B = Math.min(W * .25, 175 * s), cx = W * (tall ? .42 : .46), slots = this.slots(this.task.choices.length, cw, ch), gy = Math.round(Math.min(H * (tall ? .54 : .7), slots.ty - 18 * s));
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, w, h, cw, ch, B, cx, gy, by: gy - 268 * s, door: Math.min(W - G.right - 76 * s, cx + B + 210 * s), ...slots };
  }
  pan(side) { const { cx, by, B, s } = this.L; return { x: cx + side * B * Math.cos(this.tilt), y: by + side * B * Math.sin(this.tilt) + 78 * s }; }
  /** Platz des k-ten von n Gewichten auf einer Waagschale. */
  seat(side, k, n) { const p = this.pan(side), { w, h, B } = this.L, q = Math.min(w + 2, B * 1.12 / n); return { x: p.x + (k - (n - 1) / 2) * q, y: p.y - h / 2 }; }
  right() { const { boxes } = this.task, on = this.items.filter(r => r.on); return [...this.task.fixed.map(v => ({ v, fixed: true })), ...on, ...(boxes ? on.length ? Array(boxes - 1).fill({ v: on[0].v, twin: true }) : Array(boxes).fill({ box: true }) : [])]; }
  target(r) { if (!r.on) return this.L.at[r.slot]; const a = this.right(); return this.seat(1, a.indexOf(r), a.length); }
  update(dt) {
    this.L = this.layout(); this.tilt += (this.aim() - this.tilt) * (1 - Math.exp(-dt * 5)); for (const r of this.items) { if (r === this.drag?.r && this.drag.moved) continue; const t = this.target(r); near(r, t.x, t.y, dt, 16); }
    if (!this.busy) { this.fox.x = this.L.cx - this.L.B * .62; this.fox.y = this.L.gy; }
  }
  down(x, y) { if (this.busy) return; const { cw, ch } = this.L, q = [...this.items].reverse().find(q => Math.abs(q.x - x) < cw / 2 + 7 && Math.abs(q.y - y) < ch / 2 + 7); if (q) this.grab(q, x, y); }
  up(x, y) { const d = this.drag; this.drag = null; if (!d || this.busy) return; const want = d.moved ? y < this.L.ty - 6 : !d.r.on; if (want && !d.r.on) this.put(d.r); else if (!want && d.r.on) { d.r.on = false; sfx.leaf(); } }
  async put(r) {
    r.on = true; this.busy = true; this.mood = 'smile'; await this.wait(180); sfx.rod(r.v / this.total); await this.wait(620); const rest = this.total - this.sum;
    if (rest === 0) return this.win();
    if (rest < 0 || this.task.boxes || !subset(this.items.filter(q => !q.on).map(q => q.v), rest)) { this.miss(); if (rest < 0) sfx.boing(); else sfx.no(); await this.wait(1100); r.on = false; sfx.leaf(); this.mood = 'smile'; }
    this.busy = false;
  }
  async win() {
    this.mood = 'joy'; sfx.win(); const { door, gy, s } = this.L; burst(this.L.cx, this.L.by, 20); for (let i = 1; i <= 34; i++) { this.lift = i / 34; await this.wait(16); }
    burst(door, gy - 20 * s, 14, { cols: ['#e8d2a8', '#fff1d6'], v: 160 }); await this.walk(door); await this.wait(350); this.finish(true, this.giftKey);
  }
  /** Geheimnis-Kiste: Niemand sieht, wie schwer sie ist. */
  box(ctx, x, y) { const { w, h, s } = this.L, a = w * .46, b = h / 2; rr(ctx, x - a, y - b, 2 * a, h, 9 * s); ctx.fillStyle = '#8d6fd1'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#24405a'; ctx.stroke(); ctx.fillStyle = '#6b4fb0'; ctx.fillRect(x - a + 2, y - b * .52, 2 * a - 4, 5 * s); num(ctx, '?', x, y + b * .24, h * .56, '#ffe27a'); }
  /** Alles, was fest auf der Waage liegt, und der leere Platz für das fehlende Gewicht. */
  drawLoads(ctx) {
    const L = this.L, { boxes } = this.task, on = this.items.some(o => o.on); this.task.left.forEach((v, k, a) => { const q = this.seat(-1, k, a.length); this.weight(ctx, q.x, q.y, v, true); });
    const a = this.right(), room = a.length + (on || boxes ? 0 : 1); a.forEach((o, k) => { const q = this.seat(1, k, room); if (o.box) this.box(ctx, q.x, q.y); else if (o.fixed || o.twin) this.weight(ctx, q.x, q.y, o.v, o.fixed); });
    if (on || boxes || this.won) return; const q = this.seat(1, room - 1, room); rr(ctx, q.x + (room > 1 ? 4 : 0) - L.w * .4, q.y - L.h * .42, L.w * .8, L.h * .84, 9); ctx.setLineDash([7, 7]); ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]);
  }
  /** Die Hand zieht das passende Gewicht auf die Waage, bei einer Kiste genau auf die Kiste. */
  showHelp(ctx) { const off = this.items.filter(o => !o.on), q = this.demo(off, off.find(o => o.v === this.want)), n = this.right().length; if (!q) return; const p = this.task.boxes ? this.seat(1, n - 1, n) : { x: this.pan(1).x, y: this.pan(1).y - 20 * this.L.s }; this.guide(ctx, { x: q.x, y: q.y }, p); }
  weight(ctx, x, y, v, fixed) {
    const { w, h } = this.L, a = w / 2, b = h / 2, t = deci(v, this.task.unit), pip = this.task.dots, fs = Math.min(h * .5, w * .64 / (t.length * .62)); ctx.lineWidth = 5; ctx.strokeStyle = '#24405a'; ctx.beginPath(); ctx.arc(x, y - b + 1, w * .13, Math.PI, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - a * .72, y - b + 3); ctx.lineTo(x + a * .72, y - b + 3); ctx.lineTo(x + a * .96, y + b); ctx.lineTo(x - a * .96, y + b); ctx.closePath(); ctx.lineJoin = 'round'; ctx.fillStyle = rodColor(v); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = fixed ? '#24405a' : 'rgba(36,64,90,.85)'; ctx.stroke();
    rr(ctx, x - a * .7, y - b * .68, a * 1.4, h * (pip ? .76 : .66), h * .2); ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.fill(); num(ctx, t, x, y - (pip ? b * .22 : 0), pip ? fs * .8 : fs); if (pip) dots(ctx, v, x, y + b * .52, w * .045);
  }
  draw(ctx) {
    const { T } = G, L = this.L, { s, B, cx, by, gy, door } = L, K = this.look; this.drawSky(ctx);
    // Felswand mit Tor
    ctx.fillStyle = K.line; rr(ctx, door - 72 * s, gy - 196 * s, 144 * s, 200 * s, 40 * s); ctx.fill(); ctx.fillStyle = K.cliff; rr(ctx, door - 64 * s, gy - 190 * s, 128 * s, 194 * s, 36 * s); ctx.fill();
    ctx.save(); rr(ctx, door - 42 * s, gy - 150 * s, 84 * s, 152 * s, 36 * s); ctx.fillStyle = '#ffeeb0'; ctx.fill(); ctx.clip(); ctx.translate(0, -this.lift * 150 * s); ctx.fillStyle = '#8a5a3b'; ctx.fillRect(door - 44 * s, gy - 154 * s, 88 * s, 160 * s); ctx.fillStyle = '#a5673f'; for (let k = 0; k < 3; k++) ctx.fillRect(door - 40 * s + k * 28 * s, gy - 150 * s, 24 * s, 154 * s); ctx.restore();
    // Waage
    ctx.lineCap = 'round'; ctx.strokeStyle = '#7a4e33'; ctx.lineWidth = 13 * s; ctx.beginPath(); ctx.moveTo(cx, gy); ctx.lineTo(cx, by); ctx.moveTo(cx - 34 * s, gy); ctx.lineTo(cx + 34 * s, gy); ctx.stroke();
    const l = this.pan(-1), r = this.pan(1); ctx.strokeStyle = '#a5673f'; ctx.lineWidth = 12 * s; ctx.beginPath(); ctx.moveTo(l.x, l.y - 78 * s); ctx.lineTo(r.x, r.y - 78 * s); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx, by, 13 * s, 0, TAU); ctx.fill();
    for (const p of [l, r]) { const q = B * .58; ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.moveTo(p.x - q, p.y); ctx.lineTo(p.x, p.y - 78 * s); ctx.lineTo(p.x + q, p.y); ctx.stroke(); }
    this.drawLoads(ctx);
    this.drawTray(ctx, L); for (const o of [...this.items].sort((x, y) => (x === this.drag?.r) - (y === this.drag?.r))) this.weight(ctx, o.x, o.y, o.v);
    for (const p of [l, r]) { const q = B * .6; ctx.beginPath(); ctx.moveTo(p.x - q, p.y); ctx.quadraticCurveTo(p.x, p.y + 30 * s, p.x + q, p.y); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.6)'; ctx.stroke(); }
    this.drawFox(ctx);
    if (this.help()) this.showHelp(ctx); else if (!this.won) spr(ctx, 'fly', this.fox.x + 58 * s, gy - (110 + Math.sin(T * 2.3) * 10) * s, .75 * s);
  }
}

/* ---------- Wippe auf dem Spielplatz ---------- */
/** Dieselben Aufgaben wie am Felsentor, aber der Fuchs und ein Freund sitzen auf einer Wippe. */
export class Seesaw extends Gate {
  constructor(done, commit, pal) { super(done, commit, null, LOOKS.spiel.scene); this.pal = pal; this.bob = 0; }
  aim() { return this.lean(.4, .2); }
  layout() { const L = super.layout(), B = Math.min(G.W * .43, 300 * L.s); return { ...L, cx: G.W / 2, B, by: L.gy - 74 * L.s }; }
  pan(side) { const { cx, by, B } = this.L; return { x: cx + side * B * .46 * Math.cos(this.tilt), y: by + side * B * .46 * Math.sin(this.tilt) - 7 * this.L.s }; }
  seat(side, k, n) { const p = this.pan(side), { w, h, B } = this.L, q = Math.min(w + 2, B * .66 / n), o = (k - (n - 1) / 2) * q; return { x: p.x + o, y: p.y - h / 2 + o * Math.sin(this.tilt) }; }
  end(side) { const { cx, by, B, s } = this.L; return { x: cx + side * B * .9 * Math.cos(this.tilt), y: by + side * B * .9 * Math.sin(this.tilt) - 6 * s }; }
  async win() { this.mood = 'joy'; sfx.win(); burst(this.L.cx, this.L.by - 60 * this.L.s, 18, { key: 'heart', s: .6, v: 260, g: 40 }); for (let i = 1; i <= 110; i++) { this.bob = Math.sin(i / 110 * Math.PI * 6) * .17 * (1 - i / 140); if (i % 37 === 0) sfx.hop(); await this.wait(16); } this.bob = 0; this.finish(true); }
  update(dt) { super.update(dt); if (this.bob) this.tilt = this.bob; }
  draw(ctx) {
    const { T } = G, L = this.L, { s, B, cx, by, gy } = L; this.drawSky(ctx);
    ctx.fillStyle = '#3f8efc'; ctx.beginPath(); ctx.moveTo(cx - 40 * s, gy + 4 * s); ctx.lineTo(cx - 9 * s, by); ctx.lineTo(cx + 9 * s, by); ctx.lineTo(cx + 40 * s, gy + 4 * s); ctx.closePath(); ctx.fill();
    for (const side of [-1, 1]) { const e = this.end(side); if (side < 0) spr(ctx, `${this.pal}-${this.won || this.bob ? 'joy' : 'smile'}`, e.x, e.y, .62 * s, { rot: this.tilt }); else drawFox(ctx, G.P.look, this.mood, e.x, e.y, .62 * s, { flip: -1, rot: this.tilt }); }
    this.drawLoads(ctx);
    ctx.save(); ctx.translate(cx, by); ctx.rotate(this.tilt); rr(ctx, -B, -7 * s, 2 * B, 15 * s, 7 * s); ctx.fillStyle = '#ff6b5e'; ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 9 * s, 0, TAU); ctx.fill(); ctx.restore();
    this.drawTray(ctx, L); for (const o of [...this.items].sort((x, y) => (x === this.drag?.r) - (y === this.drag?.r))) this.weight(ctx, o.x, o.y, o.v);
    if (this.help()) this.showHelp(ctx); else if (!this.won) spr(ctx, 'fly', cx, by - (120 + Math.sin(T * 2.3) * 10) * s, .75 * s);
  }
}
