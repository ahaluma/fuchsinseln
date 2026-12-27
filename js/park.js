// Großer Spielplatz: alle Geräte mit Platz, Dauer und Zeichnung. Nichts davon bringt Sterne, hier geht es nur um Spaß.
// Ausnahmen: Auf der Wippe und beim Reparieren der Achterbahn löst das Kind Aufgaben.
import { rr, spr } from './art.js';
import { sfx } from './audio.js';
import { clamp, ease, lerp } from './core.js';
import { total } from './friends.js';
import { circuit, drawTrack, wagon } from './track.js';

const TAU = Math.PI * 2, INK = '#24405a', COLS = ['#ff6b5e', '#ffd23f', '#7ed957', '#3f8efc', '#b06be0', '#ff914d', '#1fa38a', '#ff9ad0'];
/** Nach so vielen gelösten Aufgaben fehlt der Achterbahn wieder ein Stück Schiene. */
export const AGAIN = 8;
export const runs = P => P.coaster !== null && total(P) < P.coaster + AGAIN;

const line = (ctx, col, w, ...pts) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };
const oval = (ctx, x, y, a, b, col, edge) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (edge) { ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); } };
const shade = (ctx, x, y, a) => oval(ctx, x, y, a, a * .2, 'rgba(11,53,80,.16)');
/** Kleine Runde auf der Insel. Die eigentliche Fahrt steht in coaster.js. */
const MINI = circuit([[-370, 14], [-330, 24], [-262, 120], [-205, 222], [-150, 210], [-100, 70], [-50, 26], ['loop', 20, 26, 66], [95, 34], [150, 120], [205, 130], [250, 60], [300, 70], [350, 60], [378, 18], [340, 2], [150, 0], [-200, 0], [-340, 2]]);
const WHEEL = .72, TURN = 1.15;
const nearest = (n, a, to) => { let best = 0, d = 9; for (let i = 0; i < n; i++) { const q = Math.abs(Math.atan2(Math.sin(a + i / n * TAU - to), Math.cos(a + i / n * TAU - to))); if (q < d) { d = q; best = i; } } return best; };

/**
 * x, y    Fußpunkt als Abstand zur Mitte der Insel
 * stand   hier wartet der Fuchs, out: hier steigt er aus
 * dur     Dauer in Sekunden, tap: was ein Tipp während der Fahrt bewirkt
 * hit     Mitte und Radius der Tippfläche, clear: Plätze ohne Bäume
 * draw    e enthält T, R (Fahrt des Fuchses oder null), pal (Tier auf dem Gerät), fox und pet zum Zeichnen
 */
export const RIDES = [
  { k: 'coaster', x: 0, y: -205, stand: [0, 34], hit: [0, -90, 150], clear: [[-280, -30, 170], [0, -30, 200], [280, -30, 170]],
    draw(ctx, x, y, e) {
      ctx.save(); ctx.translate(x, y); drawTrack(ctx, MINI, 1, e.broken ? [.3, .345] : null, 34);
      rr(ctx, -46, -30, 92, 34, 8); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-37 + i * 18.5, -30, 9.25, 0, Math.PI); ctx.fillStyle = i % 2 ? '#fff' : '#ff6b5e'; ctx.fill(); }
      if (!e.broken) { const s = e.T * 150 % MINI.len; for (let i = 0; i < 3; i++) { const p = MINI.at((s - i * 30 + MINI.len) % MINI.len); wagon(ctx, p, .36, COLS[i]); } } ctx.restore();
    } },
  { k: 'ferris', x: -500, y: -20, dur: TAU / WHEEL, stand: [0, 40], out: [0, 44], hit: [0, -130, 120], clear: [[0, -40, 150]],
    start(R, T) { R.i = nearest(8, T * WHEEL, Math.PI / 2); },
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      const cy = y - 172, r = 126, a = T * WHEEL; shade(ctx, x, y + 4, 92); line(ctx, '#8a93c4', 12, [x - 74, y], [x, cy], [x + 74, y]);
      ctx.lineWidth = 8; ctx.strokeStyle = '#ff6b5e'; ctx.beginPath(); ctx.arc(x, cy, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(x, cy, r * .62, 0, TAU); for (let i = 0; i < 8; i++) { ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(a + i / 8 * TAU) * r, cy + Math.sin(a + i / 8 * TAU) * r); } ctx.stroke(); oval(ctx, x, cy, 15, 15, '#ffd23f', true);
      const p = nearest(8, 2.4, Math.PI / 2); for (let i = 0; i < 8; i++) { const b = a + i / 8 * TAU, X = x + Math.cos(b) * r, Y = cy + Math.sin(b) * r, sw = Math.sin(T * 2 + i) * .05; ctx.save(); ctx.translate(X, Y); ctx.rotate(sw); if (R && R.i === i) fox(0, 42, { s: .4 }); else if (pal && i === (R && R.i === p ? (p + 4) % 8 : p)) pet(0, 42, { s: .36 }); line(ctx, INK, 3, [-20, 26], [0, 0], [20, 26]); rr(ctx, -24, 25, 48, 24, 10); ctx.fillStyle = COLS[i]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    } },
  { k: 'carousel', x: 490, y: -20, dur: TAU / TURN, stand: [0, 44], out: [0, 48], hit: [0, -75, 105], clear: [[0, -40, 140]],
    start(R, T) { R.i = nearest(6, T * TURN, Math.PI / 2); },
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      shade(ctx, x, y + 6, 122); oval(ctx, x, y - 4, 112, 33, '#b06be0', true); oval(ctx, x, y - 12, 112, 32, '#e6d0fa', true); const seats = Array.from({ length: 6 }, (_, i) => ({ i, a: T * TURN + i / 6 * TAU })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a)); let pole = false;
      const mid = () => { ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 9, y - 150, 18, 138); pole = true; };
      for (const { i, a } of seats) { if (!pole && Math.sin(a) > 0) mid(); const X = x + Math.cos(a) * 84, Y = y - 24 + Math.sin(a) * 20 - Math.abs(Math.sin(T * 2.4 + i * 1.3)) * 14, f = Math.sin(a) > 0 ? -1 : 1; line(ctx, '#fff', 5, [X, y - 146], [X, Y + 12]); ctx.save(); ctx.translate(X, Y); ctx.scale(f, 1); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.fillStyle = COLS[i]; ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-22, -8); ctx.quadraticCurveTo(-2, -4, 12, -10); ctx.lineTo(18, -28); ctx.lineTo(32, -20); ctx.lineTo(28, -14); ctx.quadraticCurveTo(26, 4, 18, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); if (R && R.i === i) fox(X, Y - 2, { s: .42, flip: f }); else if (pal && i === ((R?.i ?? 0) + 3) % 6) pet(X, Y - 2, { s: .36 }); }
      if (!pole) mid(); ctx.beginPath(); ctx.moveTo(x - 126, y - 138); ctx.lineTo(x, y - 214); ctx.lineTo(x + 126, y - 138); ctx.closePath(); ctx.fillStyle = '#ff6b5e'; ctx.fill(); ctx.fillStyle = '#fffaf0'; for (const [p, q] of [[-84, -42], [0, 42], [84, 126]]) { ctx.beginPath(); ctx.moveTo(x + p, y - 138); ctx.lineTo(x, y - 214); ctx.lineTo(x + q, y - 138); ctx.fill(); } ctx.beginPath(); ctx.moveTo(x - 126, y - 138); ctx.lineTo(x, y - 214); ctx.lineTo(x + 126, y - 138); ctx.closePath(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); oval(ctx, x, y - 218, 9, 9, '#ffd23f', true);
    } },
  { k: 'net', x: -290, y: 20, dur: 4.8, stand: [-70, 26], out: [76, 30], hit: [0, -75, 85], clear: [[0, -30, 120]],
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      const top = y - 178; shade(ctx, x, y + 4, 96); line(ctx, '#8a93c4', 10, [x, y - 6], [x, top - 8]); for (const d of [-92, -46, 0, 46, 92]) line(ctx, '#e8435a', 4, [x, top], [x + d, y + 6 - Math.abs(d) * .06]); for (const q of [.25, .45, .65, .85]) line(ctx, '#ffd23f', 4, [x - 92 * q, lerp(top, y, q)], [x, lerp(top, y, q) + 7], [x + 92 * q, lerp(top, y, q)]); oval(ctx, x, top - 10, 10, 10, '#ffd23f', true);
      if (pal) { const k = .5 + Math.sin(T * .5) * .28; pet(x + 34 * (1 - k) + 14, lerp(y, top, k) + 18, { s: .38 }); }
      if (R) { const k = R.t < 2 ? ease(R.t / 2) : R.t > 3.4 ? 1 - ease((R.t - 3.4) / 1.4) : 1, side = R.t < 2.7 ? -1 : 1; fox(x + side * 70 * (1 - k), lerp(y + 8, top + 14, k) - (k === 1 ? Math.abs(Math.sin(R.t * 8)) * 12 : Math.abs(Math.sin(R.t * 10)) * 4), { s: .5, flip: -side }); }
    } },
  { k: 'slide', x: -70, y: 20, dur: 2.6, stand: [-75, 42], out: [125, 14], hit: [0, -50, 82], clear: [[20, -30, 135]],
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      spr(ctx, 'slide', x, y, 1.9); const way = k => k < .4 ? [x - 50, y - k / .4 * 140] : k < .5 ? [x - 50 + (k - .4) * 150, y - 142] : (k = (k - .5) / .5, [x - 35 + k * 145, y - 138 * (1 - k) ** 1.25 - 14]);
      if (pal && !R) { const k = T * .28 % 1.3; pet(...way(Math.min(k, 1)), { rot: k > .5 && k < 1 ? .35 : 0 }); } if (R) fox(...way(Math.min(1, R.t / 2.4)), { rot: R.t > 1.2 && R.t < 2.4 ? .3 : 0 });
    } },
  { k: 'jump', x: 225, y: 20, dur: 7.2, stand: [0, 52], out: [0, 56], hit: [0, -30, 88], clear: [[0, -20, 125]],
    start(R) { R.up = 0; R.n = 0; },
    // Jeder Tipp lässt den Fuchs beim nächsten Sprung höher fliegen, ab dem dritten mit Salto.
    tap(R) { R.up = Math.min(5, R.up + 1); sfx.count(R.up); },
    tick(R) { const n = Math.floor(R.t / .9); if (n !== R.n) { R.n = n; R.h = R.up; sfx.boing(); } },
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      const q = R ? R.t / .9 % 1 : 0, h = R ? 70 + (R.h || 0) * 34 : 0, p = T * 1.1 % 1, dip = R && (q < .1 || q > .92) ? 9 : pal && !R && (p < .1 || p > .92) ? 6 : 0; shade(ctx, x, y + 10, 104); for (const d of [-78, -30, 30, 78]) line(ctx, '#8a93c4', 8, [x + d, y - 26 + (Math.abs(d) < 50 ? 16 : 0)], [x + d * 1.06, y + 8]);
      oval(ctx, x, y - 26, 96, 27, '#3f8efc', true); oval(ctx, x, y - 26 + dip * .4, 76, 19 + dip * .3, INK);
      if (pal) pet(x + (R ? 46 : 0), y - 20 - Math.sin(p * Math.PI) * (R ? 34 : 74), { s: .42 }); if (R) { const k = Math.sin(q * Math.PI) * h; ctx.save(); ctx.translate(x - (pal ? 14 : 0), y - 46 - k); if ((R.h || 0) > 2) ctx.rotate(ease(q) * TAU); fox(0, 28, { s: .56 }); ctx.restore(); }
    } },
  { k: 'swing', x: -410, y: 200, dur: 4.2, stand: [0, 42], out: [32, 42], hit: [0, -50, 85], clear: [[0, -30, 125]],
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      ctx.strokeStyle = '#3f8efc'; ctx.lineWidth = 10; ctx.beginPath(); for (const o of [-78, 78]) { ctx.moveTo(x + o - 16, y + 8); ctx.lineTo(x + o, y - 150); ctx.lineTo(x + o + 16, y - 8); } ctx.moveTo(x - 78, y - 150); ctx.lineTo(x + 78, y - 150); ctx.stroke();
      for (const [o, who, p] of [[-34, pet, T * 2.4], [34, R && fox, R ? R.t * 3 : 0]]) { const a = o < 0 ? pal ? Math.sin(p) * .42 : 0 : R ? Math.sin(p) * .5 : 0, X = x + o + Math.sin(a) * 118, Y = y - 150 + Math.cos(a) * 118; line(ctx, '#fff4dc', 4, [x + o - 14, y - 150], [X - 16, Y]); line(ctx, '#fff4dc', 4, [x + o + 14, y - 150], [X + 16, Y]); line(ctx, '#ff6b5e', 9, [X - 18, Y], [X + 18, Y]); who?.(X, Y + 4, { rot: -a * .6 }); }
    } },
  { k: 'saw', x: -160, y: 178, stand: [0, 42], hit: [0, -40, 85], clear: [[0, -30, 125]],
    draw(ctx, x, y, { T, pet }) {
      const a = Math.sin(T * 1.7) * .16; ctx.fillStyle = '#3f8efc'; ctx.beginPath(); ctx.moveTo(x - 24, y + 4); ctx.lineTo(x, y - 40); ctx.lineTo(x + 24, y + 4); ctx.fill(); ctx.save(); ctx.translate(x, y - 38); ctx.rotate(a); pet(-72, -2); rr(ctx, -98, -5, 196, 11, 5); ctx.fillStyle = '#ff6b5e'; ctx.fill(); ctx.restore();
    } },
  { k: 'sand', x: 95, y: 185, dur: 5.4, stand: [-52, 30], out: [-60, 40], hit: [0, -20, 85], clear: [[0, -20, 125]],
    start(R) { R.n = 0; }, tick(R) { const n = Math.min(5, Math.floor(R.t / .9)); if (n !== R.n) { R.n = n; sfx.count(n); } },
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 74, y - 48); ctx.lineTo(x + 74, y - 48); ctx.lineTo(x + 96, y + 14); ctx.lineTo(x - 96, y + 14); ctx.closePath(); ctx.fillStyle = '#ffe39a'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#a5673f'; ctx.stroke();
      const n = R ? R.n : 3; for (const [i, dx, dy] of [[1, 14, -26], [2, 58, -26], [3, 36, -8], [4, 14, -50], [5, 58, -50]]) if (n >= i) { ctx.fillStyle = i > 3 ? '#f2bd57' : '#f5c96b'; ctx.fillRect(x + dx - 14, y + dy - 6, 28, 24); for (const o of [-14, -4, 6]) ctx.fillRect(x + dx + o, y + dy - 13, 8, 8); } if (n >= 5 && R) line(ctx, INK, 3, [x + 36, y - 20], [x + 36, y - 78]), ctx.fillStyle = '#ff6b5e', ctx.fillRect(x + 36, y - 78, 24, 14);
      if (pal) pet(x + 6, y - 30, { s: .4, rot: Math.sin(T * 5) * .06 }); if (R) fox(x - 46, y + 2, { s: .54, rot: Math.sin(R.t * 7) * .09 });
    } },
  { k: 'spring', x: 335, y: 180, dur: 4.6, stand: [-56, 32], out: [-60, 34], hit: [0, -42, 72], clear: [[0, -20, 95]],
    tick(R) { const n = Math.floor(R.t / 1.15); if (n !== R.n) { R.n = n; sfx.hop(); } },
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      const a = R ? Math.sin(R.t * 5.5) * .34 : pal ? Math.sin(T * 3.4) * .2 : 0; shade(ctx, x, y + 2, 46); ctx.save(); ctx.translate(x, y); line(ctx, '#8a93c4', 7, ...Array.from({ length: 9 }, (_, i) => [(i % 2 ? 13 : -13) + a * i * 5, -i * 4.6])); ctx.translate(a * 44, -40); ctx.rotate(a);
      ctx.fillStyle = '#7ed957'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-48, -4); ctx.quadraticCurveTo(-58, -36, -34, -30); ctx.quadraticCurveTo(-6, -18, 20, -34); ctx.quadraticCurveTo(24, -76, 54, -66); ctx.quadraticCurveTo(76, -56, 60, -44); ctx.quadraticCurveTo(48, 6, 10, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); oval(ctx, 48, -56, 4, 4, INK); for (const d of [-38, -14, 10]) { ctx.beginPath(); ctx.moveTo(26 + d * .1, -40 - d * .7 - 10); ctx.lineTo(12 + d * .1, -46 - d * .7 - 8); ctx.lineTo(24 + d * .1, -54 - d * .7 - 6); ctx.fillStyle = '#ffd23f'; ctx.fill(); }
      if (R) fox(-8, -20, { s: .5 }); else if (pal) pet(-8, -20, { s: .42 }); ctx.restore();
    } },
  { k: 'zip', x: -20, y: 335, dur: 4.4, stand: [-215, 14], out: [205, 16], hit: [-190, -60, 78], clear: [[-190, -30, 110], [0, -20, 90], [180, -30, 110]],
    start() { sfx.leaf(); }, tick(R) { if (R.t > 1.2 && !R.go) { R.go = 1; sfx.boost(); } },
    draw(ctx, x, y, { T, R, pal, fox, pet }) {
      const l = x - 205, r = x + 190, rope = k => [lerp(l + 14, r, k), y - 132 + 44 * k + Math.sin(k * Math.PI) * (R ? 16 : 9)]; shade(ctx, l, y + 4, 44); shade(ctx, r, y + 4, 24); for (const d of [-26, 26]) line(ctx, '#a5673f', 9, [l + d, y], [l + d, y - 92]); for (const d of [-22, -48, -72]) line(ctx, '#c98a55', 5, [l - 26, y + d], [l + 26, y + d]); rr(ctx, l - 38, y - 98, 76, 12, 5); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); line(ctx, '#a5673f', 9, [l + 14, y - 92], [l + 14, y - 136]); line(ctx, '#a5673f', 10, [r, y], [r, y - 96]);
      line(ctx, INK, 3.5, ...Array.from({ length: 13 }, (_, i) => rope(i / 12)));
      const hang = (k, who, s) => { const [X, Y] = rope(k), a = -.22 * Math.sin(clamp(k * 1.1, 0, 1) * Math.PI); line(ctx, '#ff6b5e', 5, [X, Y], [X, Y + 16]); oval(ctx, X, Y, 6, 6, '#ffd23f'); who(X + 8 * a, Y + 82 * s / .5, { s, rot: a }); };
      if (pal && !R) { const k = T * .3 % 1.6; if (k < 1) hang(clamp(k, .04, .93), pet, .4); else pet(l, y - 96, { s: .4 }); } else if (pal) pet(l - 8, y - 96, { s: .4 });
      if (R) { if (R.t < 1.1) fox(l, y - ease(R.t / 1.1) * 96, { s: .5 }); else hang(clamp((R.t - 1.2) / 2.8, .04, .93) ** 1.2, fox, .5); }
    } },
];
/** Auf diesen Geräten kann ein Tierfreund sitzen. Die Wippe kommt zuerst, dort spielt er mit. */
export const SEATS = RIDES.filter(r => r.k !== 'coaster').map(r => r.k);
/** Bäume und Blumen am Rand der Insel, Abstand zur Mitte. */
export const GREEN = [['tree', -590, 120], ['tree2', 600, 130], ['tree2', -545, -190], ['tree', 555, -190], ['tree', 455, 250], ['fl0', -320, 285], ['fl1', 300, 290], ['fl2', 250, 100], ['fl4', -530, 60], ['fl1', 160, 110], ['fl0', 590, 30], ['fl2', -20, 110]];
