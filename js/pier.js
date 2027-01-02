// Kisteninsel: ein Schiff mit Paletten und Kisten beladen, große Zahlen aus Stellenwerten und Runden, schriftlich rechnen.
import { num, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, ease, lerp, size } from './core.js';
import { digits } from './i18n.js';
import { Stage } from './grove.js';
import { RIGHT } from './isletasks.js';
import { INK, PAPER, at, box, dot, oval, poly, stroke } from './pen.js';

const WOOD = '#ffc76b', STACK = '#ff914d', VALUE = { 1: '#ff9ad0', 10: '#ff914d', 100: '#ffd23f', 1000: '#7ed957', 10000: '#5aa9ff', 100000: '#c08bff' };
/** Kiste mit der Kantenlänge s, links unten bei x und y. */
export const crate = (ctx, x, y, s) => { box(ctx, x, y - s, s, s, s * .15, WOOD, Math.max(1.5, s * .08)); stroke(ctx, Math.max(1.5, s * .08), INK, [x + s * .22, y - s / 2], [x + s * .78, y - s / 2]); };
/** Zehn Kisten auf einer Palette, links unten bei x und y, Breite w. Sie ist w * TALL hoch. */
export const TALL = .07 + .186 * 2;
export const pallet = (ctx, x, y, w) => { const k = w * .186, o = w * .035, l = Math.max(1.2, w * .018); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) box(ctx, x + o + i * k, y - w * .07 - (r + 1) * k, k, k, k * .12, STACK, l); box(ctx, x, y - w * .07, w, w * .07, 2, '#a0744b', l); };
/** Zahl mit einer Lücke nach jeweils drei Stellen. */
export const big = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
/** Schiffscontainer mit seinem Wert, Mitte bei x und y. */
export function container(ctx, x, y, w, h, v) { box(ctx, x - w / 2, y - h / 2, w, h, 7, VALUE[v], 4); for (let i = 1; i < 6; i++) stroke(ctx, 2, 'rgba(36,64,90,.22)', [x - w / 2 + w * i / 6, y - h / 2 + 5], [x - w / 2 + w * i / 6, y + h / 2 - 5]); const t = big(v), f = Math.min(h * .5, w * .84 / (t.length * .58)); box(ctx, x - t.length * f * .31 - 5, y - f * .66, t.length * f * .62 + 10, f * 1.32, 6, PAPER); num(ctx, t, x, y, f); }

/** Gerüst der Kisteninsel und des Rundkurses: unten Tasten, oben ein Schild mit der Frage. */
export class Dock extends Stage {
  constructor(kind, host, ...a) { super(kind, host, ...a); this.typed = []; this.bad = 0; this.L = this.layout(); }
  /** Andere Landschaft als die Waldwiese. Der Hintergrund wird dafür neu gemalt. */
  dress(look) { this.look = look; this.bgKey = null; this.L = this.layout(); }
  get keys() { return [1, 2, 3, 4, 5, ...(G.H > G.W ? ['del', 6, 7, 8, 9, 0, 'ok'] : [6, 7, 8, 9, 0, 'del', 'ok'])]; }
  /** Zifferntasten stehen quer in einer Reihe, hoch in zwei. Andere Tasten sind größer. */
  layout() {
    const n = this.keys.length, c = clamp(74 * size(), 54, 96); if (n < 7) { const T = this.slots(n, c, c); return this.place({ ...T, kw: c, kh: c, ...this.stage(T.ty) }); }
    const { W, H } = G, rows = H > W ? 2 : 1, per = n / rows, tw = Math.min(W - 24 - G.left - G.right, 920), kw = Math.min((tw - 18) / per - 6, 74), kh = clamp(H * .135, 44, 66), th = rows * (kh + 7) + 15, ty = H - G.bottom - th - 10;
    return this.place({ th, ty, tw, tx: (W - tw) / 2, kw, kh, at: this.keys.map((_, i) => ({ x: W / 2 + (i % per - (per - 1) / 2) * (kw + 6), y: ty + 11 + (i / per | 0) * (kh + 7) + kh / 2 })), ...this.stage(ty) });
  }
  place(L) { return { ...L, sx: G.left + this.btnR() * 2 + 26, sf: clamp(36 * L.s, 25, 42) }; }
  key(k) { return this.L.at[this.keys.indexOf(k)]; }
  get most() { return 6; }
  down(x, y) {
    if (this.busy) return; const L = this.L, i = L.at.findIndex(p => Math.abs(p.x - x) < L.kw / 2 + 3 && Math.abs(p.y - y) < L.kh / 2 + 4); if (i < 0) return this.touch?.(x, y); const k = this.keys[i]; this.bad = 0;
    if (k === 'ok') return this.check(); if (k === 'del') { if (this.typed.length) { this.typed.pop(); sfx.boing(); } else sfx.no(); return; } if (typeof k !== 'number') return this.act(k);
    if (this.typed.length >= this.most) return sfx.no(); this.typed.push(k); sfx.pick();
  }
  get answer() { return Number(this.typed.join('')); }
  /** Die Ziffern der Lösung in der Reihenfolge, in der sie getippt werden. */
  get wanted() { return String(this.goal()).split('').map(Number); }
  async check() { if (!this.typed.length) return sfx.no(); this.busy = true; await this.wait(250); if (RIGHT[this.kind](this.task, this.answer)) return this.solved(); await this.wrong(); this.typed = []; this.bad = 0; }
  solved() { this.solution = true; return this.win(); }
  async wrong() { this.miss(); this.bad = 1; sfx.no(); await this.wait(1300); this.mood = 'smile'; this.busy = false; this.idle = 0; }
  hint() {
    if (!this.reveals()) return this.key(1 + Math.floor(G.T / 2.2) % 9); const w = this.wanted, t = this.typed; return t.some((v, i) => v !== w[i]) ? this.key('del') : this.key(t.length === w.length ? 'ok' : w[t.length]);
  }
  drawKeys(ctx) {
    const L = this.L; this.drawTray(ctx, L); this.keys.forEach((k, i) => {
      const { x, y } = L.at[i], w = L.kw, h = L.kh; if (k === 'ok') return spr(ctx, 'bOk', x, y, Math.min(w, h) / (this.keys.length > 6 ? 92 : 100)); box(ctx, x - w / 2, y - h / 2, w, h, 14, '#fff', 3); if (typeof k === 'number') return num(ctx, k, x, y, Math.min(h * .62, w * .8));
      if (k === 'del') { const r = Math.min(w, h) * .3; poly(ctx, '#ffd9d3', 3, [x - r * 1.25, y], [x - r * .5, y - r * .8], [x + r * 1.1, y - r * .8], [x + r * 1.1, y + r * .8], [x - r * .5, y + r * .8]); for (const d of [-1, 1]) stroke(ctx, 3.5, INK, [x, y - r * .32 * d], [x + r * .6, y + r * .32 * d]); return; } this.icon(ctx, k, x, y, w);
    });
    if (this.help()) { const q = this.hint(); if (q) this.guide(ctx, q, q); }
  }
  /** Schild oben: Text, dahinter ein Feld für die getippte Zahl. */
  sign(ctx, t, open = true, room = this.L.tall ? G.W - G.right - this.L.sx - 12 : G.W * .62) {
    const L = this.L, own = open ? big(this.typed.join('')) : '', wide = open ? Math.max(own.length, 2) + .8 : 0, len = digits(t).length + wide, f = Math.min(L.sf, (room - 24) / (len * .6)), h = L.sf * 1.5, x = L.sx, y = G.top + 14, w = len * f * .6 + 22, a = digits(t).length * f * .6; box(ctx, x, y, w, h, 14, PAPER, 4); num(ctx, t, x + 11 + a / 2, y + h / 2, f);
    if (open) { const k = wide * f * .6 - 4, X = x + 13 + a; box(ctx, X, y + 6, k, h - 12, 8, this.bad ? '#ffb3a8' : this.solution ? '#c9f0b4' : '#ffe27a', 2.5); num(ctx, own, X + k / 2 + (this.bad ? Math.sin(G.T * 40) * 3 : 0), y + h / 2, f); } return { x, y, w, h };
  }
}

/* ---------- Kistenschiff: zehn Kisten sind eine Palette ---------- */
const PW = 92, CW = 23, QP = 61, QC = 20, HULL = 58;
export class Cargo extends Dock {
  constructor(...a) {
    super('cargo', 'penguin', ...a); const t = this.task, ze = n => ({ z: Math.floor(n / 10), e: n % 10 }); this.deck = ze(t.mode === 'fill' ? t.start : t.a); this.quay = t.mode === 'join' ? ze(t.b) : { z: 0, e: 0 }; this.fly = []; this.flash = this.tilt = this.lean = 0; this.L = this.layout();
  }
  get keys() { const m = this.task?.mode; return m === 'fill' ? [...(this.task.tens ? ['ten'] : []), 'one', 'ok'] : m === 'give' ? ['open', 'ok'] : super.keys; }
  /** Quer stehen Kai und Schiff nebeneinander, hoch liegt das Schiff hinter dem Kai. */
  place(L) {
    L = super.place(L); if (!L.tall) L.fx = G.left + 62 * L.s; const give = this.task.mode === 'give', cols = give ? 2 : 3, D = cols * (PW + 3) + (give ? 4 : 2) * CW + 6, top = G.top + 14 + L.sf * 1.5 + 8, qw = L.tall ? G.W : G.W * .37, room = L.tall ? G.W - 12 : G.W - G.right - qw - 22, deep = L.tall ? HULL + 16 : HULL - 10, base = L.tall ? L.gy - 150 * L.s : L.gy, u = Math.min(room / (D + 42), (base - (L.tall ? top : G.top + 14)) / (128 + deep), 1.9);
    const dy = L.tall ? top + (base - top + (128 - deep) * u) / 2 : base - deep * u, v = L.tall ? Math.min(1.25, L.w / 420) : Math.min((qw - 110 * L.s - L.fx - 24) / 108, (L.gy - top - 26) / 112, 1.5);
    return { ...L, give, cols, D, u, dy, dx: (L.tall ? G.W / 2 : qw + 10 + room / 2) - (D + 4) * u / 2, edge: L.tall ? dy + (HULL + 4) * u : qw, v, qx: L.tall ? G.W / 2 - 52 * v : L.fx + 110 * L.s + 16, qy: L.tall ? L.gy - 8 : L.gy - 2, px: L.tall ? L.px : L.fx + 70 * L.s };
  }
  /** Links unten und Größe eines Stücks auf dem Schiff oder am Kai. Lose Kisten stehen zu fünft übereinander. */
  seat(side, k, i) {
    const L = this.L; if (side === 'deck') { const [x, y] = k === 'z' ? [i % L.cols * (PW + 3), Math.floor(i / L.cols) * PW * TALL] : [L.cols * (PW + 3) + Math.floor(i / 5) * CW, i % 5 * CW]; return [L.dx + x * L.u, L.dy - y * L.u, (k === 'z' ? PW : CW) * L.u]; }
    const [x, y] = k === 'z' ? [0, i * QP * TALL] : [QP + 5 + Math.floor(i / 5) * QC, i % 5 * QC]; return [L.qx + x * L.v, L.qy - y * L.v, (k === 'z' ? QP : QC) * L.v];
  }
  goal() { return this.task.sol; }
  worth(d) { return d.z * 10 + d.e; }
  send(k, from, side, then) { this.fly.push({ k, from, side, i: this[side][k] - 1, t: 0, then }); }
  act(k) {
    if (k === 'open') { if (!this.deck.z || this.deck.e > 9 || this.fly.length) return sfx.no(); const [x, y, w] = this.seat('deck', 'z', --this.deck.z); this.deck.e += 10; sfx.boing(); burst(x + w / 2, y - 14, 12, { cols: ['#a0744b', STACK] }); return; }
    const q = k === 'ten' ? 'z' : 'e'; if (this.deck.e > 9) return; if (this.worth(this.deck) + (q === 'z' ? 10 : 1) > 89) return sfx.no(); const L = this.L; this.deck[q]++; sfx.pick(); this.send(q, [L.qx + 20, L.qy - 20, (q === 'z' ? QP : QC) * L.v], 'deck', () => this.land());
  }
  /** Zehn lose Kisten rasten zu einer Palette ein. */
  land() { sfx.rod(.5); if (this.deck.e < 10) return; this.deck.e -= 10; this.deck.z++; const [x, y, w] = this.seat('deck', 'z', this.deck.z - 1); sfx.win(); this.flash = 1; burst(x + w / 2, y - 16, 16); }
  /** Auf dem Schiff antippen: Beim Laden geht das Stück zurück, beim Herausgeben kommt es an den Kai. */
  touch(x, y) {
    const m = this.task.mode; if (m === 'join' || this.fly.length) return; const hit = (side, k) => { for (let i = this[side][k] - 1; i >= 0; i--) { const [a, b, w] = this.seat(side, k, i), h = k === 'z' ? w * TALL : w; if (x > a - 8 && x < a + w + 8 && y < b + 8 && y > b - h - 8) return true; } return false; };
    for (const side of ['deck', 'quay']) for (const k of ['e', 'z']) if (hit(side, k)) {
      const from = this.seat(side, k, this[side][k] - 1); if (m === 'fill') { if (k === 'z' && !this.task.tens) return sfx.no(); this.deck[k]--; return sfx.boing(); }
      const to = side === 'deck' ? 'quay' : 'deck'; if (to === 'quay' && this.quay[k] >= (k === 'z' ? 4 : 9) || to === 'deck' && k === 'e' && this.deck.e > 18) return sfx.no(); this[side][k]--; this[to][k]++; sfx.pick(); return this.send(k, from, to, () => sfx.rod(.4));
    }
  }
  async check() {
    const t = this.task; if (t.mode === 'join') return super.check(); this.busy = true; while (this.fly.length) await this.wait(60); const n = this.worth(t.mode === 'fill' ? this.deck : this.quay); if (RIGHT.cargo(t, n)) return this.solved(); this.tilt = .05 * Math.sign(n - t.sol); await this.wrong(); this.tilt = 0;
  }
  /** Zwei Ladungen: Erst nach der richtigen Zahl kommt die Ware vom Kai dazu. */
  async solved() {
    if (this.task.mode === 'join') for (const k of ['z', 'e']) while (this.quay[k]) { const from = this.seat('quay', k, --this.quay[k]); this.deck[k]++; sfx.pick(); this.send(k, from, 'deck', () => this.land()); await this.wait(k === 'z' ? 480 : 300); while (this.fly.length) await this.wait(60); }
    return super.solved();
  }
  play(dt) { for (const f of this.fly) f.t += dt / .42; const done = this.fly.filter(f => f.t >= 1); this.fly = this.fly.filter(f => f.t < 1); done.forEach(f => f.then()); this.flash = Math.max(0, this.flash - dt * 1.6); this.lean = lerp(this.lean, this.tilt + Math.sin(G.T * 1.3) * .004, 1 - Math.exp(-dt * 9)); }
  hint() {
    const t = this.task, mid = ([x, y, w]) => ({ x: x + w / 2, y: y - w * .25 }), last = (side, k) => mid(this.seat(side, k, this[side][k] - 1)); if (t.mode === 'join') return super.hint();
    if (t.mode === 'fill') { const d = t.goal - this.worth(this.deck); if (!this.reveals()) return this.key(t.tens && Math.floor(G.T / 2.2) % 2 ? 'ten' : 'one'); return !d ? this.key('ok') : d > 0 ? this.key(d > 9 && t.tens ? 'ten' : 'one') : last('deck', this.deck.e ? 'e' : 'z'); }
    if (!this.reveals()) return this.deck.e && Math.floor(G.T / 2.2) % 2 ? last('deck', 'e') : this.key('open'); const z = Math.floor(t.b / 10), e = t.b % 10, q = this.quay; if (q.z === z && q.e === e) return this.key('ok');
    return q.e > e ? last('quay', 'e') : q.z > z ? last('quay', 'z') : q.e < e ? this.deck.e ? last('deck', 'e') : this.key('open') : last('deck', 'z');
  }
  icon(ctx, k, x, y, w) { if (k === 'ten') return pallet(ctx, x - w * .41, y + w * .2, w * .82); if (k === 'one') return crate(ctx, x - w * .24, y + w * .24, w * .48); pallet(ctx, x - w * .42, y + w * .14, w * .4); stroke(ctx, 3.5, INK, [x + w * .02, y], [x + w * .12, y]); stroke(ctx, 3.5, INK, [x + w * .07, y - w * .06], [x + w * .13, y], [x + w * .07, y + w * .06]); for (let j = 0; j < 4; j++) crate(ctx, x + w * .18 + j % 2 * w * .13, y + w * .13 - (j > 1 ? w * .13 : 0), w * .12); }
  /** Anzahl in zwei Farben: links Zehner, rechts Einer. */
  tiles(ctx, d, x, y, h) { for (const [v, col, i] of [[d.z, STACK, 0], [d.e, WOOD, 1]]) { box(ctx, x + (i - 1) * h * 1.18 + h * .05, y - h / 2, h * 1.08, h, h * .25, col, 3); num(ctx, v, x + (i - .5) * h * 1.18, y, h * .74); } }
  draw(ctx) {
    const L = this.L, t = this.task, { u, dx, dy, D, edge, tall, gy } = L, { W, H } = G, one = (k, x, y, w) => k === 'z' ? pallet(ctx, x, y, w) : crate(ctx, x, y, w); this.drawSky(ctx);
    const sea = dy + 16 * u; ctx.fillStyle = '#35b0c6'; ctx.fillRect(tall ? 0 : edge, sea, W, H); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = (tall ? 0 : edge) + 16 + i * 97 % Math.max(60, W - (tall ? 0 : edge) - 50) + Math.sin(G.T + i) * 6, y = sea + 12 + i * 23 % Math.max(14, HULL * u); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 16, y); ctx.stroke(); }
    const away = this.happy ? Math.max(0, this.clock - (this.left ??= this.clock) - 1) ** 2 * 300 : 0; ctx.save(); ctx.translate(away + dx + D * u / 2, dy + Math.sin(G.T * 1.4) * 2); ctx.rotate(this.lean); ctx.translate(-dx - D * u / 2, -dy);
    const X = a => dx + a * u, Y = a => dy + a * u; poly(ctx, '#e8435a', 4, [X(-16), Y(0)], [X(D + 20), Y(0)], [X(D - 6), Y(HULL)], [X(14), Y(HULL)]); stroke(ctx, 6 * u, PAPER, [X(0), Y(12)], [X(D + 6), Y(12)]);
    for (const k of ['z', 'e']) for (let i = 0; i < this.deck[k]; i++) if (!this.fly.some(f => f.side === 'deck' && f.k === k && f.i === i)) { one(k, ...this.seat('deck', k, i)); if (this.flash && k === 'z' && i === this.deck.z - 1) { const [x, y, w] = this.seat('deck', k, i); ctx.globalAlpha = this.flash * .7; box(ctx, x, y - w * TALL, w, w * TALL, 6, '#fff'); ctx.globalAlpha = 1; } }
    this.tiles(ctx, this.deck, X(D / 2), Y(HULL * .6), Math.max(24, 32 * u)); ctx.restore();
    // Der Kai: quer links neben dem Schiff, hoch davor.
    if (tall) { const y = Math.max(edge, gy - 128 * L.v); ctx.fillStyle = this.look.cliff; ctx.fillRect(0, y, W, H); ctx.fillStyle = this.look.grass; ctx.fillRect(0, y, W, 12); } else { ctx.fillStyle = this.look.cliff; ctx.fillRect(0, gy, edge, H); ctx.fillStyle = this.look.grass; ctx.fillRect(0, gy - 4, edge, 14); ctx.fillStyle = INK; ctx.fillRect(edge - 2, gy - 4, 4, H); }
    for (const k of ['z', 'e']) for (let i = 0; i < this.quay[k]; i++) if (!this.fly.some(f => f.side === 'quay' && f.k === k && f.i === i)) one(k, ...this.seat('quay', k, i)); if (t.mode === 'give') this.tiles(ctx, this.quay, L.qx + 52 * L.v, tall ? L.gy - 118 * L.v - 16 : L.qy - 102 * L.v - 16, 24);
    if (t.mode === 'fill') { pallet(ctx, L.qx, L.qy, QP * L.v); for (const i of [0, 1, 2]) crate(ctx, L.qx + (QP + 5 + i % 2 * QC) * L.v, L.qy - (i > 1 ? QC : 0) * L.v, QC * L.v); }
    for (const f of this.fly) { const to = this.seat(f.side, f.k, f.i), q = ease(f.t), x = lerp(f.from[0], to[0], q), y = lerp(f.from[1], to[1], q) - Math.sin(q * Math.PI) * 60 * L.s, w = lerp(f.from[2], to[2], q); stroke(ctx, 3, INK, [x + w / 2, 0], [x + w / 2, y - (f.k === 'z' ? w * TALL : w)]); one(f.k, x, y, w); }
    this.drawCast(ctx); const [z, e] = [Math.floor(t.goal / 10) * 10, t.goal % 10];
    if (t.mode === 'join') this.sign(ctx, `${t.a} + ${t.b} = `); else if (this.solution) this.sign(ctx, t.mode === 'give' ? `${t.a} − ${t.b} = ${t.goal}` : e ? `${z} + ${e} = ${t.goal}` : String(t.goal), false); else { const q = this.sign(ctx, `${t.mode === 'give' ? '− ' : ''}${t.mode === 'give' ? t.b : t.goal}   `, false), c = q.h * .46; crate(ctx, q.x + q.w - c - 12, q.y + q.h / 2 + c / 2, c); } this.drawKeys(ctx);
  }
}

/* ---------- Große Zahlen: aus Containern lesen und runden ---------- */
export class Place extends Dock {
  constructor(...a) { super('place', 'penguin', ...a); }
  get most() { return 7; }
  goal() { return this.task.sol; }
  draw(ctx) {
    const L = this.L, t = this.task, { tall, s } = L, x0 = tall ? 12 : L.fx + 62 * s, x1 = tall ? G.W - 12 : L.px - 62 * s, y0 = G.top + 14 + L.sf * 1.5 + 12, y1 = L.floor - 6, cx = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0; this.drawSky(ctx); this.mound(ctx); this.drawCast(ctx);
    if (t.round) this.line(ctx, cx, y0 + h / 2, w, h); else {
      const n = t.parts.length, cols = tall ? Math.min(2, n) : n > 4 ? 3 : n > 3 ? 2 : n, rows = Math.ceil(n / cols), cw = Math.min(w / cols - 12, 230), ch = Math.min(h / rows - 10, rows > 1 ? 84 : 110);
      t.parts.forEach(([v, k], i) => { const r = Math.floor(i / cols), m = Math.min(cols, n - r * cols), x = cx + (i % cols - (m - 1) / 2) * (cw + 12), y = y0 + h / 2 + (r - (rows - 1) / 2) * (ch + 10) - (this.happy ? Math.abs(Math.sin(G.T * 8 + i)) * 7 : 0); box(ctx, x - cw / 2, y - ch / 2, cw, ch, 13, PAPER, 3); num(ctx, `${k} ×`, x - cw * .3, y, Math.min(ch * .46, cw * .2)); container(ctx, x + cw * .19, y, cw * .56, ch * .66, v); });
    }
    this.sign(ctx, t.round ? `${big(t.n)} ≈ ` : '= '); this.drawKeys(ctx);
  }
  /** Zahlenstrahl zwischen den beiden Nachbarn. Nach einem Fehlversuch steht die Zahl an ihrem Platz. */
  line(ctx, cx, cy, w, h) {
    const { n, round } = this.task, a = Math.floor(n / round) * round, k = w * .38, y = cy + h * .12, x0 = cx - k, f = clamp(w * .055, 17, 30), on = this.misses || this.happy; container(ctx, cx, cy - h * .3, clamp(w * .3, 90, 170), clamp(h * .24, 34, 64), round); stroke(ctx, 6, INK, [x0, y], [cx + k, y]);
    for (let i = 0; i <= 10; i++) { const x = x0 + k * i / 5, q = i % 10 ? i === 5 ? 13 : 8 : 19; stroke(ctx, 4, INK, [x, y - q], [x, y + q]); } for (const [v, x] of [[a, x0], [a + round, cx + k]]) num(ctx, on ? big(v) : '?', x, y + 20 + f * .7, f);
    if (on) { const x = x0 + 2 * k * (n - a) / round; poly(ctx, '#e8435a', 3, [x - 11, y - 34], [x + 11, y - 34], [x, y - 11]); }
  }
}

/* ---------- Schriftlich rechnen: untereinander, von den Einern an ---------- */
export class Column extends Dock {
  constructor(...a) { super('column', 'penguin', ...a); this.red = 9; }
  get most() { return 7; }
  goal() { const { a, b, op } = this.task; return op === '+' ? a + b : op === '−' ? a - b : a * b; }
  get answer() { return Number([...this.typed].reverse().join('')); }
  get wanted() { return super.wanted.reverse(); }
  /** Richtige Einer, Zehner und so weiter bleiben stehen, ab der ersten falschen Stelle geht es neu los. */
  async check() {
    if (!this.typed.length) return sfx.no(); this.busy = true; await this.wait(250); if (RIGHT.column(this.task, this.answer) && this.typed.length === this.wanted.length) return this.solved();
    const w = this.wanted; let i = 0; while (i < this.typed.length && this.typed[i] === w[i]) i++; this.red = i; await this.wrong(); this.typed = this.typed.slice(0, i); this.red = 9; this.bad = 0;
  }
  /** Merkziffern je Spalte, von den Einern an. Beim Minus steht dort, was geborgt wurde. */
  carry() { const { a, b, op } = this.task, A = String(a).split('').reverse().map(Number), B = String(b).split('').reverse().map(Number), out = []; let u = 0; for (let i = 0; i < 7; i++) { out.push(u); const x = A[i] || 0, y = B[i] || 0, s = op === '+' ? x + y + u : op === '−' ? x - y - u : x * b + u; u = op === '−' ? s < 0 ? 1 : 0 : Math.floor(s / 10); } return out; }
  draw(ctx) {
    const L = this.L, { a, b, op } = this.task, { tall, s } = L, n = Math.max(4, this.wanted.length + 1, String(a).length + 1), y0 = tall ? L.top : G.top + 12, h = Math.min((L.floor - 6 - y0) / 4.15, 84), room = tall ? G.W - 36 : L.px - L.fx - 150 * s, w = Math.min(room / n, h * .9), f = Math.min(h * .68, w * 1.15), x0 = L.cx - n * w / 2, X = i => x0 + (n - .5 - i) * w, Y = r => y0 + 4 + h * (r + .5); this.drawSky(ctx); this.mound(ctx); this.drawCast(ctx);
    box(ctx, x0 - 12, y0, n * w + 24, h * 4 + 8, 16, PAPER, 4); for (let i = 1; i < n; i++) stroke(ctx, 1.5, 'rgba(36,64,90,.14)', [x0 + i * w, y0 + 8], [x0 + i * w, y0 + h * 4]);
    const row = (v, r) => String(v).split('').reverse().forEach((d, i) => num(ctx, d, X(i), Y(r), f)); row(a, 0); row(b, 1); num(ctx, op, X(Math.min(n - 1, Math.max(String(b).length, op === '·' ? 1 : String(a).length))), Y(1), f); stroke(ctx, 5, INK, [x0, y0 + 4 + h * 2.9], [x0 + n * w, y0 + 4 + h * 2.9]);
    const k = this.typed.length, cell = (i, col, line) => box(ctx, X(i) - w / 2 + 3, Y(3) - h * .42, w - 6, h * .86, 9, col, line); if (!this.busy && k < n) cell(k, '#ffe27a', 3); this.typed.forEach((d, i) => { if (i >= this.red) cell(i, '#ffb3a8', 0); num(ctx, d, X(i), Y(3) - (this.happy ? Math.abs(Math.sin(G.T * 8 + i)) * 6 : 0), f); });
    // Merkziffern erscheinen für fertige Spalten, nach einem Fehlversuch auch für die nächste.
    this.carry().forEach((u, i) => { if (u && i <= (this.misses ? k : k - 1) && i < n) num(ctx, (op === '−' ? '−' : '') + u, X(i), Y(2), f * .5, '#e8435a'); }); this.drawKeys(ctx);
  }
}
