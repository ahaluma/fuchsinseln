// Postkarten der Tierfreunde: eine groß, oder alle im Album. Ein gestrichelter Rahmen zeigt, was noch fehlt.
import { drawFox, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, go } from './core.js';
import { PAGE } from './friends.js';
import { CARDS, cards, writers } from './post.js';

/** Himmel und Ton je Karte: Tag, Abend, Nacht. */
const TIME = [null, ['#ff9e7a', 'rgba(255,130,80,.22)'], ['#27336b', 'rgba(25,35,95,.38)']];
/** Zeichnet die Postkarte `n` von Tier `f` mit der Mitte in x, y und der Breite w. */
export function postcard(ctx, f, n, x, y, w, joy = true) {
  const h = w * .7, s = w / 300, [icon, sky, land] = PAGE[f.place], t = TIME[n], L = x - w / 2, O = y - h / 2;
  rr(ctx, L, O, w, h, 12 * s); ctx.fillStyle = '#fff'; ctx.fill(); ctx.save(); rr(ctx, L + 10 * s, O + 10 * s, w - 20 * s, h - 20 * s, 6 * s); ctx.clip();
  ctx.fillStyle = t ? t[0] : sky; ctx.fillRect(L, O, w, h);
  if (n === 2) { ctx.fillStyle = '#fff7d0'; ctx.beginPath(); for (const [a, b] of [[-120, -70], [-60, -45], [-15, -78], [40, -50], [-95, -20]]) { ctx.moveTo(x + a * s + 3 * s, y + b * s); ctx.arc(x + a * s, y + b * s, 3 * s, 0, 7); } ctx.fill(); }
  ctx.beginPath(); ctx.arc(x - 98 * s, y - (n === 1 ? 14 : 52) * s, 23 * s, 0, 7); ctx.fillStyle = n === 2 ? '#f4f1dc' : n ? '#ffe27a' : '#ffd23f'; ctx.fill();
  ctx.fillStyle = land; ctx.beginPath(); ctx.ellipse(x, y + 112 * s, 230 * s, 92 * s, 0, 0, 7); ctx.fill();
  spr(ctx, f.gift, x - 88 * s, y + 62 * s, .85 * s); if (t) { ctx.fillStyle = t[1]; ctx.fillRect(L, O, w, h); }
  spr(ctx, `${f.k}-${joy ? 'joy' : 'smile'}`, x + 2 * s, y + 84 * s, .9 * s); drawFox(ctx, G.P.look, 'joy', x + 88 * s, y + 84 * s, .82 * s); ctx.restore();
  spr(ctx, icon, x + 116 * s, y - 72 * s, .56 * s, { rot: .12 });
}

/** Zeigt Postkarten groß, mit `list` mehrere nacheinander. Jeder Tipp blättert weiter, nach der letzten geht es zurück. */
export class Card extends Scene {
  constructor(back, f, list, fresh) { super(); this.back = back; this.f = f; this.list = list; this.i = 0; this.at = G.T; this.fresh = fresh; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  down() { if (G.T - this.at < .5) return; if (this.i < this.list.length - 1) { this.i++; this.at = G.T; sfx.tap(); } else go(this.back); }
  draw(ctx) {
    const { W, H, T } = G, q = clamp((T - this.at) * 2.6, 0, 1), m = this.btnR() * 2 + 30, tall = H > W, w = Math.min(tall ? W - 36 : W - G.left - G.right - m * 2, (H - G.top - G.bottom - (tall ? m * 2 : 74)) / .7, 720);
    ctx.fillStyle = '#7ecbdc'; ctx.fillRect(0, 0, W, H); if (this.fresh && T - this.at > .35) { this.fresh = false; sfx.gift(); burst(W / 2, H / 2, 26, { key: 'heart', s: .6, v: 360, g: 60 }); }
    const y = H / 2 - 14; ctx.save(); ctx.translate(W / 2, y - (1 - q) * 120); ctx.rotate((1 - q) * -.3 - .02 + Math.sin(T * 1.5) * .008); ctx.shadowColor = 'rgba(11,53,80,.35)'; ctx.shadowBlur = 24; rr(ctx, -w / 2, -w * .35, w, w * .7, w * .04); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent'; postcard(ctx, this.f, this.list[this.i], 0, 0, w); ctx.restore();
    // Darunter steht, wie viele der drei Karten dieses Tiers schon da sind.
    const n = cards(G.P, this.f.k), d = clamp(w * .07, 22, 40); for (let i = 0; i < CARDS; i++) { const x = W / 2 + (i - 1) * d * 1.5, Y = y + w * .35 + 26; rr(ctx, x - d / 2, Y - d * .35, d, d * .7, 4); if (i < n) { ctx.fillStyle = i === this.list[this.i] ? '#ff914d' : '#fff'; ctx.fill(); } else { ctx.setLineDash([4, 4]); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); } }
  }
}

export class Album extends Scene {
  constructor(back) { super(); this.back = back; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  cells() {
    const { W, H } = G, tall = H > W, m = this.btnR() * 2 + 14, x = G.left + 14 + (tall ? 0 : m), y = G.top + 14 + (tall ? m : 0), w = W - x - G.right - 14, h = H - y - G.bottom - 14, n = writers().length; let c = 1, best = 0;
    for (let k = 2; k <= n; k++) { const q = Math.min(w / k, h / Math.ceil(n / k) / .74); if (q > best) { best = q; c = k; } }
    const cw = Math.min(best, 230), gy = Math.min(h / Math.ceil(n / c), cw * .8), rows = Math.ceil(n / c); return writers().map((f, i) => { const row = Math.floor(i / c), k = Math.min(c, n - row * c); return { f, w: cw - 10, x: x + w / 2 + (i % c - (k - 1) / 2) * Math.min(w / c, cw * 1.06), y: y + h / 2 + (row - (rows - 1) / 2) * gy }; });
  }
  down(x, y) {
    const c = this.cells().find(c => Math.abs(c.x - x) < c.w / 2 && Math.abs(c.y - y) < c.w * .35); if (!c) return; const n = cards(G.P, c.f.k); if (!n) { sfx.no(); return; }
    sfx.tap(); go(() => new Card(() => new Album(this.back), c.f, Array.from({ length: n }, (_, i) => i)), c.x, c.y);
  }
  draw(ctx) {
    const { W, H, P } = G; ctx.fillStyle = '#a5573f'; ctx.fillRect(0, 0, W, H); rr(ctx, 7 + G.left, 7 + G.top, W - 14 - G.left - G.right, H - 14 - G.top - G.bottom, 26); ctx.fillStyle = '#fff4dc'; ctx.fill();
    for (const c of this.cells()) {
      const n = cards(P, c.f.k), h = c.w * .7; if (!n) { rr(ctx, c.x - c.w / 2, c.y - h / 2, c.w, h, c.w * .05); ctx.setLineDash([7, 7]); ctx.lineWidth = 3; ctx.strokeStyle = '#d9b98a'; ctx.stroke(); ctx.setLineDash([]); spr(ctx, c.f.k + '-shadow', c.x, c.y + h * .36, c.w / 300 * .8, { alpha: .35 }); continue; }
      // Hinter der neuesten Karte schauen die älteren hervor.
      for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate((i - n + 1) * .07); rr(ctx, -c.w * .47, -h * .47, c.w * .94, h * .94, 5); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.3)'; ctx.stroke(); postcard(ctx, c.f, i, 0, 0, c.w * .94, false); ctx.restore(); }
    }
  }
}
