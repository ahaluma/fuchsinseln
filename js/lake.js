// Wasserinsel: einen Krug bis zum Strich füllen, Säcke wiegen und mit zwei Krügen ohne Striche abmessen.
import { num } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp, size } from './core.js';
import { deci, digits } from './i18n.js';
import { RIGHT, pourWay, tip } from './isletasks.js';
import { INK, PAPER, box, dot, oval, poly, stroke } from './pen.js';
import { Dock } from './pier.js';

/** Seeufer mit Schilf und hellem Himmel. */
export const SHORE = { sky: ['#7fd0f0', '#eafaf6'], hills: ['#9fdcd2', '#6cc7c4'], cliff: '#b6a074', line: '#94805a', grass: '#8bd08a', trees: ['tree2', 'tree', 'tree2', 'tree3'] };
const WET = '#35b0c6', TINT = ['#3f8efc', '#ff914d'], sum = a => a.reduce((x, v) => x + v, 0);
const both = (v, A, e) => [v >= 1000 ? `${Math.floor(v / 1000)} ${A}` : '', v % 1000 ? `${v % 1000} ${e}` : ''].filter(Boolean).join(' '), mixed = v => `${Math.floor(v / 100) || ''}${v >= 100 && v % 100 ? ' ' : ''}${{ 0: '', 25: '¼', 50: '½', 75: '¾' }[v % 100]} l`, point = e => v => `${deci(v, 1000)} ${e}`, whole = e => v => `${v} ${e}`;
/** Je Einheit: wie ein Stück heißt und wie die ganze Menge auf dem Schild steht. */
const UNIT = {
  l: [whole('l'), whole('l')], half: [mixed, mixed], ml: [v => both(v, 'l', 'ml'), v => both(v, 'l', 'ml')], quarter: [v => v < 100 ? `${v * 10} ml` : '1 l', mixed], litre: [v => both(v, 'l', 'ml'), point('l')], cup: [whole('ml'), point('l')],
  kg: [whole('kg'), whole('kg')], g: [whole('g'), whole('g')], kilo: [v => both(v, 'kg', 'g'), v => both(v, 'kg', 'g')], kilos: [v => both(v, 'kg', 'g'), point('kg')], tons: [v => both(v, 't', 'kg'), point('t')],
};
/** Schild, Mitte bei x und y. */
const tag = (ctx, t, x, y, f, col = PAPER) => { const w = digits(t).length * f * .56 + f * .9; box(ctx, x - w / 2, y - f * .75, w, f * 1.5, f * .4, col, 3); num(ctx, t, x, y, f); return w; };
/** Glas mit Wasser, unten Mitte bei x und y, full von 0 bis 1. Mit Henkel ist es ein Krug. */
export function glass(ctx, x, y, w, h, full, handle, col = INK) {
  if (handle) for (const [k, c] of [[w * .1, INK], [Math.max(1, w * .1 - 5), '#e4f4fa']]) { ctx.beginPath(); ctx.ellipse(x + w / 2, y - h * .52, w * .2, h * .26, 0, -1.5, 1.5); ctx.lineWidth = k; ctx.strokeStyle = c; ctx.stroke(); }
  const q = Math.min(w, h) * .12; box(ctx, x - w / 2, y - h, w, h, q, 'rgba(235,248,253,.9)'); const H = (h - 6) * clamp(full, 0, 1); if (H > 1) { box(ctx, x - w / 2 + 3, y - 3 - H, w - 6, H, Math.min(q, H / 2), WET); oval(ctx, x, y - 3 - H, w / 2 - 4, Math.min(5, w * .05), '#7fd6e4'); } box(ctx, x - w / 2, y - h, w, h, q, null, 4); if (col !== INK) box(ctx, x - w / 2, y - h * .12, w, h * .12, q * .5, col, 3);
}
/** Gewicht mit Griff, unten Mitte bei x und y. */
export const weight = (ctx, x, y, s, t) => { dot(ctx, x, y - s * .92, s * .17, '#8fa3b5', 3); poly(ctx, '#6b7f92', 3, [x - s * .38, y - s * .8], [x + s * .38, y - s * .8], [x + s * .54, y], [x - s * .54, y]); if (t) num(ctx, t, x, y - s * .37, Math.min(s * .36, s * 1.45 / digits(t).length), '#fff'); };
/** Sack mit Schild, unten Mitte bei x und y. */
export const bag = (ctx, x, y, s, t) => {
  ctx.beginPath(); ctx.moveTo(x - s * .2, y - s); ctx.quadraticCurveTo(x - s * .75, y - s * .5, x - s * .55, y); ctx.lineTo(x + s * .55, y); ctx.quadraticCurveTo(x + s * .75, y - s * .5, x + s * .2, y - s); ctx.closePath(); ctx.fillStyle = '#dcb47c'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  poly(ctx, '#dcb47c', 3, [x - s * .16, y - s * .98], [x - s * .28, y - s * 1.18], [x + s * .28, y - s * 1.18], [x + s * .16, y - s * .98]); stroke(ctx, 5, '#e8435a', [x - s * .2, y - s * .96], [x + s * .2, y - s * .96]); if (t) tag(ctx, t, x, y - s * .48, Math.min(s * .34, s * 1.75 / digits(t).length));
};

/** Stücke zusammenstellen, bis die Menge genau stimmt. Ist es zu viel, kommt das letzte Stück zurück. */
class Measure extends Dock {
  constructor(...a) { super(...a); this.dress(SHORE); this.v = 0; }
  get keys() { return [...(this.task?.pieces || [1, 1]).map((_, i) => 'p' + i), 'del']; }
  /** Auch die längste Auswahl bleibt in einer Zeile. */
  layout() { const n = this.keys.length, room = Math.min(G.W - 24 - G.left - G.right, 920) - 18, c = Math.min(clamp(108 * size(), 76, 124), room / n - 14), h = clamp(82 * size(), 60, 96), T = this.slots(n, c, h); return this.place({ ...T, kw: c, kh: h, ...this.stage(T.ty) }); }
  get used() { return sum(this.typed); }
  name(v) { return UNIT[this.task.unit][0](v); }
  all(v) { return UNIT[this.task.unit][1](v); }
  async act(k) {
    const v = this.task.pieces[k[1]]; if (this.typed.length >= 12) return sfx.no(); this.typed.push(v); this.mood = 'smile'; sfx.count(this.typed.length); if (this.used < this.task.n) return;
    this.busy = true; await this.wait(650); if (RIGHT[this.kind](this.task, this.typed)) return this.solved(); await this.wrong(); this.typed.pop(); this.bad = 0;
  }
  play(dt) { this.v = lerp(this.v, this.used / this.task.n, 1 - Math.exp(-dt * 7)); }
  /** Passt der Rest nicht mehr in zwölf Stücke, geht die Hand zur Rücktaste. */
  hint() {
    const { pieces, n } = this.task; if (!this.reveals()) return this.key('p' + Math.floor(G.T / 2.2) % pieces.length); let left = n - this.used, k = this.typed.length, first = -1; while (left > 0) { const i = pieces.findIndex(v => v <= left); if (first < 0) first = i; left -= pieces[i]; k++; } return this.key(k > 12 ? 'del' : 'p' + Math.max(0, first));
  }
  sumUp(ctx) { if (this.happy) { const L = this.L, t = this.typed.map(v => this.name(v)).join(' + '), f = clamp((G.W - 40) / (digits(t).length * .6), 12, 24 * L.s + 4); tag(ctx, t, G.W / 2, L.tall ? G.top + this.btnR() * 2 + 30 : L.ty - 20, f, '#c9f0b4'); } }
}

/* ---------- Krug ---------- */
export class Jug extends Measure {
  constructor(...a) { super('jug', 'frog', ...a); }
  place(L) { L = super.place(L); const y0 = L.tall ? L.top : G.top + 12, y1 = L.tall ? L.floor - 4 : L.gy - 6, h = Math.min(y1 - y0, 340), w = Math.min(h * .78, L.tall ? G.W * .44 : (L.px - L.fx) * .36); return { ...L, h, w, mx: L.tall ? G.W * .58 : L.cx + 20, y: y1, line: h * .76 }; }
  icon(ctx, k, x, y, w) { const i = Number(k[1]), h = this.L.kh, s = h * (.54 - i * .09), t = this.name(this.task.pieces[i]), f = Math.min(h * .3, w * .8 / (digits(t).length * .56)); glass(ctx, x, y + h * .12, s * .84, s, .86); num(ctx, t, x, y + h * .29, f); }
  draw(ctx) {
    const { mx, y, w, h, line } = this.L, n = this.task.n; this.drawSky(ctx); this.mound(ctx); oval(ctx, mx, y, w * .7, 11, 'rgba(36,64,90,.15)'); glass(ctx, mx, y, w, h, this.v * line / h, true);
    // Jedes Stück hinterlässt einen hellen Strich, damit zu sehen ist, was schon drin ist.
    let s = 0; for (const v of this.typed.slice(0, this.happy ? -1 : undefined)) { s += v; if (s < n) stroke(ctx, 2.5, 'rgba(255,255,255,.75)', [mx - w * .43, y - 3 - s / n * line], [mx + w * .43, y - 3 - s / n * line]); }
    const Y = y - 3 - line, t = this.all(n), f = clamp(h * .11, 20, 32), W = digits(t).length * f * .56 + f * .9; ctx.save(); ctx.setLineDash([12, 8]); stroke(ctx, 5, '#e8435a', [mx - w / 2, Y], [mx + w / 2, Y]); ctx.restore(); tag(ctx, t, Math.max(W / 2 + 8, mx - w / 2 - W / 2 - 6), Y, f, this.bad ? '#ffb3a8' : this.happy ? '#c9f0b4' : '#ffe27a'); this.drawCast(ctx); this.sumUp(ctx); this.drawKeys(ctx);
  }
}

/* ---------- Waage mit Gewichten ---------- */
export class Weigh extends Measure {
  constructor(...a) { super('weigh', 'frog', ...a); this.lean = -.17; }
  place(L) { L = super.place(L); const x0 = L.tall ? 10 : L.fx + 56 * L.s, x1 = L.tall ? G.W - 10 : L.px - 60 * L.s, y0 = L.tall ? L.top : G.top + 12, y1 = L.tall ? L.floor - 2 : L.gy - 4, h = Math.min(y1 - y0, 330), b = Math.min((x1 - x0) / 3.15, h * .8, 220); return { ...L, b, mx: (x0 + x1) / 2, y: y1, head: y1 - h + b * .2 + 12, hang: h - b * .4 - 46 }; }
  play(dt) { super.play(dt); const d = this.used / this.task.n - 1; this.lean = lerp(this.lean, d ? clamp(d * .3, -.17, .17) + Math.sign(d) * .03 : 0, 1 - Math.exp(-dt * 5)); }
  icon(ctx, k, x, y, w) { const i = Number(k[1]); weight(ctx, x, y + this.L.kh * .38, this.L.kh * .76 * (1 - i * .07), this.name(this.task.pieces[i])); }
  draw(ctx) {
    const { mx, y, head, b, hang } = this.L, a = this.lean, sacks = this.task.sacks; this.drawSky(ctx); this.mound(ctx); oval(ctx, mx, y, b * .5, 9, 'rgba(36,64,90,.15)'); box(ctx, mx - b * .3, y - 16, b * .6, 16, 6, '#a5673f', 4); box(ctx, mx - 7, head, 14, y - head - 14, 5, '#c98f5e', 4);
    for (const d of [-1, 1]) {
      const X = mx + d * Math.cos(a) * b, Y = head + d * Math.sin(a) * b, P = Y + hang; stroke(ctx, 3, INK, [X - b * .5, P], [X, Y], [X + b * .5, P]);
      if (d < 0) sacks.forEach((v, i) => bag(ctx, X + (i - (sacks.length - 1) / 2) * b * .54, P, Math.min(hang * .62, sacks.length > 1 ? b * .46 : b * .66), this.all(v)));
      else { const m = this.typed.length, per = m > 8 ? 4 : 3, q = Math.min(b * (per > 3 ? .24 : .32), hang / (Math.ceil(m / per) + .6)); this.typed.forEach((v, i) => { const r = Math.floor(i / per), c = Math.min(per, m - r * per); weight(ctx, X + (i % per - (c - 1) / 2) * q * 1.1, P - r * q * 1.06, q, this.name(v)); }); }
      poly(ctx, d < 0 ? '#ffd23f' : '#5aa9ff', 4, [X - b * .56, P], [X + b * .56, P], [X + b * .42, P + 14], [X - b * .42, P + 14]);
    }
    for (const [w, c] of [[14, INK], [7, this.bad ? '#ffb3a8' : '#ffd23f']]) stroke(ctx, w, c, [mx - Math.cos(a) * b, head - Math.sin(a) * b], [mx + Math.cos(a) * b, head + Math.sin(a) * b]); dot(ctx, mx, head, 11, this.happy ? '#7ed957' : '#e8435a', 4); this.drawCast(ctx); this.sumUp(ctx); this.drawKeys(ctx);
  }
}

/* ---------- Umfüllen ---------- */
/** Füllen, ausleeren, umgießen, bis in einem Krug genau z Liter sind. Jeder Weg zählt. */
export class Pour extends Dock {
  constructor(...a) { super('pour', 'frog', ...a); this.dress(SHORE); this.now = [0, 0]; this.see = [0, 0]; }
  get keys() { return G.H > G.W ? ['fa', 'ab', 'fb', 'ea', 'ba', 'eb'] : ['fa', 'ea', 'ab', 'ba', 'eb', 'fb']; }
  /** Im Hochformat zwei Reihen: links der große Krug, rechts der kleine, dazwischen das Umgießen. */
  layout() {
    const { W, H } = G, tall = H > W, per = tall ? 3 : 6, rows = tall ? 2 : 1, tw = Math.min(W - 24 - G.left - G.right, 760), kw = Math.min(tw / per - 14, 104), kh = clamp(H * .15, 52, 72), th = rows * (kh + 8) + 16, ty = H - G.bottom - th - 10;
    return this.place({ th, ty, tw, tx: (W - tw) / 2, kw, kh, at: Array.from({ length: 6 }, (_, i) => ({ x: W / 2 + (i % per - (per - 1) / 2) * (kw + 12), y: ty + 12 + Math.floor(i / per) * (kh + 8) + kh / 2 })), ...this.stage(ty) });
  }
  place(L) { L = super.place(L); const x0 = L.tall ? 14 : L.fx + 60 * L.s, x1 = L.tall ? G.W - 14 : L.px - 62 * L.s, y0 = L.tall ? L.top : G.top + 12, y1 = L.tall ? L.floor - 4 : L.gy - 6, w = x1 - x0, cw = clamp(w * .2, 64, 104), u = Math.min((y1 - y0 - 8) / this.task.a, 46), jw = Math.min((w - cw) * .36, 130), mx = (x0 + x1) / 2; return { ...L, u, jw, cw, mx, y: y1, y0, xs: [mx - cw / 2 - 14 - jw / 2, mx + cw / 2 + 14 + jw / 2] }; }
  async act(k) {
    const t = this.task, n = tip(t, this.now, k); if (String(n) === String(this.now)) return sfx.no(); this.now = n; this.typed.push(k); sfx.rod(.5); if (RIGHT.pour(t, this.typed)) { this.busy = true; await this.wait(700); burst(this.L.xs[n.indexOf(t.z)], this.L.y - t.z * this.L.u, 20); return this.solved(); }
    // Wer lange herumprobiert, bekommt früher Hilfe. Das Wasser bleibt, wie es ist.
    if (this.typed.length % (t.sol.length * 2 + 4) === 0) { this.miss(); await this.wait(700); this.mood = 'smile'; }
  }
  play(dt) { this.see = this.see.map((v, i) => lerp(v, this.now[i], 1 - Math.exp(-dt * 7))); }
  hint() { return this.key(this.reveals() ? pourWay(this.task, this.now)[0] || 'fa' : this.keys[Math.floor(G.T / 2.2) % 6]); }
  /** f: Hahn füllt, e: ausleeren, sonst ein Pfeil von Krug zu Krug. Die Farbe am Fuß sagt, welcher Krug gemeint ist. */
  icon(ctx, k, x, y, w) {
    const h = this.L.kh, q = Math.min(h * .5, w * .42), cup = (X, i, full) => glass(ctx, X, y + h * .36, q * (i ? .72 : .84), q * (i ? .8 : 1.1), full, false, TINT[i]); if (k === 'ab' || k === 'ba') { cup(x - w * .28, 0, k === 'ab' ? .8 : .25); cup(x + w * .28, 1, k === 'ab' ? .25 : .8); const d = k === 'ab' ? 1 : -1; stroke(ctx, 4.5, INK, [x - 9 * d, y - h * .24], [x + 9 * d, y - h * .24]); stroke(ctx, 4.5, INK, [x + 3 * d, y - h * .24 - 6], [x + 10 * d, y - h * .24], [x + 3 * d, y - h * .24 + 6]); return; }
    const i = k[1] === 'a' ? 0 : 1, X = x - w * .14, Y = y - h * .02; cup(X, i, k[0] === 'f' ? .9 : 0); if (k[0] === 'f') { const z = x + w * .26; oval(ctx, z, Y + 3, h * .12, h * .14, WET, 2.5); poly(ctx, WET, 0, [z - h * .1, Y], [z, Y - h * .24], [z + h * .1, Y]); stroke(ctx, 2.5, INK, [z - h * .11, Y], [z, Y - h * .25], [z + h * .11, Y]); } else { const z = x + w * .28; stroke(ctx, 4.5, INK, [z, Y - h * .2], [z, Y + h * .18]); stroke(ctx, 4.5, INK, [z - 7, Y + h * .06], [z, Y + h * .19], [z + 7, Y + h * .06]); }
  }
  draw(ctx) {
    const { u, jw, cw, mx, y, y0, xs, tall } = this.L, t = this.task, size = [t.a, t.b], f = Math.min(cw * .36, 30); this.drawSky(ctx); this.mound(ctx);
    size.forEach((n, i) => { const x = xs[i], h = n * u, v = this.now[i], done = this.happy && v === t.z; oval(ctx, x, y, jw * .6, 9, 'rgba(36,64,90,.15)'); glass(ctx, x, y - (done ? Math.abs(Math.sin(G.T * 8)) * 8 : 0), jw, h, this.see[i] / n, false, TINT[i]); if (v) { const q = Math.min(u * .9, 32), low = v * u < h * .12 + q * 1.3; num(ctx, v, x, y - (low ? v * u + q * .75 : (v * u + h * .12) / 2), q, low ? INK : '#fff'); } tag(ctx, `${n} l`, x, y - h + 17, Math.min(20, jw * .2)); });
    const Y = tall ? y - t.a * u * .62 : y0 + cw * .62; box(ctx, mx - cw / 2, Y - cw * .55, cw, cw * 1.1, 14, this.happy ? '#c9f0b4' : '#ffe27a', 4); num(ctx, `${t.z} l`, mx, Y - cw * .2, f); glass(ctx, mx, Y + cw * .42, cw * .36, cw * .4, .7); this.drawCast(ctx); this.drawKeys(ctx);
  }
}
