// Bauinsel: ein Würfelhaus nach Bild oder Zahlenplan bauen und erkennen, wie es von einer Seite aussieht.
import { num, spr } from './art.js';
import { sfx } from './audio.js';
import { BRICKS, cellAt, hammer, house, iso, plan, skyline } from './blocks.js';
import { G, burst, clamp, size } from './core.js';
import { Pick } from './grove.js';
import { MAKE, RIGHT } from './isletasks.js';
import { Obstacle } from './obstacles.js';
import { PAPER, at, box, oval, poly } from './pen.js';

/** Wiese bis zum unteren Rand, damit die Baustelle auf dem Boden liegt. */
function lawn(q, y) {
  const { W, H } = G, cv = q.paint(0, 0, y, true), c = cv.getContext('2d'); c.fillStyle = q.look.grass; c.fillRect(0, y - 5, W, H); c.fillStyle = 'rgba(36,64,90,.1)'; for (let i = 0; i < 26; i++) c.fillRect(i * 211 % W, y + 16 + i * 83 % Math.max(20, H - y), 12, 4); return cv;
}

/* ---------- Würfelhaus ---------- */
export class Cubes extends Obstacle {
  constructor(...a) { super('cubes', ...a); const t = this.task = this.fresh(MAKE.cubes); this.h = t.h.map(r => r.map(() => 0)); this.tint = t.h.map(r => r.map(() => [])); this.color = 0; this.off = false; this.marks = null; this.roof = this.wob = this.call = 0; this.L = this.layout(); }
  /** Werkzeuge unten: die Farben aus dem Bild, der Hammer und der Haken. */
  get keys() { return [...BRICKS.slice(0, Math.max(1, this.task.cols)).map((_, i) => i), 'hammer', 'ok']; }
  layout() {
    const { W, H } = G, s = size(), tall = H > W, t = this.task, n = (t.w + t.d) / 2, high = n + t.top * .9 + .5, c = clamp(74 * s, 54, 96), T = this.slots(this.keys.length, Math.min(c, (W - 50) / this.keys.length - 14), c), top = G.top + 12, left = G.left + this.btnR() * 2 + 26, free = T.ty - top - 12;
    const card = tall ? { x: left, y: top, w: W - left - G.right - 14, h: free * .36 } : { x: left, y: top, w: Math.min(W * (t.plan ? .4 : .32), free * (t.plan ? 1.8 : 1.5)), h: free }, S = tall ? { x: 0, w: W, y: card.y + card.h, h: free - card.h } : { x: card.x + card.w, w: W - G.right - card.x - card.w, y: top, h: free };
    const pa = t.plan ? Math.min(card.w / (2 * n + 1), card.h / (n + 2.4)) : Math.min(card.w / (2 * n + .6), card.h / (high + .5)), a = Math.min(S.w * .64 / (2 * n), (S.h - 12) / (high + (t.plan ? .4 : 0)), 92), x = S.x + S.w / 2, y = S.y + S.h - n * a / 2 - 8;
    const hill = Math.round(tall ? S.y + S.h * .4 : H * .5), key = `${W}x${H}x${hill}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = lawn(this, hill); }
    const k = Math.min(s * .85, S.h / 330, S.w / 430), out = Math.min(n * a + 64 * k, S.w / 2 - 46 * k); return { ...T, s, tall, c, card, pa, px: card.x + card.w / 2, py: t.plan ? card.y + card.h - n * pa / 2 - pa * .3 : card.y + card.h - n * pa / 2 - pa * .3, a, x, y, k, fx: x + out, bx: tall ? x - out : Math.max(x - out, card.x + card.w + 44 * k), by: Math.min(T.ty - 8, y + n * a / 2) };
  }
  update(dt) { this.L = this.layout(); this.wob = Math.max(0, this.wob - dt); this.call = Math.max(0, this.call - dt); if (this.happy) this.roof = Math.min(1, this.roof + dt * 2); this.fox.x = this.L.fx; this.fox.y = this.L.by; }
  /** Ein Tipp auf ein Feld setzt einen Stein obendrauf. Mit dem Hammer nimmt er den obersten weg. */
  down(x, y) {
    if (this.busy) return; const L = this.L, i = L.at.findIndex(p => Math.hypot(p.x - x, p.y - y) < L.c / 2 + 8); if (i >= 0) { const k = this.keys[i]; if (k === 'ok') return this.check(); sfx.tap(); if (k === 'hammer') this.off = !this.off; else { this.color = k; this.off = false; } return; }
    const p = cellAt(this.h, L.a, x - L.x, y - L.y); if (!p) return; const [X, Y] = p; this.marks = null;
    if (this.off) { if (!this.h[Y][X]) return sfx.tap(); const [u, v] = iso(X, Y, this.h[Y][X], this.task.w, this.task.d, L.a), c = BRICKS[this.tint[Y][X].pop()]; this.h[Y][X]--; sfx.boing(); burst(L.x + u, L.y + v, 9, { cols: [c[0], c[1]], v: 190, life: .6 }); return; }
    if (this.h[Y][X] >= this.task.top) { this.call = 1; return sfx.no(); } this.h[Y][X]++; this.tint[Y][X].push(this.color); sfx.count(this.h[Y][X] * 2);
  }
  /** Steckt im Turm ein Stein in der falschen Farbe? */
  wrong(x, y) { return this.task.cols > 1 && this.tint[y][x].some((c, z) => c !== z % 3); }
  async check() {
    this.busy = true; const t = this.task;
    if (!RIGHT.cubes(t, this.tint)) { this.miss(); sfx.no(); this.wob = 1; const two = this.misses >= 2; this.marks = (x, y) => { const d = t.h[y][x] - this.h[y][x], bad = this.wrong(x, y); return !d && !bad ? this.h[y][x] ? 'ok' : null : bad ? 'down' : two ? d > 0 ? 'up' : 'down' : null; }; await this.wait(1200); this.mood = 'smile'; this.busy = false; this.idle = 0; return; }
    this.marks = null; this.happy = true; this.mood = 'joy'; sfx.win(); burst(this.L.x, this.L.y - this.L.a, 34, { v: 380 }); await this.wait(2400); this.finish(true, this.giftKey);
  }
  /** Freie Stelle eines Feldes, auf die ein Tipp wirklich trifft. */
  spot(x, y) { const { a, x: X, y: Y } = this.L, [u, v] = iso(x, y, this.h[y][x], this.task.w, this.task.d, a); for (const [p, q] of [[0, 0], [-.5, 0], [.5, 0], [0, -.3], [0, .3], [-.8, 0], [.8, 0], [-.5, .5], [.5, .5]]) { const c = cellAt(this.h, a, u + p * a, v + q * a); if (c?.[0] === x && c[1] === y) return { x: X + u + p * a, y: Y + v + q * a }; } return null; }
  hint() {
    const t = this.task, key = k => this.L.at[this.keys.indexOf(k)]; if (!this.reveals()) return this.spot(Math.floor(G.T / 2.2) % t.w, 0) || key('hammer');
    for (let y = 0; y < t.d; y++) for (let x = 0; x < t.w; x++) {
      const d = this.wrong(x, y) ? -1 : t.h[y][x] - this.h[y][x]; if (!d) continue; const p = this.spot(x, y), c = t.cols > 1 ? this.h[y][x] % 3 : 0; if (d < 0) return this.off ? p || key('hammer') : key('hammer');
      // Verdeckt ein Turm davor das Feld, muss zuerst der weg.
      if (!p) return this.off ? this.spot(Math.min(x + 1, t.w - 1), Math.min(y + 1, t.d - 1)) || key('hammer') : key('hammer'); return this.off || this.color !== c ? key(c) : p;
    }
    return key('ok');
  }
  draw(ctx) {
    const L = this.L, t = this.task, { card, k } = L, hop = this.happy ? Math.abs(Math.sin(G.T * 8)) * 14 * k : 0; this.drawSky(ctx);
    box(ctx, card.x, card.y, card.w, card.h, 20, '#dff1fb', 4); at(ctx, L.px, L.py, () => t.plan ? plan(ctx, t.h, L.pa * .92) : house(ctx, t.h, L.pa, { line: 2 }));
    at(ctx, L.x + Math.sin(this.wob * 34) * this.wob * 9, L.y, () => house(ctx, this.h, L.a, { tint: this.tint, mark: this.marks, roof: this.roof, tree: t.plan }));
    spr(ctx, `bear-${this.happy ? 'joy' : 'smile'}`, L.bx, L.by - hop, k * .85); this.fox.hop = hop; const s = k / size(); ctx.save(); ctx.translate(L.fx, L.by); ctx.scale(s, s); ctx.translate(-L.fx, -L.by); this.drawFox(ctx); ctx.restore();
    this.drawTray(ctx, L); this.keys.forEach((q, i) => {
      const p = L.at[i], c = L.c, on = q === 'hammer' ? this.off : !this.off && q === this.color; if (q === 'ok') return spr(ctx, 'bOk', p.x, p.y, c / 100); const w = Math.min(c, this.keys.length > 1 ? Math.abs(L.at[1].x - L.at[0].x) - 8 : c);
      box(ctx, p.x - w / 2, p.y - c / 2, w, c, 16, on ? '#ffe27a' : '#fff', on ? 5 : 3); if (q === 'hammer') at(ctx, p.x, p.y, () => hammer(ctx), c / 86 * (1 + Math.sin(this.call * 20) * .15 * this.call)); else at(ctx, p.x, p.y + c * .15, () => house(ctx, [[1]], c * .32, { floor: false, tint: [[[q]]], line: 2 }));
    });
    if (this.happy) { const f = Math.max(26, 34 * L.s), y = card.y + card.h - f * 1.7; box(ctx, L.px - f * 1.6, y, f * 3.2, f * 1.5, 14, PAPER, 4); at(ctx, L.px - f * .75, y + f * .95, () => house(ctx, [[1]], f * .42, { floor: false, line: 2 })); num(ctx, t.n, L.px + f * .6, y + f * .75, f); }
    if (this.help()) { const p = this.hint(); if (p) this.guide(ctx, p, p); }
  }
}

/* ---------- Ansichten ---------- */
/** Der Fuchs steht dort, wohin der Pfeil gehört. Welche Karte zeigt, was er sieht? */
export class Views extends Pick {
  constructor(...a) { super('views', 'bear', ...a); }
  get total() { return 0; }
  layout() {
    const L = super.layout(), { W, H } = G, { h } = this.task, n = h.length + h[0].length, y = Math.round(L.top + (L.gy - L.top) * .42), key = `${W}x${H}x${y}`; if (this.lawnKey !== key) { this.lawnKey = key; this.bg = lawn(this, y); }
    const d = this.task.side, a = Math.min((L.tall ? W - 120 : W * .5) / n, (L.gy - L.top - 10) / (n / 2 + Math.max(...h.flat()) * .9 + 1.1), 62), cy = L.gy - a * (n / 4 + .55), x = L.cx, k = Math.min(1, a / 44), ax = x + d * (n * a * .25 + a * .6), ay = cy + n * a * .125 + a * .3, s = L.s;
    return { ...L, n, a, hx: x, hy: cy, k, ax, ay, fx: clamp(ax + d * 62 * k, 60 * s, W - 60 * s), px: d < 0 ? W - Math.max(G.right, 0) - 56 * s : Math.max(56 * s, G.left + 40 * s) };
  }
  face(ctx, v, w, h) { skyline(ctx, v, w * .78, h * .74, this.task.tint); }
  drawFox(ctx) { const f = this.fox, s = .8; f.hop = this.happy ? Math.abs(Math.sin(G.T * 8)) * 12 * this.L.s : 0; ctx.save(); ctx.translate(f.x, f.y); ctx.scale(-this.task.side * s, s); ctx.translate(-f.x, -f.y); super.drawFox(ctx); ctx.restore(); }
  scene(ctx, { n, a, hx, hy, k, ax, ay }) {
    const { h, side: d, tint } = this.task; oval(ctx, hx, hy, n * a * .62, n * a * .34, 'rgba(255,255,255,.22)'); at(ctx, hx, hy, () => house(ctx, h, a, { tint: tint ? null : h.map(r => r.map(c => Array(c).fill(1))) }));
    const P = (u, v) => [ax - d * (u * .89 - v * .45) * k, ay - (u * .45 + v * .89) * k]; poly(ctx, '#ffd23f', 4, P(0, -9), P(34, -9), P(34, -22), P(62, 0), P(34, 22), P(34, 9), P(0, 9));
  }
}
