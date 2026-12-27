// Weltraum: Mit der Rakete von der Heimatinsel fliegt der Fuchs zur Raumstation. Dort schwebt er, repariert Teile und trifft den Roboter.
import { drawFox, num, rr, rodColor, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, ease, go, lerp, size } from './core.js';
import { FRIENDS, greeted, hasWish, helped, known, total } from './friends.js';
import { LOOKS } from './lands.js';
import { Gate } from './obstacles.js';
import { Shapes, mini } from './shapes.js';
import { Stairs } from './stairs.js';
import { save } from './store.js';

const TAU = Math.PI * 2, INK = '#24405a', ROBOT = FRIENDS.find(f => f.place === 'space');
/** Teile der Station und die Aufgabe, mit der das Kind sie repariert. */
export const PARTS = { panel: 'shapes', tower: 'stairs' };
const PLAY = { shapes: Shapes, stairs: Stairs, gate: Gate };
/** Nach so vielen gelösten Aufgaben braucht ein Teil wieder Hilfe. */
export const AGAIN = 6;
/** Fliegen kann nur, wer die Rakete geschenkt bekommen hat. */
export const canFly = P => !!P.bag.rocket;
/** Läuft das Teil gerade? `P.space` merkt sich, wie viele Aufgaben das Kind bei der Reparatur insgesamt gelöst hatte. */
export const works = (P, k) => P.space[k] !== undefined && total(P) < P.space[k] + AGAIN;

const DOTS = Array.from({ length: 90 }, (_, i) => [Math.abs(Math.sin(i * 12.9) * 43758) % 1, Math.abs(Math.sin(i * 78.2) * 12543) % 1, i % 3]);
function starsky(ctx, alpha = 1, dy = 0) {
  const { W, H, T } = G; ctx.fillStyle = '#fff';
  for (const [a, b, c] of DOTS) { ctx.globalAlpha = alpha * (.45 + .35 * Math.sin(T * 1.5 + a * 40)); ctx.beginPath(); ctx.arc(a * W, (b * H + dy * (.3 + c * .2)) % H, 1 + c * .7, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
}
/** Die Rakete mit dem Fuchs im Fenster. */
function rocket(ctx, x, y, s, fire, seat = true) {
  if (fire) { const k = (.8 + Math.sin(G.T * 40) * .2) * fire; for (const [w, h, c] of [[17, 62, '#ff914d'], [10, 38, '#ffe27a']]) { ctx.beginPath(); ctx.moveTo(x - w * s, y - 14 * s); ctx.quadraticCurveTo(x, y + h * 2 * k * s, x + w * s, y - 14 * s); ctx.fillStyle = c; ctx.fill(); } }
  spr(ctx, 'rocket', x, y, s); if (!seat) return;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y - 66 * s, 11 * s, 0, TAU); ctx.clip(); drawFox(ctx, G.P.look, 'joy', x, y - 47 * s, .19 * s); ctx.restore();
}

/* ---------- Flug ---------- */
/** Start mit Countdown 3, 2, 1 und Flug ins All, oder mit up = false der Rückweg zur Insel. `make` erzeugt die nächste Szene. */
export class Flight extends Scene {
  constructor(up, make) { super(); this.up = up; this.make = make; this.t = 0; this.count = up ? 2.7 : 0; this.end = this.count + 3; }
  onDown() { if (this.t > this.count + .4) this.t = this.end; }
  update(dt) {
    if (G.wipe && this.t === 0) return; const was = this.t; this.t += dt;
    for (let k = 0; k < 3; k++) if (this.up && was <= k * .9 && this.t > k * .9) sfx.count(4 - k * 2);
    if (was <= this.count && this.t > this.count) { sfx.boost(); if (this.up) burst(G.W / 2, G.H * .8, 26, { cols: ['#fff', '#e4e9f2', '#ffd9a8'], v: 260, g: -30 }); }
    if (this.t > this.end && !this.gone) { this.gone = true; go(this.make); }
  }
  draw(ctx) {
    const { W, H, T } = G, s = size() * 1.7, q = clamp((this.t - this.count) / 3, 0, 1), k = this.up ? q : 1 - q, mix = (a, b, v) => `rgb(${a.map((c, i) => Math.round(lerp(c, b[i], v))).join()})`, d = clamp(k * 1.5, 0, 1);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix([111, 200, 242], [20, 26, 60], d)); g.addColorStop(1, mix([216, 240, 234], [57, 80, 143], d)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); starsky(ctx, d, k * H * 2);
    for (let i = 0; i < 7; i++) { const y = (i * 1.7 % 5 - 3.4) * H * .5 + k * H * 2.6; spr(ctx, 'cloud', W * (.1 + i * .37 % .9), y, (1 + i % 3 * .4) * s * .8, { alpha: .85 * (1 - d * .7) }); }
    // Die Insel bleibt unten zurück.
    const land = H * .8 + k * H * 1.4; ctx.fillStyle = '#3fb4c9'; ctx.fillRect(0, land + 30 * s, W, H); ctx.beginPath(); ctx.ellipse(W / 2, land + 42 * s, W * .46, 60 * s, 0, 0, TAU); ctx.fillStyle = '#f6dfa8'; ctx.fill(); ctx.beginPath(); ctx.ellipse(W / 2, land + 34 * s, W * .42, 50 * s, 0, 0, TAU); ctx.fillStyle = '#86d17a'; ctx.fill(); spr(ctx, 'house' + G.P.house, W * .24, land + 22 * s, .42 * s); spr(ctx, 'tree', W * .8, land + 26 * s, .6 * s);
    const shake = this.up && this.t > 1.8 && q < .3 ? Math.sin(T * 60) * 2.5 : 0, y = H * .8 - ease(clamp(k * 1.6, 0, 1)) * H * .2 - (this.up ? ease(clamp((q - .75) * 4, 0, 1)) * H * .9 : (1 - clamp(q * 4, 0, 1)) * H * .9); rocket(ctx, W / 2 + shake, y, s, this.up ? clamp((this.t - 1.8) / .9, 0, 1) : q < 1 ? .55 : 0);
    const n = Math.floor(this.t / .9); if (this.up && n < 3) { const f = this.t / .9 - n, r = 62 * size() * (1 + Math.sin(Math.min(1, f * 3) * Math.PI) * .18); ctx.globalAlpha = clamp((1 - f) * 4, 0, 1); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(W / 2, H * .27, r, 0, TAU); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); num(ctx, 3 - n, W / 2, H * .27, r * 1.25); ctx.globalAlpha = 1; }
  }
}

/* ---------- Raumstation ---------- */
export class Space extends Scene {
  /** `home` erzeugt die Inselwelt, `sign` zeichnet das Zeichen einer Aufgabe, `from` ist das Teil, an dem der Fuchs gerade war. */
  constructor(home, sign, from = 'rocket') { super(); this.home = home; this.sign = sign; this.mood = 'smile'; this.joy = 0; this.comet = { t: 2 }; const a = this.stand(from); this.f = { x: a.x, y: a.y, vx: 0, vy: 0, face: 1 }; if (!G.P.space.seen) { G.P.space.seen = 1; save(); } }
  buttons() { return [this.corner('bHome', () => this.leave())]; }
  leave() { if (this.gone) return; this.gone = true; save(); go(() => new Flight(false, this.home), this.at('rocket').x, this.at('rocket').y); }
  /** Fußpunkt jedes Teils. */
  at(k) {
    const { W, H } = G, [x, y] = (H > W ? { rocket: [.2, .88], robot: [.76, .88], panel: [.27, .52], tower: [.76, .55], hub: [.5, .71] } : { rocket: [.12, .86], panel: [.33, .54], hub: [.5, .74], robot: [.66, .9], tower: [.85, .74] })[k]; return { x: G.left + (W - G.left - G.right) * x, y: H * y };
  }
  /** Wo der Fuchs neben einem Teil schwebt. */
  stand(k) { const p = this.at(k), s = size(), d = k === 'robot' || k === 'tower' ? -1 : 1; return { x: p.x + d * 82 * s, y: p.y + 8 * s }; }
  /** Was gerade Hilfe braucht. */
  calls(k) { return k === 'robot' ? hasWish(G.P, ROBOT) : k in PARTS && !works(G.P, k); }
  down(x, y) {
    if (this.gone) return; const s = size(), c = this.comet; if (c.x !== undefined && Math.hypot(c.x - x, c.y - y) < 46) { sfx.ding(); burst(c.x, c.y, 16, { key: 'spark', s: .7, v: 220, g: 0 }); c.t = 0; c.x = undefined; return; }
    const k = ['rocket', 'robot', 'panel', 'tower'].map(k => [k, Math.hypot(this.at(k).x - x, this.at(k).y - 55 * s - y)]).filter(q => q[1] < 78 * s).sort((a, b) => a[1] - b[1])[0]?.[0], me = Math.hypot(this.f.x - x, this.f.y - 50 * s - y), onFox = me < 40 * s && !(k && Math.hypot(this.at(k).x - x, this.at(k).y - 55 * s - y) < me); this.then = null;
    if (k && !onFox) { sfx.tap(); this.to = this.stand(k); this.then = () => this.use(k); } else if (onFox) { this.spin = G.T; sfx.hop(); } else this.to = { x: clamp(x, G.left + 40 * s, G.W - G.right - 40 * s), y: clamp(y + 40 * s, G.top + 130 * s, G.H - G.bottom - 10) };
  }
  use(k) {
    const P = G.P, back = () => new Space(this.home, this.sign, k), sx = this.f.x, sy = this.f.y - 40, scene = LOOKS.weltraum.scene;
    if (k === 'rocket') return this.leave();
    if (k in PARTS) return go(() => new PLAY[PARTS[k]](r => go(() => { const w = back(); if (r) w.cheer(k); return w; }), () => { P.space[k] = total(P); }, null, scene), sx, sy);
    if (!hasWish(P, ROBOT)) { greeted(P, ROBOT.k); save(); return this.cheer(k); }
    const first = !known(P, ROBOT.k); go(() => new PLAY[ROBOT.by](r => go(() => { const w = back(); if (r) w.cheer(k); return w; }), () => helped(P, ROBOT.k), first ? ROBOT.gift : null, scene), sx, sy);
  }
  cheer(k) { const p = this.at(k); this.mood = 'joy'; this.joy = k === 'robot' ? 1.8 : 0; sfx.pet(); burst(p.x, p.y - 80 * size(), 12, k === 'robot' ? { key: 'heart', s: .5, v: 150, g: -50 } : { v: 220, g: 0 }); this.wait(1700).then(() => { this.mood = 'smile'; }); }
  update(dt) {
    const f = this.f; if (this.W !== G.W || this.H !== G.H) { if (this.W) { f.x *= G.W / this.W; f.y *= G.H / this.H; this.to = null; this.then = null; } this.W = G.W; this.H = G.H; }
    // Schweben: sanft beschleunigen und ausgleiten.
    if (this.to && !G.wipe && !this.gift) { const dx = this.to.x - f.x, dy = this.to.y - f.y; f.vx += dx * 9 * dt; f.vy += dy * 9 * dt; if (Math.abs(dx) > 12) f.face = Math.sign(dx); if (Math.hypot(dx, dy) < 9) { this.to = null; const t = this.then; this.then = null; t?.(); } }
    const k = Math.exp(-dt * (this.to ? 4.6 : 3)); f.vx *= k; f.vy *= k; f.x += f.vx * dt; f.y += f.vy * dt; this.joy = Math.max(0, this.joy - dt);
    const c = this.comet; if ((c.t += dt) > 6) { c.t = 0; c.y0 = G.H * (.12 + Math.random() * .3); } if (c.y0 !== undefined && c.t < 3.2) { c.x = G.W * 1.1 - c.t / 3.2 * G.W * 1.3; c.y = c.y0 + c.t * 26; } else c.x = undefined;
  }
  draw(ctx) {
    const { W, H, T, P } = G, s = size(), f = this.f, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141a3c'); g.addColorStop(1, '#3d3f86'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); starsky(ctx); this.earth(ctx);
    const c = this.comet; if (c.x !== undefined) { ctx.strokeStyle = 'rgba(255,240,170,.5)'; ctx.lineCap = 'round'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(c.x + 10 * s, c.y - 2 * s); ctx.lineTo(c.x + 74 * s, c.y - 17 * s); ctx.stroke(); spr(ctx, 'spark', c.x, c.y, 1.5 * s, { rot: T * 2 }); }
    const all = Object.keys(PARTS).every(k => works(P, k)), hub = this.at('hub'), hy = hub.y - 40 * s;
    // Röhren verbinden alles mit der Mitte.
    for (const [w, col] of [[30, '#7f87b5'], [20, '#dfe4f5']]) { ctx.strokeStyle = col; ctx.lineWidth = w * s; ctx.lineCap = 'round'; for (const k of ['rocket', 'robot', 'panel', 'tower']) { const p = this.at(k); ctx.beginPath(); ctx.moveTo(hub.x, hy); ctx.lineTo(p.x, p.y + 6 * s); ctx.stroke(); } }
    for (const k of ['rocket', 'robot', 'panel', 'tower']) { const p = this.at(k); ctx.beginPath(); ctx.ellipse(p.x, p.y + 9 * s, 66 * s, 19 * s, 0, 0, TAU); ctx.fillStyle = '#7f87b5'; ctx.fill(); ctx.beginPath(); ctx.ellipse(p.x, p.y + 3 * s, 66 * s, 18 * s, 0, 0, TAU); ctx.fillStyle = '#eef1fb'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(hub.x, hy, 62 * s, 0, TAU); ctx.fillStyle = '#eef1fb'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(hub.x, hy, 36 * s, 0, TAU); ctx.fillStyle = all ? '#ffe27a' : '#53609c'; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, on = all && Math.floor(T * 4 + i) % 3; ctx.beginPath(); ctx.arc(hub.x + Math.cos(a) * 49 * s, hy + Math.sin(a) * 49 * s, 4.5 * s, 0, TAU); ctx.fillStyle = on ? ['#ff6b5e', '#7ed957', '#3f8efc'][i % 3] : '#aab2d6'; ctx.fill(); }
    this.panel(ctx); this.tower(ctx); const r = this.at('rocket'); rocket(ctx, r.x, r.y, 1.05 * s, 0, false);
    const o = this.at('robot'), hop = this.joy ? Math.abs(Math.sin(T * 8)) * 16 * s : 0; spr(ctx, `robot-${this.joy ? 'joy' : 'smile'}`, o.x, o.y - hop, .72 * s, { sy: 1 + Math.sin(T * 2.6) * .012 });
    for (const k of ['robot', 'panel', 'tower']) if (this.calls(k)) this.bubble(ctx, this.at(k), k);
    // Der Fuchs schwebt mit einem runden Helm.
    const bob = Math.sin(T * 1.8) * 6 * s, turn = T - (this.spin ?? -9), rot = clamp(f.vx / 900, -.3, .3) + Math.sin(T * 1.1) * .06 + (turn < .9 ? ease(turn / .9) * TAU : 0), y = f.y + bob; ctx.save(); ctx.translate(f.x, y - 60 * s); ctx.rotate(rot); drawFox(ctx, P.look, this.mood, 0, 60 * s, .68 * s, { flip: f.face });
    ctx.beginPath(); ctx.arc(0, -6 * s, 47 * s, 0, TAU); ctx.fillStyle = 'rgba(190,230,255,.2)'; ctx.fill(); ctx.lineWidth = 4 * s; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -6 * s, 37 * s, -2.6, -1.9); ctx.stroke(); ctx.restore();
    if (this.idle > 7 && !this.to && !G.wipe) { const k = ['robot', 'panel', 'tower'].find(k => this.calls(k)) || 'rocket', p = this.at(k); spr(ctx, 'hand', p.x + 8 * s, p.y - 30 * s + Math.abs(Math.sin(T * 3)) * 14, .8 * s); }
  }
  /** Die Erde mit den Inseln, von denen der Fuchs kommt. */
  earth(ctx) {
    const { W, H } = G, tall = H > W, r = tall ? W * .27 : H * .27, x = W * (tall ? .72 : .6), y = tall ? H * .17 : H * .13; ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 1.12, 0, TAU); ctx.fillStyle = 'rgba(130,200,255,.16)'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#3fb4c9'; ctx.fill(); ctx.clip();
    for (const [a, b, w, h, c] of [[-.1, .1, .3, .2, '#86d17a'], [-.55, -.35, .22, .14, '#5fbb74'], [.05, -.5, .2, .1, '#a9dd86'], [-.5, .6, .28, .16, '#f5cd80'], [.35, .62, .28, .16, '#f4fafd'], [.72, .08, .26, .18, '#3da866'], [.45, -.3, .17, .11, '#a4db7d']]) { ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, w * r, h * r, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
    ctx.beginPath(); ctx.arc(x - r * .35, y - r * .3, r * 1.25, 0, TAU); ctx.rect(x + r * 2, y - r * 2, -r * 4, r * 4); ctx.fillStyle = 'rgba(15,20,60,.28)'; ctx.fill('evenodd'); ctx.restore();
  }
  /** Sonnensegel: Ist es kaputt, fehlt ein Stück. */
  panel(ctx) {
    const p = this.at('panel'), s = size(), on = works(G.P, 'panel'), w = 128 * s, h = 82 * s, x = p.x - w / 2, y = p.y - 112 * s; ctx.fillStyle = '#7f87b5'; ctx.fillRect(p.x - 6 * s, y + h, 12 * s, p.y - y - h); rr(ctx, x, y, w, h, 8 * s); ctx.fillStyle = on ? '#3f8efc' : '#5c6aa6'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(x + w * i / 4, y); ctx.lineTo(x + w * i / 4, y + h); } ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    if (on) { ctx.save(); rr(ctx, x, y, w, h, 8 * s); ctx.clip(); const q = (G.T * .5 % 1.6) * w; ctx.beginPath(); ctx.moveTo(x + q - 20 * s, y); ctx.lineTo(x + q + 8 * s, y); ctx.lineTo(x + q - 22 * s, y + h); ctx.lineTo(x + q - 50 * s, y + h); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(); ctx.restore(); mini(ctx, 'triangle', p.x, y + h / 2, 25 * s, '#ffd23f'); } else mini(ctx, 'triangle', p.x, y + h / 2, 25 * s, '#1b2450', [6, 5]);
    rr(ctx, x, y, w, h, 8 * s); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  /** Funkturm auf einer Treppe. Ist er kaputt, fehlen Stufen, und er sendet nicht. */
  tower(ctx) {
    const p = this.at('tower'), s = size(), on = works(G.P, 'tower'), T = G.T; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) { const v = 4 - k, w = (26 + v * 20) * s, y = p.y - (k + 1) * 18 * s; rr(ctx, p.x - w / 2, y, w, 18 * s, 4 * s); if (!on && k % 2) { ctx.fillStyle = 'rgba(20,26,60,.7)'; ctx.fill(); ctx.setLineDash([6, 5]); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); continue; } ctx.fillStyle = rodColor(v); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); }
    const y = p.y - 72 * s; ctx.save(); ctx.translate(p.x, y); ctx.fillStyle = '#7f87b5'; ctx.fillRect(-4 * s, -20 * s, 8 * s, 20 * s); ctx.translate(0, -24 * s); ctx.rotate(on ? -.5 + Math.sin(T * .8) * .3 : .5); ctx.beginPath(); ctx.arc(0, 0, 26 * s, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#eef1fb'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16 * s); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -18 * s, 5 * s, 0, TAU); ctx.fillStyle = on ? '#ff6b5e' : '#aab2d6'; ctx.fill();
    if (on) for (let i = 0; i < 3; i++) { const q = (T * .7 + i / 3) % 1; ctx.beginPath(); ctx.arc(0, -18 * s, (10 + q * 38) * s, -2.2, -.94); ctx.strokeStyle = `rgba(255,226,122,${1 - q})`; ctx.lineWidth = 4 * s; ctx.stroke(); } ctx.restore();
  }
  bubble(ctx, p, k) { const s = size() * .82, y = p.y - (k === 'panel' ? 176 : k === 'tower' ? 188 : 156) * size() + Math.sin(G.T * 3) * 5; ctx.save(); ctx.translate(p.x - 48 * s, y); ctx.scale(s, s); rr(ctx, -12, -14, 120, 56, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(58, 40); ctx.lineTo(48, 56); ctx.fill(); this.sign(ctx, k === 'robot' ? ROBOT.by : PARTS[k]); ctx.restore(); }
}
