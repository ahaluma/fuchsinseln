// Landkarte: alle Orte auf einen Blick, so wie die Inseln im Meer liegen. Ein Tipp schickt den Fuchs dorthin. Ohne `map` zeigt sie nur eine Auswahl, etwa die Ziele der Rakete.
import { drawFox, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, go } from './core.js';

/** So viel Platz braucht ein Ort mit Insel und Zeichen, gemessen am Radius seines Symbols. */
const ROOM = 2.75;
/** Passt Orte aus der Welt (0 bis 1) in ein Feld ein. Die Symbole werden so groß wie möglich und rücken nur so weit auseinander, dass keines ein anderes verdeckt. */
export function spread(points, w, h, most = 62) {
  for (let r = most; ; r -= 2) {
    const d = r * ROOM, a = r * 1.45, b = r * 1.3, home = points.map(p => ({ x: a + p.x * (w - 2 * a), y: b + p.y * (h - 2 * b) })), at = home.map(p => ({ ...p }));
    for (let n = 0, hit = true; n < 400 && hit; n++) {
      hit = false;
      for (let i = 0; i < at.length; i++) for (let j = 0; j < i; j++) { const p = at[i], q = at[j], x = p.x - q.x || .01, y = p.y - q.y || .01, l = Math.hypot(x, y); if (l < d - .5) { hit = true; const k = (d - l) / l / 2; p.x += x * k; p.y += y * k; q.x -= x * k; q.y -= y * k; } }
      for (const p of at) { p.x = clamp(p.x, a, w - a); p.y = clamp(p.y, b, h - b); }
      if (!hit) return { r, at };
    }
    if (r <= 16) return { r, at };
  }
}

export class Atlas extends Scene {
  /** list: [Symbol, Ort], here: wo der Fuchs gerade ist, pick bekommt den angetippten Ort. map: je Ort Lage x und y von 0 bis 1, Umriss, Farbe, `ways` mit geschafften und allen Wegen, `sign` und `small`. Orte ohne Lage stehen am Himmel neben dem Zurück-Knopf. */
  constructor(back, list, here, pick, map = null) { super(); this.back = back; this.list = list; this.here = here; this.pick = pick; this.map = map; }
  buttons() { return [this.corner('bBack', () => go(this.back))]; }
  cells() {
    const { W, H } = G, key = [W, H, G.left, G.top, G.right, G.bottom].join(); if (this.key !== key) { this.key = key; this.grid = this.map ? this.real() : this.plain(); } return this.grid;
  }
  box() { const { W, H } = G, tall = H > W, m = this.btnR() * 2 + 18, x = G.left + 14 + (tall ? 0 : m), y = G.top + 14 + (tall ? m : 0); return { x, y, w: W - x - G.right - 14, h: H - y - G.bottom - 14, tall }; }
  real() {
    const { x, y, w, h, tall } = this.box(), land = this.list.filter(([, id]) => this.map[id].x !== undefined), sky = this.list.filter(m => !land.includes(m)), { r, at } = spread(land.map(([, id]) => this.map[id]), w, h), b = this.corner('bBack').r, back = this.corner('bBack');
    return [...land.map(([icon, id], i) => ({ icon, id, m: this.map[id], r: r * (this.map[id].small ? .74 : 1), x: x + at[i].x, y: y + at[i].y })), ...sky.map(([icon, id], i) => { const k = (i + 1) * (b * 2 + 14) + 6; return { icon, id, m: this.map[id], r: b * .92, x: back.x + (tall ? k : 0), y: back.y + (tall ? 0 : k) }; })];
  }
  /** So viele Spalten, dass die Symbole möglichst groß werden. */
  plain() {
    const { x, y, w, h } = this.box(), n = this.list.length; let c = 1, best = 0; for (let k = 1; k <= n; k++) { const q = Math.min(w / k, h / Math.ceil(n / k)); if (q > best) { best = q; c = k; } }
    const s = Math.min(best, 210), gx = Math.min(w / c, s * 1.25), rows = Math.ceil(n / c), gy = Math.min(h / rows, s * 1.25);
    return this.list.map(([icon, id], i) => { const row = Math.floor(i / c), k = Math.min(c, n - row * c); return { icon, id, r: s * .43, x: x + w / 2 + (i % c - (k - 1) / 2) * gx, y: y + h / 2 + (row - (rows - 1) / 2) * gy }; });
  }
  down(x, y) {
    if (this.on) return; const c = this.cells().filter(c => Math.hypot(c.x - x, c.y - y) < Math.max(c.r * 1.25, 26)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!c) return; if (c.id === this.here && !c.m?.sign) { sfx.pet(); this.hop = G.T; return; }
    this.on = c.id; sfx.tap(); burst(c.x, c.y, 12); this.wait(350).then(() => go(() => this.pick(c.id), c.x, c.y));
  }
  draw(ctx) {
    const { W, H, T, P } = G, TAU = Math.PI * 2, cells = this.cells(), sea = !!this.map; ctx.fillStyle = sea ? '#a5573f' : '#7ecbdc'; ctx.fillRect(0, 0, W, H); rr(ctx, 7 + G.left, 7 + G.top, W - 14 - G.left - G.right, H - 14 - G.top - G.bottom, 26); ctx.fillStyle = sea ? '#8fd3e0' : '#fff4dc'; ctx.fill();
    if (sea) {
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 34; i++) { const x = G.left + 30 + (i * 137.5) % (W - G.left - G.right - 80) + Math.sin(T * .7 + i) * 4, y = G.top + 30 + (i * 89) % (H - G.top - G.bottom - 60); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y - 6, x + 12, y); ctx.quadraticCurveTo(x + 18, y + 6, x + 24, y); } ctx.stroke();
      const up = cells.filter(c => c.m.x === undefined), a = up[0], z = up.at(-1), g = a.r + 7; rr(ctx, a.x - g, a.y - g, z.x - a.x + g * 2, z.y - a.y + g * 2, g); ctx.fillStyle = '#2b3470'; ctx.fill();
      for (const c of cells) if (c.m.pts) { const draw = (k, col) => { ctx.beginPath(); for (const [x, y] of c.m.pts) ctx.lineTo(c.x + x * c.r * 1.42 * k, c.y + y * c.r * 1.27 * k); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }; draw(1.07, 'rgba(255,255,255,.4)'); draw(1, '#f6dfa8'); draw(.9, c.m.top); }
    }
    for (const c of cells) {
      const here = c.id === this.here, q = this.on === c.id ? 1.12 : 1 + Math.sin(T * 2 + c.x + c.y) * .012, ways = c.m?.ways; if (here) { ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 1.14, 0, TAU); ctx.fillStyle = '#ff914d'; ctx.fill(); }
      spr(ctx, c.icon, c.x, c.y, c.r / 46 * q);
      // Der grüne Ring wächst mit jedem geschafften Weg.
      if (ways?.[0]) { ctx.beginPath(); ctx.arc(c.x, c.y, c.r * q, -TAU / 4, -TAU / 4 + TAU * ways[0] / ways[1]); ctx.lineWidth = c.r * .15; ctx.lineCap = 'round'; ctx.strokeStyle = '#2f9e5b'; ctx.stroke(); }
      if (c.m?.sign) badge(ctx, c.m.sign, c.x - c.r * .78, c.y - c.r * .78, Math.max(c.r * .42, 13));
      if (here) { const h = clamp((T - (this.hop ?? -9)) / .5, 0, 1); drawFox(ctx, P.look, 'smile', c.x + c.r * .72, c.y + c.r * 1.05 - Math.sin(h * Math.PI) * 14, c.r / 105); }
    }
  }
}
/** Zeichen an einem Symbol: 'letter' für Post, 'gift' für einen Wunsch oder etwas Neues zu Hause, 'chest' für eine Truhe. */
export function badge(ctx, key, x, y, r) {
  y += Math.sin(G.T * 4) * 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .14; ctx.strokeStyle = '#24405a'; ctx.stroke();
  const [s, d] = { letter: [.021, 0], gift: [.0135, .6], chest: [.0125, .42] }[key]; spr(ctx, key, x, y + r * d, r * s);
}
