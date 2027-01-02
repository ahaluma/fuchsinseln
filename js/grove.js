// Waldinsel: sortieren, Mengen auf einen Blick, Vögel kommen und gehen, mit den Ohren zählen, mehr oder weniger.
import { num, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, ease, lerp, near, size } from './core.js';
import { digits } from './i18n.js';
import { MAKE, RIGHT, fits } from './isletasks.js';
import { Obstacle } from './obstacles.js';
import { INK, PAPER, at, box, dot, oval, poly, stroke } from './pen.js';
import { formPath } from './shapes.js';

const sum = a => a.reduce((x, v) => x + v, 0);
/** Punkte wie auf dem Würfel, ab 7 in Fünferreihen. Mitte 0,0, Platz -1 bis 1. */
const DICE = [[], [[0, 0]], [[-.5, -.5], [.5, .5]], [[-.6, -.6], [0, 0], [.6, .6]], [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]], [[-.6, -.6], [.6, -.6], [0, 0], [-.6, .6], [.6, .6]], [[-.5, -.65], [.5, -.65], [-.5, 0], [.5, 0], [-.5, .65], [.5, .65]]];
export const pips = n => DICE[n] || Array.from({ length: n }, (_, i) => [(i % 5 - 2) * .42, (Math.floor(i / 5) - (Math.ceil(n / 5) - 1) / 2) * .46]);

/** Gerüst der Inselspiele: Der Fuchs steht links, der Gastgeber rechts, dazwischen ist die Bühne. */
export class Stage extends Obstacle {
  constructor(kind, host, ...a) { super(kind, ...a); this.host = host; this.clock = 0; this.task = this.fresh(MAKE[kind]); this.count = -1; this.tap = -9; }
  /** Bühne über dem Boden bei gy. Im Hochformat stehen Fuchs und Gastgeber darunter. */
  stage(ty) {
    const { W, H } = G, s = size(), tall = H > W, gy = Math.round(ty - 12), top = G.top + (tall ? this.btnR() * 2 + 26 : 14), floor = tall ? gy - 142 * s : gy - 4, w = tall ? W - 24 : W * .6, key = `${W}x${H}x${gy}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(0, 0, gy, true); }
    return { s, tall, gy, top, floor, w, h: floor - top, cx: W / 2, cy: (top + floor) / 2, fx: tall ? W * .2 : Math.max(G.left + 60 * s, W * .1), px: tall ? W * .8 : Math.min(W - G.right - 60 * s, W * .9) };
  }
  update(dt) { this.clock += dt; this.L = this.layout(); if (!this.won) { this.fox.x = this.L.fx; this.fox.y = this.L.gy; } this.play?.(dt); }
  /** Im Hochformat ein Hügel, auf dem steht, was keinen eigenen Stamm hat. */
  mound(ctx) { const { tall, cx, gy, floor } = this.L; if (!tall) return; ctx.fillStyle = this.look.grass; ctx.beginPath(); ctx.ellipse(cx, gy + 2, G.W * .72, gy - floor + 10, 0, Math.PI, 0); ctx.fill(); }
  /** Nach der Lösung hüpfen die gezählten Dinge der Reihe nach. */
  hop(i) { const q = G.T - this.tap; return this.count === i && q < .3 ? Math.sin(q / .3 * Math.PI) * 14 * this.L.s : 0; }
  async win(n = 0) {
    this.busy = true; this.mood = 'joy'; this.happy = true; await this.wait(200); const step = clamp(2000 / n, 90, 260); for (let i = 0; i < n; i++) { this.count = i; this.tap = G.T; sfx.count(Math.min(i, 10)); await this.wait(step); }
    sfx.win(); burst(this.L.cx, this.L.cy, 26); await this.wait(1100); this.finish(true, this.giftKey);
  }
  /** Kleine Tafel mit der Rechnung, sobald die Aufgabe gelöst ist: über dem Gastgeber, im Hochformat oben. */
  board(ctx, t) { const { cx, px, gy, s, tall } = this.L, f = Math.max(22, 30 * s), w = digits(t).length * f * .6 + f, x = tall ? cx + this.btnR() : Math.min(px, G.W - G.right - w / 2 - 8), y = tall ? G.top + 14 : gy - 104 * s - f * 1.5; box(ctx, x - w / 2, y, w, f * 1.5, 14, PAPER, 4); num(ctx, t, x, y + f * .75, f); }
  drawCast(ctx) { const { px, gy, s } = this.L, joy = this.happy ? Math.abs(Math.sin(G.T * 8)) * 12 * s : 0; this.drawHost(ctx, this.happy ? 'joy' : 'smile', px, gy - joy, .78 * s); this.drawFox(ctx); }
  drawHost(ctx, mood, x, y, s) { spr(ctx, `${this.host}-${mood}`, x, y, s, { sy: 1 + Math.sin(G.T * 2.6) * .015 }); }
}
/** Spiele mit drei Karten zur Auswahl. Was nicht stimmt, wird blass. */
export class Pick extends Stage {
  constructor(...a) { super(...a); this.off = new Set(); this.pick = null; this.L = this.layout(); }
  layout() { const W = G.W, s = size(), n = this.task.choices.length, cw = Math.min((Math.min(W - 24 - G.left - G.right, 920) - 18) / n - 14, 150 * s + 20), ch = Math.max(62, 92 * s), L = this.slots(n, cw, ch); return { ...L, cw, ch, ...this.stage(L.ty) }; }
  down(x, y) {
    if (this.busy) return; const { at: seats, cw, ch } = this.L, i = seats.findIndex(p => Math.abs(p.x - x) < cw / 2 + 6 && Math.abs(p.y - y) < ch / 2 + 7); if (i >= 0) { if (!this.off.has(i)) this.answer(i); return; } if (y < this.L.ty) this.tell?.();
  }
  get total() { return this.task.sol; }
  async answer(i) {
    this.busy = true; this.pick = i; this.show = true; sfx.pick(); await this.wait(420); if (RIGHT[this.kind](this.task, this.task.choices[i])) return this.win(this.total);
    this.miss(); sfx.no(); await this.wait(1100); this.off.add(i); this.pick = null; this.show = false; this.mood = 'smile'; this.busy = false; this.idle = 0; this.tell?.();
  }
  face(ctx, v, w, h) { const r = Math.min(w, h) / 2; if (this.task.show === 'dots') for (const [x, y] of pips(v)) dot(ctx, x * r * .8, y * r * .8, r * .17, INK); else num(ctx, v, 0, 0, r * 1.15); }
  drawCards(ctx) {
    const L = this.L; this.drawTray(ctx, L); this.task.choices.forEach((v, i) => { const p = L.at[i], hot = this.pick === i; ctx.globalAlpha = this.off.has(i) ? .25 : this.busy && !hot ? .5 : 1; at(ctx, p.x, p.y, () => { box(ctx, -L.cw / 2, -L.ch / 2, L.cw, L.ch, 18, hot ? '#ffe27a' : '#fff', 4); this.face(ctx, v, L.cw, L.ch); }); ctx.globalAlpha = 1; });
    if (this.help()) { const open = L.at.filter((_, i) => !this.off.has(i)), q = this.demo(open, L.at[this.task.choices.findIndex(v => RIGHT[this.kind](this.task, v))]); if (q) this.guide(ctx, q, q); }
  }
  draw(ctx) { this.drawSky(ctx); this.scene(ctx, this.L); this.drawCast(ctx); this.drawCards(ctx); }
}

/* ---------- Sortieren ---------- */
const COLS = ['#ff6b5e', '#3f8efc', '#ffd23f', '#7ed957'], FRUIT = ['apple', 'pear', 'melon', 'carrot'];
/** Ein Ding zum Sortieren, Mitte 0,0. */
export function thing(ctx, d, r) { r *= [.48, .72, 1][d.g ?? 2]; if (FRUIT.includes(d.k)) return spr(ctx, d.k, 0, r * .12, r / 27); formPath(ctx, d.k, r * .9); ctx.fillStyle = d.c === undefined ? '#c3d0e4' : COLS[d.c]; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2.5, r * .1); ctx.strokeStyle = INK; ctx.stroke(); }
/** Schild am Korb: nur das, worauf es ankommt. Eine Farbe ist ein Klecks. */
const label = (ctx, b, r) => { if (b.g !== undefined) return thing(ctx, { k: 'apple', g: b.g }, r * 1.1); if (b.k) return thing(ctx, b, r * .9); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, q = r * (.82 + .14 * Math.sin(a * 5)); ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.fillStyle = COLS[b.c]; ctx.fill(); };
export class Sort extends Stage {
  constructor(...a) { super('sort', 'owl', ...a); this.items = this.task.items.map((d, slot) => ({ d, slot, at: null, shake: 0 })); this.L = this.layout(); this.items.forEach(q => Object.assign(q, this.target(q))); }
  layout() {
    const c = clamp(66 * size(), 56, 92), L = this.slots(this.task.items.length, c, c), S = this.stage(L.ty), n = this.task.baskets.length, room = S.tall ? G.W - 20 : Math.min(S.w, S.px - S.fx - 110 * S.s), bw = Math.min(room / n, 190 * S.s), bh = Math.min(bw * .8, S.h * .56, 150 * S.s);
    return { ...L, ...S, c, r: c * .4, bw, bh, by: S.floor, in: i => S.cx + (i - (n - 1) / 2) * bw };
  }
  target(q) { const L = this.L; if (q.at === null) return L.at[q.slot]; const mine = this.items.filter(o => o.at === q.at), k = mine.indexOf(q), m = Math.min(3, mine.length); return { x: L.in(q.at) + (k % 3 - (m - 1) / 2) * L.bw * .26, y: L.by - L.bh - Math.floor(k / 3) * L.r * .8 }; }
  play(dt) { for (const q of this.items) { q.shake = Math.max(0, q.shake - dt); if (q === this.drag?.r && this.drag.moved) continue; const t = q.try || this.target(q); near(q, t.x, t.y, dt, 14); } }
  basketAt(x, y) { const L = this.L; if (y > L.by + 14 || y < L.by - L.bh * 2) return -1; return this.task.baskets.findIndex((_, i) => Math.abs(x - L.in(i)) < L.bw / 2); }
  down(x, y) {
    if (this.busy) return; const q = this.items.find(q => q.at === null && Math.hypot(q.x - x, q.y - y) < this.L.c / 2 + 8); if (q) return this.grab(q, x, y);
    const i = this.basketAt(x, y); if (i >= 0 && this.held) this.put(this.held, i);
  }
  /** Ziehen oder antippen: Erst das Ding, dann den Korb. */
  up(x, y) { const d = this.drag; this.drag = null; if (!d || this.busy) return; if (!d.moved) { this.held = this.held === d.r ? null : d.r; return; } const i = this.basketAt(d.r.x, d.r.y); if (i >= 0) this.put(d.r, i); }
  async put(q, i) {
    const L = this.L; this.held = null; if (fits(this.task.baskets[i], q.d)) { q.at = i; this.mood = 'smile'; sfx.count(this.items.filter(o => o.at !== null).length - 1); if (this.items.every(o => o.at !== null) && RIGHT.sort(this.task, this.items.map(o => o.at))) this.win(this.items.length); return; }
    this.busy = true; q.try = { x: L.in(i), y: L.by - L.bh - L.r * .5 }; await this.wait(350); this.miss(); q.shake = .8; sfx.no(); await this.wait(900); q.try = null; this.mood = 'smile'; this.busy = false; this.idle = 0;
  }
  draw(ctx) {
    const L = this.L, { bw, bh, by, r } = L, put = q => at(ctx, q.x + (q.shake ? Math.sin(G.T * 40) * 5 : 0), q.y - this.hop(q.slot), () => thing(ctx, q.d, q.at === null ? r : r * .82)); this.drawSky(ctx); this.mound(ctx);
    for (const q of this.items) if (q.at !== null) put(q);
    this.task.baskets.forEach((b, i) => { const x = L.in(i), w = bw * .43; oval(ctx, x, by, w, 8, 'rgba(36,64,90,.18)'); poly(ctx, '#d9a066', 4, [x - w, by - bh * .86], [x + w, by - bh * .86], [x + w * .8, by], [x - w * .8, by]); stroke(ctx, 3, '#b97f45', [x - w * .9, by - bh * .5], [x + w * .9, by - bh * .5]); const k = Math.min(w * 1.25, bh * .7); box(ctx, x - k / 2, by - bh * .44 - k / 2, k, k, 12, PAPER, 3); at(ctx, x, by - bh * .44, () => label(ctx, b, k * .4)); });
    this.drawCast(ctx); this.drawTray(ctx, L); if (this.held) dot(ctx, this.held.x, this.held.y, L.c * .52, '#ffe27a', 3);
    for (const q of this.items.filter(q => q.at === null).sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) put(q);
    if (this.help()) { const open = this.items.filter(q => q.at === null), q = this.held || (this.reveals() ? open[0] : open[Math.floor(G.T / 2.2) % open.length]); if (q) { const n = this.task.baskets.length, i = this.reveals() ? this.task.baskets.findIndex(b => fits(b, q.d)) : Math.floor(G.T / 2.2) % n; this.guide(ctx, { x: q.x, y: q.y }, { x: L.in(i), y: by - bh * .8 }); } }
  }
}

/* ---------- Glühwürmchen: auf einen Blick ---------- */
export const glow = (ctx, x, y, r) => { dot(ctx, x, y, r * 1.9, 'rgba(255,236,120,.25)'); for (const d of [-1, 1]) oval(ctx, x + d * r * .6, y - r * .8, r * .7, r * .4, 'rgba(255,255,255,.75)'); dot(ctx, x, y, r, '#ffe45c', r * .16); for (const d of [-1, 1]) dot(ctx, x + d * r * .3, y - r * .1, r * .13, INK); };
export class Glance extends Pick {
  constructor(...a) { super('glance', 'owl', ...a); this.open = 0; this.soon = .9; }
  tell() { this.open = [2.4, 2.2, 1.8, 1.8, 2][this.level]; sfx.ding(); this.idle = 0; }
  play(dt) { if (this.soon > 0 && (this.soon -= dt) <= 0) this.tell(); this.open = Math.max(0, this.open - dt); }
  seats(r) {
    const { seats, groups } = this.task, n = sum(groups), rows = Math.ceil(n / 5); if (seats) return seats.map(i => [(i % 3 - 1) * r * .55 + Math.sin(i * 5) * r * .1, (Math.floor(i / 3) - 1) * r * .48 + Math.cos(i * 3) * r * .08]);
    return groups.length < 2 ? pips(n).map(([x, y]) => [x * r * .8, y * r * .8]) : Array.from({ length: n }, (_, i) => { const row = Math.floor(i / 5); return [(i % 5 - 2) * r * .33, (row - (rows - 1) / 2) * r * .36 + (n > 10 ? i > 9 ? r * .07 : -r * .07 : 0)]; });
  }
  scene(ctx, { cx: x, floor, h, w, tall }) {
    const r = Math.min(h * .46, w * .32), y = floor - r * (tall ? 1.15 : 1); oval(ctx, x, y + r * .2, r * 1.45, r * 1.02, '#8a94a8', 4); oval(ctx, x - r * 1.05, floor - r * .1, r * .5, r * .34, '#7c869b', 4); oval(ctx, x + r * 1.1, floor - r * .06, r * .42, r * .28, '#a3adc0', 4); oval(ctx, x, y, r * 1.12, r * .95, '#22345c', 5);
    this.mound(ctx);
    if (this.open > 0 || this.show) this.seats(r).forEach(([a, b], i) => glow(ctx, x + a + Math.sin(G.T * 2 + i) * 2, y + b - this.hop(i) * .5, r * (sum(this.task.groups) > 9 ? .085 : .11))); else { oval(ctx, x, y, r * .34, r * .22, PAPER, 3); dot(ctx, x, y, r * .13, INK); dot(ctx, x + r * .04, y - r * .04, r * .045, '#fff'); }
    if (this.happy && this.task.groups.length > 1) this.board(ctx, `${this.task.groups.join(' + ')} = ${this.total}`);
  }
}

/* ---------- Vogelbaum: Wie viele sind es jetzt? ---------- */
export class Birds extends Pick {
  constructor(...a) { super('birds', 'owl', ...a); this.events = []; let t = 1.5, n = this.task.start; for (const d of this.task.steps) { for (let i = 0; i < Math.abs(d); i++) { this.events.push({ t, dir: Math.sign(d), i: d > 0 ? n + i : n - 1 - i }); t += Math.abs(d) > 3 ? .34 : .5; } n += d; t += .7; } this.end = t + .3; this.tell(); }
  /** Erzählt noch einmal, was geschehen ist. */
  async tell() { this.time = 0; this.busy = true; const run = this.run = {}; sfx.leaf(); await this.wait(this.end * 1000); if (this.run === run && !this.happy) { this.busy = false; this.idle = 0; } }
  play(dt) { const a = this.time; this.time += dt; for (const e of this.events) if (a < e.t && this.time >= e.t) (e.dir > 0 ? sfx.hop : sfx.leaf)(); }
  scene(ctx, { cx: x, top, h, w, gy, s }) {
    const r = Math.min(h * .44, w * .42), y = top + r * 1.04, T = this.time, { start, steps, leaves } = this.task, seat = i => [x + (i % 5 - 2) * r * .4, y - r * .5 + Math.floor(i / 5) * r * .42], puffs = [[-.6, .15, .62], [.6, .15, .62], [0, -.3, .78], [0, .3, .7]];
    poly(ctx, '#a0744b', 4, [x - r * .14, y], [x + r * .14, y], [x + r * .2, gy + 6], [x - r * .2, gy + 6]); for (const [a, b, k] of puffs) oval(ctx, x + a * r, y + b * r, r * k, r * k * .84, '#58b368', 8); for (const [a, b, k] of puffs) oval(ctx, x + a * r, y + b * r, r * k, r * k * .84, '#58b368');
    for (let j = 0; j < 3; j++) { const e = r * (j === 1 ? 1 : .92), Y = y - r * .36 + j * r * .42; stroke(ctx, 6, '#8a5a3b', [x - e, Y], [x + e, Y]); }
    const k0 = r / 165, sit = new Map(Array.from({ length: start }, (_, i) => [i, 1])), fly = [], L = G.left - 40, R = G.W + 40;
    for (const e of this.events) { const k = clamp((T - e.t) / .55, 0, 1), [a, b] = seat(e.i); if (e.dir > 0) { if (k >= 1) sit.set(e.i, 1); else if (k) fly.push([lerp(L, a, ease(k)), lerp(top, b, ease(k)) - Math.sin(k * 3.1) * 20]); } else if (k) { sit.delete(e.i); if (k < 1) fly.push([lerp(a, R, ease(k)), lerp(b, top, ease(k))]); } }
    for (const i of sit.keys()) { const [a, b] = seat(i); spr(ctx, 'bird', a, b - this.hop(i) * .6, k0); }
    if (leaves && T > 1.2 && !this.show) { for (const [a, b, k] of puffs) oval(ctx, x + a * r, y + b * r, r * k * .96, r * k * .8, '#3f9a55'); for (let i = 0; i < 12; i++) oval(ctx, x + Math.sin(i * 2.4) * r * .8, y + Math.cos(i * 1.7) * r * .42, r * .1, r * .05, '#6fc27d'); num(ctx, '?', x, y, r * .6, PAPER); }
    for (const [a, b] of fly) spr(ctx, 'bird', a, b, k0, { rot: Math.sin(G.T * 20) * .08 });
    if (this.happy) this.board(ctx, [start, ...steps.flatMap(d => [d < 0 ? '−' : '+', Math.abs(d)]), '=', this.total].join(' '));
  }
}

/* ---------- Specht: mit den Ohren zählen ---------- */
export class Knock extends Pick {
  constructor(...a) { super('knock', 'owl', ...a); this.beats = []; let t = .9; for (const g of this.task.groups) { for (let i = 0; i < g; i++) { this.beats.push(t); t += this.level > 2 ? .42 : .55; } t += .9; } this.end = t - .5; this.beat = -9; this.tell(); }
  async tell() { this.time = 0; this.busy = true; const run = this.run = {}; await this.wait(this.end * 1000); if (this.run === run && !this.happy) { this.busy = false; this.idle = 0; } }
  play(dt) { const a = this.time; this.time += dt; for (const t of this.beats) if (a < t && this.time >= t) { sfx.drum(); this.beat = G.T; } }
  scene(ctx, { cx, top, floor, h, gy, w, tall }) {
    const s = Math.min(h / 250, w / (tall ? 420 : 330)), y = top + h * .5, x = cx + (tall ? -50 : 20) * s, k = clamp(1 - (G.T - this.beat) * 6, 0, 1), hx = x + 34 * s, hy = y - 62 * s; poly(ctx, '#a0744b', 5, [x + 24 * s, -10], [x + 112 * s, -10], [x + 130 * s, gy + 6], [x + 6 * s, gy + 6]); for (const [a, b] of [[58, -80], [84, -16], [60, 62]]) stroke(ctx, 4, '#7f5836', [x + a * s, y + b * s], [x + a * s, y + (b + 30) * s]);
    dot(ctx, hx + 8 * s, hy, 14 * s, '#5f3f26', 3); at(ctx, x - 30 * s + k * 20 * s, y + 10 * s, () => spr(ctx, 'bird', 0, 0, 2.3 * s), 1, k * .22); if (k > .2) for (const a of [-1, -.35, .35, 1]) stroke(ctx, 5 * s, '#ffd23f', [hx + 12 * s + Math.cos(a) * 24 * s, hy + Math.sin(a) * 24 * s], [hx + 12 * s + Math.cos(a) * 42 * s, hy + Math.sin(a) * 42 * s]);
    // Das Ohr-Zeichen lädt ein, noch einmal zu hören.
    if (!this.busy) at(ctx, x - 104 * s, y - 64 * s, () => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 14 + i * 13, -.7, .7); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); } }, s);
    if (this.show) { const n = this.total, g = Math.min(34 * s, (w - 10) / n); for (let i = 0; i < n; i++) dot(ctx, cx + (i - (n - 1) / 2) * g, floor - g * .6 - this.hop(i), g * .38, i < this.task.groups[0] ? '#ffd23f' : '#ff9ad0', 3); }
    if (this.happy && this.task.groups.length > 1) this.board(ctx, `${this.task.groups.join(' + ')} = ${this.total}`);
  }
}

/* ---------- Wippe: Wo liegt mehr? ---------- */
export const plank = (ctx, w, rot, line = 3) => { poly(ctx, '#8a5a3b', line, [-w * .16, w * .3], [0, 0], [w * .16, w * .3]); at(ctx, 0, 0, () => box(ctx, -w, -w * .06, 2 * w, w * .12, w * .05, '#ffd23f', line), 1, rot); };
export class More extends Pick {
  constructor(...a) { super('more', 'owl', ...a); this.rot = 0; if (this.task.before) { this.busy = true; this.wait(2800).then(() => { this.busy = false; this.idle = 0; }); } }
  get total() { return 0; }
  face(ctx, v, w, h) { const r = Math.min(w * .36, h * .62), a = v * .32; at(ctx, 0, -r * .1, () => { plank(ctx, r, a); for (const d of [-1, 1]) dot(ctx, Math.cos(a) * d * r * .75, Math.sin(a) * d * r * .75 - r * .24, r * .17, '#e8435a', 2.5); }); }
  play(dt) { const { left, right } = this.task; this.rot = lerp(this.rot, this.show ? Math.sign(sum(right) - sum(left)) * .2 : 0, 1 - Math.exp(-dt * 6)); }
  side(ctx, n, d, w) {
    const { before, wide } = this.task, T = this.clock, room = w * .84, t = before ? ease(clamp((T - 1.3) / .8, 0, 1)) : 1, far = lerp(.7, wide === d ? 1 : .7, t), k = Math.min(room / 230, 1.15 * this.L.s);
    for (let i = 0; i < n; i++) { const late = before && i >= before; if (late && T < 1.9) continue; const row = Math.floor(i / 5), m = Math.min(5, n - row * 5), fall = late ? (1 - ease(clamp((T - 1.9) / .5, 0, 1))) * 120 : 0; spr(ctx, 'apple', d * w * .52 + (i % 5 - (m - 1) / 2) * room / 5 * far, -w * .06 - 22 * k - row * 44 * k - fall, k * .86); }
  }
  scene(ctx, { cx, w: room, h, gy, floor, tall, s }) {
    const { left, right, sacks } = this.task, w = Math.min(room * .47, h * 1.08, 300 * s), y = (tall ? floor : gy) - w * .3; this.mound(ctx);
    at(ctx, cx, y, () => {
      plank(ctx, w, this.rot, 4); if (!this.show) for (const d of [-1, 1]) box(ctx, d * w * .86 - 8, w * .06, 16, w * .24, 4, '#8fa3b5', 3); ctx.rotate(this.rot); if (!sacks) { this.side(ctx, left[0], -1, w); this.side(ctx, right[0], 1, w); return; }
      const r = w * .2; for (const [list, d] of [[left, -1], [right, 1]]) list.forEach((n, i) => { const x = d * w * .5 + (i - (list.length - 1) / 2) * r * 2.05, Y = -w * .06 - r * .82; dot(ctx, x, Y, r * .9, '#d9a066', 4); box(ctx, x - r * .3, Y - r * 1.15, r * .6, r * .34, 5, '#e8435a', 2.5); num(ctx, n, x, Y + r * .05, r * .95); });
    });
    if (this.happy && this.level > 1) { const a = sum(left), b = sum(right); this.board(ctx, `${left.join(' + ')} ${a > b ? '>' : a < b ? '<' : '='} ${b}`); }
  }
}
