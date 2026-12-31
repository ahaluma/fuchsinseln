// Glücksbeutel: Das Kind sucht den Beutel mit der besseren Chance oder füllt ihn selbst. Gewertet wird die Wahl, nie das gezogene Ergebnis.
import { PETS, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { okKey, signKey, stepKeys } from './chart.js';
import { G, burst, size } from './core.js';
import { luck, shuffle } from './math.js';
import { Obstacle } from './obstacles.js';
import { frac } from './water.js';

const TAU = Math.PI * 2, INK = '#24405a', COLS = ['#ff6b5e', '#3f8efc', '#ffd23f'], WEAR = ['#ff6b5e', '#3f8efc', '#ffd23f', '#7ed957'], MOST = 12, DRAWS = 12;
/** Kugel der Farbe k: 0 trägt einen Stern, 1 ist glatt, 2 gestreift. */
export function marble(ctx, k, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = COLS[k]; ctx.fill(); ctx.fillStyle = '#fff';
  if (k === 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10 - .25) * TAU, q = r * (i % 2 ? .28 : .62); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.fill(); }
  if (k === 2) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillRect(x - r, y - r * .22, 2 * r, r * .44); ctx.restore(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.lineWidth = Math.max(2, r * .16); ctx.strokeStyle = INK; ctx.stroke();
}
const tick = (ctx, x, y, r) => { ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = r * .34; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - r * .6, y); ctx.lineTo(x - r * .1, y + r * .5); ctx.lineTo(x + r * .65, y - r * .5); ctx.stroke(); };
const cross = (ctx, x, y, r) => { ctx.strokeStyle = '#d6303f'; ctx.lineWidth = r * .34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * .5, y - r * .5); ctx.lineTo(x + r * .5, y + r * .5); ctx.moveTo(x + r * .5, y - r * .5); ctx.lineTo(x - r * .5, y + r * .5); ctx.stroke(); };
function hat(ctx, x, y, u, k) { ctx.fillStyle = WEAR[k]; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, u * .1); ctx.beginPath(); ctx.arc(x, y, u * .62, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); rr(ctx, x - u * .75, y - u * .1, u * 1.5, u * .3, u * .14); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - u * .7, u * .2, 0, TAU); ctx.fill(); ctx.stroke(); }
function scarf(ctx, x, y, u, k) {
  ctx.fillStyle = WEAR[k]; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, u * .1); ctx.lineJoin = 'round';
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(x, y + u * .1); ctx.rotate(-d * .42); ctx.beginPath(); ctx.rect(-u * .17, 0, u * .34, u * .8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-u * .12, u * .52, u * .24, u * .12); ctx.fillStyle = WEAR[k]; ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(x - u * .75, y - u * .32); ctx.quadraticCurveTo(x, y + u * .1, x + u * .75, y - u * .32); ctx.lineTo(x + u * .68, y + u * .08); ctx.quadraticCurveTo(x, y + u * .5, x - u * .68, y + u * .08); ctx.closePath(); ctx.fill(); ctx.stroke();
}
/** Kopf mit Mütze und Schal. */
function outfit(ctx, x, y, u, h, k) { ctx.beginPath(); ctx.arc(x, y, u * .62, 0, TAU); ctx.fillStyle = '#fff1d6'; ctx.fill(); ctx.lineWidth = Math.max(2, u * .1); ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = INK; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * u * .22, y + u * .12, u * .07, 0, TAU); ctx.fill(); } scarf(ctx, x, y + u * .68, u, k); hat(ctx, x, y - u * .28, u, h); }

export class Luck extends Obstacle {
  constructor(...a) {
    super('luck', ...a); const t = this.task = this.fresh(luck); this.pal = PETS[Math.floor(Math.random() * PETS.length)]; const mix = b => shuffle(Math.random, b.flatMap((n, k) => Array.from({ length: n }, () => ({ k }))));
    this.bags = (t.bags || (t.balls ? [t.balls] : [])).map(mix); this.made = []; this.drawn = []; this.L = this.layout();
  }
  get fills() { return this.task.show === 'fair' || this.task.show === 'fill'; }
  get counts() { return this.task.balls.map((_, k) => this.bags[0].filter(b => b.k === k).length); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { show, balls, choices, hats, scarves } = this.task, f = tall ? Math.min(34, 40 * s) : 38 * s; let L = { ty: H - G.bottom - 14, th: 0 };
    if (this.fills) L = stepKeys(balls.length);
    if (choices) { const tw = Math.min(W - 24 - G.left - G.right, 920), w = Math.min((tw - 74) / 4, 110 * s), h = Math.max(62, 78 * s); L = { cw: w, ch: h, ...this.slots(4, w, h) }; }
    if (hats) { // Mützen und Schals, auf schmalen Bildschirmen in zwei Reihen
      const r = Math.max(26, 30 * s), q = 2 * r + 10, tw = Math.min(W - 24 - G.left - G.right, 920), th = (tall ? 2 * q : q) + 14, ty = H - G.bottom - th - 10, n = hats.length, m = scarves.length, line = (k, x, y) => Array.from({ length: k }, (_, i) => ({ x: x + i * q, y }));
      const y = ty + 7 + q / 2, x0 = W / 2 - (n + m) * q / 2 - r - 14; L = { r, th, ty, tw, tx: (W - tw) / 2, hats: tall ? line(n, W / 2 - r * 1.2 - (n - 1) * q / 2, y) : line(n, x0 + r, y), scarves: tall ? line(m, W / 2 - r * 1.2 - (m - 1) * q / 2, y + q) : line(m, x0 + r + n * q + 14, y), ok: tall ? { x: (W + tw) / 2 - r - 12, y: ty + th / 2 } : { x: x0 + r + (n + m) * q + 28, y } };
    }
    const gy = Math.round(L.ty - 10), board = { x: tall ? W / 2 + 26 : W / 2, y: G.top + 12 + f * .95 }, r0 = Math.min((tall ? W - 40 : W * .55) / DRAWS / 2.2, 13 * s), row = { x: W / 2, y: board.y + f * 1.05 + 6 + r0 * 1.4, r: r0 }, top = row.y + r0 * 1.4 + 6, floor = tall ? gy - 134 * s : gy, n = this.bags.length;
    const bar = 26 * Math.max(.8, s), room = floor - top - (this.task.balls || this.task.bags ? bar + 6 : 0), span = tall ? W - 20 : W * .62, bh = Math.min(room, 270 * s), bw = Math.min(n ? (span - (n - 1) * 10) / n : 0, bh * (n > 1 ? .86 : 1.15), n > 1 ? 210 * s : 300 * s), key = `${W}x${H}x${gy}`;
    if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    const gap = Math.min(30 * s, n > 1 ? (span - n * bw) / (n - 1) : 0), at = this.bags.map((_, i) => ({ x: W / 2 + (i - (n - 1) / 2) * (bw + gap), y: floor - bar - 6 }));
    return { ...L, s, tall, f, gy, board, row, top, floor, bh, bw, bar, bags: at, cards: L.at, fx: tall ? W * .2 : Math.max(G.left + 60 * s, W * .1), px: tall ? W * .8 : Math.min(W - G.right - 60 * s, W * .9) };
  }
  update() { this.L = this.layout(); if (!this.busy) { this.fox.x = this.L.fx; this.fox.y = this.L.gy; } }
  /** Plätze für n Kugeln in einem Beutel, von unten nach oben. In allen Beuteln sind die Kugeln gleich groß. */
  seats(n, p) { const most = Math.max(1, ...this.bags.map(b => b.length)), { bw, bh } = this.L, w = bw * .8, h = bh * .66; let r = 0, per = 1; for (let c = 1; c <= Math.max(3, most); c++) { const q = Math.min(w / c, h / Math.ceil(most / c), bw * .27) / 2; if (q > r + .01 || q > r - .01 && c < 4) { r = q; per = c; } } return Array.from({ length: n }, (_, i) => { const row = Math.floor(i / per), k = Math.min(per, n - row * per); return { x: p.x + (i % per - (k - 1) / 2) * r * 2, y: p.y - bh * .06 - r - row * r * 2, r: r * .92 }; }); }
  down(x, y) {
    if (this.busy) return; const L = this.L, { show, choices, need } = this.task, on = (p, r = L.r + 3) => Math.hypot(p.x - x, p.y - y) < r;
    if (show === 'sure' || show === 'best') { const i = L.bags.findIndex(p => Math.abs(p.x - x) < L.bw / 2 + 4 && y < L.floor + 6 && y > p.y - L.bh); if (i >= 0) this.answer(i, i === need); return; }
    if (choices) { const i = L.cards.findIndex(p => Math.abs(p.x - x) < L.cw / 2 + 6 && Math.abs(p.y - y) < L.ch / 2 + 7); if (i >= 0) this.answer(i, choices[i] === need || choices[i].join() === need.join()); return; }
    if (on(L.ok)) { if (!this.ready) return sfx.no(); return this.answer(null, this.good()); }
    if (show === 'outfits') { for (const k of ['hats', 'scarves']) { const i = L[k].findIndex(p => on(p)); if (i >= 0) return this.wear(k, i); } return; }
    for (const [k, g] of L.groups.entries()) { if (on(g.more)) return this.add(k); if (on(g.less)) return this.take(k); }
    const i = this.seats(this.bags[0].length, L.bags[0]).findIndex((p, i) => this.bags[0][i].own && on(p, p.r + 5)); if (i >= 0) { this.bags[0].splice(i, 1); sfx.leaf(); }
  }
  add(k) { if (this.counts[k] >= MOST) return sfx.no(); this.bags[0].push({ k, own: true }); this.moved = true; this.mood = 'smile'; sfx.count(this.counts[k] - 1); }
  /** Nur selbst gelegte Kugeln lassen sich wieder herausnehmen. */
  take(k) { const i = this.bags[0].findLastIndex(b => b.own && b.k === k); if (i < 0) return sfx.no(); this.bags[0].splice(i, 1); sfx.leaf(); }
  /** Merkt sich Mütze oder Schal. Sind beide gewählt, kommt das Paar in die Sammlung. */
  wear(k, i) {
    this.half = { ...this.half, [k]: i }; sfx.pick(); const { hats: h, scarves: c } = this.half; if (h === undefined || c === undefined) return; this.half = null;
    const old = this.made.find(m => m.h === h && m.c === c); if (old) { old.shake = G.T; sfx.no(); return; } this.made.push({ h, c }); this.mood = 'smile'; sfx.count(this.made.length - 1);
  }
  get ready() { return !this.busy && (this.task.show === 'outfits' ? this.made.length > 0 : this.bags[0].some(b => b.own)); }
  good() { const { show, need, hats, scarves } = this.task; if (show === 'outfits') return this.made.length === hats.length * scarves.length; const c = this.counts, n = this.bags[0].length; return show === 'fair' ? c.every(v => v === c[0]) : c[0] * need[1] === need[0] * n; }
  async answer(i, ok) {
    this.busy = true; this.pick = i; sfx.pick(); await this.wait(450);
    if (!ok) { this.miss(); sfx.boing(); this.bad = true; await this.wait(1300); this.bad = false; this.pick = null; this.mood = 'smile'; this.busy = false; return; }
    this.mood = 'joy'; this.happy = true; sfx.win(); const { px, gy, s } = this.L; burst(px, gy - 90 * s, 18); this.from = this.bags[i !== null && !this.task.choices ? i : 0];
    // Das Tier zieht viele Male und legt die Kugel jedes Mal zurück. So sieht das Kind, wie oft die Farbe wirklich kommt.
    if (this.from) for (let k = 0; k < DRAWS; k++) { this.drawn.push(this.from[Math.floor(Math.random() * this.from.length)].k); sfx.tap(); await this.wait(110); }
    await this.wait(1200); this.finish(true, this.giftKey);
  }
  drawBag(ctx, i) {
    const { bw: w, bh: h, bags, bar } = this.L, p = bags[i], balls = this.bags[i], hot = this.pick === i, sway = hot && this.bad ? Math.sin(G.T * 40) * 4 : 0; ctx.save(); ctx.translate(sway, 0); const { x, y } = p, t = y - h;
    ctx.beginPath(); ctx.moveTo(x - w * .2, t + h * .17); ctx.bezierCurveTo(x - w * .62, t + h * .4, x - w * .56, y, x - w * .36, y); ctx.lineTo(x + w * .36, y); ctx.bezierCurveTo(x + w * .56, y, x + w * .62, t + h * .4, x + w * .2, t + h * .17); ctx.quadraticCurveTo(x + w * .3, t + h * .06, x + w * .27, t + 3); ctx.quadraticCurveTo(x, t + h * .09, x - w * .27, t + 3); ctx.quadraticCurveTo(x - w * .3, t + h * .06, x - w * .2, t + h * .17); ctx.closePath();
    ctx.fillStyle = hot ? '#f1e9ff' : 'rgba(255,250,240,.93)'; ctx.fill(); ctx.lineWidth = hot ? 6 : 4; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - w * .22, t + h * .17); ctx.lineTo(x + w * .22, t + h * .17); ctx.lineWidth = 7; ctx.strokeStyle = '#c98512'; ctx.lineCap = 'round'; ctx.stroke();
    this.seats(balls.length, p).forEach((q, k) => { marble(ctx, balls[k].k, q.x, q.y, q.r); if (balls[k].own && !this.won) { ctx.beginPath(); ctx.arc(q.x, q.y, q.r + 1.5, 0, TAU); ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); } });
    // Nach einem Fehlversuch zeigt ein gleich langer Balken, wie groß der Anteil jeder Farbe ist.
    if (this.misses && balls.length) { const W = w * .92, X = x - W / 2, Y = y + 5, B = bar - 6, n = balls.length; let a = X; for (let k = 0; k < 3; k++) { const v = balls.filter(b => b.k === k).length / n * W; ctx.fillStyle = COLS[k]; ctx.fillRect(a, Y, v, B); a += v; } rr(ctx, X, Y, W, B, 5); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); if (this.task.show === 'fill') { const [m, q] = this.task.need, g = X + W * m / q; ctx.beginPath(); ctx.moveTo(g, Y - 5); ctx.lineTo(g, Y + B + 5); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); } }
    ctx.restore();
  }
  drawBoard(ctx) {
    const { board: { x, y }, f } = this.L, { show, ask, need, balls } = this.task, w = f * ({ sure: ask === 'maybe' ? 4.2 : 3, best: 3, fair: balls?.length * 2.1 + .4, outfits: 4.4, chance: 3.6, fill: 3.6 })[show], h = f * 1.75; rr(ctx, x - w / 2, y - h / 2, w, h, f * .4); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); const r = f * .55;
    if (show === 'sure') { const l = x - w / 2 + f * .9; marble(ctx, 0, l, y, r); if (ask !== 'no') tick(ctx, l + f * 1.25, y, r); if (ask !== 'yes') cross(ctx, l + f * (ask === 'no' ? 1.25 : 2.4), y, r); }
    if (show === 'best') { marble(ctx, 0, x - f * .65, y, r); ctx.fillStyle = '#2f9e44'; ctx.beginPath(); const X = x + f * .65; for (const [a, b] of [[0, -.6], [.55, 0], [.2, 0], [.2, .6], [-.2, .6], [-.2, 0], [-.55, 0]]) ctx.lineTo(X + a * f, y + b * f); ctx.fill(); }
    if (show === 'fair') balls.forEach((_, k) => { const X = x + (k - (balls.length - 1) / 2) * f * 2.1; marble(ctx, k, X, y, r); if (k) num(ctx, '=', X - f * 1.05, y, f * .8); });
    if (show === 'outfits') { hat(ctx, x - f * 1.35, y + f * .25, f * .8, 0); num(ctx, '+', x - f * .2, y, f * .8); scarf(ctx, x + f * 1.1, y - f * .15, f * .8, 1); }
    if (show === 'chance') { marble(ctx, 0, x - f * 1.05, y, r); num(ctx, '=', x, y, f * .8); num(ctx, '?', x + f, y, f * 1.1); }
    if (show === 'fill') { marble(ctx, 0, x - f * 1.05, y, r); num(ctx, '=', x, y, f * .8); frac(ctx, ...need, x + f * 1.05, y, f * .66); }
  }
  drawMade(ctx) {
    const { top, floor, tall, s } = this.L, { hats, scarves } = this.task, all = hats.length * scarves.length, n = Math.max(this.made.length, this.misses ? all : 1), per = tall || all > 6 && n > 6 ? n > 4 ? 3 : 2 : Math.min(n, 3), rows = Math.ceil(n / per), w = tall ? G.W * .86 : G.W * .5, c = Math.min(w / per, (floor - top) / rows, 120 * s), y0 = (top + floor) / 2 - rows * c / 2;
    for (let i = 0; i < n; i++) { const m = this.made[i], k = Math.min(per, n - Math.floor(i / per) * per), x = G.W / 2 + (i % per - (k - 1) / 2) * c + (m?.shake > G.T - .4 ? Math.sin(G.T * 50) * 4 : 0), y = y0 + (Math.floor(i / per) + .5) * c; rr(ctx, x - c * .46, y - c * .46, c * .92, c * .92, 12); ctx.fillStyle = m ? '#fffdf7' : 'rgba(255,255,255,.45)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = m ? INK : 'rgba(36,64,90,.5)'; if (!m) ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]); if (m) outfit(ctx, x, y - c * .05, c * .29, hats[m.h], scarves[m.c]); }
  }
  drawKeys(ctx) {
    const L = this.L, { choices, hats, scarves } = this.task; if (!L.th) return; this.drawTray(ctx, L);
    if (choices) return choices.forEach((c, i) => { const p = L.cards[i], hot = this.pick === i; rr(ctx, p.x - L.cw / 2, p.y - L.ch / 2, L.cw, L.ch, 14 * L.s); ctx.fillStyle = hot ? '#e3d8fa' : '#fff'; ctx.fill(); ctx.lineWidth = hot ? 5 : 3.5; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); frac(ctx, ...c, p.x, p.y, Math.min(L.ch * .36, L.cw * .5)); });
    if (hats) { for (const [k, list, f] of [['hats', hats, hat], ['scarves', scarves, scarf]]) list.forEach((c, i) => { const p = L[k][i], hot = this.half?.[k] === i; ctx.beginPath(); ctx.arc(p.x, p.y, L.r, 0, TAU); ctx.fillStyle = hot ? '#e3d8fa' : '#fff'; ctx.fill(); ctx.lineWidth = hot ? 5 : 3; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); f(ctx, p.x, p.y + L.r * (k === 'hats' ? .25 : -.15), L.r * .8, c); }); }
    else L.groups.forEach((g, k) => { signKey(ctx, g.less, L.r, COLS[k], false, this.bags[0].some(b => b.own && b.k === k)); signKey(ctx, g.more, L.r, COLS[k], true, this.counts[k] < MOST); });
    okKey(ctx, L.ok, L.r, this.ready);
  }
  /** Wie viele Kugeln je Farbe noch fehlen, bis der Beutel mit den wenigsten Kugeln stimmt. */
  missing() { const { show, need, balls } = this.task, c = this.counts, fix = balls; let goal; if (show === 'fair') { const m = Math.max(...c); goal = c.map(() => m); } else for (let k = 1; !goal; k++) if (k * need[0] >= fix[0] && k * (need[1] - need[0]) >= fix[1]) goal = [k * need[0], k * (need[1] - need[0])]; return goal.map((g, k) => g - c[k]); }
  hint(ctx) {
    const L = this.L, { show, need, choices, hats, scarves } = this.task, tap = p => this.guide(ctx, { x: p.x, y: p.y + 22 }, p), turn = Math.floor(G.T / 2.2);
    if (show === 'sure' || show === 'best') return tap(((i) => ({ x: L.bags[i].x, y: L.bags[i].y - L.bh * .3 }))(this.reveals() ? need : turn % 3));
    if (choices) return tap(L.cards[this.reveals() ? choices.findIndex(c => c.join() === need.join()) : turn % 4]);
    if (hats) { if (this.half) return tap(this.half.hats === undefined ? L.hats[turn % hats.length] : L.scarves[(this.reveals() ? scarves.findIndex((_, c) => !this.made.some(m => m.h === this.half.hats && m.c === c)) : turn % scarves.length) + 0] || L.scarves[0]); const h = hats.findIndex((_, h) => this.made.filter(m => m.h === h).length < scarves.length); return tap(!this.reveals() ? L.hats[turn % hats.length] : h < 0 ? L.ok : L.hats[h]); }
    if (!this.reveals()) return tap(L.groups[turn % L.groups.length].more); const d = this.missing(), a = d.findIndex(v => v < 0), b = d.findIndex(v => v > 0); tap(a >= 0 ? L.groups[a].less : b >= 0 ? L.groups[b].more : L.ok);
  }
  draw(ctx) {
    const { s, tall, floor, px, gy, row, bw } = this.L; this.drawSky(ctx); if (tall && this.bags.length) { rr(ctx, 6, floor, G.W - 12, 12, 6); ctx.fillStyle = '#b9784c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    this.drawFox(ctx); spr(ctx, `${this.pal}-${this.happy ? 'joy' : 'smile'}`, px, gy - (this.happy ? Math.abs(Math.sin(G.T * 7)) * 14 * s : 0), .92 * s, { sy: 1 + Math.sin(G.T * 3) * .015 }); this.bags.forEach((_, i) => this.drawBag(ctx, i)); if (this.task.show === 'outfits') this.drawMade(ctx); this.drawBoard(ctx);
    if (this.drawn.length) { const q = row.r * 2.15, w = DRAWS * q + 14; rr(ctx, row.x - w / 2, row.y - row.r - 6, w, 2 * row.r + 12, row.r + 6); ctx.fillStyle = 'rgba(255,250,240,.95)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); this.drawn.forEach((k, i) => marble(ctx, k, row.x + (i - (DRAWS - 1) / 2) * q, row.y, row.r)); }
    this.drawKeys(ctx); if (this.help()) this.hint(ctx); else if (!this.won && !this.busy) spr(ctx, 'fly', this.fox.x + 46 * s, this.fox.y - (170 + Math.sin(G.T * 2.3) * 10) * s, .7 * s);
  }
}
