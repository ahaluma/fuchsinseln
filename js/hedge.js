// Igelinsel: Kaninchen füttern, eine Lösung prüfen, Kartenpaare merken und das gleiche Bild finden.
import { icon, num, sizeOf, spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, lerp, size } from './core.js';
import { Stage, pips } from './grove.js';
import { RIGHT } from './isletasks.js';
import { INK, PAPER, at, box, dot, oval, poly, stroke } from './pen.js';

/** Der Igel, Fuß bei x und y, so groß wie die Tierfreunde. */
export function hog(ctx, mood, x, y, s = 1) {
  at(ctx, x, y, () => {
    const p = Array.from({ length: 23 }, (_, i) => { const a = Math.PI * (.92 + i / 22 * 1.16), r = i % 2 ? 62 : 74; return [Math.cos(a) * r, -46 + Math.sin(a) * r * .88]; });
    oval(ctx, 0, 0, 58, 10, 'rgba(11,53,80,.18)'); poly(ctx, '#8a5a3c', 4, [-56, -8], ...p, [56, -8]); oval(ctx, 0, -38, 43, 38, '#ffe3c2');
    for (const a of [-1, 1]) { dot(ctx, a * 40, -72, 10, '#ffe3c2', 3); dot(ctx, a * 17, -48, 6.5, INK); dot(ctx, a * 17 + 2, -50.5, 2.2, '#fff'); dot(ctx, a * 29, -32, 6, '#ffb3a6'); oval(ctx, a * 20, -3, 13, 7, '#c98f5e'); }
    dot(ctx, 0, -37, 7, INK); ctx.beginPath(); if (mood === 'sad') ctx.arc(0, -13, 8, Math.PI * 1.15, Math.PI * 1.85); else if (mood === 'joy') { ctx.arc(0, -26, 11, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#e8435a'; ctx.fill(); } else ctx.arc(0, -29, 10, .3, Math.PI - .3);
    ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.stroke();
  }, s);
}
/** Haken, Mitte 0,0. */
export const tick = (ctx, r) => stroke(ctx, r * .36, '#35b36b', [-r * .7, 0], [-r * .15, r * .5], [r * .75, -r * .6]);
/** Kiste mit zehn Fächern in zwei Fünferreihen, unten Mitte 0,0. So sind fünf Möhren auf einen Blick zu sehen. */
export function carrots(ctx, n, pop = 0) {
  box(ctx, -86, -84, 172, 84, 10, '#dba466', 4); for (let i = 0; i < 10; i++) { const x = (i % 5 - 2) * 32, y = i < 5 ? -46 : -8; box(ctx, x - 14, y - 32, 28, 34, 6, '#f6dcb4', 2); if (i < n) icon(ctx, 'carrot', x, y - 15, .56 * (i === n - 1 ? 1 + pop * .3 : 1)); }
}
class Den extends Stage { drawHost(ctx, mood, x, y, s) { hog(ctx, mood, x, y, s); } }

/* ---------- Kaninchen füttern ---------- */
export class Feed extends Den {
  constructor(done, commit, gift, scene, kind = 'feed') { super(kind, 'hog', done, commit, gift, scene); const t = this.task; this.n = t.start; this.min = kind === 'feed' ? t.start : 0; this.rise = t.show === 'num' ? 0 : 1; this.fed = 0; this.pop = 0; this.peek = t.show === 'brief' ? 3.2 : 0; this.L = this.layout(); }
  get keys() { return ['plus', 'minus', 'ok']; }
  layout() {
    const c = clamp(74 * size(), 54, 96), T = this.slots(3, c, c), S = this.stage(T.ty), n = this.task.n, cols = Math.min(5, n), rows = Math.ceil(n / 5);
    // Quer steht die Kiste links neben den Kaninchen, hoch steht sie darunter.
    if (S.tall) { const bk = Math.min(S.w / 230, S.h * .27 / 84, 1.3), h = S.h - 84 * bk - 26; return { ...T, ...S, c, rows, bk, bx: S.cx, by: S.floor, rx: S.cx, ry: S.top + h, k: Math.min(S.w / (cols * 118 + 20), h / (rows * 128 + 46), .95) }; }
    const x0 = S.fx + 62 * S.s, x1 = S.px - 62 * S.s, bk = Math.min((x1 - x0) * .34 / 172, S.h * .5 / 84, 1.3), a = x0 + 172 * bk + 24; return { ...T, ...S, c, rows, bk, bx: x0 + 86 * bk, by: S.gy, rx: (a + x1) / 2, ry: S.gy - 4, k: Math.min((x1 - a) / (cols * 118), (S.h - 8) / (rows * 128 + 46), .95) };
  }
  spot(i) { const { rx, ry, k, rows } = this.L, r = Math.floor(i / 5), m = Math.min(5, this.task.n - r * 5); return [rx + (i % 5 - (m - 1) / 2) * 118 * k, ry - (rows - 1 - r) * 128 * k]; }
  play(dt) { this.pop = Math.max(0, this.pop - dt * 4); this.peek = Math.max(0, this.peek - dt); const on = this.task.show === 'here' || this.out || this.peek > 0 || this.happy; this.rise = lerp(this.rise, on ? 1 : 0, 1 - Math.exp(-dt * 9)); }
  add(d) { if (d > 0 ? this.n >= 10 : this.n <= this.min) return sfx.no(); this.n += d; if (d > 0) { sfx.count(this.n); this.pop = 1; } else sfx.boing(); }
  down(x, y) {
    if (this.busy) return; const L = this.L, i = L.at.findIndex(p => Math.hypot(p.x - x, p.y - y) < L.c / 2 + 8); if (i === 0) return this.add(1); if (i === 1) return this.add(-1); if (i === 2) return this.check();
    if (Math.abs(x - L.bx) < 92 * L.bk && y < L.by + 6 && y > L.by - 92 * L.bk) return this.add(1); if (this.task.show === 'brief' && y < L.ty) { this.peek = 2.2; sfx.hop(); }
  }
  async check() {
    this.busy = true; this.peek = 0; this.out = true; await this.wait(500); const { n } = this.task, k = Math.min(this.n, n); for (let i = 0; i < k; i++) { this.fed++; sfx.count(this.fed); await this.wait(k > 5 ? 190 : 280); } await this.wait(350);
    if (RIGHT[this.kind](this.task, this.n)) return this.win(); this.miss(); this.sad = true; sfx.no(); await this.wait(1900); this.fed = 0; this.out = this.sad = false; this.mood = 'smile'; this.busy = false; this.idle = 0; if (this.task.show === 'brief') this.peek = 2.6;
  }
  hint() { const { at } = this.L, d = this.task.n - this.n; return this.reveals() ? at[d > 0 ? 0 : d < 0 ? 1 : 2] : at[this.kind === 'feed' ? Math.floor(G.T / 2.2) % 2 * 2 : Math.floor(G.T / 2.2) % 3]; }
  /** Im Hochformat reicht der Hügel bis unter die Kaninchen. */
  draw(ctx) {
    const L = this.L, { k, rx, ry, rows } = L, { n, show, parts } = this.task; this.drawSky(ctx); if (L.tall) { const y = ry - (rows - 1) * 128 * k - 14 * k; ctx.fillStyle = this.look.grass; ctx.beginPath(); ctx.ellipse(G.W / 2, L.gy + 4, G.W * 1.7, L.gy - y + 10, 0, Math.PI, 0); ctx.fill(); }
    if (show === 'num' && this.rise < .06) {
      const s = L.tall ? Math.min(1.3, (L.ry - L.top) / 190) : Math.min(1.1, L.h / 170); oval(ctx, rx - 20 * s, ry, 128 * s, 84 * s, '#8fcb68', 4); oval(ctx, rx - 20 * s, ry - 4 * s, 42 * s, 38 * s, '#6b4a30', 3); ctx.fillStyle = this.look.grass; ctx.fillRect(rx - 152 * s, ry, 264 * s, 90 * s); spr(ctx, 'bunny-smile', rx - 20 * s, ry + 2, .42 * s);
      stroke(ctx, 9 * s, '#a0744b', [rx + 88 * s, ry], [rx + 88 * s, ry - 90 * s]); const t = parts ? parts.join(' + ') : n, w = parts ? 116 : 84; box(ctx, rx + (88 - w / 2) * s, ry - 156 * s, w * s, 78 * s, 12, PAPER, 4); num(ctx, t, rx + 88 * s, ry - 117 * s, (parts ? 36 : 54) * s);
    } else for (let i = 0; i < n; i++) {
      const [x, y] = this.spot(i), fed = i < this.fed; if (show !== 'here') oval(ctx, x, y, 52 * k, 15 * k, '#6b4a30'); ctx.save(); ctx.beginPath(); ctx.rect(x - 80 * k, y - 190 * k, 160 * k, 196 * k); ctx.clip();
      spr(ctx, `bunny-${fed ? 'joy' : this.sad ? 'sad' : 'smile'}`, x, y + (1 - this.rise) * 168 * k - (fed ? Math.abs(Math.sin(G.T * 8 + i)) * 8 * k : 0), .92 * k); if (fed) spr(ctx, 'carrot', x + 34 * k, y - 20 * k, .9 * k); ctx.restore();
    }
    at(ctx, L.bx, L.by, () => carrots(ctx, this.n - this.fed, this.pop), L.bk); this.extra?.(ctx, L); this.drawCast(ctx); this.drawTray(ctx, L);
    this.keys.forEach((q, i) => { const p = L.at[i], c = L.c; if (q === 'ok') return spr(ctx, 'bOk', p.x, p.y, c / 100); box(ctx, p.x - c / 2, p.y - c / 2, c, c, 16, '#fff', 3); icon(ctx, 'carrot', p.x - c * .16, p.y, c / 86, { alpha: q === 'plus' ? 1 : .6 }); num(ctx, q === 'plus' ? '+' : '−', p.x + c * .24, p.y, c * .44); });
    if (this.happy && show === 'num') this.board(ctx, parts ? `${parts.join(' + ')} = ${n}` : String(n)); if (this.help()) { const q = this.hint(); this.guide(ctx, q, q); }
  }
}
/* ---------- Stimmt das? Der Igel hat schon Möhren geholt ---------- */
export class Check extends Feed {
  constructor(done, commit, gift, scene) { super(done, commit, gift, scene, 'check'); }
  extra(ctx, { px, gy, s, tall }) { if (this.busy || this.happy) return; const k = Math.max(.75, s), bx = Math.min(px, G.W - G.right - 42 * k), y = gy - (tall ? 118 : 104) * s - 30 * k + Math.sin(G.T * 2) * 3; poly(ctx, PAPER, 3, [bx - 8 * k, y + 18 * k], [bx + 8 * k, y + 18 * k], [bx, y + 30 * k]); box(ctx, bx - 40 * k, y - 21 * k, 80 * k, 42 * k, 12, PAPER, 3); at(ctx, bx - 16 * k, y, () => tick(ctx, 15 * k)); num(ctx, '?', bx + 19 * k, y, 32 * k); }
}

/** Ein Bild, Mitte x und y, es füllt einen Kreis mit dem Radius r. */
const pic = (ctx, k, x, y, r, rot = 0) => { const i = sizeOf(k); if (i) at(ctx, x, y, () => icon(ctx, k, 0, 0, r * 2.45 / Math.hypot(i.w, i.h)), 1, rot); };

/* ---------- Kartenpaare: abwechselnd mit dem Igel ---------- */
export class Memory extends Den {
  constructor(...a) { super('memory', 'hog', ...a); this.turn = [0, 0]; this.cards = this.task.cards; this.face = this.cards.map(() => 0); this.turned = []; this.mine = {}; this.seen = new Set(); this.kept = new Set(); this.pairs = []; this.who = 'kid'; this.slips = 0; this.L = this.layout(); }
  layout() {
    const S = this.stage(G.H - G.bottom - 2), n = this.cards.length, w = S.tall ? G.W - 20 : S.px - S.fx - 124 * S.s, y0 = S.top + 20, h = S.floor - 6 - y0; let a = 0, cols = n;
    for (let c = 2; c <= n; c++) if (n % c === 0) { const q = Math.min(w / c, h / (n / c) / 1.12, 130); if (q > a + .5) { a = q; cols = c; } } const rows = n / cols; return { ...S, a, cols, x0: S.cx - a * cols / 2, y0: y0 + (h - a * 1.12 * rows) / 2, dots: S.top + 8 };
  }
  mid(i) { const { a, cols, x0, y0 } = this.L; return { x: x0 + (i % cols + .5) * a, y: y0 + (Math.floor(i / cols) + .5) * a * 1.12 }; }
  get open() { return this.cards.map((_, i) => i).filter(i => !this.mine[i] && !this.turned.includes(i)); }
  play(dt) { this.face = this.face.map((v, i) => lerp(v, this.mine[i] || this.turned.includes(i) ? 1 : 0, 1 - Math.exp(-dt * 14))); }
  down(x, y) { if (this.busy || this.who !== 'kid') return; const { a } = this.L, i = this.open.find(i => { const p = this.mid(i); return Math.abs(p.x - x) < a / 2 && Math.abs(p.y - y) < a * .56; }); if (i !== undefined) this.turnUp(i); }
  async turnUp(i) {
    this.turned.push(i); sfx.pick(); this.idle = 0; const { cards } = this, other = j => cards.findIndex((c, k) => k !== j && c.k === cards[j].k); if (Math.random() < .3 + this.level * .08) this.kept.add(i);
    if (this.turned.length < 2) { this.knew = this.seen.has(other(i)); this.seen.add(i); return; } this.seen.add(i); this.busy = true; await this.wait(950); const [a, b] = this.turned;
    if (cards[a].k === cards[b].k) { this.mine[a] = this.mine[b] = this.who; this.pairs.push([a, b]); this.turned = []; sfx.win(); const p = this.mid(b); burst(p.x, p.y, 12); if (RIGHT.memory(this.task, this.pairs)) return this.end(); }
    else { if (this.who === 'kid' && this.knew) this.slips++; await this.wait(450); this.turned = []; sfx.boing(); this.who = this.who === 'kid' ? 'hog' : 'kid'; }
    this.busy = false; this.idle = 0; if (this.who === 'hog') this.hogTurn();
  }
  /** Der Igel deckt auf, woran er sich erinnert, sonst irgendetwas. */
  async hogTurn() {
    this.busy = true; await this.wait(700); const { cards } = this, any = l => l[Math.floor(Math.random() * l.length)], know = this.open.filter(i => this.kept.has(i)), a = know.find(i => know.some(j => j !== i && cards[j].k === cards[i].k)) ?? any(this.open);
    await this.turnUp(a); this.busy = true; await this.wait(700); await this.turnUp(this.open.find(j => cards[j].k === cards[a].k && this.kept.has(j)) ?? any(this.open));
  }
  /** Schwerer wird es nur, wenn das Kind mit dem Igel mithält und sich gut gemerkt hat, wo etwas lag. */
  end() { const n = w => this.pairs.filter(([a]) => this.mine[a] === w).length; this.misses = this.slips > this.pairs.length ? 2 : n('kid') < n('hog') ? 1 : 0; return this.win(); }
  hint() { const o = this.open, a = this.turned[0], i = this.reveals() ? a === undefined ? o[0] : o.find(j => this.cards[j].k === this.cards[a].k) : o[Math.floor(G.T / 2.2) % o.length]; return i === undefined ? null : this.mid(i); }
  draw(ctx) {
    const L = this.L, { a, s } = L; this.drawSky(ctx); this.mound(ctx); if (!this.happy) oval(ctx, this.who === 'kid' ? L.fx : L.px, L.gy, 60 * s, 15 * s, '#ffe27a', 3); this.drawCast(ctx);
    for (const [w, d] of [['kid', -1], ['hog', 1]]) this.pairs.filter(([i]) => this.mine[i] === w).forEach((_, i) => dot(ctx, L.cx + d * (16 + i * 20), L.dots, 7.5, w === 'kid' ? '#ff914d' : '#a9744f', 2.5));
    this.cards.forEach((q, i) => {
      const p = this.mid(i), t = this.face[i], w = a * .45, h = a * .5, front = t > .5, got = this.mine[i]; ctx.save(); ctx.translate(p.x, p.y - (this.happy ? Math.abs(Math.sin(G.T * 6 + i)) * 6 : 0)); ctx.scale(Math.abs(Math.cos(t * Math.PI)) * .96 + .04, 1); ctx.globalAlpha = got && !this.happy ? .6 : 1;
      box(ctx, -w, -h, 2 * w, 2 * h, 12, !front ? '#6fa8dc' : got === 'kid' ? '#ffe9c4' : got ? '#eadac9' : PAPER, 3.5);
      if (!front) { dot(ctx, 0, 0, a * .22, '#8fc0ec'); hog(ctx, 'smile', 0, a * .13, a * .0026); } else if (typeof q.k === 'string') pic(ctx, q.k, 0, 0, a * .4); else if (q.art === 'num') num(ctx, q.k, 0, 0, a * .56); else for (const [x, y] of pips(q.k)) dot(ctx, x * a * .36, y * a * .36, a * .065, '#e8435a', 1.5); ctx.restore();
    });
    if (this.help()) { const q = this.hint(); if (q) this.guide(ctx, q, q); }
  }
}

/* ---------- Gleiches Bild: Genau eines ist auf beiden Scheiben ---------- */
export class Pairs extends Den {
  constructor(...a) { super('pairs', 'hog', ...a); this.round = 0; this.found = []; this.in = 0; this.L = this.layout(); }
  get cards() { const r = this.task.rounds[this.round]; return [r.a, r.b]; }
  layout() {
    const S = this.stage(G.H - G.bottom - 2), w = S.tall ? G.W - 20 : S.px - S.fx - 124 * S.s, y0 = S.top + 24, h = S.floor - 6 - y0, side = Math.min(w / 4 - 5, h / 2), over = Math.min(w / 2, h / 4 - 5), up = over > side, r = Math.max(side, over), cy = y0 + h / 2;
    return { ...S, r, dots: S.top + 9, disc: i => up ? { x: S.cx, y: cy + (i * 2 - 1) * (r + 4) } : { x: S.cx + (i * 2 - 1) * (r + 4), y: cy } };
  }
  get br() { return this.L.r * { 3: .38, 4: .34, 5: .3, 6: .27, 7: .25 }[this.cards[0].length]; }
  play(dt) { this.in = Math.min(1, this.in + dt * 3); }
  async down(x, y) {
    if (this.busy) return; const L = this.L; let hit = null; this.cards.forEach((c, i) => { const p = L.disc(i); for (const b of c) { const d = Math.hypot(x - p.x - b.x * L.r, y - p.y - b.y * L.r); if (d < Math.max(24, this.br * 1.15) && (!hit || d < hit.d)) hit = { d, b }; } }); if (!hit) return;
    if (!this.cards.every(c => c.some(b => b.k === hit.b.k))) { hit.b.no = G.T; sfx.no(); if (this.slip !== this.round) { this.slip = this.round; this.miss(); this.wait(900).then(() => { if (!this.happy) this.mood = 'smile'; }); } return; }
    this.busy = true; this.same = hit.b.k; this.found.push(hit.b.k); sfx.count(this.found.length * 2); burst(x, y, 16); await this.wait(1000); if (this.found.length === this.task.rounds.length && RIGHT.pairs(this.task, this.found)) return this.win(); this.round++; this.same = null; this.in = 0; this.busy = false; this.idle = 0;
  }
  hint() { const L = this.L, i = Math.floor(G.T / 2.2) % 2, c = this.cards[i], b = this.reveals() ? c.find(b => this.cards[1 - i].some(q => q.k === b.k)) : c[Math.floor(G.T / 2.2) % c.length], p = L.disc(i); return { x: p.x + b.x * L.r, y: p.y + b.y * L.r }; }
  draw(ctx) {
    const L = this.L, R = this.br, n = this.task.rounds.length; this.drawSky(ctx); this.mound(ctx); this.drawCast(ctx); for (let i = 0; i < n; i++) dot(ctx, L.cx + (i - (n - 1) / 2) * 26, L.dots, 9, i < this.found.length ? '#ffd23f' : PAPER, 3);
    this.cards.forEach((c, i) => { const p = L.disc(i); at(ctx, p.x, p.y, () => { dot(ctx, 0, 0, L.r, '#fffdf5', 4); for (const b of c) { const on = this.same === b.k, x = b.x * L.r, y = b.y * L.r; if (on) dot(ctx, x, y, R * 1.12, '#ffe27a', 3); pic(ctx, b.k, x, y, R * b.s * (on ? 1.1 : 1), b.r + (G.T - (b.no ?? -9) < .4 ? Math.sin(G.T * 50) * .2 : 0)); } }, .6 + .4 * Math.sin(this.in * Math.PI / 2)); });
    if (this.help()) { const q = this.hint(); this.guide(ctx, q, q); }
  }
}
