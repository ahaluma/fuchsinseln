// Uhrenturm: Das Kind stellt die Zeiger. Zeigt die Uhr die Zeit auf der Tafel, geht das Tor auf.
import { num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, size } from './core.js';
import { clock } from './math.js';
import { Obstacle } from './obstacles.js';

const TAU = Math.PI * 2, INK = '#24405a', HOUR = '#e8435a', MIN = '#3f8efc', HALF = 720;
const mod = (a, n) => (a % n + n) % n;
/** Uhrzeit mit Doppelpunkt. Ohne `day` zählen die Stunden von 1 bis 12. */
export const time = (t, day = false) => { const h = Math.floor(mod(t, 2 * HALF) / 60), m = mod(t, 60); return `${day ? h : h % 12 || 12}:${String(m).padStart(2, '0')}`; };
/** Dauer mit h und min, volle Teile ohne Rest. */
export const span = (v, whole = true) => { const h = whole ? Math.floor(v / 60) : 0, m = v - h * 60; return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' '); };
/** Ein Zeiger vom Mittelpunkt aus. a = Anteil einer Umdrehung. */
function hand(ctx, x, y, a, len, w, col) { const q = (a - .25) * TAU; ctx.lineCap = 'round'; for (const [c, d] of [[INK, w + Math.max(2, w * .5)], [col, w]]) { ctx.strokeStyle = c; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(q) * len, y + Math.sin(q) * len); ctx.stroke(); } }
/** Zifferblatt mit beiden Zeigern. `t` sind Minuten. `full` schreibt die Stunden dazu, `mins` außen die Minuten. */
export function dial(ctx, x, y, R, t, full = false, mins = false) {
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = Math.max(3, R * .07); ctx.strokeStyle = INK; ctx.stroke(); const at = (i, n, r) => [x + Math.cos((i / n - .25) * TAU) * r, y + Math.sin((i / n - .25) * TAU) * r];
  ctx.fillStyle = INK; for (let i = 0; i < (full ? 60 : 12); i++) { const big = !full || i % 5 === 0; if (big && mins) continue; ctx.beginPath(); ctx.arc(...at(i, full ? 60 : 12, R * (full ? .9 : .8)), R * (full ? big ? .025 : .011 : .055), 0, TAU); ctx.fill(); }
  if (full) for (let i = 1; i <= 12; i++) { num(ctx, i, ...at(i, 12, R * .69), R * .19); if (mins) num(ctx, i * 5 % 60, ...at(i, 12, R * .895), Math.max(10, R * .1), '#1f64c0'); }
  hand(ctx, x, y, t / 60, R * (full ? .57 : .68), R * .055, MIN); hand(ctx, x, y, t / HALF, R * .36, R * .085, HOUR); ctx.beginPath(); ctx.arc(x, y, R * .07, 0, TAU); ctx.fillStyle = INK; ctx.fill();
}

export class Clock extends Obstacle {
  constructor(...a) { super('clock', ...a); this.task = this.fresh(clock); this.at = this.v = this.task.start; this.lift = 0; this.L = this.layout(); }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, { choices, snap } = this.task, tw = Math.min(W - 24 - G.left - G.right, 920), r = Math.max(24, 28 * s); let L;
    if (choices) { const one = (tw - 74) / 4, cw = one < 62 ? (tw - 60) / 2 : Math.min(one, 120 * s), ch = Math.max(52, 64 * s); L = { cw, ch, ...this.slots(4, cw, ch) }; }
    else {
      // Je Zeiger zwei Pfeile, dazwischen der Zeiger. Dazu der Haken, auf schmalen Bildschirmen darunter.
      const hands = snap === 60 ? ['h'] : ['h', 'm'], gw = 4 * r + 34 * s, all = hands.length * (gw + 14) + 2 * r, two = all > tw - 24, th = (two ? 4 * r + 12 : 2 * r) + 24, ty = H - G.bottom - th - 10, x0 = W / 2 - (two ? hands.length * (gw + 14) - 14 : all) / 2, y = ty + 12 + r;
      L = { th, ty, tw, tx: (W - tw) / 2, groups: hands.map((k, i) => { const x = x0 + i * (gw + 14); return { k, x, y, w: gw, back: { x: x + r, y }, on: { x: x + gw - r, y } }; }), ok: two ? { x: W / 2, y: y + 2 * r + 12 } : { x: x0 + all - r, y } };
    }
    const gy = Math.round(L.ty - 12 * s), f = tall ? Math.min(34, 38 * s) : 36 * s, slim = W < 380 ? 30 : 0, board = tall ? { x: W / 2 + slim, y: G.top + 12 + f * .95, w: W - 2 * G.left - 150 + 2 * slim } : { x: G.left + W * .165, y: Math.max(G.top + 98, H * .32), w: W * .29 };
    const top = tall ? board.y + f * 1.15 : G.top + 14, dh = tall ? clamp((gy - top) * .24, 62, 130 * s) : Math.min(150 * s, (gy - top) * .6), room = gy - top - (tall ? dh + 18 * s : 0), R = Math.min(room / 2 - 4, W * (tall ? .42 : .2)), cx = W / 2, cy = tall ? top + room / 2 : gy - 6 * s - R, door = tall ? { x: cx, w: dh * .62, h: dh } : { x: Math.min(W * .87, W - G.right - 62 * s), w: dh * .6, h: dh };
    const key = `${W}x${H}x${gy}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, tall, r, gy, f, board, R, cx, cy, door, fx: tall ? cx - Math.max(door.w * .5 + 62 * s, 70) : (cx + R + door.x - door.w / 2) / 2, ...L };
  }
  update(dt) { this.L = this.layout(); if (!this.run) this.v += (this.at - this.v) * (1 - Math.exp(-dt * 12)); if (!this.busy) { this.fox.x = this.L.fx; this.fox.y = this.L.gy; } }
  turn(d) { if (!d) return; this.at += d; this.moved = true; this.mood = 'smile'; sfx.tap(); }
  /** Stellt einen Zeiger auf den Winkel des Fingers. Beim Ziehen läuft der Stundenzeiger mit, wenn die Minuten über die Zwölf gehen. */
  aim(k, x, y, follow) {
    const { cx, cy } = this.L, a = mod(Math.atan2(y - cy, x - cx) / TAU + .25, 1), m = mod(this.at, 60);
    if (k === 'h') { const d = mod(Math.round(a * 12 - m / 60) * 60 + m - this.at, HALF); this.turn(d > HALF / 2 ? d - HALF : d); return; }
    const to = Math.round(a * 60 / this.task.snap) * this.task.snap % 60; if (!follow) return this.turn(to - m); const d = mod(to - m, 60); this.turn(d > 30 ? d - 60 : d);
  }
  down(x, y) {
    if (this.busy) return; const L = this.L, on = p => Math.hypot(p.x - x, p.y - y) < L.r + 6;
    if (this.task.choices) { const i = L.at.findIndex(p => Math.abs(p.x - x) < L.cw / 2 + 5 && Math.abs(p.y - y) < L.ch / 2 + 7); if (i >= 0) this.choose(i); return; }
    if (on(L.ok)) { if (this.moved) this.check(); else sfx.no(); return; }
    for (const g of L.groups) for (const [p, d] of [[g.back, -1], [g.on, 1]]) if (on(p)) return this.turn(d * (g.k === 'h' ? 60 : this.task.snap));
    const q = Math.hypot(x - L.cx, y - L.cy); if (q > L.R + 14 || q < 12) return;
    const tip = (a, len) => Math.hypot(L.cx + Math.cos((a - .25) * TAU) * len - x, L.cy + Math.sin((a - .25) * TAU) * len - y), h = tip(this.at / HALF, L.R * .34), m = tip(this.at / 60, L.R * .55), near = Math.max(26, L.R * .2), k = L.groups.length < 2 ? 'h' : Math.min(h, m) < near ? h < m ? 'h' : 'm' : q < L.R * .45 ? 'h' : 'm';
    this.drag = { r: this, k }; sfx.pick(); if (Math.min(h, m) >= near || k === 'h' && L.groups.length < 2) this.aim(k, x, y, false);
  }
  move(x, y) { if (this.drag && !this.busy) this.aim(this.drag.k, x, y, true); }
  up() { this.drag = null; }
  async check() {
    this.busy = true; sfx.pick(); await this.wait(350); if (mod(this.at - this.task.need, HALF) === 0) return this.win();
    this.miss(); sfx.boing(); this.told = time(mod(this.at, HALF) + (this.task.need >= HALF ? HALF : 0), this.task.day); await this.wait(1900); this.told = null; this.mood = 'smile'; this.busy = false;
  }
  /** Bei der Dauer läuft die Uhr um die gewählte Zeit weiter. Dann ist zu sehen, ob sie ankommt. */
  async choose(i) {
    const { choices, start, need } = this.task, d = choices[i]; this.busy = this.run = true; this.pick = i; sfx.pick(); await this.wait(250); const n = 24 + Math.round(d / 2); for (let k = 1; k <= n; k++) { this.v = start + d * k / n; if (k % 8 === 0) sfx.tap(); await this.wait(16); }
    this.told = time(start + d); await this.wait(500); if (d === need) return this.win(); this.miss(); sfx.boing(); await this.wait(1600); this.told = null; this.pick = undefined; this.run = false; this.v = start; this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.mood = 'joy'; sfx.win(); const { cx, cy, R, door, gy } = this.L; burst(cx, cy - R * .5, 22); for (let k = 1; k <= 34; k++) { this.lift = k / 34; await this.wait(16); } burst(door.x, gy - 10, 12, { cols: ['#e8d2a8', '#fff1d6'], v: 150 }); await this.walk(door.x); await this.wait(400); this.finish(true, this.giftKey);
  }
  drawTower(ctx) {
    const { cx, cy, R, gy, door, tall, s } = this.L, K = this.look, wall = (x, w, y, r) => { rr(ctx, x - w / 2 - 6 * s, y - 6 * s, w + 12 * s, gy - y + 6 * s, r); ctx.fillStyle = K.line; ctx.fill(); rr(ctx, x - w / 2, y, w, gy - y, r); ctx.fillStyle = K.cliff; ctx.fill(); };
    wall(cx, R * 1.5, cy, 10 * s); if (!tall) wall(door.x, door.w * 1.5, gy - door.h * 1.22, 30 * s);
    ctx.save(); rr(ctx, door.x - door.w / 2, gy - door.h, door.w, door.h + 2, door.w * .42); ctx.fillStyle = '#ffeeb0'; ctx.fill(); ctx.clip(); ctx.translate(0, -this.lift * door.h); ctx.fillStyle = '#8a5a3b'; ctx.fillRect(door.x - door.w / 2, gy - door.h, door.w, door.h + 2); ctx.fillStyle = '#a5673f'; for (let k = 0; k < 3; k++) ctx.fillRect(door.x - door.w / 2 + door.w * (.04 + k * .325), gy - door.h, door.w * .27, door.h + 2); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R + 5 * s, 0, TAU); ctx.fillStyle = K.line; ctx.fill();
  }
  drawBoard(ctx) {
    const { start, add, need, day, to } = this.task, { board: { x, y, w: max }, f, tall } = this.L, one = to ? `${time(start)} → ${time(to)}` : add ? null : time(need, day), lines = one ? [one] : tall ? [`${time(start)}  +  ${span(add)}`] : [time(start), `+ ${span(add)}`], long = Math.max(...lines.map(t => t.length)), F = Math.min(f * 1.15, max / (long * .56 + 1 + (day ? 1.4 : 0))), w = F * (long * .56 + 1 + (day ? 1.4 : 0)), h = F * (1.65 + (lines.length - 1) * 1.2);
    rr(ctx, x - w / 2, y - h / 2, w, h, F * .4); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); lines.forEach((t, i) => num(ctx, t, x - (day ? F * .7 : 0), y + (i - (lines.length - 1) / 2) * F * 1.2, F));
    if (!day) return; const X = x + w / 2 - F * 1.05, light = need >= 360 && need < 1200, q = F * .42; ctx.beginPath(); ctx.arc(X, y, q, 0, TAU); ctx.fillStyle = light ? '#ffd23f' : '#5b6fb5'; ctx.fill(); if (!light) { ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(X + q * .5, y - q * .3, q * .85, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.restore(); }
    else { ctx.strokeStyle = '#f0a92b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.moveTo(X + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * 1.2); ctx.lineTo(X + Math.cos(a) * q * 1.5, y + Math.sin(a) * q * 1.5); } ctx.stroke(); }
  }
  /** Pfeil im Kreis, d = 1 mit der Uhr. */
  arrow(ctx, p, d, col) { const { r } = this.L, q = r * .46; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke(); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(d, 1); ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineWidth = r * .15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, q, -TAU * .42, TAU * .1); ctx.stroke(); const a = TAU * .13, x = Math.cos(a) * q, y = Math.sin(a) * q; ctx.beginPath(); ctx.moveTo(x - r * .3, y - r * .08); ctx.lineTo(x + r * .28, y - r * .02); ctx.lineTo(x - r * .1, y + r * .34); ctx.fill(); ctx.restore(); }
  drawKeys(ctx) {
    const L = this.L, { choices } = this.task, { s, r } = L; this.drawTray(ctx, L);
    if (choices) { choices.forEach((c, i) => { const p = L.at[i], hot = this.pick === i, t = span(c, false); rr(ctx, p.x - L.cw / 2, p.y - L.ch / 2, L.cw, L.ch, 14 * s); ctx.fillStyle = hot ? '#e3d8fa' : '#fff'; ctx.fill(); ctx.lineWidth = hot ? 5 : 3.5; ctx.strokeStyle = hot ? '#6b4fb0' : INK; ctx.stroke(); num(ctx, t, p.x, p.y, Math.min(L.ch * .42, L.cw * .86 / (t.length * .58))); }); return; }
    for (const g of L.groups) { const col = g.k === 'h' ? HOUR : MIN, big = g.k === 'm', x = g.x + g.w / 2, len = r * (big ? 1.5 : .95); this.arrow(ctx, g.back, -1, col); this.arrow(ctx, g.on, 1, col); hand(ctx, x, g.y + len / 2, 0, len, (big ? 6 : 9) * Math.max(s, .8), col); }
    const on = this.moved && !this.busy; spr(ctx, 'bOk', L.ok.x, L.ok.y, r / 42 * (on ? 1 + Math.sin(G.T * 5) * .04 : 1), { alpha: on ? 1 : .4 });
  }
  hint(ctx) {
    const { choices, need, snap } = this.task, L = this.L, low = p => ({ x: p.x, y: p.y + 24 * L.s }), tap = p => p && this.guide(ctx, low(p), p); if (choices) { const c = this.demo(choices, need); return tap(L.at[choices.indexOf(c)]); }
    if (!this.reveals()) { const g = L.groups[Math.floor(G.T / 2.2) % L.groups.length]; return tap(g.on); }
    const d = mod(need - this.at + HALF / 2, HALF) - HALF / 2; if (!d) return tap(L.ok); const h = L.groups[0], m = L.groups[1], rest = mod(d + 30, 60) - 30; if (!m || !(rest % snap === 0 && rest)) tap(d > 0 ? h.on : h.back); else tap(rest > 0 ? m.on : m.back);
  }
  draw(ctx) {
    const { cx, cy, R, gy, s, f, tall } = this.L; this.drawSky(ctx); this.drawTower(ctx); dial(ctx, cx, cy, R, this.v, true, this.misses > 0 && !this.task.choices && this.task.snap < 30 || this.level === 3); this.drawBoard(ctx); this.drawFox(ctx); this.drawKeys(ctx);
    if (this.told) { const F = f * .95, w = F * (this.told.length * .58 + .9), y = cy + (Math.cos(this.v / HALF * TAU) < 0 ? -1 : 1) * R * .34; rr(ctx, cx - w / 2, y - F * .72, w, F * 1.44, F * .4); ctx.fillStyle = this.mood === 'oh' ? '#ffb3a8' : '#fffaf0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); num(ctx, this.told, cx, y, F); }
    if (this.help()) this.hint(ctx); else if (!this.won && !this.busy) spr(ctx, 'fly', this.fox.x + (tall ? -10 : 40) * s, this.fox.y - (200 + Math.sin(G.T * 2.3) * 10) * s, .7 * s);
  }
}
