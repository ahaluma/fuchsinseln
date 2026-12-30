// Gemeinsames Gerüst: Bildschirm, Szenen, Knöpfe, Funken, Geschenke.
import { FLEET } from './fleet.js';
import { drawFox, item, loadFox, loadItem, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { FULL, NICE, WEAR, giftDue, pick, quality } from './gifts.js';
import { LUX } from './lux.js';
import { TEN, constellation, stars } from './stars.js';
import { save } from './store.js';

export const G = { W: 0, H: 0, T: 0, top: 0, bottom: 0, left: 0, right: 0, scene: null, P: null, wipe: null };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
export const near = (o, tx, ty, dt, k = 14) => { const q = 1 - Math.exp(-dt * k); o.x += (tx - o.x) * q; o.y += (ty - o.y) * q; };
export const size = () => clamp(Math.min(G.W, G.H) / 520, .6, 1.5);

let parts = [];
export function burst(x, y, n = 18, { cols = ['#ffd23f', '#ff8fb1', '#7ed957', '#6fc8f2', '#c99cff'], v = 260, g = 420, key, s = 1, life = 1 } = {}) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, q = v * (.4 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .5, g, c: cols[i % cols.length], key, s: s * (.7 + Math.random() * .6), t: 0, life: life * (.7 + Math.random() * .6), r: Math.random() * 6 }); }
}
export function drawParts(ctx, dt) {
  parts = parts.filter(p => (p.t += dt) < p.life);
  for (const p of parts) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const a = clamp((1 - p.t / p.life) * 2, 0, 1);
    if (p.key) spr(ctx, p.key, p.x, p.y, p.s, { rot: p.r + p.t * 2, alpha: a });
    else { ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5 * p.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }
}

export class Scene {
  constructor() { this.timers = []; this.idle = 0; this.gift = null; }
  /** Wartet in Spielzeit. Nach einem Szenenwechsel geht es nicht mehr weiter. */
  wait(ms) { return new Promise(r => this.timers.push({ t: G.T + ms / 1000, r })); }
  tick(dt) {
    this.idle += dt;
    const due = this.timers.filter(t => t.t <= G.T); this.timers = this.timers.filter(t => t.t > G.T); due.forEach(t => t.r());
    this.update?.(dt);
  }
  btnR() { return clamp(Math.min(G.W, G.H) * .072, 28, 44); }
  buttons() { return []; }
  corner(key, act, right = false) { const r = this.btnR(); return { key, act, r, x: right ? G.W - G.right - r - 12 : G.left + r + 12, y: G.top + r + 12 }; }
  drawButtons(ctx) { for (const b of this.buttons()) spr(ctx, b.key, b.x, b.y, b.r / 45 * (this.pressed === b.key ? .9 : 1)); }
  onDown(x, y) {
    this.idle = 0;
    if (this.gift) { if (this.gift.t > .7) this.gift.end(); return; }
    const b = this.buttons().find(b => Math.hypot(x - b.x, y - b.y) < b.r + 8);
    if (b) { this.pressed = b.key; this.pressedBtn = b; sfx.tap(); return; }
    this.down?.(x, y);
  }
  onMove(x, y) { this.idle = 0; if (!this.pressedBtn) this.move?.(x, y); }
  onUp(x, y) {
    const b = this.pressedBtn; this.pressed = this.pressedBtn = null;
    if (b) { if (Math.hypot(x - b.x, y - b.y) < b.r + 24) b.act(); return; }
    this.up?.(x, y);
  }
  /** Zeigt das Geschenk groß, bis das Kind tippt oder kurze Zeit vergeht. Mit `n` Sternen erscheint darunter die Zehnerreihe, `ten` zeigt nur die Zehnerreihe, `sky` das volle Sternbild. Statt eines Namens geht auch das Ergebnis von `giveItem`. */
  reveal(what, n = 0) {
    return new Promise(res => {
      const got = typeof what === 'string' ? { key: what } : what, step = got.grown === NICE || got.grown === FULL;
      if (got.key !== 'ten') sfx.gift(); const g = this.gift = { ...got, step, n, t: got.rare ? -1.3 : 0, end: () => { if (this.gift === g) { this.gift = null; res(); } } };
      this.wait(got.rare || step ? 4600 : got.key === 'ten' ? 2000 : 3200).then(g.end);
    });
  }
  /** Zehnerfeld mit den Sternen des angefangenen Sternbilds, der neue fliegt hinein. */
  drawTen(ctx, g, cx, y, s) {
    const have = (g.n - 1) % TEN + 1, d = 40 * s; rr(ctx, cx - d * 2.75, y, d * 5.5, d * 2.4, d * .5); ctx.fillStyle = 'rgba(27,36,80,.9)'; ctx.fill();
    for (let i = 0; i < TEN; i++) {
      const x = cx + (i % 5 - 2) * d, Y = y + d * (.7 + Math.floor(i / 5)), q = i === have - 1 ? clamp((g.t - .5) * 2.2, 0, 1) : 1; ctx.beginPath(); ctx.arc(x, Y, d * .3, 0, 7); ctx.fillStyle = 'rgba(200,212,255,.2)'; ctx.fill();
      if (giftDue(i + 1) && !(i < have && q === 1)) spr(ctx, 'gift', x, Y + d * .32, s * .36);
      if (i < have && q) { const e = ease(q); spr(ctx, 'spark', x, Y - (1 - e) * 200 * s, s * (1 + (1 - e) * 2.5), { rot: (1 - e) * 5 }); }
    }
    if (!g.ding && g.t > .95) { g.ding = true; sfx.count(have - 1); }
  }
  /** Zehnerfeld eines Gegenstands: ein Kästchen für jedes Mal, das er verdient wurde. */
  drawGrown(ctx, g, cx, y, s) {
    const d = 40 * s; rr(ctx, cx - d * 2.75, y, d * 5.5, d * 2.4, d * .5); ctx.fillStyle = '#fffaf0'; ctx.fill();
    for (let i = 0; i < FULL; i++) {
      const x = cx + (i % 5 - 2) * d, Y = y + d * (.7 + Math.floor(i / 5)), q = i < g.grown - 1 ? 1 : i === g.grown - 1 ? ease(clamp((g.t - .5) * 2.2, 0, 1)) : 0; rr(ctx, x - d * .4, Y - d * .4, d * .8, d * .8, d * .2); ctx.fillStyle = '#efe6d6'; ctx.fill();
      if (q) { const r = d * .4 * (1 + (1 - q) * 2); rr(ctx, x - r, Y - r - (1 - q) * 160 * s, r * 2, r * 2, r * .5); ctx.fillStyle = i < NICE ? '#ff914d' : '#3fae69'; ctx.fill(); }
    }
    if (!g.dong && g.t > .95) { g.dong = true; sfx.count(g.grown - 1); }
  }
  drawGift(ctx, dt) {
    const g = this.gift; if (!g) return; g.t += dt;
    const { W, H } = G, cx = W / 2, cy = H / 2, k = clamp(g.t * 2.5, 0, 1), s = size();
    ctx.fillStyle = `rgba(18,50,80,${.55 * clamp((g.t + (g.rare ? 1.3 : 0)) * 2.5, 0, 1)})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.t * .35); ctx.fillStyle = 'rgba(255,240,160,.22)';
    for (let i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-W * .12, -Math.max(W, H)); ctx.lineTo(W * .12, -Math.max(W, H)); ctx.fill(); } ctx.restore();
    if (g.t < 0) { const j = 1.3 + g.t, q = clamp(j * 4, 0, 1); spr(ctx, 'giftGold', cx, cy + 90 * s, 2 * s * q * (1 + j * .12), { rot: Math.sin(j * 26) * .07 * j }); g.wrapped = true; return; }
    if (g.wrapped) { g.wrapped = false; sfx.win(); burst(cx, cy, 34, { cols: ['#ffd23f', '#fff7d0', '#ff914d'], v: 420 }); }
    if (g.step && !g.done && g.t > 1.3) { g.done = true; g.at = g.t; sfx.win(); burst(cx, cy, 30, { v: 380 }); }
    const pop = 1 + Math.sin(Math.min(g.t * 5, Math.PI)) * .25, wob = Math.sin(g.t * 3) * .05;
    if (g.key === 'ten') { this.drawTen(ctx, g, cx, cy - 48 * s * 1.5, s * 1.5); return; }
    if (g.key === 'sky') { constellation(ctx, g.n / TEN - 1, cx, cy, 2.6 * s * k * pop, TEN, { T: G.T }); return; }
    if (g.grown) this.drawGrown(ctx, g, cx - (g.n ? 116 * s : 0), cy + 118 * s, s); if (g.n) this.drawTen(ctx, g, cx + (g.grown ? 116 * s : 0), cy + 118 * s, s);
    if (WEAR[g.key]) drawFox(ctx, G.P.look, 'joy', cx, cy + 90 * s, 1.5 * s * k * pop, { rot: wob });
    else {
      // Beim 5. und 10. Mal wird der Gegenstand vor den Augen des Kindes schöner.
      const q = g.grown ? quality(g.step && !g.done ? g.grown - 1 : g.grown) : 0, up = g.done ? 1 + Math.sin(Math.min((g.t - g.at) * 5, Math.PI)) * .18 : 1;
      const fit = FLEET[g.key] ? Math.min(2, (G.W - 30) / 1.25 / FLEET[g.key][0] / s) : 2; // breite Fahrzeuge passen ganz ins Bild
      item(ctx, g.key, q, cx, cy + 90 * s, (q ? 1.35 : fit) * s * k * pop * up, { rot: q ? wob * .5 : wob });
    }
  }
}

/** Nach einer gelösten Aufgabe gibt es nur bei jedem fünften Stern ein Geschenk, sonst null. Ein festes Geschenk `key`, etwa das Andenken eines neuen Freundes, gibt es immer. */
export async function earn(key) { return key && !G.P.bag[key] || giftDue(stars(G.P)) ? giveItem(key) : null; }
/** Zeigt nach einer gelösten Aufgabe den neuen Stern, dazu das Geschenk, falls es eins gab, und bei jedem zehnten danach das Sternbild. */
export async function reward(scene, got) { const n = stars(G.P); await scene.reveal(got || 'ten', n); if (n % TEN === 0) await scene.reveal('sky', n); }

/** Gibt dem Kind ein Geschenk: `key` allein, mit `rare` aus dem goldenen Paket oder mit `grown`, wenn etwas Vorhandenes gewachsen ist. */
export async function giveItem(key) {
  const P = G.P, got = key && !P.bag[key] ? { key } : pick(P, Object.keys(LUX)); if (key === got.key) P.bag[key] = 1;
  if (WEAR[got.key]) { P.look[WEAR[got.key]] = got.key; await loadFox(P.look); }
  if (got.grown) await loadItem(got.key, quality(got.grown));
  save(); return got;
}

/** Wechselt die Szene mit einer runden Blende. */
export function go(make, x = G.W / 2, y = G.H / 2) {
  if (G.wipe) return;
  G.wipe = { t: 0, x, y, make };
}
export function drawWipe(ctx, dt) {
  const w = G.wipe; if (!w) return; w.t += dt;
  const D = .38, R = Math.hypot(G.W, G.H); let k;
  if (w.t < D) k = 1 - w.t / D;
  else { if (w.make) { G.scene = w.make(); w.make = null; parts = []; w.x = G.W / 2; w.y = G.H / 2; w.t = D; } k = (w.t - D) / D; if (k >= 1) { G.wipe = null; return; } }
  ctx.fillStyle = '#17607f'; ctx.beginPath(); ctx.rect(0, 0, G.W, G.H); ctx.arc(w.x, w.y, Math.max(0, R * ease(k)), 0, Math.PI * 2, true); ctx.fill('evenodd');
}
