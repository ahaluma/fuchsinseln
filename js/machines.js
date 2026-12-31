// Hindernisse der Schneelandschaft: Zaubermaschine (Zahlen verwandeln) und Zugbrücke (Unterschiede).
import { num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { deci, lang } from './i18n.js';
import { G, burst, clamp, size } from './core.js';
import { lift, magic, morph } from './math.js';
import { Obstacle, Steps, dots } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a';
const label = ([op, n]) => ({ '+': '+', '-': '−', '*': '×', '/': lang() === 'de' ? ':' : '÷' })[op] + n;

/* ---------- Zaubermaschine ---------- */
/**
 * Hüpfsteine, bei denen kein Stein passt, bis er durch die Maschine gegangen ist. Verwandeln ist nie ein Fehler.
 * Ist die Regel geheim, muss das Kind sich vorher festlegen: Der Stein springt aus der Maschine gleich in die Lücke. So bringt Durchprobieren nichts.
 */
export class Magic extends Steps {
  constructor(done, commit, gift, scene) { super(done, commit, gift, scene, 'magic', magic); this.stones.forEach(q => { q.raw = q.v; }); this.lit = -1; this.shake = 0; this.pairs = this.task.pairs; }
  layout() {
    const L = super.layout(), { W, H } = G, { s, cw } = L, tall = H > W, big = this.pairs ? 118 : 84, w = tall ? Math.min(W - 24, (this.pairs ? 460 : 400) * s) : clamp(W * (this.pairs || this.task.rules.length > 1 ? .42 : .36), 200, 420 * s), h = tall ? Math.max(big, (this.pairs ? 134 : 104) * s) : Math.max(big, L.th + 14), x = tall ? (W - w) / 2 : W - G.right - w - 10, y = tall ? L.ty - h - 12 : H - G.bottom - h - 10;
    if (!tall) { const tx = G.left + 10, tw = x - tx - 10, n = L.at.length, g = Math.min(cw + 14, (tw - 10) / n); L.tx = tx; L.tw = tw; L.at = L.at.map((p, i) => ({ x: tx + tw / 2 + (i - (n - 1) / 2) * g, y: p.y })); }
    const e = Math.max(28, Math.min(L.ch / 2.4, cw / 2)) + 12; return { ...L, M: { x, y, w, h, in: { x: x + e, y: y + h / 2 }, out: { x: x + w - e, y: y + h / 2 }, e } };
  }
  target(q) { return q.at !== null ? this.pos(q.at) : q.going ? this.L.M.in : q.out ? this.L.M.out : this.L.at[q.slot]; }
  /** Ein Stein, der nicht passt oder zurückgelegt wird, ist wieder wie vorher. */
  back(q) { q.v = q.raw; q.out = false; }
  update(dt) { super.update(dt); this.shake = Math.max(0, this.shake - dt); for (const q of this.stones) if (q.at === null && !q.out && !q.going && q !== this.drag?.r) this.back(q); }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return; const q = d.r, { M } = this.L, inM = x > M.x && x < M.x + M.w && y > M.y - 8;
    if (!d.moved) { if (q.at !== null) { q.at = null; sfx.leaf(); } else if (q.out) this.place(q, x); else this.turn(q); return; }
    if (inM) { q.at = null; if (q.out) { this.shake = .3; sfx.leaf(); } else if (q.v === q.raw) this.turn(q); return; }
    q.at = null; if (y < Math.min(M.y, this.L.ty) - 4) this.place(q, x); else { q.out = false; sfx.leaf(); }
  }
  place(q) { for (const o of this.stones) o.at = null; q.at = this.task.missing[0]; q.out = false; this.mood = 'smile'; sfx.rod(.6); this.run(); }
  async turn(q) {
    this.busy = true; for (const o of this.stones) if (o.out) this.back(o); q.going = true; sfx.rod(.4); await this.wait(420);
    for (let i = 0; i < this.task.rules.length; i++) { this.lit = i; this.shake = .5; for (let k = 0; k < 3; k++) { sfx.count(i * 3 + k); await this.wait(150); } q.v = morph([this.task.rules[i]], q.v); burst(this.L.M.x + this.L.M.w / 2, this.L.M.y + 12, 6, { cols: ['#ffe27a', '#fff', '#c9a7e8'], v: 140, life: .6 }); await this.wait(150); }
    this.lit = -1; q.going = false; q.out = true; sfx.pet(); await this.wait(250);
    if (!this.pairs) { this.busy = false; return; }
    if (q.v === this.task.seq[this.task.missing[0]]) { this.known = true; sfx.ding(); } else if (!this.pairs.some(p => p[0] === q.raw)) this.pairs = [...this.task.pairs, [q.raw, q.v]];
    await this.wait(900); this.place(q);
  }
  drawTray(ctx, L) {
    super.drawTray(ctx, L); const { M, s } = L, { rules } = this.task, T = G.T; ctx.save(); if (this.shake) ctx.translate(Math.sin(T * 60) * 3, 0);
    rr(ctx, M.x, M.y + 5, M.w, M.h, 26); ctx.fillStyle = 'rgba(11,53,80,.3)'; ctx.fill(); rr(ctx, M.x, M.y, M.w, M.h, 26); ctx.fillStyle = '#8d6fd1'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    for (const p of [M.in, M.out]) { rr(ctx, p.x - M.e + 8, M.y + 9, 2 * M.e - 16, M.h - 18, 18); ctx.fillStyle = '#efe7ff'; ctx.fill(); if (p === M.in) { ctx.setLineDash([8, 7]); ctx.lineWidth = 3.5; ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); ctx.setLineDash([]); } }
    const x0 = M.in.x + M.e, x1 = M.out.x - M.e, n = rules.length, w = (x1 - x0) / n, cy = M.y + M.h / 2; if (this.pairs && !this.known) this.drawPairs(ctx, x0 + 4, x1 - 4, M); else rules.forEach((r, i) => {
      const x = x0 + (i + .5) * w, bw = Math.min(w - 8, 150 * s + 30), pip = this.task.show && bw > 62, on = this.lit === i; rr(ctx, x - bw / 2, M.y + 10, bw, M.h - 20, 16); ctx.fillStyle = on ? '#ffe27a' : '#fffaf0'; ctx.fill();
      const f = Math.min(M.h * .42, bw * .4); num(ctx, label(r), x, cy - (pip ? M.h * .16 : 0), pip ? f * .86 : f);
      if (pip) { const a = r[0] === '+' || r[0] === '*' ? 2 : 4, b = morph([r], a), q = Math.min(3.6, bw / 30), y = M.y + M.h * .72; dots(ctx, a, x - bw * .27, y, q); dots(ctx, b, x + bw * .27, y, q); ctx.strokeStyle = '#8d6fd1'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 2, y); ctx.lineTo(x - 5, y + 5); ctx.stroke(); }
    });
    ctx.restore();
  }
  /** Geheime Regel: Zu sehen ist nur, was die Maschine aus anderen Zahlen gemacht hat, zuletzt auch aus dem eigenen falschen Stein. */
  drawPairs(ctx, x0, x1, M) {
    rr(ctx, x0, M.y + 10, x1 - x0, M.h - 20, 16); ctx.fillStyle = this.lit >= 0 ? '#ffe27a' : '#fffaf0'; ctx.fill(); const n = this.pairs.length, h = (M.h - 28) / Math.max(n, 3), f = Math.min(h * .72, (x1 - x0) * .19), cx = (x0 + x1) / 2, d = Math.min((x1 - x0) * .29, 62);
    this.pairs.forEach(([a, b], i) => { const y = M.y + 14 + (i + .5) * h; num(ctx, a, cx - d, y, f); num(ctx, b, cx + d, y, f, i > 2 ? '#c22f48' : '#6b4fb0'); ctx.strokeStyle = '#8d6fd1'; ctx.lineWidth = 3.5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx - 9, y); ctx.lineTo(cx + 9, y); ctx.moveTo(cx + 3, y - 6); ctx.lineTo(cx + 9, y); ctx.lineTo(cx + 3, y + 6); ctx.stroke(); });
    if (!this.stones.some(q => q.out)) num(ctx, '?', M.out.x, M.y + M.h / 2, M.h * .5, '#6b4fb0');
  }
  hint() {
    const { M } = this.L, i = this.task.missing[0], off = this.stones.filter(q => q.at === null && !q.out); if (!this.reveals()) { const q = this.demo(off); return q && [{ x: q.x, y: q.y }, M.in]; }
    const ready = this.stones.find(q => q.out && q.v === this.task.seq[i]), q = ready || this.stones.find(q => q.raw === this.task.raw); if (!q || q.at !== null) return null;
    const p = this.pos(i); return [{ x: q.x, y: q.y }, ready ? { x: p.x, y: p.y + this.L.r } : M.in];
  }
}

/* ---------- Zugbrücke ---------- */
/** Ein Brett auf einer Kante: Jede Frucht im eigenen Korb hebt das andere Ende um einen Schritt. */
export class Lift extends Obstacle {
  constructor(...a) { super('lift', ...a); this.task = this.fresh(lift); this.stack = []; this.open = this.task.live; this.L = this.layout(); this.rise = this.goal(); this.still = 0; }
  get fill() { return this.stack.reduce((a, v) => a + v, 0); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, n = this.task.units.length + (this.task.live ? 0 : 1), slots = this.slots(n, Math.max(70, 92 * s), Math.max(62, 76 * s)), gy = Math.round(Math.min(H * .46, slots.ty - H * .16)), LA = Math.min(W * .37, 340 * s), px = Math.round(W * (tall ? .43 : .42)), SA = Math.min(px * .5, 150 * s), u = Math.min(30 * s, H * .05);
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; const look = this.look; this.look = { ...look, trees: [look.trees[0], '', look.trees[2], ''] }; this.bg = this.paint(px + 12 * s, W, gy); this.look = look; }
    return { s, gy, LA, px, SA, u, fx: px + LA, sea: gy + H * .2, ...slots };
  }
  /** Höhe des anderen Endes bei einem Unterschied von d Früchten. Große Unterschiede bekommen einen eigenen Maßstab. */
  up_(d) { const { u } = this.L, m = Math.abs(this.task.diff); return clamp(m <= 4 ? d * u : d / m * 4 * u, -5 * u, 5 * u); }
  goal() { return this.open ? this.up_(this.fill - this.task.far) : 0; }
  end(k) { const { px, gy, LA } = this.L, a = Math.asin(clamp(this.rise / LA, -.9, .9)); return { x: px + k * Math.cos(a), y: gy - k * Math.sin(a), a }; }
  update(dt) {
    this.L = this.layout(); const g = this.goal(); this.rise += (g - this.rise) * (1 - Math.exp(-dt * 6)); if (!this.busy) { this.fox.x = Math.max(34 * this.L.s, this.L.px - this.L.SA - 62 * this.L.s); this.fox.y = this.L.gy; }
    if (!this.task.live || this.busy || this.drag) return; this.still += dt; if (this.still < .8) return;
    if (this.fill === this.task.need) this.win(); else if (this.fill > this.task.need && !this.over) { this.over = true; this.miss(); sfx.boing(); }
  }
  knob() { return this.task.live ? null : this.L.at[this.task.units.length]; }
  basket() { const p = this.end(-this.L.SA * .78); return p; }
  down(x, y) {
    if (this.busy) return; const { at, s, px, gy } = this.L, near_ = p => Math.abs(p.x - x) < 46 * s + 6 && Math.abs(p.y - y) < 40 * s + 6, i = at.findIndex(near_), b = this.basket();
    if (i >= 0 && i < this.task.units.length) { this.drag = { v: this.task.units[i], x, y, sx: x, sy: y }; sfx.pick(); }
    else if (i >= 0 || !this.task.live && Math.hypot(x - px, y - gy - 16 * s) < 30 * s) this.pull();
    else if (Math.abs(x - b.x) < 62 * s && y > b.y - 130 * s && y < b.y + 24 * s && this.stack.length) { this.stack.pop(); this.change(); sfx.leaf(); }
  }
  move(x, y) { const d = this.drag; if (d) { d.x = x; d.y = y; d.moved ||= Math.hypot(x - d.sx, y - d.sy) > 10; } }
  up(x, y) { const d = this.drag; this.drag = null; if (d && !this.busy && (!d.moved || y < this.L.ty - 6)) this.add(d.v); }
  change() { this.still = 0; this.over = false; this.mood = 'smile'; }
  add(v) { if (this.fill + v > this.task.max) { sfx.no(); return; } this.stack.push(v); this.change(); sfx.count(this.stack.length - 1); const b = this.basket(); burst(b.x, b.y - 40 * this.L.s, 3, { key: 'cherry', s: .3, v: 90 }); }
  /** Der rote Stift hält das Brett fest. Erst wenn das Kind ihn zieht, zeigt sich, ob es passt. */
  async pull() {
    if (!this.stack.length) { sfx.no(); return; }
    this.busy = true; this.open = true; sfx.rod(.2); await this.wait(1300); if (this.fill === this.task.need) return this.win();
    this.miss(); sfx.boing(); await this.wait(1100); this.open = false; sfx.leaf(); await this.wait(600); this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.busy = true; this.mood = 'joy'; sfx.win(); const { px, gy, fx, s, LA } = this.L; burst(fx, gy - this.rise - 20 * s, 18); await this.wait(350); const e = this.end(LA);
    for (const [x, y] of [[(this.fox.x + px) / 2, gy], [px, gy], [(px + e.x) / 2, (gy + e.y) / 2], [e.x, e.y], [Math.min(G.W - 40 * s, fx + 56 * s), e.y]]) { sfx.hop(); await this.glide(x, y, 260, 16); }
    await this.wait(350); this.finish(true, this.giftKey);
  }
  fruit(ctx, v, x, y, k) {
    const { unit } = this.task; if (v === 1) { spr(ctx, 'cherry', x, y + (unit ? -10 : 6) * k, 1.35 * k); if (!unit) return; y += 14 * k; }
    else spr(ctx, v === 10 ? 'sack' : 'chest', x, y + (v === 10 ? 38 : 32) * k, (v === 10 ? .78 : .8) * k); const f = 26 * k; rr(ctx, x - f * 1.05, y - f * .5, f * 2.1, f * 1.15, f * .4); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, deci(v, unit), x, y + f * .08, f);
  }
  /** Holz für das Brett und für den Steg am anderen Ufer. */
  plank(ctx, x, w, y) {
    const { s } = this.L; rr(ctx, x, y - 4 * s, w, 13 * s, 5 * s); ctx.fillStyle = '#b9784c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#6b4226'; ctx.stroke();
    ctx.beginPath(); for (let k = x + 22 * s; k < x + w - 8 * s; k += 22 * s) { ctx.moveTo(k, y - 3 * s); ctx.lineTo(k, y + 8 * s); } ctx.stroke();
  }
  /** Marke am Ende des Bretts und am Anfang des Stegs: Hier müssen sich die beiden berühren. */
  mark(ctx, x, y, meet) { const { s } = this.L; rr(ctx, x, y - 10 * s, 17 * s, 25 * s, 5 * s); ctx.fillStyle = meet ? '#7ed957' : '#ff5fa2'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
  load(ctx, p, n) {
    const s = this.L.s, k = .8 * s; spr(ctx, 'basket', p.x, p.y, k, { rot: 0 }); if (n && n <= 10) for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), m = Math.min(5, n - row * 5); spr(ctx, 'cherry', p.x + (i % 5 - (m - 1) / 2) * 17 * s, p.y - (56 + row * 17) * s, .72 * s); }
    else if (n) for (let i = 0; i < 5; i++) spr(ctx, 'cherry', p.x + (i - 2) * 17 * s, p.y - 56 * s, .72 * s);
    const f = 30 * s, t = deci(n, this.task.unit), w = t.length > 2 ? 1.25 : .9; rr(ctx, p.x - f * w, p.y - 40 * s, f * 2 * w, f * 1.15, f * .45); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, t, p.x, p.y - 40 * s + f * .58, f * .95);
  }
  draw(ctx) {
    const { W, T } = G, L = this.L, { s, gy, px, SA, LA, fx, u, sea } = L, { far, diff, dots: pip, units } = this.task, K = this.look, top = gy - this.up_(diff); this.drawSky(ctx);
    // Grube unter dem kurzen Arm, in die der volle Korb sinkt
    rr(ctx, px - SA - 6 * s, gy - 5, SA - 6 * s, 5 * u + 14 * s, 14 * s); ctx.fillStyle = 'rgba(28,48,74,.55)'; ctx.fill();
    // Anderes Ufer
    ctx.fillStyle = K.cliff; ctx.beginPath(); ctx.moveTo(W, top); ctx.lineTo(fx, top); ctx.lineTo(fx + 10 * s, (top + sea) / 2); ctx.lineTo(fx + 2 * s, sea + 4); ctx.lineTo(W, sea + 4); ctx.fill(); ctx.fillStyle = K.line; ctx.fillRect(fx + 9 * s, (top + sea) / 2, W, 5); rr(ctx, fx, top - 5, W, 20 * s, 9 * s); ctx.fillStyle = K.grass; ctx.fill();
    ctx.setLineDash([10, 9]); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px + 20 * s, gy); ctx.lineTo(W, gy); ctx.stroke(); ctx.setLineDash([]);
    // Steg am anderen Ufer: dasselbe Holz wie das Brett, und beide Enden tragen dieselbe Marke. Treffen sie sich, werden sie grün.
    const goal = this.up_(diff), cx = px + Math.sqrt(LA * LA - goal * goal), meet = this.open && this.fill === this.task.need && Math.abs(this.rise - goal) < 3 * s;
    this.plank(ctx, cx, W + 20 - cx, top);
    if (pip) for (let i = 0; i < Math.abs(diff); i++) { const y = diff > 0 ? gy - (i + 1) * u : gy + i * u, x = fx + 26 * s; rr(ctx, x, y + 2, 40 * s, u - 4, 7 * s); if (diff > 0) { ctx.fillStyle = '#fff1d6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(); ctx.setLineDash([6, 5]); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.setLineDash([]); } ctx.beginPath(); ctx.arc(x + 20 * s, y + u / 2, u * .17, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
    else { const t = (diff > 0 ? '+' : '−') + deci(Math.abs(diff), this.task.unit), f = 32 * s, w = Math.min(W - fx - 8, f * (.75 + t.length * .6)), x = fx + (W - fx) / 2, y = top - 62 * s; ctx.fillStyle = '#7a4e33'; ctx.fillRect(x - 4 * s, y, 8 * s, 62 * s); rr(ctx, x - w / 2, y - f * .7, w, f * 1.4, f * .35); ctx.fillStyle = diff > 0 ? '#ffe27a' : '#bfe3ff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, t, x, y, Math.min(f, w / (t.length * .66))); }
    // Brett mit beiden Körben
    const a = this.end(0).a; ctx.save(); ctx.translate(px, gy); ctx.rotate(-a); this.plank(ctx, -SA, SA + LA, 0); ctx.restore();
    this.load(ctx, this.end(LA * .62), far); this.load(ctx, this.basket(), this.fill);
    this.mark(ctx, cx, top, meet); ctx.save(); ctx.translate(px, gy); ctx.rotate(-a); this.mark(ctx, LA - 17 * s, 0, meet); ctx.restore();
    // Gelenk mit rotem Stift
    ctx.beginPath(); ctx.arc(px, gy + 3 * s, 11 * s, 0, TAU); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); if (!this.open) { ctx.strokeStyle = '#e8435a'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, gy - 14 * s); ctx.lineTo(px, gy + 26 * s); ctx.stroke(); ctx.beginPath(); ctx.arc(px, gy + 34 * s, 9 * s, 0, TAU); ctx.lineWidth = 6 * s; ctx.stroke(); }
    this.drawTray(ctx, L); units.forEach((v, i) => { const p = L.at[i]; rr(ctx, p.x - 42 * s, p.y - 34 * s, 84 * s, 68 * s, 18 * s); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); this.fruit(ctx, v, p.x, p.y, s); });
    const k = this.knob(); if (k) spr(ctx, 'bOk', k.x, k.y, .8 * s * (this.stack.length && !this.busy ? 1 + Math.sin(T * 5) * .04 : 1), { alpha: this.stack.length ? 1 : .4 });
    this.drawFox(ctx); if (this.drag?.moved) this.fruit(ctx, this.drag.v, this.drag.x, this.drag.y, 1.1 * s);
    if (this.help() && !this.reveals()) { const q = this.demo([...units.map((_, i) => L.at[i]), ...(k ? [k] : [])], units.length > 1 || k ? null : L.at[0]), b = this.basket(); if (q) this.guide(ctx, { x: q.x, y: q.y }, q === k ? { x: k.x, y: k.y } : { x: b.x, y: b.y - 50 * s }); }
    else if (this.help()) { const rest = this.task.need - this.fill, b = this.basket(), hit = p => this.guide(ctx, { x: p.x, y: p.y + 8 * s }, { x: p.x, y: p.y + 8 * s }); if (rest < 0) hit({ x: b.x, y: b.y - 40 * s }); else if (rest) { const i = units.findIndex(v => v <= rest); if (i >= 0) this.guide(ctx, L.at[i], { x: b.x, y: b.y - 50 * s }); else hit({ x: b.x, y: b.y - 40 * s }); } else if (k) hit(k); }
    else if (!this.won) spr(ctx, 'fly', this.fox.x + 44 * s, gy - (140 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
}
