// Schienen der Achterbahn: Aus Stützpunkten wird eine glatte Strecke mit gleichmäßigen Abständen. y zeigt in den Punkten nach oben.
import { rr } from './art.js';
const TAU = Math.PI * 2, INK = '#24405a';
/** Punkte sind [x, y] oder ['loop', x, y, r] für einen Looping, der bei x, y beginnt. */
function curve(raw, closed) {
  const pts = raw.flatMap(p => p[0] === 'loop' ? Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU, [, x, y, r] = p; return [x + Math.sin(a) * r + (i / 12 - .5) * r * .5, y + r - Math.cos(a) * r]; }) : [p]), n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))], fine = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); fine.push([f(0), -f(1)]); } }
  fine.push(closed ? fine[0] : [at(n - 1)[0], -at(n - 1)[1]]); const D = [0]; for (let i = 1; i < fine.length; i++) D.push(D[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const len = D.at(-1), spot = s => { let lo = 0, hi = D.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; D[m] <= s ? lo = m : hi = m; } const q = (s - D[lo]) / (D[hi] - D[lo] || 1); return [fine[lo][0] + (fine[hi][0] - fine[lo][0]) * q, fine[lo][1] + (fine[hi][1] - fine[lo][1]) * q]; };
  /** Ort und Richtung nach der Strecke s. */
  return { len, pts: fine, D, at(s) { s = Math.max(0, Math.min(len, s)); const [x, y] = spot(s), p = spot(Math.max(0, s - 4)), q = spot(Math.min(len, s + 4)); return { x, y, a: Math.atan2(q[1] - p[1], q[0] - p[0]) }; } };
}
export const circuit = raw => curve(raw, true);
export const track = raw => curve(raw, false);
/** Zeichnet Stützen, Schwellen und Schienen. `gap` lässt einen Teil der Strecke weg, `from` und `to` begrenzen das Bild. */
export function drawTrack(ctx, t, k = 1, gap = null, every = 60, from = -Infinity, to = Infinity) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const open = s => !gap || s < gap[0] * t.len || s > gap[1] * t.len;
  ctx.strokeStyle = '#c9d2ea'; ctx.lineWidth = 5 * k; ctx.beginPath(); for (let s = 0; s < t.len; s += every) { const p = t.at(s); if (p.x < from || p.x > to || p.y > -14 * k || !open(s) || Math.cos(p.a) < .35) continue; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, 0); } ctx.stroke();
  const run = (col, w, side) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); let pen = false; for (let s = 0; s <= t.len; s += 7 * Math.max(1, k)) { const p = t.at(s); if (p.x < from - 40 || p.x > to + 40 || !open(s)) { pen = false; continue; } const x = p.x - Math.sin(p.a) * side, y = p.y + Math.cos(p.a) * side; ctx[pen ? 'lineTo' : 'moveTo'](x, y); pen = true; } ctx.stroke(); };
  run(INK, 11 * k, 0); run('#ff6b5e', 6 * k, 0); run('#ffd23f', 3 * k, 9 * k);
  if (gap) { ctx.setLineDash([7, 7]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); for (let s = gap[0] * t.len, i = 0; s < gap[1] * t.len; s += 5, i++) { const p = t.at(s); ctx[i ? 'lineTo' : 'moveTo'](p.x, p.y); } ctx.stroke(); ctx.setLineDash([]); }
}
/** Ein Wagen auf der Schiene. `rider` zeichnet den Fahrgast, bevor die Wagenwand davor kommt. */
export function wagon(ctx, p, k, col, rider, front = false) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(k, k); rider?.();
  for (const x of [-24, 24]) { ctx.beginPath(); ctx.arc(x, -10, 9, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  rr(ctx, -42, -50, 84, 38, 12); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); if (front) { ctx.beginPath(); ctx.moveTo(40, -48); ctx.quadraticCurveTo(70, -34, 42, -14); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); } rr(ctx, -32, -36, 64, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); ctx.restore();
}
