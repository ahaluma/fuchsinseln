// Sterne: Jede gelöste Aufgabe zählt einen Stern, zehn Sterne sind ein Sternbild. Sterne werden nie ausgegeben, Boote und Haus wachsen von selbst mit.
import { drawFox, spr } from './art.js';
import { total } from './friends.js';

export const TEN = 10;
/** Sterne ergeben sich aus den gelösten Aufgaben und werden nicht extra gespeichert. */
export const stars = total;
/**
 * Fahrzeuge in fester Reihenfolge, der Spielstand merkt sich nur ihre Zahl. Neue kommen deshalb immer ans Ende.
 * at: ab so vielen Sternen, v: Tempo
 * fox: Platz und Größe des Fuchses, cut: darunter verdeckt ihn der Rumpf, win: stattdessen schaut er durch ein rundes Fenster [x, y, Radius]
 * fly: Flughöhe über dem Wasser, trail: was es hinter sich lässt (foam, smoke, fire), tail: wo das entsteht
 */
export const BOATS = [
  { k: 'boat', at: 0, v: 560, fox: [-22, 14, .55], cut: 8 },
  { k: 'motor', at: 50, v: 620, fox: [-24, 6, .55], cut: 15, trail: 'foam', tail: [-100, 14] },
  { k: 'steam', at: 150, v: 680, fox: [68, 2, .5], cut: 9, trail: 'smoke', tail: [-20, -112] },
  { k: 'pirate', at: 250, v: 740, fox: [66, -8, .52], cut: 20, trail: 'foam', tail: [-100, 14] },
  { k: 'sail', at: 350, v: 750, fox: [-44, 2, .5], cut: 14, trail: 'foam', tail: [-104, 14] },
  { k: 'seaplane', at: 450, v: 780, win: [34, -56, 19], fly: 70, spin: [102, -52, 30, 'x'] },
  { k: 'car', at: 550, v: 770, fox: [0, -10, .55], cut: 36, trail: 'foam', tail: [-104, 14] },
  { k: 'cruise', at: 650, v: 780, fox: [100, -30, .5], cut: 40, trail: 'smoke', tail: [-20, -156] },
  { k: 'heli', at: 750, v: 820, win: [36, -70, 24], fly: 80, spin: [14, -124, 84, 'y'] },
  { k: 'fire', at: 850, v: 800, fox: [-66, -18, .52], cut: 38, trail: 'foam', tail: [-112, 14], jet: [104, -68] },
  { k: 'zeppelin', at: 950, v: 820, fox: [6, -12, .5], cut: 36, fly: 90 },
  { k: 'hover', at: 1050, v: 850, fox: [-14, -38, .5], cut: 63, trail: 'foam', tail: [-126, 14] },
  { k: 'jet', at: 1150, v: 880, win: [72, -62, 18], fly: 90 },
  { k: 'shuttle', at: 1250, v: 900, win: [66, -62, 19], fly: 90, trail: 'fire', tail: [-156, -50] },
  { k: 'lander', at: 1350, v: 900, win: [0, -112, 24], fly: 70, trail: 'fire', tail: [0, -22], down: true },
  { k: 'starship', at: 1450, v: 940, win: [78, -56, 25], fly: 90, trail: 'fire', tail: [-166, -52] },
];
/** Zeichnet ein Fahrzeug bei x,y auf dem Wasser. up: wie hoch es fliegt (0 bis 1), f: Blickrichtung, mood: Miene des Fuchses, ohne sie ist es leer. */
export function drawBoat(ctx, b, x, y, s, { T = 0, up = 0, f = 1, rot = 0, look, mood } = {}) {
  const h = (b.fly || 0) * up * s;
  if (h > 1) { ctx.beginPath(); ctx.ellipse(x, y + 16 * s, 78 * s, 15 * s, 0, 0, 7); ctx.fillStyle = 'rgba(11,53,80,.2)'; ctx.fill(); }
  ctx.save(); ctx.translate(x, y - h); ctx.rotate(rot); ctx.scale(s * f, s); spr(ctx, b.k, 0, 0, 1);
  if (b.spin) {
    const [a, c, r, way] = b.spin, q = Math.abs(Math.cos(T * (up > .1 ? 31 : 3))); ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(a, c, way === 'y' ? r : 7, way === 'y' ? 7 : r, 0, 0, 7); if (up > .1) ctx.fill();
    ctx.strokeStyle = '#24405a'; ctx.lineWidth = 6; ctx.beginPath(); if (way === 'y') { ctx.moveTo(a - r * q, c); ctx.lineTo(a + r * q, c); } else { ctx.moveTo(a, c - r * q); ctx.lineTo(a, c + r * q); } ctx.stroke(); ctx.beginPath(); ctx.arc(a, c, 6, 0, 7); ctx.fillStyle = '#24405a'; ctx.fill();
  }
  if (b.jet) for (let i = 0; i < 9; i++) { const q = (T * 1.3 + i / 9) % 1; ctx.beginPath(); ctx.arc(b.jet[0] + q * 74, b.jet[1] - Math.sin(q * 2.4) * 34 + q * q * 74, 4 + q * 4, 0, 7); ctx.fillStyle = `rgba(191,234,245,${1 - q * .7})`; ctx.fill(); }
  if (b.win) { const [a, c, r] = b.win; ctx.beginPath(); ctx.arc(a, c, r, 0, 7); ctx.fillStyle = '#d4f1fb'; ctx.fill(); if (mood) { ctx.save(); ctx.clip(); drawFox(ctx, look, mood, a, c + r * 1.75, r * .0185); ctx.restore(); } ctx.beginPath(); ctx.arc(a, c, r, 0, 7); ctx.strokeStyle = '#24405a'; ctx.lineWidth = 5; ctx.stroke(); }
  else if (mood) { const [a, c, z] = b.fox; ctx.save(); ctx.beginPath(); ctx.rect(-200, -260, 400, 260 - b.cut / 1.15); ctx.clip(); drawFox(ctx, look, mood, a / 1.15, c / 1.15, z / 1.15); ctx.restore(); }
  ctx.restore();
}
/** Ab so vielen Sternen wächst das Haus auf Stufe 0 bis 5. Die letzte ist das Schloss mit goldenem Dach. */
export const HOUSES = [0, 100, 200, 400, 700, 1000];
const reached = (list, n) => list.filter(a => n >= a).length;
export const boatOf = P => BOATS[P.boat] || BOATS[0];
/** Wie viele neue Boote noch als Geschenk am Steg liegen. */
export const boatsWaiting = P => Math.max(0, reached(BOATS.map(b => b.at), stars(P)) - P.boats);
export const houseWaiting = P => Math.max(0, reached(HOUSES, stars(P)) - 1 - P.house);
/** Das Haus, das auf der Insel steht: ein ausgesuchtes oder das größte, das das Kind hat. */
export const hutOf = P => P.hut ?? P.house;
/** Stellt ein schon erreichtes Haus auf. Beim größten bleibt nichts gemerkt. */
export function chooseHut(P, i) { if (!(i >= 0 && i <= P.house)) return false; P.hut = i === P.house ? null : i; return true; }
/** Nimmt das nächste Boot vom Steg und fährt gleich damit. */
export function takeBoat(P) { if (!boatsWaiting(P)) return null; P.boat = P.boats++; return boatOf(P); }
/** Wechselt zu Fahrzeug `i`, wenn das Kind es schon hat. */
export function chooseBoat(P, i) { if (!(i >= 0 && i < P.boats)) return false; P.boat = i; return true; }
/** Die nächste Belohnung und ab wie vielen Sternen es sie gibt, oder null. */
export function nextReward(P) {
  const n = stars(P), all = [...BOATS.map(b => ({ k: b.k, at: b.at })).slice(P.boats), ...HOUSES.map((at, i) => ({ k: 'house' + i, at })).slice(P.house + 1)].filter(r => r.at > n).sort((a, b) => a.at - b.at); return all[0] || null;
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
