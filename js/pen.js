// Kleine Zeichenhelfer: Punkt, Oval, Fläche, Linie und Kasten, alle mit dem dunklen Rand des Spiels.
import { rr } from './art.js';

export const INK = '#24405a', PAPER = '#fffaf0';
const shape = (ctx, col, line) => { if (col) { ctx.fillStyle = col; ctx.fill(); } if (line) { ctx.lineJoin = 'round'; ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke(); } };
export const oval = (ctx, x, y, a, b, col, line = 0) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2); shape(ctx, col, line); };
export const dot = (ctx, x, y, r, col, line = 0) => oval(ctx, x, y, r, r, col, line);
export const poly = (ctx, col, line, ...pts) => { ctx.beginPath(); for (const p of pts) ctx.lineTo(...p); ctx.closePath(); shape(ctx, col, line); };
export const stroke = (ctx, w, col, ...pts) => { ctx.beginPath(); for (const p of pts) ctx.lineTo(...p); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); };
export const box = (ctx, x, y, w, h, r, col, line = 0) => { rr(ctx, x, y, w, h, r); shape(ctx, col, line); };
/** Zeichnet mit dem Nullpunkt bei x und y. */
export const at = (ctx, x, y, draw, s = 1, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); draw(); ctx.restore(); };
