// Sterne: Jede gelöste Aufgabe zählt einen Stern, zehn Sterne sind ein Sternbild. Sterne werden nie ausgegeben, Boote und Haus wachsen von selbst mit.
import { spr } from './art.js';
import { total } from './friends.js';

export const TEN = 10;
/** Sterne ergeben sich aus den gelösten Aufgaben und werden nicht extra gespeichert. */
export const stars = total;
/** at: ab so vielen Sternen, v: Tempo, fox: Platz des Fuchses auf dem Boot. */
export const BOATS = [
  { k: 'boat', at: 0, v: 560, fox: [-22, 14, .55], cut: 8 },
  { k: 'motor', at: 30, v: 620, fox: [-24, 6, .55], cut: 15 },
  { k: 'steam', at: 80, v: 680, fox: [68, 2, .5], cut: 9 },
  { k: 'pirate', at: 150, v: 740, fox: [66, -8, .52], cut: 20 },
];
/** Ab so vielen Sternen wächst das Haus auf Stufe 0 bis 4. */
export const HOUSES = [0, 20, 50, 100, 200];
const reached = (list, n) => list.filter(a => n >= a).length;
export const boatOf = P => BOATS[P.boat] || BOATS[0];
/** Wie viele neue Boote noch als Geschenk am Steg liegen. */
export const boatsWaiting = P => Math.max(0, reached(BOATS.map(b => b.at), stars(P)) - P.boats);
export const houseWaiting = P => Math.max(0, reached(HOUSES, stars(P)) - 1 - P.house);
/** Nimmt das nächste Boot vom Steg und fährt gleich damit. */
export function takeBoat(P) { if (!boatsWaiting(P)) return null; P.boat = P.boats++; return boatOf(P); }
export function swapBoat(P) { P.boat = (P.boat + 1) % P.boats; return boatOf(P); }
/** Die nächste Belohnung und ab wie vielen Sternen es sie gibt, oder null. */
export function nextReward(P) {
  const n = stars(P), all = [...BOATS.map(b => ({ k: b.k, at: b.at })), ...HOUSES.map((at, i) => ({ k: 'house' + i, at }))].filter(r => r.at > n).sort((a, b) => a.at - b.at); return all[0] || null;
}

/** Sternbilder: je zehn Punkte in der Reihenfolge, in der sie leuchten. */
export const SHAPES = {
  heart: [[0, -18], [16, -36], [36, -32], [42, -10], [26, 16], [0, 40], [-26, 16], [-42, -10], [-36, -32], [-16, -36]],
  boat: [[-44, 12], [-8, 12], [-8, -42], [28, -2], [8, -2], [8, 12], [44, 12], [28, 36], [0, 38], [-28, 36]],
  house: [[-28, 40], [-28, 0], [-44, 0], [-20, -22], [0, -42], [20, -22], [44, 0], [28, 0], [28, 40], [0, 40]],
  fish: [[-44, -20], [-26, -6], [-6, -22], [20, -24], [40, -8], [44, 6], [22, 24], [-4, 22], [-26, 8], [-44, 24]],
  crown: [[-38, 32], [-44, -18], [-26, 0], [-16, -30], [-4, 0], [6, -36], [18, 0], [42, -20], [38, 32], [0, 36]],
  tree: [[0, -44], [22, -14], [12, -14], [34, 20], [8, 20], [8, 42], [-8, 42], [-8, 20], [-34, 20], [-18, -14]],
  fox: [[-38, -40], [-16, -20], [0, -22], [16, -20], [38, -40], [38, -4], [22, 22], [0, 40], [-22, 22], [-38, -4]],
  kite: [[0, -44], [16, -26], [32, -8], [16, 8], [4, 20], [14, 34], [2, 44], [-8, 30], [-18, 10], [-32, -8]],
  rocket: [[0, -46], [16, -22], [16, 12], [34, 34], [12, 28], [0, 44], [-12, 28], [-34, 34], [-16, 12], [-16, -22]],
  star: [[0, -44], [11, -14], [42, -14], [18, 6], [27, 38], [0, 18], [-27, 38], [-18, 6], [-42, -14], [-11, -14]],
  moon: [[14, -42], [-14, -36], [-34, -12], [-34, 14], [-14, 36], [14, 42], [34, 30], [8, 22], [-4, 0], [4, -24]],
  butterfly: [[0, -12], [24, -38], [44, -20], [20, 4], [32, 32], [0, 14], [-32, 32], [-20, 4], [-44, -20], [-24, -38]],
  cat: [[-36, -42], [-14, -24], [14, -24], [36, -42], [40, 0], [26, 28], [8, 38], [-8, 38], [-26, 28], [-40, 0]],
  duck: [[-44, -14], [-28, -22], [-20, -38], [-2, -34], [0, -12], [18, -4], [44, -14], [32, 26], [0, 36], [-22, 14]],
  umbrella: [[0, -42], [28, -32], [44, -4], [6, -4], [6, 32], [-8, 42], [-22, 32], [-6, 22], [-6, -4], [-44, -4]],
  mountain: [[-46, 34], [-30, 6], [-18, -22], [-6, -6], [6, -26], [16, -42], [28, -14], [36, 8], [46, 34], [0, 36]],
  cup: [[-30, -34], [24, -34], [24, -22], [42, -18], [40, 6], [22, 10], [16, 34], [-4, 38], [-22, 34], [-28, 0]],
  whale: [[-44, -4], [-28, -24], [0, -28], [22, -10], [30, -30], [46, -36], [40, -4], [26, 20], [0, 28], [-32, 22]],
  bird: [[-46, -6], [-26, -14], [-16, -28], [2, -20], [16, -44], [20, -10], [46, 2], [18, 14], [0, 32], [-20, 10]],
  castle: [[-40, 38], [-40, -34], [-20, -34], [-20, -10], [0, -40], [20, -10], [20, -34], [40, -34], [40, 38], [0, 38]],
};
const NAMES = Object.keys(SHAPES), TINT = ['#ffd23f', '#8fe0ff', '#ff9ec4', '#a8f0a0'];
/**
 * Zeichnet Sternbild `i` um x,y, davon leuchten die ersten `n` Sterne.
 * `count` hebt beim Zählen den gerade gezählten Stern hervor.
 */
export function constellation(ctx, i, x, y, s, n = TEN, { T = 0, count = -1 } = {}) {
  const pts = SHAPES[NAMES[i % NAMES.length]], c = TINT[Math.floor(i / NAMES.length + i) % TINT.length]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (n > 1) { ctx.beginPath(); pts.slice(0, n).forEach(([a, b], k) => ctx[k ? 'lineTo' : 'moveTo'](a, b)); if (n >= TEN) { ctx.closePath(); ctx.globalAlpha = .2; ctx.fillStyle = c; ctx.fill(); } ctx.globalAlpha = .75; ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.globalAlpha = 1; }
  pts.forEach(([a, b], k) => { if (k < n) spr(ctx, 'spark', a, b, (k === count ? .62 : .36) * (1 + Math.sin(T * 2.4 + k * 1.7) * .1)); else { ctx.beginPath(); ctx.arc(a, b, 3, 0, 7); ctx.strokeStyle = 'rgba(200,212,255,.55)'; ctx.lineWidth = 1.4; ctx.stroke(); } });
  ctx.restore();
}
/** Punkt eines Sterns, für Ziffern beim Zählen. */
export const starAt = (i, k) => SHAPES[NAMES[i % NAMES.length]][k];
