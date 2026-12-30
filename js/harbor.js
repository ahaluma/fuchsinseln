// Hafen: alle Fahrzeuge auf einen Blick. Ein Tipp sucht das nächste für die Fahrt aus, was noch fehlt, ist ein Schatten.
import { icon, num, rr, sizeOf, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, go } from './core.js';
import { BOATS, HOUSES, chooseBoat, chooseHut, hutOf } from './stars.js';
import { save } from './store.js';

export class Harbor extends Scene {
  constructor(back) { super(); this.back = back; this.t = -9; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  list() { return BOATS; }
  /** Wie viele das Kind hat, und welches gerade gewählt ist. */
  owned() { return G.P.boats; }
  most() { return 230; }
  chosen() { return G.P.boat; }
  choose(i) { return chooseBoat(G.P, i); }
  cheer(b) { (b.fly ? sfx.boost : sfx.splash)(); }
  zoom(c) { return Math.min(c.w / 350, c.h / 215) * (c.i ? 1 : 1.2); }
  /** So viele Spalten, dass die Felder möglichst groß werden. */
  cells() {
    const { W, H } = G, tall = H > W, x = G.left + 12 + (tall ? 0 : this.btnR() * 2 + 12), y = G.top + 12 + (tall ? this.btnR() * 2 + 12 : 0), w = W - x - G.right - 12, h = H - y - G.bottom - 12, list = this.list(), n = list.length;
    let c = 1, best = 0; for (let k = 2; k <= 8; k++) { const q = Math.min(w / k, h / Math.ceil(n / k) * 1.2); if (q > best) { best = q; c = k; } }
    const cw = Math.min(w / c, this.most()), ch = Math.min(h / Math.ceil(n / c), cw * .95), rows = Math.ceil(n / c); return list.map((b, i) => ({ b, i, w: cw - 8, h: ch - 8, x: x + w / 2 + (i % c - (c - 1) / 2) * cw, y: y + h / 2 + (Math.floor(i / c) - (rows - 1) / 2) * ch }));
  }
  down(x, y) {
    if (this.gone) return; const c = this.cells().find(c => Math.abs(c.x - x) < c.w / 2 && Math.abs(c.y - y) < c.h / 2); if (!c) return;
    if (!this.choose(c.i)) { this.no = { i: c.i, t: G.T }; sfx.no(); return; }
    save(); this.gone = true; this.t = G.T; this.cheer(c.b); burst(c.x, c.y, 14, { cols: ['#fff', '#bfeaf5'], v: 200 }); this.wait(650).then(() => go(this.back, c.x, c.y));
  }
  ground(ctx) { const { W, H, T } = G; ctx.fillStyle = '#3fb4c9'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = (i * 137.5) % W + Math.sin(T * .8 + i) * 8, b = (i * 89) % H; ctx.moveTo(a, b); ctx.quadraticCurveTo(a + 9, b - 9, a + 18, b); ctx.quadraticCurveTo(a + 27, b + 9, a + 36, b); } ctx.stroke(); }
  draw(ctx) {
    const { T } = G, has = this.owned(); this.ground(ctx);
    for (const c of this.cells()) {
      const mine = c.i < has, on = this.chosen() === c.i, wob = this.no?.i === c.i && T - this.no.t < .4 ? Math.sin((T - this.no.t) * 45) * 4 : 0, q = on ? clamp((T - this.t) / .6, 0, 1) : 1;
      rr(ctx, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, Math.min(c.w, c.h) * .16); ctx.fillStyle = on ? '#ffe27a' : mine ? '#fffaf0' : 'rgba(255,250,240,.38)'; ctx.fill(); if (on) { ctx.lineWidth = 4; ctx.strokeStyle = '#ff914d'; ctx.stroke(); }
      icon(ctx, c.b.k + (mine ? '' : '-shadow'), c.x + wob, c.y - Math.sin(q * Math.PI) * 16, this.zoom(c));
      // Beim nächsten Fahrzeug steht, wie viele Sterne es braucht.
      if (c.i === has) { const f = Math.min(c.h * .2, 24), x = c.x + c.w / 2 - f * 3.1, y = c.y + c.h / 2 - f * 1.15; rr(ctx, x - f * .2, y - f * .7, f * 3.1, f * 1.5, f * .7); ctx.fillStyle = '#24405a'; ctx.fill(); spr(ctx, 'spark', x + f * .5, y, f / 34); num(ctx, c.b.at, x + f * 1.05, y, f * .85, '#ffd23f', 'left'); }
    }
  }
}

/** Häuser: Jedes schon erreichte Haus lässt sich aufstellen, auch wieder ein kleineres. */
export class Houses extends Harbor {
  list() { return HOUSES.map((at, i) => ({ k: 'house' + i, at })); }
  owned() { return G.P.house + 1; }
  most() { return 330; }
  chosen() { return hutOf(G.P); }
  choose(i) { return chooseHut(G.P, i); }
  cheer() { sfx.win(); }
  zoom(c) { const b = sizeOf(c.b.k); return b ? Math.min(c.w * .9 / b.w, c.h * .86 / b.h, 1.3) : 1; }
  ground(ctx) { const { W, H } = G; ctx.fillStyle = '#86d17a'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) spr(ctx, 'fl' + i % 3, (i * 137.5) % W, (i * 89 + 30) % H, .5, { alpha: .55 }); }
}
