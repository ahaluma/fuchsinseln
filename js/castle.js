// Im Steinschloss: drei Räume nebeneinander, durch die der Fuchs läuft. Quellsaal, Thronsaal und Wintergarten.
import { drawFox, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, go } from './core.js';
import { doneAt, kindAt, moved } from './next.js';
import { QUIET, running } from './station.js';
import { save } from './store.js';
import { play } from './tasks.js';
import { total } from './friends.js';

const TAU = Math.PI * 2, INK = '#24405a', WIDE = 2260;
/** Teile, die ab und zu Hilfe brauchen, und die Aufgabe, die dort zu Hause ist. Welche gerade wartet, entscheidet js/next.js. */
export const PARTS = { spring: 'lift', lamp: 'pattern', chime: 'drum' };
/** Mitte x, Breite und Höhe zum Antippen, und wo der Fuchs davor steht. */
const SPOTS = { door: [130, 90, 240, 130], spring: [500, 120, 260, 345], knight0: [285, 45, 220, 240], lamp: [930, 90, 250, 1035], throne: [1210, 110, 310, 1210], knight1: [1420, 45, 220, 1370], chime: [1790, 125, 220, 1640], hoard: [2090, 70, 130, 1990] };
const PILLARS = [720, 1530], WINDOWS = [1700, 1895, 2090], NOTES = [[-72, 96], [-36, 82], [0, 70], [36, 58], [72, 46]];
const stone = (() => { let s = 7; const r = () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296; return Array.from({ length: 150 }, () => [r() * WIDE, r(), 34 + r() * 46, 18 + r() * 16, r()]); })();

export class Castle extends Scene {
  /** `home` erzeugt die Inselwelt, `sign` zeichnet das Zeichen einer Aufgabe, `from` ist die Stelle, an der der Fuchs gerade war. */
  constructor(home, sign, from = 'door') { super(); moved(G.P, 'castle'); this.home = home; this.sign = sign; this.f = { x: SPOTS[from][3], face: 1, walk: 0 }; this.mood = 'smile'; this.still = 0; this.t = {}; this.cam = null; this.flies = [0, 1, 2, 3].map(i => ({ q: i * 1.7 })); if (!this.mem.seen) { this.mem.seen = 1; save(); } }
  get mem() { return G.P.castle; }
  task(k) { return kindAt(G.P, { id: k, place: 'castle', by: PARTS[k] }); }
  works(k) { return running(G.P, this.mem, k); }
  buttons() { return [this.corner('bHome', () => this.leave())]; }
  leave() { if (this.gone) return; this.gone = true; save(); go(this.home, this.X(this.f.x), this.floor() - 40); }
  /** Maßstab, Boden und Umrechnung auf den Bildschirm. */
  zoom() { return clamp(Math.min(G.H / 560, G.W / 400), .55, 1.7); }
  floor() { return G.H - G.bottom - Math.min(G.H * .2, 150 * this.zoom()); }
  X(x) { return G.W / 2 + (x - this.cam) * this.zoom(); }
  aim() { const half = G.W / 2 / this.zoom(); return half * 2 >= WIDE ? WIDE / 2 : clamp(this.f.x, half, WIDE - half); }
  down(px, py) {
    if (this.gone) return; const z = this.zoom(), x = this.cam + (px - G.W / 2) / z, y = (py - this.floor()) / z;
    if (Math.abs(x - this.f.x) < 42 && y < 6 && y > -115 && this.to === undefined) { this.hop = G.T; sfx.hop(); this.sit = false; return; }
    const k = Object.keys(SPOTS).filter(k => Math.abs(SPOTS[k][0] - x) < SPOTS[k][1] && y < 30 && y > -SPOTS[k][2]).sort((a, b) => Math.abs(SPOTS[a][0] - x) - Math.abs(SPOTS[b][0] - x))[0];
    this.sit = false; sfx.tap(); if (!k && y < -110) { const w = this.flies.find(f => f.x && Math.hypot(f.x - x, f.y - y) < 45); if (w) { w.q += 3; sfx.pet(); burst(px, py, 6, { key: 'heart', s: .4, v: 110, g: -40 }); return; } }
    this.to = clamp(k ? SPOTS[k][3] : x, 70, WIDE - 70); this.then = k ? () => this.use(k) : null;
  }
  use(k) {
    const P = G.P, x = this.X(SPOTS[k][0]), y = this.floor(), z = this.zoom();
    if (k === 'door') return this.leave(); this.f.face = SPOTS[k][0] < this.f.x ? -1 : 1;
    if (k in PARTS && !this.works(k)) { const kind = this.task(k), back = r => () => { const w = new Castle(this.home, this.sign, k); if (r) w.cheer(k); return w; }; return go(() => play(kind, 'castle', r => go(back(r)), () => { this.mem[k] = total(P); doneAt(P, k); }), x, y - 90 * z); }
    this.t[k] = G.T; if (k === 'throne') { this.sit = true; this.mood = 'joy'; sfx.win(); burst(x, y - 220 * z, 16, { cols: ['#ffe27a', '#f7c53a', '#dfe8f0'], v: 200, g: 120 }); this.wait(1600).then(() => { this.mood = 'smile'; }); }
    else if (k === 'hoard') { this.open = !this.open; if (this.open) { sfx.gift(); burst(x, y - 70 * z, 14, { cols: ['#ffd23f', '#dfe8f0', '#c99cff'], v: 240 }); } else sfx.tap(); }
    else if (k === 'chime') NOTES.forEach((_, i) => this.wait(i * 170).then(() => sfx.count(i * 2)));
    else if (k === 'spring') { sfx.splash(); burst(x, y - 60 * z, 14, { cols: ['#d9f6ff', '#58bfe0', '#fff'], v: 220 }); }
    else if (k === 'lamp') { sfx.ding(); burst(x, y - 230 * z, 12, { cols: ['#e6dcff', '#a98bf0', '#fff3b8'], v: 200 }); } else sfx.hop();
  }
  cheer(k) { this.mood = 'joy'; this.t[k] = G.T; sfx.pet(); this.wait(1700).then(() => { this.mood = 'smile'; }); this.party = k; }
  update(dt) {
    const f = this.f; if (this.to !== undefined && !G.wipe) { const d = this.to - f.x, v = 330 * dt; if (Math.abs(d) <= v) { f.x = this.to; this.to = undefined; const t = this.then; this.then = null; t?.(); } else { f.face = Math.sign(d); f.x += f.face * v; f.walk += v; } }
    const a = this.aim(); this.cam = this.cam === null || this.W !== G.W ? a : this.cam + (a - this.cam) * (1 - Math.exp(-dt * 5)); this.W = G.W;
    if (this.party && !G.wipe) { burst(this.X(SPOTS[this.party][0]), this.floor() - 130 * this.zoom(), 18, { cols: ['#ffe27a', '#dfe8f0', '#ff9ec0', '#7cc767'], v: 260 }); this.party = null; }
    for (const [i, w] of this.flies.entries()) { w.q += dt * (.35 + i * .06); w.x = 1840 + Math.sin(w.q * 1.3 + i * 2) * (170 + i * 30); w.y = -150 - i * 22 + Math.sin(w.q * 2.7 + i) * 45; }
    // Läuft alles, braucht nach einer Weile wieder etwas Hilfe.
    if (this.to !== undefined || G.wipe || this.gone || Object.keys(PARTS).some(k => !this.works(k))) { this.still = 0; return; } if ((this.still += dt) < QUIET) return;
    this.still = 0; const k = Object.keys(PARTS).sort((a, b) => this.mem[a] - this.mem[b])[0]; delete this.mem[k]; save(); sfx.leaf();
  }
  draw(ctx) {
    const { W, H, T, P } = G, z = this.zoom(), Y = this.floor(), top = -Y / z, x0 = this.cam - W / 2 / z, x1 = this.cam + W / 2 / z, vis = (x, r = 160) => x > x0 - r && x < x1 + r, high = Math.min(top + 6, -420); if (this.cam === null) return;
    ctx.fillStyle = '#7d756b'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2 - this.cam * z, Y); ctx.scale(z, z);
    // Wand aus Naturstein, jeder Raum in seinem Licht.
    for (const [a, b, c, d] of [[0, 720, '#cfc6b6', '#8f95a0'], [720, 1530, '#d8c9ac', '#8d7a68'], [1530, WIDE, '#cfd8bd', '#7f9a86']]) if (b > x0 && a < x1) { const g = ctx.createLinearGradient(0, high, 0, 0); g.addColorStop(0, d); g.addColorStop(.75, c); ctx.fillStyle = g; ctx.fillRect(a, high - 10, b - a, -high + 10); }
    ctx.lineWidth = 2.5; for (const [x, q, w, h, c] of stone) if (vis(x + w / 2)) { rr(ctx, x, high + 20 + q * (-high - 60), w, h, 10); ctx.fillStyle = c < .5 ? 'rgba(255,255,255,.17)' : 'rgba(80,70,62,.13)'; ctx.fill(); }
    // Fries aus Gold und Silber.
    for (const [y, c, h] of [[-366, '#e8b93a', 7], [-354, '#dfe8f0', 4]]) { ctx.fillStyle = INK; ctx.fillRect(0, y - 2, WIDE, h + 4); ctx.fillStyle = c; ctx.fillRect(0, y, WIDE, h); }
    for (const x of WINDOWS) if (vis(x)) spr(ctx, 'kwin', x, -44, .92); for (const x of [400, 610, 840, 1035, 1385]) if (vis(x)) this.crest(ctx, x);
    // Hohe Räume auf dem Handy: runde Kristallfenster und Ranken über dem Fries.
    if (high < -470) for (let x = 180; x < WIDE; x += 340) if (vis(x)) spr(ctx, 'kround', x, -520, 1);
    for (let i = 0; i < 26; i++) { const x = 40 + i * 88; if (vis(x) && PILLARS.every(p => Math.abs(p - x) > 60)) spr(ctx, 'kvine', x, -352, .8 + (i * 7 % 5) * .13, { rot: Math.sin(T * .9 + i) * .04, flip: i % 2 ? 1 : -1 }); }
    // Boden mit Moos, dazu ein grüner Läufer.
    const deep = (H - Y) / z + 10; ctx.fillStyle = '#a89d8d'; ctx.fillRect(0, 0, WIDE, deep); ctx.strokeStyle = 'rgba(80,70,62,.35)'; ctx.lineWidth = 3; ctx.beginPath(); for (let r = 0; r * 46 < deep; r++) { ctx.moveTo(x0, r * 46); ctx.lineTo(x1, r * 46); for (let x = Math.floor(x0 / 130) * 130 + r % 2 * 65; x < x1; x += 130) { ctx.moveTo(x, r * 46); ctx.lineTo(x - 14, r * 46 + 46); } } ctx.stroke();
    ctx.fillStyle = '#6cb561'; for (let x = Math.floor(x0 / 90) * 90; x < x1 + 90; x += 90) { ctx.beginPath(); ctx.ellipse(x + Math.sin(x) * 20, 2, 34 + Math.cos(x) * 14, 8, 0, 0, TAU); ctx.fill(); }
    spr(ctx, 'kgate', 130, 6); if (vis(500)) this.spring(ctx); for (const [k, x] of [['knight0', 285], ['knight1', 1420]]) if (vis(x)) this.knight(ctx, k, x);
    if (vis(1210, 200)) spr(ctx, 'kthrone', 1210, 6); if (vis(930, 200)) this.lamp(ctx); if (vis(1790, 200)) this.chime(ctx); if (vis(2090)) spr(ctx, this.open ? 'khoard1' : 'khoard0', 2090, 14, 1.05);
    for (const x of PILLARS) if (vis(x)) { for (let y = -450; y > high - 40; y -= 440) spr(ctx, 'kroot', x, y, 1); spr(ctx, 'kroot', x, 14, 1); }
    for (const [x, k, s] of [[215, 'fern', .9], [655, 'fern', 1.1], [790, 'fl3', 1.2], [1320, 'fern', .9], [1600, 'fl0', 1.4], [1650, 'fern', 1.2], [1935, 'fl2', 1.5], [1965, 'fern', 1], [2180, 'fl4', 1.5], [2215, 'fern', 1.2]]) if (vis(x)) spr(ctx, k, x, 22, s, { rot: Math.sin(T * 1.5 + x) * .05 });
    // Licht, wenn der Leuchter brennt.
    if (this.works('lamp') && vis(930, 420)) { const g = ctx.createRadialGradient(930, -210, 20, 930, -210, 400); g.addColorStop(0, 'rgba(255,236,170,.42)'); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.fillRect(530, -610, 800, 760); }
    for (const [i, w] of this.flies.entries()) if (w.x && vis(w.x)) spr(ctx, 'bflyA', w.x, w.y, .7, { flip: Math.cos(T * 9 + i) * .8 });
    const f = this.f, go_ = this.to !== undefined, h = T - (this.hop ?? -9), j = go_ ? Math.abs(Math.sin(f.walk * .035)) * 12 : h < .5 ? Math.sin(h / .5 * Math.PI) * 42 : 0; drawFox(ctx, P.look, h < .5 ? 'joy' : this.mood, f.x, (this.sit ? -62 : 34) - j, this.sit ? .74 : .86, { flip: f.face, rot: go_ ? Math.sin(f.walk * .035) * .05 : 0, sy: go_ ? 1 : 1 + Math.sin(T * 2.6) * .012 });
    for (const k in PARTS) if (!this.works(k) && vis(SPOTS[k][0])) this.bubble(ctx, k);
    if (this.idle > 7 && !go_ && !G.wipe) { const k = Object.keys(PARTS).filter(k => !this.works(k)).sort((a, b) => Math.abs(SPOTS[a][0] - f.x) - Math.abs(SPOTS[b][0] - f.x))[0], x = SPOTS[k || 'throne'][0]; spr(ctx, 'hand', clamp(x, x0 + 40, x1 - 40), -40 + Math.abs(Math.sin(T * 3)) * 14, .85); }
    ctx.restore();
  }
  bubble(ctx, k) { const y = { spring: -300, lamp: -304, chime: -278 }[k] + Math.sin(G.T * 3) * 5; ctx.save(); ctx.translate(SPOTS[k][0] - 48, y); rr(ctx, -12, -14, 120, 56, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(58, 40); ctx.lineTo(48, 56); ctx.fill(); this.sign(ctx, this.task(k)); ctx.restore(); }
  /** Wappen: ein silberner Schild mit goldenem Blatt. */
  crest(ctx, x) { ctx.save(); ctx.translate(x, -262); ctx.beginPath(); ctx.moveTo(-30, -36); ctx.quadraticCurveTo(0, -26, 30, -36); ctx.quadraticCurveTo(36, 16, 0, 40); ctx.quadraticCurveTo(-36, 16, -30, -36); ctx.fillStyle = '#d5dfe8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(-26, 2, 0, -22); ctx.quadraticCurveTo(26, 2, 0, 26); ctx.fillStyle = '#f7c53a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(0, -10); ctx.stroke(); ctx.restore(); }
  /** Quelle im Felsen. Ohne Hilfe ist das Becken trocken. */
  spring(ctx) {
    const T = G.T; spr(ctx, 'kspring', 500, 8); ctx.save(); ctx.translate(500, 8);
    if (this.works('spring')) { ctx.fillStyle = '#7fd3ec'; ctx.beginPath(); ctx.ellipse(0, -30, 103, 8.5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-15, -186); ctx.quadraticCurveTo(0, -178, 15, -186); ctx.quadraticCurveTo(20, -100, 25, -30); ctx.lineTo(-25, -30); ctx.quadraticCurveTo(-20, -100, -15, -186); ctx.fillStyle = '#9fe2f5'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const x of [-9, 1, 10]) { const q = (T * .9 + x * .13 + 2) % 1; ctx.beginPath(); ctx.moveTo(x * (1 + q * .7), -176 + q * 116); ctx.lineTo(x * (1.1 + q * .7), -152 + q * 116); ctx.stroke(); } for (let i = 0; i < 3; i++) { const q = (T * .8 + i / 3) % 1; ctx.beginPath(); ctx.ellipse(0, -30, 20 + q * 74, 2 + q * 5, 0, 0, TAU); ctx.strokeStyle = `rgba(255,255,255,${.8 * (1 - q)})`; ctx.lineWidth = 3; ctx.stroke(); } }
    else { ctx.setLineDash([9, 9]); ctx.strokeStyle = '#d9f6ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -168); ctx.lineTo(-22, -36); ctx.moveTo(14, -168); ctx.lineTo(22, -36); ctx.stroke(); ctx.setLineDash([]); } ctx.restore();
  }
  /** Leuchter aus einem Ast mit Kristallen statt Kerzen. */
  lamp(ctx) { const on = this.works('lamp'), T = G.T; spr(ctx, 'klamp', 930, 10); for (const [i, [x, y]] of [[-92, -196], [0, -222], [94, -196]].entries()) if (on) { ctx.beginPath(); ctx.arc(930 + x, y - 20, 40 + Math.sin(T * 3 + i) * 4, 0, TAU); ctx.fillStyle = 'rgba(255,243,184,.45)'; ctx.fill(); spr(ctx, 'kcrystal', 930 + x, y + 8, .95); } else { ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(930 + x - 11, y + 2); ctx.lineTo(930 + x - 14, y - 32); ctx.lineTo(930 + x, y - 50); ctx.lineTo(930 + x + 14, y - 32); ctx.lineTo(930 + x + 11, y + 2); ctx.closePath(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.setLineDash([]); } }
  /** Klangsteine. Fehlt einer, ist er gestrichelt. */
  chime(ctx) {
    const T = G.T, on = this.works('chime'), t = T - (this.t.chime ?? -9); for (const [i, [x, h]] of NOTES.entries()) { const q = t - i * .17, a = q > 0 && q < 1.4 ? Math.sin(q * 14) * .16 * (1 - q / 1.4) : Math.sin(T * 1.2 + i) * .02; ctx.save(); ctx.translate(1790 + x, -196); ctx.rotate(a); ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke(); rr(ctx, -13, 28, 26, h, 11); if (i === 2 && !on) { ctx.setLineDash([6, 5]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = ['#b9ae9c', '#a3b3ad', '#c7b48f', '#a9a7b8', '#c3a99b'][i]; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); rr(ctx, -7, 35, 5, h - 22, 3); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); ctx.fillStyle = '#f7c53a'; ctx.beginPath(); ctx.arc(0, 28, 5.5, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    spr(ctx, 'kchime', 1790, 12);
  }
  /** Silberne Rüstung, die zurückwinkt. */
  knight(ctx, k, x) { const q = G.T - (this.t[k] ?? -9), a = q < 1.8 ? -2.4 + Math.sin(q * 11) * .35 : 0; spr(ctx, 'kknight', x, 8); spr(ctx, 'karm', x + 35, -108, 1, { rot: q < .25 ? a * q * 4 : a }); }
}
