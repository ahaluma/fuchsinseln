// Wasserwerk: Wasser aus dem Rohr hebt ein Floß. Nur bei der richtigen Menge steht es so hoch wie das Ufer.
import { num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp, size } from './core.js';
import { water } from './math.js';
import { Obstacle } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a', WET = '#35b0c6';
/** Bruch mit waagerechtem Strich. `size` ist die Höhe einer Ziffer. */
export function frac(ctx, a, b, x, y, size, color = INK) {
  const w = fracW(a, b, size); num(ctx, String(a), x, y - size * .56, size, color); num(ctx, String(b), x, y + size * .6, size, color); rr(ctx, x - w / 2, y - size * .055, w, size * .11, size * .05); ctx.fillStyle = color; ctx.fill();
}
const fracW = (a, b, size) => size * (.62 * Math.max(String(a).length, String(b).length) + .28);
/** Floß aus Baumstämmen, von oben oder von der Seite gleich gut zu erkennen. */
export function raft(ctx, x, y, w, h) {
  const n = Math.max(4, Math.round(w / 20)), q = w / n; ctx.lineWidth = 3; ctx.strokeStyle = '#6b4226';
  for (let i = 0; i < n; i++) { rr(ctx, x - w / 2 + i * q + 1, y - h / 2 + (i % 2 ? 2 : 0), q - 2, h - (i % 2 ? 4 : 0), Math.min(6, h * .3)); ctx.fillStyle = i % 2 ? '#c98a55' : '#b9784c'; ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = Math.max(3, h * .1); for (const d of [-.25, .25]) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 3, y + d * h); ctx.lineTo(x + w / 2 - 3, y + d * h); ctx.stroke(); }
}

export class Water extends Obstacle {
  constructor(...a) {
    super('water', ...a); this.task = this.fresh(water); const t = this.task;
    /** at: so viele Teile sind im Rohr. q: Wasserstand in der Schlucht, 0 = tief unten, 1 = Ufer. left: Anteil, der noch im Rohr ist. */
    this.at = t.mode === 'rest' ? t.have : 0; this.q = 0; this.left = 1; this.open = false; this.ride = 0; this.L = this.layout();
  }
  /** Karten oder Fässer zur Auswahl. */
  get picks() { return this.task.choices || []; }
  /** Teile im Rohr und wie viel davon ein Ganzes ist. */
  get parts() { const { mode, d, terms } = this.task; return mode === 'part' ? terms[0][1] : d; }
  get whole() { const { mode, d, n } = this.task; return mode === 'part' ? n : d; }
  value(c) { return Array.isArray(c) ? c[0] / c[1] : c; }
  right(c) { const { mode, tanks, need } = this.task; return mode === 'tanks' ? c === tanks[2] : mode === 'rest' ? c[0] === need : c === need; }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { mode } = this.task, tw = Math.min(W - 24 - G.left - G.right, 920), tx = (W - tw) / 2, pad = 16, n = this.picks.length; let L;
    if (mode === 'tanks') { const cw = Math.max(74, 96 * s), ch = Math.max(84, 108 * s); L = { cw, ch, ...this.slots(3, cw, ch) }; }
    else {
      const ph = Math.max(48, 58 * s), ok = Math.max(27, 32 * s), cw = Math.max(52, 66 * s), ch = Math.max(66, 78 * s), cards = n ? n * (cw + 10) - 10 : 2 * ok, two = tall || tw < 560, low = n ? ch : 2 * ok, cap = mode === 'part' ? 24 : 0;
      // Hochkant steht die Auswahl unter dem Rohr, sonst daneben.
      const th = (two ? ph + low + 12 : Math.max(ph + cap, low)) + 2 * pad + (two ? cap : 0), ty = H - G.bottom - th - 10, pw = (two ? tw - 2 * pad : Math.min(tw - 3 * pad - cards, 640)), row = two ? pw : pw + pad + cards, px = tx + (tw - row) / 2, py = two ? ty + pad + cap : ty + (th + cap - ph) / 2;
      const y = two ? ty + th - pad - low / 2 : ty + th / 2, x0 = two ? W / 2 - cards / 2 : px + pw + pad, at = Array.from({ length: n }, (_, i) => ({ x: x0 + cw / 2 + i * (cw + 10), y }));
      L = { th, ty, tx, tw, px, py, pw, ph, cw, ch, ok: { x: x0 + ok, y, r: ok }, at };
    }
    const gy = Math.round(Math.min(H * .46, L.ty - 62 * s)), gap = Math.min(W * .5, 480 * s), gx = (W - gap) / 2, sea = Math.min(gy + H * .2, L.ty - 16 * s), key = `${W}x${H}x${gy}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { s, gy, gap, gx, sea, rw: Math.min(150 * s, gap * .56), ...L };
  }
  /** Höhe des Wassers beim Stand q. Über 1 schwappt es über das Ufer. */
  level_(q) { const { gy, sea, s } = this.L; return lerp(sea, gy + 13 * s, Math.min(q, 1)) - Math.max(0, q - 1) * 120 * s; }
  update() {
    this.L = this.layout(); const { gx, gap, gy, s, rw } = this.L, wave = Math.sin(G.T * 2) * 2 * (1 - this.q * .7), y = this.level_(this.q); this.raft = { x: lerp(gx + rw / 2 + 10 * s, gx + gap - rw / 2 - 10 * s, this.ride), y: y - 13 * s + (this.on ? 0 : wave) };
    if (!this.busy) { this.fox.x = gx - 40 * s; this.fox.y = gy; }
  }
  /** Bis zu welchem Teil das Rohr an der Stelle x voll wäre. */
  tick_(x) { const { px, pw } = this.L; return clamp(Math.ceil((x - px) / pw * this.parts - .08), 0, this.parts); }
  down(x, y) {
    if (this.busy) return; const L = this.L;
    if (this.task.mode === 'fill') {
      if (Math.hypot(L.ok.x - x, L.ok.y - y) < L.ok.r + 7) { if (this.at) this.pour(this.at, this.at === this.task.need, this.at / this.task.need); else sfx.no(); return; }
      if (x > L.px - 14 && x < L.px + L.pw + 14 && Math.abs(y - L.py - L.ph / 2) < L.ph / 2 + 8) { this.drag = { r: this }; this.set(Math.max(1, this.tick_(x))); } return;
    }
    const i = L.at.findIndex(p => Math.abs(p.x - x) < L.cw / 2 + 5 && Math.abs(p.y - y) < L.ch / 2 + 7); if (i >= 0) this.choose(i);
  }
  set(v) { if (v === this.at) return; this.at = v; this.mood = 'smile'; if (v) sfx.count(Math.min(v - 1, 9)); else sfx.leaf(); }
  move(x) { if (this.drag && !this.busy) this.set(this.tick_(x)); }
  up() { this.drag = null; }
  async choose(i) {
    const { mode, have, d, need, tanks } = this.task, c = this.picks[i], ok = this.right(c); this.busy = true; this.pick = i; sfx.pick();
    if (mode === 'tanks') { this.open = true; await this.wait(1100); return this.pour(0, ok, this.value(c) / this.value(tanks[2])); }
    // Die gewählte Menge läuft zuerst sichtbar ins Rohr.
    const a = this.at, b = mode === 'rest' ? have + c[0] : c; for (let k = 1; k <= 24; k++) { this.at = lerp(a, b, k / 24); await this.wait(16); } await this.wait(450); return this.pour(b, ok, b / (mode === 'rest' ? d : need));
  }
  /** Lässt das Wasser laufen. `ratio` ist die Menge im Verhältnis zur gesuchten. Auch ein kleiner Fehler ist deutlich zu sehen. */
  async pour(at, ok, ratio) {
    this.busy = true; this.flow = true; const to = ok ? 1 : ratio < 1 ? Math.min(ratio, .78) : clamp(ratio, 1.22, 1.45); sfx.splash();
    for (let k = 1; k <= 60; k++) { this.left = 1 - k / 60; this.q = to * k / 60; await this.wait(16); } this.flow = false; if (ok) return this.win();
    this.miss(); sfx.boing(); const { gx, gap, gy } = this.L; if (to > 1) burst(gx + gap / 2, gy, 20, { cols: ['#fff', '#bfeaf5'], v: 260 }); await this.wait(1500);
    for (let k = 1; k <= 30; k++) { this.q = to * (1 - k / 30); await this.wait(16); } if (this.task.mode !== 'fill') this.at = this.task.have || 0; this.left = 1; this.pick = undefined; this.open = false; this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; sfx.win(); const { gx, gap, gy, s } = this.L; burst(gx + gap / 2, gy - 20 * s, 18, { cols: ['#fff', '#bfeaf5', '#ffd23f'], v: 280 }); await this.wait(500); sfx.hop(); await this.glide(this.raft.x, this.raft.y - 11 * s, 360, 40 * s); this.on = true;
    for (let k = 1; k <= 70; k++) { const q = k / 70; this.ride = q * q * (3 - 2 * q); await this.wait(16); this.fox.x = this.raft.x; } this.on = false; sfx.hop(); await this.glide(gx + gap + 52 * s, gy, 360, 40 * s); await this.wait(500); this.finish(true, this.giftKey);
  }
  /** Wasser zwischen den Felswänden, die nach unten etwas zurückweichen. */
  drawWater(ctx) {
    const { W, H, T } = G, { gx, gap, gy, s } = this.L, y = this.level_(this.q), off = v => { const q = (v - gy) / H; return q < 0 ? 0 : q < .12 ? q / .12 * 12 : q < .2 ? lerp(12, 3, (q - .12) / .08) : 3; }, edge = [gy + H * .12, gy + H * .2].filter(v => v > y);
    ctx.beginPath(); ctx.moveTo(gx - off(y), y); for (let k = 1; k <= 12; k++) ctx.lineTo(lerp(gx - off(y), gx + gap + off(y), k / 12), y + Math.sin(T * 3 + k) * 2.5 * s * (k < 12)); for (const v of edge) ctx.lineTo(gx + gap + off(v), v); ctx.lineTo(gx + gap + 20, H); ctx.lineTo(gx - 20, H); for (const v of [...edge].reverse()) ctx.lineTo(gx - off(v), v); ctx.closePath();
    ctx.fillStyle = this.look.sea ? '#4fc3dc' : WET; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 12; k++) ctx.lineTo(lerp(gx - off(y), gx + gap + off(y), k / 12), y + Math.sin(T * 3 + k) * 2.5 * s * (k && k < 12 ? 1 : 0)); ctx.stroke();
    if (this.q > 1) { const k = Math.min(1, (this.q - 1) / .2), w = 46 * s * k; ctx.fillStyle = this.look.sea ? '#4fc3dc' : WET; for (const d of [-1, 1]) { const x = d < 0 ? gx : gx + gap; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * w, y + 4, x + d * w, gy + 5 * s); ctx.lineTo(x - d * 2, gy + 5 * s); ctx.closePath(); ctx.fill(); } }
    if (this.flow) { const x = gx + gap - 34 * s, top = gy - 34 * s; ctx.fillStyle = 'rgba(190,236,247,.9)'; ctx.beginPath(); ctx.moveTo(x - 7 * s, top); ctx.lineTo(x + 7 * s, top); ctx.lineTo(x + 9 * s, y + 4); ctx.lineTo(x - 9 * s, y + 4); ctx.fill(); }
    // Auslass am anderen Ufer
    const x = gx + gap - 34 * s, h = 22 * s; ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.fillStyle = '#9fb3c4'; rr(ctx, x - 13 * s, gy - 56 * s, 76 * s, h, 9 * s); ctx.fill(); ctx.stroke(); rr(ctx, x - 13 * s, gy - 56 * s, 26 * s, 30 * s, 6 * s); ctx.fill(); ctx.stroke(); ctx.fillRect(x + 48 * s, gy - 44 * s, 14 * s, 44 * s); ctx.strokeRect(x + 48 * s, gy - 44 * s, 14 * s, 44 * s);
  }
  /** Tafel mit der Aufgabe. */
  drawBoard(ctx) {
    const { mode, terms, op, d, have, n } = this.task, { s, gx, gap, gy } = this.L, room = gy - 62 * s - G.top - 8, f = Math.min(38 * s, room / 2.9), items = [], gapX = f * .42, t = (v, w = f * .62 * String(v).length) => [w, x => num(ctx, String(v), x, 0, f * 1.05)], fr = (a, b) => [fracW(a, b, f), x => frac(ctx, a, b, x, 0, f)], cy = G.top + 8 + f * 1.45;
    const empty = [f * .8, x => { rr(ctx, x - f * .4, -f * .95, f * .8, f * 1.9, 6); ctx.setLineDash([5, 5]); ctx.lineWidth = 3; ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); ctx.setLineDash([]); }];
    if (mode === 'tanks') items.push([f * 3, x => { [.35, .9, .6].forEach((q, i) => { const X = x + (i - 1) * f * 1.05, w = f * .8, h = f * 1.7; ctx.fillStyle = i === 1 ? WET : '#cfdbe4'; ctx.fillRect(X - w / 2, h / 2 - h * q, w, h * q); rr(ctx, X - w / 2, -h / 2, w, h, 5); ctx.lineWidth = i === 1 ? 4 : 2.5; ctx.strokeStyle = i === 1 ? INK : '#8aa0b2'; ctx.stroke(); }); }]);
    else if (mode === 'rest') items.push(fr(have, d), t('+'), empty, t('='), t(1));
    else { terms.forEach(([a, b], i) => { if (i) items.push(t(op === '-' ? '−' : op, f * .62)); items.push(fr(a, b)); }); if (this.level < 2) items.push([f * 1.9, x => this.pie(ctx, x, f * .95, terms[0])]); if (mode === 'part') items.push([f * 2, x => { const w = f * 2, h = f * 1.5; rr(ctx, x - w / 2, -h / 2, w, h, f * .3); ctx.fillStyle = WET; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, String(n), x, 0, f, '#fff'); }]); }
    const w = items.reduce((a, i) => a + i[0], 0) + gapX * (items.length - 1), bw = w + f * 1.1, bh = f * 2.75; ctx.save(); ctx.translate(gx + gap / 2, cy); rr(ctx, -bw / 2, -bh / 2, bw, bh, 18 * s); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    let x = -w / 2; for (const [iw, draw] of items) { draw(x + iw / 2); x += iw + gapX; } ctx.restore();
  }
  pie(ctx, x, r, [a, b]) { ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); ctx.fillStyle = '#e7edf2'; ctx.fill(); ctx.fillStyle = WET; ctx.beginPath(); ctx.moveTo(x, 0); ctx.arc(x, 0, r, -TAU / 4, -TAU / 4 + TAU * a / b); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); for (let i = 0; i < b; i++) { ctx.moveTo(x, 0); const q = -TAU / 4 + TAU * i / b; ctx.lineTo(x + Math.cos(q) * r, Math.sin(q) * r); } ctx.stroke(); }
  /** Rohr aus Glas, in gleich große Teile geteilt. */
  drawPipe(ctx) {
    const { px, py, pw, ph, s } = this.L, { mode, have, terms, n } = this.task, u = pw / this.parts, full = clamp(this.at / this.whole, 0, 1) * this.left * pw;
    ctx.save(); rr(ctx, px, py, pw, ph, 14 * s); ctx.fillStyle = '#eef8fb'; ctx.fill(); ctx.clip(); ctx.fillStyle = WET; ctx.fillRect(px, py, full, ph); if (have && this.at > have) { ctx.fillStyle = '#8d6fd1'; const a = Math.min(full, have * u); ctx.fillRect(px + a, py, full - a, ph); } ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px, py + ph * .16, pw, ph * .14);
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(36,64,90,.6)'; ctx.beginPath(); for (let i = 1; i < this.parts; i++) { ctx.moveTo(px + i * u, py); ctx.lineTo(px + i * u, py + ph); } ctx.stroke(); ctx.restore();
    // Zu viel: Es läuft am Ende über.
    const over = this.at > this.whole && this.left > .5; rr(ctx, px, py, pw, ph, 14 * s); ctx.lineWidth = 4; ctx.strokeStyle = over ? '#e8435a' : INK; ctx.stroke();
    if (mode === 'part') { const x = px + terms[0][0] * u; ctx.lineWidth = 4; ctx.strokeStyle = '#e8435a'; ctx.beginPath(); ctx.moveTo(x, py - 7); ctx.lineTo(x, py + ph + 5); ctx.stroke(); num(ctx, '0', px + 7, py - 15, 19); num(ctx, '?', x, py - 17, 20, '#e8435a'); num(ctx, String(n), px + pw - 10, py - 15, 19); }
    if (mode === 'fill' && !this.at) { const k = .3 + .2 * Math.sin(G.T * 4); ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(53,176,198,${k + .3})`; rr(ctx, px + 5, py + 5, u - 10, ph - 10, 9 * s); ctx.stroke(); ctx.setLineDash([]); }
  }
  drawPicks(ctx) {
    const { at, cw, ch, s } = this.L, { mode } = this.task; this.picks.forEach((c, i) => {
      const { x, y } = at[i], hot = this.pick === i; if (mode === 'tanks') return this.barrel(ctx, c, x, y, hot);
      rr(ctx, x - cw / 2, y - ch / 2, cw, ch, 14 * s); ctx.fillStyle = hot ? '#e3d8fa' : '#fff'; ctx.fill(); ctx.lineWidth = hot ? 5 : 3.5; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); if (mode === 'rest') frac(ctx, c[0], c[1], x, y, Math.min(cw * .42, ch * .34)); else num(ctx, String(c), x, y, cw * .46);
    });
  }
  /** Fass mit Bruch. Erst nach der Wahl sieht man, wie voll jedes ist. */
  barrel(ctx, [a, b], x, y, hot) {
    const { cw, ch, s } = this.L, l = x - cw / 2, t = y - ch / 2; ctx.save(); rr(ctx, l, t, cw, ch, 14 * s); ctx.fillStyle = this.open ? '#eef8fb' : '#b9784c'; ctx.fill(); ctx.clip();
    if (this.open) { const q = a / b * (hot ? this.left : 1) * ch; ctx.fillStyle = '#bfe4ee'; ctx.fillRect(l, t + ch - a / b * ch, cw, a / b * ch); ctx.fillStyle = WET; ctx.fillRect(l, t + ch - q, cw, q); } else { ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 1; i < 5; i++) { ctx.moveTo(l + cw * i / 5, t); ctx.lineTo(l + cw * i / 5, t + ch); } ctx.stroke(); ctx.fillStyle = '#9fb3c4'; for (const q of [.07, .86]) ctx.fillRect(l, t + ch * q, cw, ch * .07); }
    ctx.restore(); rr(ctx, l, t, cw, ch, 14 * s); ctx.lineWidth = hot ? 5.5 : 3.5; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); const f = Math.min(ch * .27, cw * .36), w = fracW(a, b, f) + f * .5; rr(ctx, x - w / 2, y - f * 1.3, w, f * 2.6, 9 * s); ctx.fillStyle = 'rgba(255,250,240,.95)'; ctx.fill(); frac(ctx, a, b, x, y, f);
  }
  /** Die Hand streicht durch das Rohr oder tippt auf eine Karte. */
  hint(ctx) {
    const { mode, need, d } = this.task, L = this.L, y = L.py + L.ph / 2; if (mode !== 'fill') { const c = this.demo(this.picks, this.picks.find(v => this.right(v))), p = L.at[this.picks.indexOf(c)]; if (p) this.guide(ctx, { x: p.x, y: p.y + 26 * L.s }, p); return; }
    if (this.reveals() && this.at === need) return this.guide(ctx, { x: L.ok.x, y: L.ok.y + 26 * L.s }, L.ok);
    const v = this.demo(Array.from({ length: d }, (_, i) => i + 1), need); if (v) this.guide(ctx, { x: L.px + 6, y }, { x: L.px + (v - .5) * L.pw / d, y });
  }
  draw(ctx) {
    const { s, rw, ok } = this.L, { mode } = this.task; this.drawSky(ctx); if (!this.ride) this.drawBoard(ctx); this.drawWater(ctx); raft(ctx, this.raft.x, this.raft.y + 4 * s, rw, 28 * s); this.drawFox(ctx); this.drawTray(ctx, this.L);
    if (mode !== 'tanks') this.drawPipe(ctx); this.drawPicks(ctx); if (mode === 'fill') spr(ctx, 'bOk', ok.x, ok.y, ok.r / 42 * (this.at && !this.busy ? 1 + Math.sin(G.T * 5) * .04 : 1), { alpha: this.at && !this.busy ? 1 : .4 });
    if (this.help()) this.hint(ctx); else if (!this.won && !this.busy) spr(ctx, 'fly', this.fox.x + 58 * s, this.fox.y - (142 + Math.sin(G.T * 2.3) * 12) * s, .75 * s);
  }
}
