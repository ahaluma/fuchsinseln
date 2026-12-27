// Kleiderschrank: links oder oben der Fuchs, daneben alles zum Anziehen auf einen Blick. Ein Tipp zieht an, ein zweiter aus.
import { drawFox, icon, loadFox, rr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, go } from './core.js';
import { CLOSET, SCARVES, slotOf, wear } from './gifts.js';
import { save } from './store.js';

export class Closet extends Scene {
  constructor(back) { super(); this.back = back; this.hopT = -9; loadFox(G.P.look); }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  mine(k) { return SCARVES.includes(k) || !!G.P.bag[k]; }
  /** Fuchs und Regal: im Hochformat übereinander, im Querformat nebeneinander. */
  layout() {
    const { W, H } = G, tall = H > W, x = G.left + 14, w = W - x - G.right - 14, top = G.top + 14, h = H - top - G.bottom - 14, box = tall ? { x, y: top + h * .42, w, h: h * .58 } : { x: x + w * .36, y: top, w: w * .64, h };
    let c = 1, s = 0; for (let n = 3; n <= 11; n++) { const q = Math.min((box.w - 20) / n, (box.h - 20) / Math.ceil(CLOSET.length / n)); if (q > s) { s = q; c = n; } } s = Math.min(s, 104);
    return { box, c, s, fox: tall ? { x: W / 2, y: top + h * .38, s: Math.min(h * .34 / 175, 2.2) } : { x: x + w * .18, y: top + h * .86, s: Math.min(h * .7 / 175, w * .3 / 150) } };
  }
  cells() { const { box, c, s } = this.layout(), rows = Math.ceil(CLOSET.length / c); return CLOSET.map((k, i) => { const r = Math.floor(i / c), m = Math.min(c, CLOSET.length - r * c); return { k, s, x: box.x + box.w / 2 + (i % c - (m - 1) / 2) * s, y: box.y + box.h / 2 + (r - (rows - 1) / 2) * s }; }); }
  down(x, y) {
    const c = this.cells().find(c => Math.abs(c.x - x) < c.s / 2 && Math.abs(c.y - y) < c.s / 2), f = this.layout().fox;
    if (!c) { if (Math.abs(x - f.x) < 60 * f.s && y < f.y && y > f.y - 160 * f.s) { this.hopT = G.T; sfx.hop(); } return; }
    if (!this.mine(c.k)) { this.no = { k: c.k, t: G.T }; sfx.no(); return; }
    const on = wear(G.P.look, c.k); loadFox(G.P.look); save(); this.hopT = G.T; if (on) { sfx.win(); burst(f.x, f.y - 80 * f.s, 14); } else sfx.leaf();
  }
  draw(ctx) {
    const { W, H, T, P } = G, { box, fox } = this.layout(); ctx.fillStyle = '#d9b8f2'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,.16)'; for (let x = -20; x < W; x += 64) ctx.fillRect(x, 0, 32, H);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(fox.x, fox.y - 78 * fox.s, 98 * fox.s, 104 * fox.s, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e4f5fb'; ctx.beginPath(); ctx.ellipse(fox.x, fox.y - 78 * fox.s, 90 * fox.s, 96 * fox.s, 0, 0, Math.PI * 2); ctx.fill();
    const q = clamp((T - this.hopT) / .5, 0, 1); drawFox(ctx, P.look, q < 1 ? 'joy' : 'smile', fox.x, fox.y - 4 * fox.s - Math.sin(q * Math.PI) * 18 * fox.s, fox.s, { sy: 1 + Math.sin(T * 3) * .015 });
    rr(ctx, box.x, box.y, box.w, box.h, 28); ctx.fillStyle = '#fffaf0'; ctx.fill();
    for (const c of this.cells()) {
      const on = P.look[slotOf(c.k)] === c.k, mine = this.mine(c.k), wob = this.no?.k === c.k && T - this.no.t < .4 ? Math.sin((T - this.no.t) * 45) * 4 : 0, r = c.s - 6; rr(ctx, c.x - r / 2, c.y - r / 2, r, r, r * .24); ctx.fillStyle = on ? '#ffe27a' : mine ? '#f1e9f8' : '#f3efe6'; ctx.fill();
      if (on) { ctx.lineWidth = 4; ctx.strokeStyle = '#ff914d'; ctx.stroke(); } const z = c.s / 122 * (slotOf(c.k) === 'feet' ? 1.45 : 1); if (mine) icon(ctx, c.k, c.x, c.y, z); else icon(ctx, c.k + '-shadow', c.x + wob, c.y, z);
    }
  }
}
