// Bauwerke: Beete, Teiche mit Brücke, Brunnen und Türme mit Treppe. Sie stehen an jedem Ort fertig da und gehören zur Insel.
// Erst wenn eine passende Aufgabe dran ist (`live` in js/next.js), fehlt daran etwas, und eine Sprechblase lädt ein.
import { rr, spr } from './art.js';

const TAU = Math.PI * 2, INK = '#24405a';
/** Aufgabe, die an einem Bauwerk zu Hause ist, und Platz ringsum ohne Pflanzen. */
const KIND = { bed: ['garden', 100], pond: ['bridge', 105], well: ['water', 65], tower: ['stairs', 75] };
/** Ort, Insel, Bauwerk und Abstand zur Inselmitte. */
const AT = [
  ['garden', 'garden', 'pond', 430, -30], ['garden', 'garden', 'tower', -460, -120], ['garden', 'garden', 'well', -420, 125],
  ['bay', 'bay', 'bed', -260, 150], ['bay', 'bay', 'pond', -90, -230], ['bay', 'bay', 'tower', 110, -210], ['bay', 'bay', 'well', 250, 120],
  ['play', 'play', 'bed', 560, 165], ['play', 'play', 'pond', 330, 295], ['play', 'play', 'tower', -610, 115], ['play', 'play', 'well', 670, 35],
  ['wood', 'wood', 'pond', -65, 65], ['wood', 'p-b1', 'well', -5, 32], ['wood', 'p-b2', 'tower', -55, 32], ['wood', 'p-b3', 'bed', -30, -25], ['wood', 'p-b6', 'tower', 10, -62],
  ['snow', 'snow', 'bed', -590, -185], ['snow', 'snow', 'well', -390, -275], ['desert', 'desert', 'bed', -430, 245], ['desert', 'desert', 'well', 590, -75],
  ['jungle', 'jungle', 'bed', -320, 0], ['jungle', 'jungle', 'well', -580, -150], ['dino', 'dino', 'bed', -460, -255], ['dino', 'dino', 'well', 460, -255],
  ['aussie', 'aussie', 'bed', 290, 215], ['aussie', 'aussie', 'well', -510, -195], ['savanna', 'savanna', 'bed', -480, -190], ['savanna', 'savanna', 'well', -530, 210],
  ['nepal', 'nepal', 'bed', 290, 275], ['nepal', 'nepal', 'well', -540, -190],
];
/** Alle Bauwerke der Inselwelt. Die `id` entsteht aus Insel und Bauwerk und steht nur unter `jobs` im Spielstand. */
export const SITES = AT.map(([place, at, set, x, y]) => ({ id: `${at}-${set}`, place, at, set, by: KIND[set][0], clear: KIND[set][1], x, y }));
/** Höhe der Sprechblase über dem Fußpunkt. */
export const HIGH = { bed: 78, pond: 82, well: 128, tower: 206 };

const gap = (ctx, path) => { ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; path(); ctx.fillStyle = 'rgba(20,40,60,.35)'; ctx.fill(); ctx.stroke(); ctx.restore(); };
const full = (ctx, col, path, w = 3.5) => { path(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); };
const DRAW = {
  /** Beet: Fehlt etwas, ist die mittlere Reihe leer. */
  bed(ctx, T, kind) {
    full(ctx, '#c98f5a', () => rr(ctx, -77, -52, 154, 104, 13)); rr(ctx, -69, -44, 138, 88, 8); ctx.fillStyle = '#8a5a3b'; ctx.fill();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const x = -54 + j * 27, y = -29 + i * 29; if (kind === 'garden' && i === 1) gap(ctx, () => rr(ctx, x - 10, y - 9, 20, 19, 6)); else spr(ctx, ['fl0', 'fl2', 'fl4'][i], x, y + 13, .62, { rot: Math.sin(T * 2 + j + i) * .07 }); }
    if (kind === 'wings') spr(ctx, 'bflyA', 20, -34 + Math.sin(T * 3) * 6, .8);
  },
  /** Teich mit kleiner Brücke: Fehlt etwas, sind in der Mitte keine Bretter. */
  pond(ctx, T, kind, { bank = '#d9c48c', water = '#35b0c6' } = {}) {
    ctx.beginPath(); ctx.ellipse(0, 4, 104, 50, 0, 0, TAU); ctx.fillStyle = bank; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 6, 90, 39, 0, 0, TAU); ctx.fillStyle = water; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const [x, y] of [[-42, 30], [34, 33], [-8, -24]]) { const d = Math.sin(T * 1.4 + x) * 5; ctx.beginPath(); ctx.moveTo(x + d, y); ctx.quadraticCurveTo(x + 8 + d, y - 5, x + 16 + d, y); ctx.stroke(); }
    for (let k = 0; k < 8; k++) { const x = -96 + k * 24, a = (x + 12) / 96, y = -4 - 22 * (1 - a * a), plank = () => rr(ctx, x + 1, y, 22, 24, 4); if (kind && (k === 3 || k === 4)) gap(ctx, plank); else full(ctx, k % 2 ? '#e0a86c' : '#d2955a', plank, 3); }
  },
  /** Brunnen: Fehlt etwas, ist er leer. */
  well(ctx, T, kind) {
    full(ctx, '#aab7c4', () => { ctx.beginPath(); ctx.moveTo(-42, -34); ctx.lineTo(-38, 4); ctx.quadraticCurveTo(0, 22, 38, 4); ctx.lineTo(42, -34); ctx.closePath(); });
    ctx.strokeStyle = 'rgba(36,64,90,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-39, -12); ctx.quadraticCurveTo(0, 4, 39, -12); for (const x of [-20, 6, 26]) { ctx.moveTo(x, -20); ctx.lineTo(x, -6); } for (const x of [-8, 17]) { ctx.moveTo(x, -3); ctx.lineTo(x, 10); } ctx.stroke();
    full(ctx, '#c9d4de', () => { ctx.beginPath(); ctx.ellipse(0, -34, 43, 15, 0, 0, TAU); }); const hole = () => { ctx.beginPath(); ctx.ellipse(0, -34, 32, 9.5, 0, 0, TAU); };
    if (kind) { hole(); ctx.fillStyle = '#2b4257'; ctx.fill(); gap(ctx, hole); } else { hole(); ctx.fillStyle = '#35b0c6'; ctx.fill(); ctx.beginPath(); ctx.ellipse(Math.sin(T) * 6, -35, 13, 3, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); }
    ctx.fillStyle = '#b9784c'; for (const x of [-37, 30]) { ctx.fillRect(x, -92, 7, 58); } ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -88); ctx.lineTo(0, -62); ctx.stroke(); full(ctx, '#e0a86c', () => rr(ctx, -9, -63, 18, 16, 4), 3);
    full(ctx, '#e8604f', () => { ctx.beginPath(); ctx.moveTo(-54, -86); ctx.lineTo(0, -122); ctx.lineTo(54, -86); ctx.closePath(); ctx.lineJoin = 'round'; });
  },
  /** Turm mit Treppe, Tor, Fenster und Uhr. Es fehlt immer das, worum es in der Aufgabe geht. */
  tower(ctx, T, kind) {
    full(ctx, '#f0dcb4', () => rr(ctx, -34, -146, 68, 150, 8)); full(ctx, '#5b7fd6', () => { ctx.beginPath(); ctx.moveTo(-45, -142); ctx.lineTo(0, -198); ctx.lineTo(45, -142); ctx.closePath(); ctx.lineJoin = 'round'; });
    const disc = () => { ctx.beginPath(); ctx.arc(0, -116, 21, 0, TAU); }; if (kind === 'clock') gap(ctx, disc); else { full(ctx, '#fffaf0', disc); ctx.lineCap = 'round'; for (const [a, l, w] of [[-Math.PI / 2, 14, 3], [T * .05, 9, 4]]) { ctx.beginPath(); ctx.moveTo(0, -116); ctx.lineTo(Math.cos(a) * l, -116 + Math.sin(a) * l); ctx.lineWidth = w; ctx.stroke(); } }
    const pane = () => { ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(13, -62); ctx.lineTo(-13, -62); ctx.closePath(); }; if (kind === 'shapes') gap(ctx, pane); else full(ctx, '#ffd23f', pane, 3);
    const door = () => { ctx.beginPath(); ctx.moveTo(-15, 4); ctx.lineTo(-15, -32); ctx.arc(0, -32, 15, Math.PI, 0); ctx.lineTo(15, 4); ctx.closePath(); }; if (kind === 'gate') gap(ctx, door); else { full(ctx, '#a85f38', door); ctx.beginPath(); ctx.arc(8, -18, 2.5, 0, TAU); ctx.fillStyle = '#ffd23f'; ctx.fill(); }
    for (let k = 0; k < 4; k++) { const step = () => rr(ctx, 34 + k * 14, -48 + k * 13, 15, 52 - k * 13, 3); if (kind === 'stairs' && k === 1) gap(ctx, step); else full(ctx, ['#ff914d', '#ffd23f', '#7ed957', '#3f8efc'][k], step, 3); }
  },
};
/** Zeichnet ein Bauwerk mit dem Fußpunkt bei x und y. `kind` ist die Aufgabe, die dort wartet, sonst null. `look` färbt den Teich. */
export function drawSite(ctx, set, x, y, s, T, kind, look) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; DRAW[set](ctx, T, kind, look); ctx.restore(); }
