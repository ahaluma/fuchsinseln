// Fahrt mit der Achterbahn. Unterwegs fliegen zehn Ballons vorbei, jeder getroffene zählt eins weiter. Verpassen kann man nichts Wichtiges.
import { drawFox, num, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, ease, lerp, near, size } from './core.js';
import { drawTrack, track, wagon } from './track.js';

const TAU = Math.PI * 2, COLS = ['#ff6b5e', '#3f8efc', '#7ed957', '#b06be0', '#ff914d'], GAP = 100, HALT = 300;
const WAY = track([[-300, 40], [0, 40], [330, 40], [480, 80], [760, 380], [960, 620], [1080, 660], [1190, 600], [1330, 260], [1450, 70], [1600, 60], [1760, 230], [1890, 300], [2020, 230], [2170, 70], [2330, 44], ['loop', 2560, 44, 170], [2800, 50], [2960, 120], [3130, 330], [3260, 390], [3390, 310], [3510, 140], [3640, 110], [3770, 210], [3890, 220], [4010, 110], [4150, 46], ['loop', 4360, 44, 135], ['loop', 4640, 44, 135], [4860, 50], [5010, 150], [5130, 170], [5260, 80], [5420, 40], [5700, 40], [6100, 40], [6500, 40]]);
const END = WAY.len - 480, LIFT = (() => { let s = 0; while (WAY.at(s).x < 1060) s += 5; return s; })();
/** Ballons etwas neben der Strecke, der erste nach dem Berg. */
const AIR = Array.from({ length: 10 }, (_, i) => { const s = LIFT + 330 + i * (END - LIFT - 700) / 9.4, p = WAY.at(s); return { s, x: p.x + 60, y: Math.min(p.y, -60) - 190 - i % 2 * 70, c: COLS[i % 5] }; });

export class Coaster extends Scene {
  /** `done` führt zurück zum Spielplatz, `pals` sind die Tierfreunde in den hinteren Wagen. */
  constructor(done, pals) { super(); this.done = done; this.pals = pals.slice(0, 3); this.s = HALT; this.v = 0; this.t = 0; this.hit = 0; this.air = AIR.map(b => ({ ...b })); const p = WAY.at(this.s); this.cam = { x: p.x, y: p.y - 120 }; this.cheer = 0; this.nums = []; this.shown = 0; }
  buttons() { return this.gone ? [] : [this.corner('bHome', () => this.leave())]; }
  leave() { if (this.gone) return; this.gone = true; this.done(); }
  zoom() { return clamp(Math.min(G.W / 640, G.H / 620), .5, 1.5); }
  view() { const z = this.zoom(); return { z, x: G.W * .42, y: G.H * .56 }; }
  screen(x, y) { const { z, x: X, y: Y } = this.view(); return [(x - this.cam.x) * z + X, (y - this.cam.y) * z + Y]; }
  down(x, y) {
    if (this.gone) return; const b = this.air.filter(b => !b.pop).map(b => { const [X, Y] = this.screen(b.x, b.y); return [b, Math.hypot(X - x, Y - y), X, Y]; }).sort((p, q) => p[1] - q[1])[0];
    if (b && b[1] < 74 * size()) { b[0].pop = true; this.hit++; this.nums.push({ n: this.hit, x: b[2], y: b[3], t: 0, c: b[0].c }); sfx.count(this.hit - 1); burst(b[2], b[3], 14, { cols: [b[0].c, '#fff'], v: 260, life: .7 }); if (this.hit === 10) sfx.win(); } else { this.cheer = 1; sfx.pet(); }
  }
  update(dt) {
    if (G.wipe && !this.t) return; this.t += dt; this.cheer = Math.max(0, this.cheer - dt);
    // Aus dem Ballon springt seine Zahl, bleibt kurz groß stehen und fliegt dann in den Zähler.
    for (const q of this.nums) if ((q.t += dt) >= 1.5) { this.shown = q.n; this.last = G.T; } this.nums = this.nums.filter(q => q.t < 1.5);
    if (this.t < 1.1) return; if (!this.off) { this.off = true; sfx.ding(); }
    // Bergauf zieht die Kette, danach bestimmt die Höhe das Tempo. Am Ende bremst die Bahn sanft.
    const top = 660, p = WAY.at(this.s), left = END - this.s, want = this.s < LIFT ? 250 : Math.min(300 + Math.sqrt(Math.max(0, top + p.y)) * 17, left < 700 ? Math.max(40, left * .95) : 999);
    this.v += (want - this.v) * (1 - Math.exp(-dt * 2.6)); if (this.s < END) this.s = Math.min(END, this.s + this.v * dt);
    if (this.s < LIFT) { const n = Math.floor(this.s / 60); if (n !== this.click) { this.click = n; sfx.tap(); } } else if (!this.whee) { this.whee = true; this.cheer = 2; sfx.boost(); }
    near(this.cam, p.x + this.v * .12, Math.min(p.y * .8 - 90, -130), dt, 6);
    if (left < 6 && !this.over) { this.over = true; this.cheer = 9; sfx.win(); const [X, Y] = this.screen(p.x, p.y - 60); burst(X, Y, 26, { v: 320 }); this.wait(2300).then(() => this.leave()); }
  }
  draw(ctx) {
    const { W, H, T } = G, { z, x: vx, y: vy } = this.view(), c = this.cam, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fc8f2'); g.addColorStop(1, '#d8f0ea'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff4b8'; ctx.beginPath(); ctx.arc(W * .82, H * .14, 40 * size(), 0, TAU); ctx.fill(); for (let i = 0; i < 6; i++) { const w = W + 300; spr(ctx, 'cloud', ((i * 260 - c.x * .12) % w + w) % w - 150, H * (.12 + i % 3 * .1) - c.y * .06, (.8 + i % 3 * .3) * size()); }
    const land = (0 - c.y) * z + vy; for (const [f, h, col] of [[.25, 130, '#a9d9b4'], [.45, 80, '#8fcf94']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) { const q = x / z + c.x * f; ctx.lineTo(x, land - h * z * (.75 + .3 * Math.sin(q * .006) + .18 * Math.sin(q * .013 + 2))); } ctx.lineTo(W + 20, H); ctx.fill(); }
    ctx.save(); ctx.translate(vx, vy); ctx.scale(z, z); ctx.translate(-c.x, -c.y); const a = c.x - vx / z - 80, b = c.x + (W - vx) / z + 80;
    ctx.fillStyle = '#86d17a'; ctx.fillRect(a, 0, b - a, H / z + 900); ctx.fillStyle = '#6fbd66'; ctx.fillRect(a, 0, b - a, 9);
    for (let i = Math.floor(a / 210); i * 210 < b; i++) { const n = Math.abs(i * 7919) % 5; spr(ctx, ['tree', 'tree2', 'fl0', 'pine', 'fl1'][n], i * 210 + n * 17, 44 + n * 16, n === 2 || n === 4 ? 1.2 : 1.05); }
    for (const x of [WAY.at(HALT).x, WAY.at(END).x]) if (x > a - 300 && x < b + 300) { ctx.fillStyle = '#a5673f'; ctx.fillRect(x - 330, -30, 420, 30); ctx.fillStyle = '#fffaf0'; for (const d of [-300, 60]) ctx.fillRect(x + d - 6, -230, 12, 200); for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x - 330 + i * 52.5, -230); ctx.lineTo(x - 330 + (i + 1) * 52.5, -230); ctx.lineTo(x - 330 + (i + 1) * 52.5, -205); ctx.arc(x - 330 + (i + .5) * 52.5, -205, 26.2, 0, Math.PI); ctx.closePath(); ctx.fillStyle = i % 2 ? '#fffaf0' : '#ff6b5e'; ctx.fill(); } }
    drawTrack(ctx, WAY, 1.25, null, 90, a, b);
    for (const q of this.air) if (!q.pop && q.x > a && q.x < b) { const y = q.y + Math.sin(T * 2.4 + q.s) * 9; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.x, y + 40); ctx.quadraticCurveTo(q.x + 9, y + 62, q.x, y + 84); ctx.stroke(); ctx.beginPath(); ctx.ellipse(q.x, y, 33, 40, 0, 0, TAU); ctx.fillStyle = q.c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.55)'; ctx.stroke(); ctx.beginPath(); ctx.ellipse(q.x - 12, y - 14, 7, 11, .5, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fill(); }
    const joy = this.cheer > 0 || this.v > 420, lift = joy ? Math.abs(Math.sin(T * 9)) * 7 : 0; for (let i = this.pals.length; i >= 0; i--) wagon(ctx, WAY.at(this.s - i * GAP), 1.12, COLS[i], () => i ? spr(ctx, `${this.pals[i - 1]}-${joy ? 'joy' : 'smile'}`, 0, -22 - lift, .5) : drawFox(ctx, G.P.look, joy ? 'joy' : 'smile', 0, -20 - lift, .62), !i);
    ctx.restore();
    // Zähler der Ballons: Er springt, wenn eine Zahl ankommt, und ist am Ende groß.
    if (this.shown) { const k = T - this.last, s = size(), big = this.over ? 1.7 : 1 + Math.max(0, .35 - k), x = W / 2, y = (this.over ? H * .24 : G.top + 52 * s), r = 34 * s * big; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = COLS[(this.hit - 1) % 5]; ctx.stroke(); num(ctx, this.shown, x, y, r * 1.15); }
    else if (!this.hit && this.s > LIFT + 150 && this.s < LIFT + 900) { const q = this.air[0], [x, y] = this.screen(q.x, q.y); if (x > 30 && x < W - 30) spr(ctx, 'hand', x + 10, y + 16 + Math.abs(Math.sin(T * 5)) * 12, .85 * size()); }
    for (const q of this.nums) {
      const s = size(), m = 62 * s, k = ease(clamp((q.t - 1) / .5, 0, 1)), pop = q.t < .3 ? 1.25 * Math.sin(q.t / .3 * Math.PI * .6) : 1, x = lerp(clamp(q.x, m, W - m), W / 2, k), y = lerp(clamp(q.y, G.top + m, H - m) - q.t * 14 * s, G.top + 52 * s, k), r = lerp(50, 30, k) * s * pop;
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.lineWidth = 6 * s; ctx.strokeStyle = q.c; ctx.stroke(); num(ctx, q.n, x, y, r * 1.25);
    }
  }
}
