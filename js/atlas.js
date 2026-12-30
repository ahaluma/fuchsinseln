// Landkarte: alle Orte auf einen Blick. Ein Tipp schickt den Fuchs dorthin. Mit `only` zeigt sie nur einige, etwa die Ziele der Rakete.
import { drawFox, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, go } from './core.js';

export class Atlas extends Scene {
  /** list: [Symbol, Ort], here: wo der Fuchs gerade ist, pick bekommt den angetippten Ort. */
  constructor(back, list, here, pick) { super(); this.back = back; this.list = list; this.here = here; this.pick = pick; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  /** So viele Spalten, dass die Symbole möglichst groß werden. */
  cells() {
    const { W, H } = G, tall = H > W, m = this.btnR() * 2 + 12, x = G.left + 12 + (tall ? 0 : m), y = G.top + 12 + (tall ? m : 0), w = W - x - G.right - 12, h = H - y - G.bottom - 12, n = this.list.length;
    let c = 1, best = 0; for (let k = 1; k <= n; k++) { const q = Math.min(w / k, h / Math.ceil(n / k)); if (q > best) { best = q; c = k; } }
    const s = Math.min(best, 210), gx = Math.min(w / c, s * 1.25), rows = Math.ceil(n / c), gy = Math.min(h / rows, s * 1.25);
    return this.list.map(([icon, id], i) => { const row = Math.floor(i / c), k = Math.min(c, n - row * c); return { icon, id, r: s * .43, x: x + w / 2 + (i % c - (k - 1) / 2) * gx, y: y + h / 2 + (row - (rows - 1) / 2) * gy }; });
  }
  down(x, y) {
    if (this.on) return; const c = this.cells().find(c => Math.hypot(c.x - x, c.y - y) < c.r * 1.1); if (!c) return; if (c.id === this.here) { sfx.pet(); this.hop = G.T; return; }
    this.on = c.id; sfx.tap(); burst(c.x, c.y, 12); this.wait(350).then(() => go(() => this.pick(c.id), c.x, c.y));
  }
  draw(ctx) {
    const { W, H, T, P } = G; ctx.fillStyle = '#7ecbdc'; ctx.fillRect(0, 0, W, H); rr(ctx, 7 + G.left, 7 + G.top, W - 14 - G.left - G.right, H - 14 - G.top - G.bottom, 26); ctx.fillStyle = '#fff4dc'; ctx.fill();
    const cells = this.cells(); ctx.strokeStyle = '#efc98f'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([2, 15]); ctx.beginPath(); for (const c of cells) ctx.lineTo(c.x, c.y); ctx.stroke(); ctx.setLineDash([]);
    for (const c of cells) {
      const here = c.id === this.here, q = this.on === c.id ? 1.12 : 1 + Math.sin(T * 2 + c.x + c.y) * .012; if (here) { ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 1.12, 0, Math.PI * 2); ctx.fillStyle = '#ff914d'; ctx.fill(); }
      spr(ctx, c.icon, c.x, c.y, c.r / 46 * q); if (here) { const h = clamp((T - (this.hop ?? -9)) / .5, 0, 1); drawFox(ctx, P.look, 'smile', c.x + c.r * .72, c.y + c.r * 1.05 - Math.sin(h * Math.PI) * 14, c.r / 105); }
    }
  }
}
