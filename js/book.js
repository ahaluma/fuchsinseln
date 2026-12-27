// Freundebuch: ein Bild pro Tierfreund, Herzen für die Freundschaft, unbekannte Tiere als Schatten. Ein Tipp führt hin.
import { rr, spr } from './art.js';
import { sfx } from './audio.js';
import { FRIENDS, HEARTS, hasWish, hearts, known } from './friends.js';
import { G, Scene, go } from './core.js';

const PAGE = { bay: ['iAnimals', '#bfe8f5', '#f3e2a0'], garden: ['iGarden', '#bfe8f5', '#a4db7d'], wood: ['iWood', '#cdeedd', '#5fbb74'], snow: ['iSnow', '#a9cbef', '#f4fafd'], jungle: ['iJungle', '#bdeedd', '#3da866'], desert: ['iDesert', '#ffe3b0', '#efbd6b'], space: ['iSpace', '#3d4a94', '#b9bfdf'], sea: ['iSea', '#4fb3d4', '#f0d9a0'] };
export class Book extends Scene {
  /** `visit` bekommt das angetippte Tier. */
  constructor(back, visit) { super(); this.back = back; this.visit = visit; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  cards() {
    const { W, H } = G, n = FRIENDS.length, x0 = G.left + 16, y0 = G.top + this.btnR() * 2 + 24, w = W - x0 - G.right - 16, h = H - y0 - G.bottom - 16; let best = { s: 0 };
    for (let c = 2; c <= n; c++) { const rows = Math.ceil(n / c), s = Math.min(w / c, h / rows / 1.24); if (s > best.s) best = { s, c, rows }; }
    const { c, rows } = best, cw = Math.min(best.s, 190), ch = cw * 1.24, gx = Math.min(w / c, cw * 1.12), gy = Math.min(h / rows, ch * 1.08);
    return FRIENDS.map((f, i) => { const row = Math.floor(i / c), m = Math.min(c, n - row * c); return { f, w: cw - 8, h: ch - 8, x: x0 + w / 2 + (i % c - (m - 1) / 2) * gx - cw / 2 + 4, y: y0 + h / 2 + (row - (rows - 1) / 2) * gy - ch / 2 + 4 }; });
  }
  down(x, y) { const c = this.cards().find(c => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h); if (!c || this.on) return;
    // Zur Raumstation geht es nur mit der Rakete. Ohne sie zeigt das Buch, was noch fehlt.
    if (c.f.place === 'space' && !G.P.bag.rocket) { this.need = G.T; sfx.no(); return; }
    this.on = c.f.k; known(G.P, c.f.k) ? sfx.pet() : sfx.tap(); this.wait(380).then(() => go(() => this.visit(c.f), x, y)); }
  draw(ctx) {
    const { W, H, T, P } = G; ctx.fillStyle = '#a5573f'; ctx.fillRect(0, 0, W, H); rr(ctx, 7 + G.left, 7 + G.top, W - 14 - G.left - G.right, H - 14 - G.top - G.bottom, 26); ctx.fillStyle = '#fff4dc'; ctx.fill();
    const r = this.btnR(); spr(ctx, 'heart', W / 2, G.top + r + 14 + r * .55, r / 22 * (1 + Math.sin(T * 3) * .05));
    for (const c of this.cards()) {
      const { f, x, y, w, h } = c, k = known(P, f.k), [icon, sky, land] = PAGE[f.place], s = w / 150, hop = this.on === f.k ? Math.abs(Math.sin(T * 9)) * 14 * s : 0;
      ctx.save(); rr(ctx, x, y, w, h, 18 * s + 4); ctx.fillStyle = sky; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = land; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * .98, w * .85, h * .36, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      spr(ctx, k ? `${f.k}-${this.on === f.k ? 'joy' : 'smile'}` : `${f.k}-shadow`, x + w / 2, y + h * .76 - hop, s * .82, { sy: 1 + Math.sin(T * 2.6 + x) * .015 });
      const n = hearts(P, f.k); if (k) for (let i = 0; i < HEARTS; i++) spr(ctx, 'heart', x + w / 2 + (i - (HEARTS - 1) / 2) * 25 * s, y + h * .94, .62 * s, { alpha: i < n ? 1 : .22 });
      ctx.lineWidth = 3.5; ctx.strokeStyle = k ? '#24405a' : 'rgba(36,64,90,.35)'; rr(ctx, x, y, w, h, 18 * s + 4); ctx.stroke(); spr(ctx, icon, x + 24 * s, y + 24 * s, .4 * s); if (f.place === 'space' && !P.bag.rocket) { const q = T - (this.need ?? -9); spr(ctx, 'rocket-shadow', x + w - 26 * s, y + 46 * s, (.32 + (q < 1 ? Math.sin(q * Math.PI) * .3 : 0)) * s, { rot: q < 1 ? Math.sin(q * 20) * .15 : 0 }); }
      if (k && !f.always && hasWish(P, f)) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w - 24 * s, y + 24 * s, 17 * s, 0, Math.PI * 2); ctx.fill(); spr(ctx, 'gift', x + w - 24 * s, y + 35 * s + Math.sin(T * 4) * 2, .3 * s); } ctx.restore();
    }
  }
}
