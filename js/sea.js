// Unterwasserstation: Das U-Boot liegt im Meer bei der Heimatinsel und taucht mit jedem Kind. Unten schwimmt der Fuchs, hilft an zwei Teilen und trifft den Kraken.
import { drawFox, num, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, ease, go, lerp, size } from './core.js';
import { air } from './obstacles.js';
import { Station, running } from './station.js';

const TAU = Math.PI * 2, INK = '#24405a', FISH = ['#ff914d', '#ffd23f', '#ff7fa8', '#7ed957', '#b06be0'];
/** Teile der Station und die Aufgabe, die dort zu Hause ist, und ihre Gruppe aus js/next.js. */
export const PARTS = { door: ['gate', 'lock'], crane: ['lift', 'crane'] };
/** Läuft das Teil gerade? */
export const works = (P, k) => running(P, P.sea, k);

/** Das U-Boot, auf Wunsch mit dem Fuchs im großen Fenster. */
export function submarine(ctx, x, y, s, seat = true, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); spr(ctx, 'sub', 0, 0, 1);
  if (seat) { ctx.beginPath(); ctx.arc(34, -10, 21, 0, TAU); ctx.clip(); drawFox(ctx, G.P.look, 'joy', 34, 26, .36); } ctx.restore();
}
/** Ein Fisch, der nach rechts (f = 1) oder links schwimmt. */
function fish(ctx, x, y, s, col, f) {
  const w = Math.sin(G.T * 9 + x * .02) * 5; ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-37, -13 + w); ctx.lineTo(-37, 13 + w); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 25, 16, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(12, -4, 5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(13, -4, 2.6, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
}
/** Lichtstrahlen von oben. */
function rays(ctx, alpha) { const { W, H, T } = G, g = ctx.createLinearGradient(0, 0, 0, H * .8); g.addColorStop(0, `rgba(255,255,255,${alpha * 1.5})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; for (let i = 0; i < 5; i++) { const x = W * (.05 + i * .23) + Math.sin(T * .3 + i) * 24, w = W * (.05 + i % 2 * .03); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2.2 - W * .12, H * .8); ctx.lineTo(x - W * .16, H * .8); ctx.fill(); } }

/* ---------- Tauchfahrt ---------- */
const DEPTH = 5;
/** Tauchfahrt hinunter, vorbei an den Tiefen 1 bis 5, oder mit down = false zurück nach oben und rückwärts gezählt. `make` erzeugt die nächste Szene. */
export class Dive extends Scene {
  constructor(down, make) { super(); this.sinks = down; this.make = make; this.t = 0; this.end = down ? 5.4 : 3.6; this.mark = down ? 0 : DEPTH + 1; }
  onDown() { if (this.t > .8) this.t = this.end; }
  /** Tauchtiefe von 0 (oben) bis 1. */
  depth() { const q = ease(clamp((this.t - .5) / (this.end - 1), 0, 1)); return this.sinks ? q : 1 - q; }
  update(dt) {
    if (G.wipe && this.t === 0) return; const was = this.t; this.t += dt; if (was < .5 && this.t >= .5) { sfx.splash(); burst(G.W / 2, G.H * .44, 24, { cols: ['#fff', '#bfeaf5'], v: 280 }); }
    const n = Math.floor(this.depth() * (DEPTH + .5)); if (n !== this.mark && n >= 1 && n <= DEPTH && this.t < this.end) { this.mark = n; sfx.count(n - 1); }
    if (this.t > this.end && !this.gone) { this.gone = true; go(this.make); }
  }
  draw(ctx) {
    const { W, H, T } = G, s = size() * 1.35, k = this.depth(), mix = (a, b, v) => `rgb(${a.map((c, i) => Math.round(lerp(c, b[i], v))).join()})`, step = H * .62, top = H * .5 - k * (DEPTH + .5) * step;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix([90, 200, 222], [18, 92, 146], k)); g.addColorStop(1, mix([48, 150, 196], [12, 58, 108], k)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); rays(ctx, .09 * (1 - k * .7));
    if (top > 0) { const h = ctx.createLinearGradient(0, 0, 0, top); h.addColorStop(0, '#6fc8f2'); h.addColorStop(1, '#d8f0ea'); ctx.fillStyle = h; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); for (let x = W; x >= -20; x -= 20) ctx.lineTo(x, top + Math.sin(x * .02 + T * 2) * 6); ctx.fill(); spr(ctx, 'cloud', W * .24, top - H * .3, 1.2 * s); spr(ctx, 'cloud', W * .8, top - H * .4, s); }
    air(ctx);
    for (let i = 0; i < 9; i++) { const y = top + (i + .75) * step * .6, f = i % 2 ? 1 : -1, x = ((T * (34 + i * 5) * f + i * 190) % (W + 160) + W + 160) % (W + 160) - 80; if (y > top + 30 && y < H + 40) fish(ctx, x, y, (.8 + i % 3 * .25) * size(), FISH[i % 5], f); }
    // Tiefenmarken an einem Seil, an dem das U-Boot vorbeifährt.
    const rx = W * (H > W ? .84 : .74); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(rx, Math.max(0, top)); ctx.lineTo(rx, H); ctx.stroke();
    for (let n = 1; n <= DEPTH; n++) { const y = top + n * step, on = this.mark === n, r = (on ? 40 : 31) * size(); if (y < -60 || y > H + 60) continue; ctx.beginPath(); ctx.arc(rx, y, r, 0, TAU); ctx.fillStyle = on ? '#ffe27a' : '#fffaf0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff914d'; ctx.stroke(); num(ctx, n, rx, y, r * 1.15); }
    submarine(ctx, W * .44, H * .5 + Math.sin(T * 2) * 5, s, true, (this.sinks ? .12 : -.12) * Math.sin(clamp(this.t / this.end, 0, 1) * Math.PI));
  }
}

/* ---------- Station am Meeresgrund ---------- */
export class Sea extends Station {
  constructor(home, sign, from) {
    super({
      mem: 'sea', pal: 'octopus', parts: PARTS, sites: ['bed', 'pond', 'tower'], look: { bank: '#b98a52', water: '#0f4a80' }, ship: 'sub', Trip: Dive, left: ['octopus', 'crane'], high: { door: 168, crane: 196 },
      tall: { sub: [.22, .89], octopus: [.76, .9], door: [.26, .56], crane: [.77, .59], hub: [.5, .73], bed: [.16, .73], pond: [.5, .93], tower: [.52, .57] },
      wide: { sub: [.13, .9], door: [.32, .62], hub: [.5, .8], octopus: [.67, .93], crane: [.86, .8], bed: [.33, .88], pond: [.14, .58], tower: [.62, .6] },
    }, home, sign, from);
    this.school = Array.from({ length: 6 }, (_, i) => ({ x: Math.random(), y: .13 + i * .055, f: i % 2 ? 1 : -1, v: .035 + i % 3 * .014, c: FISH[i % 5], s: .85 + i % 3 * .2, dash: 0 })); this.shell = 0;
  }
  clam() { const { W, H } = G; return H > W ? { x: W * .87, y: H * .76 } : { x: W * .53, y: H * .97 }; }
  /** Fische flitzen davon, die Muschel zeigt kurz ihre Perle. */
  toy(x, y) {
    const s = size(), q = this.school.find(q => Math.hypot(q.x * G.W - x, q.y * G.H - y) < 38 * s + 6); if (q) { q.dash = 1; sfx.pet(); burst(x, y, 9, { cols: ['#fff', '#bfeaf5'], v: 150, g: -90, life: .8 }); return true; }
    const c = this.clam(); if (Math.hypot(c.x - x, c.y - 22 * s - y) < 40 * s) { this.shell = 2.4; sfx.ding(); burst(c.x, c.y - 30 * s, 12, { key: 'spark', s: .5, v: 170, g: 0 }); return true; } return false;
  }
  drift(dt) { this.shell = Math.max(0, this.shell - dt); for (const q of this.school) { q.dash = Math.max(0, q.dash - dt); q.x += q.f * q.v * (1 + q.dash * 9) * dt; if (q.x > 1.12) q.x = -.12; if (q.x < -.12) q.x = 1.12; } }
  draw(ctx) {
    const { W, H, T, P } = G, s = size(), all = Object.keys(PARTS).every(k => this.works(k)), tall = H > W, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, all ? '#2a93c4' : '#1c7bb0'); g.addColorStop(1, '#0f4a80'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); rays(ctx, all ? .1 : .06);
    // Läuft alles, schaut im Hintergrund der Wal vorbei.
    if (all) this.whale(ctx, W * 1.25 - (T * 26 + W * .7) % (W * 1.7), H * (tall ? .33 : .3), 1.25 * s);
    const floor = H * (tall ? .5 : .56); for (const [o, c] of [[-26, '#2a6d92'], [0, '#e3c88f'], [60, '#f0d9a0']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, floor + o * s + Math.sin(x * .011 + o) * 13 * s); ctx.lineTo(W + 20, H); ctx.fill(); }
    for (const [k, x, y, z] of [['weed', .04, .1, 1.1], ['coral', .95, .08, .95], ['weed', .57, .03, .9], ['coral', .08, .36, .8], ['weed', .97, .42, .9]]) spr(ctx, k, W * x, floor + (H - floor) * y + 24 * s, z * s, { rot: k === 'weed' ? Math.sin(T * 1.2 + x * 9) * .07 : 0 });
    for (const q of this.school) fish(ctx, q.x * W, q.y * H + Math.sin(T * 1.6 + q.y * 40) * 7, q.s * s, q.c, q.f);
    const hub = this.at('hub'), hy = hub.y - 24 * s; for (const [w, col] of [[30, '#3b7f9e'], [20, '#d6f1f7']]) { ctx.strokeStyle = col; ctx.lineWidth = w * s; ctx.lineCap = 'round'; for (const k of this.spots.filter(k => !this.cfg.sites.includes(k))) { const p = this.at(k); ctx.beginPath(); ctx.moveTo(hub.x, hy); ctx.lineTo(p.x, p.y + 4 * s); ctx.stroke(); } }
    for (const k of this.spots.filter(k => !this.cfg.sites.includes(k))) { const p = this.at(k); ctx.beginPath(); ctx.ellipse(p.x, p.y + 9 * s, 66 * s, 19 * s, 0, 0, TAU); ctx.fillStyle = '#3b7f9e'; ctx.fill(); ctx.beginPath(); ctx.ellipse(p.x, p.y + 3 * s, 66 * s, 18 * s, 0, 0, TAU); ctx.fillStyle = '#e4f6fa'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    this.sites_(ctx); this.dome(ctx, hub, all); this.door(ctx); this.crane(ctx); const b = this.at('sub'); submarine(ctx, b.x, b.y - 32 * s + Math.sin(T * 1.5) * 3 * s, .78 * s, false); this.muschel(ctx);
    const o = this.at('octopus'), hop = this.joy ? Math.abs(Math.sin(T * 8)) * 16 * s : 0; spr(ctx, `octopus-${this.joy ? 'joy' : 'smile'}`, o.x, o.y - hop, .78 * s, { sy: 1 + Math.sin(T * 2.2) * .03 }); air(ctx); this.bubbles_(ctx);
    // Taucherhelm aus Messing mit rundem Glas, dazu kleine Blasen.
    this.floating(ctx, s => {
      drawFox(ctx, P.look, this.mood, 0, 60 * s, .68 * s, { flip: this.f.face }); ctx.beginPath(); ctx.arc(0, -6 * s, 47 * s, 0, TAU); ctx.fillStyle = 'rgba(190,240,255,.2)'; ctx.fill(); ctx.lineWidth = 7 * s; ctx.strokeStyle = '#e0a23a'; ctx.stroke(); for (const a of [.5, 1.2, 1.95, 2.65]) { ctx.beginPath(); ctx.arc(Math.cos(a) * 47 * s, -6 * s + Math.sin(a) * 47 * s, 4 * s, 0, TAU); ctx.fillStyle = '#fff4dc'; ctx.fill(); } ctx.lineWidth = 4 * s; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(0, -6 * s, 36 * s, -2.6, -1.9); ctx.stroke();
      for (let i = 0; i < 3; i++) { const q = (T * .6 + i / 3) % 1; ctx.beginPath(); ctx.arc((24 + Math.sin(q * 9 + i) * 6) * s, (-52 - q * 60) * s, (3 + i * 1.6) * s, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,255,255,${.8 * (1 - q)})`; ctx.stroke(); }
    });
    this.point(ctx);
  }
  /** Große Glaskuppel in der Mitte. Ist alles repariert, brennt innen Licht. */
  dome(ctx, p, on) {
    const s = size(), r = 74 * s, y = p.y - 8 * s; ctx.beginPath(); ctx.arc(p.x, y, r, Math.PI, 0); ctx.closePath(); ctx.fillStyle = on ? 'rgba(255,232,140,.92)' : 'rgba(150,205,225,.85)'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = on ? '#7ed957' : '#5f9a86'; ctx.beginPath(); ctx.ellipse(p.x, y + 6 * s, r * .9, 20 * s, 0, 0, TAU); ctx.fill(); spr(ctx, 'tree', p.x - 26 * s, y - 2 * s, .36 * s); spr(ctx, 'fl0', p.x + 6 * s, y - 2 * s, .8 * s); spr(ctx, 'fl1', p.x + 34 * s, y - 2 * s, .9 * s); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(p.x, y, r, Math.PI, 0); ctx.closePath(); ctx.stroke(); ctx.lineWidth = 6 * s; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(p.x, y, r * .8, -2.75, -2.05); ctx.stroke(); rr(ctx, p.x - r - 8 * s, y - 4 * s, 2 * r + 16 * s, 18 * s, 8 * s); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(p.x + (i - 3) * 22 * s, y + 5 * s, 4.5 * s, 0, TAU); ctx.fillStyle = on && Math.floor(G.T * 4 + i) % 3 ? ['#ff6b5e', '#3f8efc', '#fff'][i % 3] : '#b98a2e'; ctx.fill(); }
  }
  /** Schleuse: Ist sie kaputt, klemmt das Tor, sonst dreht sich das Rad und Licht scheint heraus. */
  door(ctx) {
    const p = this.at('door'), s = size(), on = this.works('door'), y = p.y - 50 * s, T = G.T; rr(ctx, p.x - 56 * s, y - 56 * s, 112 * s, 108 * s, 30 * s); ctx.fillStyle = '#e4f6fa'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x, y, 41 * s, 0, TAU); ctx.fillStyle = on ? '#ffe27a' : '#6d8ea3'; ctx.fill(); ctx.stroke();
    if (on) { spr(ctx, 'fl0', p.x, y + 26 * s, 1.5 * s); } else { ctx.beginPath(); ctx.moveTo(p.x, y - 41 * s); ctx.lineTo(p.x, y + 41 * s); ctx.stroke(); }
    ctx.save(); ctx.translate(on ? p.x + 40 * s : p.x, on ? y + 34 * s : y); ctx.rotate(on ? T : .3 + Math.sin(T * 9) * .04); ctx.lineWidth = 6 * s; ctx.strokeStyle = '#ff6b5e'; const r = (on ? 14 : 21) * s; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); ctx.restore();
  }
  /** Aufzug für Schätze: Ist er kaputt, liegt der Korb unten schief, sonst fährt er auf und ab. */
  crane(ctx) {
    const p = this.at('crane'), s = size(), on = this.works('crane'), T = G.T, top = p.y - 142 * s, k = on ? .5 + Math.sin(T * 1.1) * .5 : 0, y = p.y - (8 + k * 62) * s; ctx.lineCap = 'round'; for (const d of [-44, 44]) { ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(p.x + d * s, p.y); ctx.lineTo(p.x + d * s, top); ctx.stroke(); } rr(ctx, p.x - 56 * s, top - 10 * s, 112 * s, 18 * s, 8 * s); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 3.5; ctx.beginPath(); if (on) { ctx.moveTo(p.x, top + 8 * s); ctx.lineTo(p.x, y - 44 * s); } else { ctx.moveTo(p.x, top + 8 * s); ctx.quadraticCurveTo(p.x + 14 * s, top + 24 * s, p.x + 2 * s, top + 38 * s); } ctx.stroke(); ctx.beginPath(); ctx.arc(p.x, top, 10 * s, 0, TAU); ctx.fillStyle = on ? '#7ed957' : '#ff6b5e'; ctx.fill(); ctx.stroke(); spr(ctx, 'basket', p.x, y, .62 * s, { rot: on ? 0 : .2 }); if (on) spr(ctx, 'pearl', p.x, y - 24 * s, .3 * s);
  }
  muschel(ctx) { const c = this.clam(), s = size() * .5, o = clamp(this.shell * 3, 0, 1); if (o) spr(ctx, 'pearl', c.x, c.y, s * (.9 + o * .1)); else { ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(-40, -76, 0, -78); ctx.quadraticCurveTo(40, -76, 60, -30); ctx.quadraticCurveTo(50, 0, 0, 0); ctx.quadraticCurveTo(-50, 0, -60, -30); ctx.fillStyle = '#ff9ec4'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(0, -12, 60, -30); ctx.stroke(); ctx.restore(); } }
  whale(ctx, x, y, s) { ctx.save(); ctx.globalAlpha = .55; ctx.translate(x, y + Math.sin(G.T * .7) * 10); ctx.scale(-s, s); ctx.fillStyle = '#2b5f95'; ctx.beginPath(); ctx.moveTo(120, 4); ctx.quadraticCurveTo(108, -52, 30, -52); ctx.quadraticCurveTo(-60, -50, -104, -8); ctx.lineTo(-146, -40); ctx.quadraticCurveTo(-142, -6, -122, 6); ctx.quadraticCurveTo(-142, 22, -140, 44); ctx.lineTo(-96, 14); ctx.quadraticCurveTo(-30, 50, 40, 46); ctx.quadraticCurveTo(112, 44, 120, 4); ctx.fill(); ctx.fillStyle = '#cfe6f2'; ctx.beginPath(); ctx.moveTo(118, 12); ctx.quadraticCurveTo(60, 22, -20, 34); ctx.quadraticCurveTo(50, 54, 96, 34); ctx.fill(); ctx.fillStyle = '#12304f'; ctx.beginPath(); ctx.arc(80, -8, 5, 0, TAU); ctx.fill(); ctx.restore(); }
}
