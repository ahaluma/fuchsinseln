// Bauwerke: Beete, Teiche mit Brücke, Brunnen und Türme mit Treppe. Sie stehen an jedem Ort fertig da und gehören zur Insel.
// Auf Wald-, Igel-, Strand-, Eis-, Spiegel-, Bau-, Kisten-, Bahn-, Kraken- und Wasserinsel stehen dazu die Plätze ihrer eigenen Spiele, sie laden immer ein.
// Erst wenn eine passende Aufgabe dran ist (`live` in js/next.js), fehlt daran etwas, und eine Sprechblase lädt ein.
import { num, rr, spr } from './art.js';
import { hammer, house, skyline } from './blocks.js';
import { glow, plank } from './grove.js';
import { carrots, hog, tick } from './hedge.js';
import { container, crate, pallet } from './pier.js';
import { scoop, shop, tower } from './ice.js';
import { loco, rail } from './rail.js';
import { die, pearl } from './reef.js';
import { find, flag } from './shore.js';
import { bag, glass, weight } from './lake.js';
import { folded, maker, shape } from './mirror.js';
import { PAPER, at, box, dot, oval, poly, stroke } from './pen.js';

const TAU = Math.PI * 2, INK = '#24405a';
/** Aufgabe, die an einem Bauwerk zu Hause ist, und Platz ringsum ohne Pflanzen. */
const KIND = { bed: ['garden', 100], pond: ['bridge', 105], well: ['water', 65], tower: ['stairs', 75], sort: ['sort', 85], glance: ['glance', 85], birds: ['birds', 75], knock: ['knock', 70], more: ['more', 85], cubes: ['cubes', 85], views: ['views', 75], feed: ['feed', 80], check: ['check', 80], memory: ['memory', 75], pairs: ['pairs', 75], cargo: ['cargo', 85], place: ['place', 80], column: ['column', 70], plan: ['plan', 80], order: ['order', 75], rank: ['rank', 85], track: ['track', 95], loop: ['loop', 80], route: ['route', 75], scoop: ['scoop', 85], nim: ['nim', 80], dice: ['dice', 70], turn: ['turn', 80], corners: ['corners', 75], fold: ['fold', 65], jug: ['jug', 70], weigh: ['weigh', 80], pour: ['pour', 75] };
/** Ort, Insel, Bauwerk und Abstand zur Inselmitte. */
const AT = [
  ['garden', 'garden', 'pond', 430, -30], ['garden', 'garden', 'tower', -460, -120], ['garden', 'garden', 'well', -420, 125],
  ['bay', 'bay', 'bed', -260, 150], ['bay', 'bay', 'pond', -90, -230], ['bay', 'bay', 'tower', 110, -210], ['bay', 'bay', 'well', 250, 120],
  ['play', 'play', 'bed', 560, 165], ['play', 'play', 'pond', 330, 295], ['play', 'play', 'tower', -610, 115], ['play', 'play', 'well', 670, 35],
  // Eigene Spiele der Waldinsel und der Bauinsel
  ['wood', 'wood', 'sort', -255, 98], ['wood', 'wood', 'glance', -129, -77], ['wood', 'wood', 'more', 130, -85], ['wood', 'wood', 'knock', -110, 110], ['wood', 'wood', 'birds', 125, 115],
  ['lern', 'lern', 'cubes', -120, 15], ['lern', 'lern', 'views', 30, -60],
  // Bauwerke, die auf den Inseln der eigenen Spiele noch Platz haben
  ['wood', 'wood', 'tower', 5, 42], ['wood', 'p-b1', 'pond', 20, 135], ['lern', 'lern', 'well', -25, 122], ['lern', 'p-b7', 'pond', -15, 100],
  // Igelinsel und Kisteninsel
  ['wood', 'p-b1', 'feed', -165, -81], ['wood', 'p-b1', 'check', 22, -92], ['wood', 'p-b1', 'memory', -152, 92], ['wood', 'p-b1', 'pairs', 165, 50],
  ['lern', 'p-b6', 'cargo', -114, -24], ['lern', 'p-b6', 'place', 125, -43], ['lern', 'p-b6', 'column', 7, 93],
  // Strandinsel und Bahninsel
  ['wood', 'p-b2', 'plan', -117, -23], ['wood', 'p-b2', 'order', 72, -30], ['wood', 'p-b2', 'rank', -31, 103],
  ['lern', 'p-b7', 'track', -105, -6], ['lern', 'p-b7', 'loop', 92, 24],
  // Eisinsel und Spiegelinsel
  ['wood', 'p-b3', 'route', -97, -58], ['wood', 'p-b3', 'scoop', 89, -24], ['wood', 'p-b3', 'well', -31, 69], ['wood', 'p-b4', 'turn', -105, 11], ['wood', 'p-b4', 'corners', 35, -76], ['wood', 'p-b4', 'fold', 160, 15], ['wood', 'p-b4', 'bed', 9, 96],
  // Krakeninsel und Wasserinsel
  ['lern', 'p-b8', 'nim', -122, -8], ['lern', 'p-b8', 'dice', 128, -14], ['lern', 'p-b8', 'tower', 0, 92], ['lern', 'p-b9', 'jug', -130, -29], ['lern', 'p-b9', 'weigh', 18, -75], ['lern', 'p-b9', 'pour', 147, 12], ['lern', 'p-b9', 'bed', -6, 99],
  ['snow', 'snow', 'bed', -590, -185], ['snow', 'snow', 'well', -390, -275], ['desert', 'desert', 'bed', -430, 245], ['desert', 'desert', 'well', 590, -75],
  ['jungle', 'jungle', 'bed', -320, 0], ['jungle', 'jungle', 'well', -580, -150], ['dino', 'dino', 'bed', -460, -255], ['dino', 'dino', 'well', 460, -255],
  ['aussie', 'aussie', 'bed', 290, 215], ['aussie', 'aussie', 'well', -510, -195], ['savanna', 'savanna', 'bed', -480, -190], ['savanna', 'savanna', 'well', -530, 210],
  ['nepal', 'nepal', 'bed', 290, 275], ['nepal', 'nepal', 'well', -540, -190],
];
/** Alle Bauwerke der Inselwelt. Die `id` entsteht aus Insel und Bauwerk und steht nur unter `jobs` im Spielstand. */
export const SITES = AT.map(([place, at, set, x, y]) => ({ id: `${at}-${set}`, place, at, set, by: KIND[set][0], clear: KIND[set][1], x, y }));
/** Höhe der Sprechblase über dem Fußpunkt. */
export const HIGH = { bed: 78, pond: 82, well: 128, tower: 206, sort: 84, glance: 86, birds: 128, knock: 128, more: 92, cubes: 104, views: 126, feed: 92, check: 100, memory: 92, pairs: 92, cargo: 128, place: 92, column: 126, plan: 78, order: 104, rank: 84, track: 84, loop: 100, route: 150, scoop: 128, nim: 84, dice: 92, turn: 116, corners: 92, fold: 128, jug: 104, weigh: 118, pour: 96 };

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
  /** Zwei Körbe mit Obst. */
  sort(ctx) { for (const [x, k] of [[-38, 'apple'], [38, 'pear']]) { for (const d of [-14, 12]) spr(ctx, k, x + d, -40, .6); poly(ctx, '#d9a066', 3.5, [x - 34, -36], [x + 34, -36], [x + 27, 6], [x - 27, 6]); stroke(ctx, 3, '#b97f45', [x - 29, -17], [x + 29, -17]); } },
  /** Höhle mit Glühwürmchen. */
  glance(ctx, T) { oval(ctx, 0, -28, 84, 42, '#8a94a8', 3.5); oval(ctx, 0, -22, 58, 32, '#22345c', 3.5); for (const [x, y] of [[-26, -28], [5, -12], [29, -32]]) glow(ctx, x + Math.sin(T * 1.7 + x) * 3, y, 6); },
  /** Vogelbaum. */
  birds(ctx, T) { spr(ctx, 'tree2', 0, 4, 1.1); spr(ctx, 'bird', -24, -58 - Math.max(0, Math.sin(T * 2.2)) * 3, .62); spr(ctx, 'bird', 24, -44, .62, { flip: -1 }); },
  /** Baumstamm mit Specht. */
  knock(ctx, T) { const k = Math.sin(T * 1.1) > .2 ? Math.max(0, Math.sin(T * 16)) : 0; poly(ctx, '#a0744b', 3.5, [-8, -112], [34, -112], [42, 4], [-18, 4]); oval(ctx, 13, -112, 21, 7, '#e0b27c', 3); dot(ctx, 4, -62, 10, '#5f3f26', 3); at(ctx, -36 + k * 8, -34, () => spr(ctx, 'bird', 0, 0, .9), 1, k * .15); },
  /** Wippe mit Äpfeln. */
  more(ctx, T) { at(ctx, 0, -24, () => { const a = .13 + Math.sin(T * 1.3) * .03; plank(ctx, 78, a); ctx.rotate(a); for (const x of [-52, 40, 62]) spr(ctx, 'apple', x, -19, .62); }); },
  /** Baustelle mit Würfelhaus. */
  cubes(ctx) { at(ctx, 0, -18, () => house(ctx, [[2, 1], [1, 0]], 32)); at(ctx, 62, -2, () => hammer(ctx), .6); },
  /** Tafel mit einem Umriss. */
  views(ctx) { for (const x of [-42, 42]) stroke(ctx, 8, '#a0744b', [x, 4], [x * .82, -108]); box(ctx, -58, -112, 116, 80, 9, PAPER, 4); at(ctx, 0, -71, () => skyline(ctx, [3, 1, 2], 80, 58, true)); },
  /** Kaninchen neben einer Kiste mit Möhren. */
  feed(ctx, T) { spr(ctx, 'bunny-smile', 38, 2, .6, { sy: 1 + Math.sin(T * 2.6) * .02 }); at(ctx, -32, 6, () => carrots(ctx, 7), .46); },
  /** Der Igel hat Möhren geholt: Stimmt das? */
  check(ctx, T) { hog(ctx, 'smile', -34, 2, .66); at(ctx, 38, 4, () => carrots(ctx, 4), .42); box(ctx, 8, -84, 62, 36, 10, PAPER, 3); at(ctx, 26, -66, () => tick(ctx, 12)); num(ctx, '?', 53, -66, 26); },
  /** Tisch mit Karten. */
  memory(ctx) { for (const x of [-46, 46]) stroke(ctx, 8, '#a0744b', [x, 6], [x, -24]); box(ctx, -66, -34, 132, 14, 6, '#d9a066', 3.5); for (const [x, k] of [[-40, 'apple'], [0, null], [40, 'apple']]) { box(ctx, x - 16, -78, 32, 42, 7, k ? PAPER : '#6fa8dc', 3); if (k) spr(ctx, k, x, -52, .5); else dot(ctx, x, -57, 8, '#8fc0ec'); } },
  /** Zwei Scheiben mit Bildern. */
  pairs(ctx) { for (const [x, a] of [[-36, 'carrot'], [36, 'pear']]) { stroke(ctx, 8, '#a0744b', [x, 6], [x, -20]); dot(ctx, x, -46, 33, '#fffdf5', 3.5); spr(ctx, 'cherry', x + 11, -38, .8); spr(ctx, a, x - 12, -46, .42); } },
  /** Kran mit Paletten und Kisten. */
  cargo(ctx, T) { const x = 22 + Math.sin(T * .7) * 24; stroke(ctx, 11, INK, [-44, 2], [-44, -112]); stroke(ctx, 6, '#ffd23f', [-44, 2], [-44, -112]); stroke(ctx, 11, INK, [-66, -108], [64, -108]); stroke(ctx, 6, '#ffd23f', [-66, -108], [64, -108]); stroke(ctx, 2.5, INK, [x, -104], [x, -76]); crate(ctx, x - 9, -58, 18); pallet(ctx, -22, 6, 62); pallet(ctx, -22, -21, 62); crate(ctx, 46, 6, 17); },
  /** Gestapelte Container mit ihrem Wert. */
  place(ctx) { container(ctx, -37, -17, 70, 38, 100); container(ctx, 37, -17, 70, 38, 10); container(ctx, 0, -57, 74, 38, 1000); },
  /** Tafel mit einer Rechnung. */
  column(ctx) { for (const x of [-38, 38]) stroke(ctx, 8, '#a0744b', [x, 4], [x * .5, -104]); box(ctx, -52, -108, 104, 84, 9, '#35506b', 5); for (const [t, y, c] of [['34', -93, PAPER], ['+ 25', -71, PAPER], ['59', -42, '#ffe27a']]) num(ctx, t, 36, y, 22, c, 'right'); stroke(ctx, 3, PAPER, [-36, -57], [38, -57]); },
  /** Felder im Sand mit Strandsachen. */
  plan(ctx) { for (let i = 0; i < 3; i++) box(ctx, -69 + i * 47, -44, 44, 44, 8, '#fbeec9', 3); at(ctx, -47, -22, () => find(ctx, 0, 15)); at(ctx, 47, -22, () => find(ctx, 2, 14)); },
  /** Treppe aus Brettern. */
  order(ctx) { [24, 46, 68, 90].forEach((h, i) => box(ctx, -66 + i * 33, 2 - h, 31, h, 5, ['#ff9ad0', '#ffd23f', '#7ed957', '#3f8efc'][i], 3.5)); },
  /** Frösche hinter der Fahne. */
  rank(ctx, T) { flag(ctx, -62, 2, .8, -1); [0, 1, 2].forEach(i => spr(ctx, 'frog-smile', -36 + i * 46, 2 - Math.max(0, Math.sin(T * 3 + i)) * 5, .42)); },
  /** Gleis mit Lücke, davor wartet die Lok. */
  track(ctx, T) { for (const x of [-92, 36]) { box(ctx, x, -12, 56, 16, 4, '#b98a5e', 3); rail(ctx, x, -22, 56, 20); } rail(ctx, -32, -40 - Math.sin(T * 2) * 4, 64, 20); at(ctx, -64, -21, () => loco(ctx), .58); },
  /** Eisladen am Ende einer Spur aus Schollen. */
  route(ctx) { shop(ctx, 22, 0, 1.1); for (const [x, y] of [[-62, 2], [-38, -14]]) box(ctx, x - 14, y - 12, 28, 14, 5, '#cfe9f5', 2.5); },
  /** Theke mit zwei Eisbechern. */
  scoop(ctx) { box(ctx, -64, -44, 128, 46, 8, '#ffb3d2', 4); box(ctx, -71, -54, 142, 14, 6, PAPER, 3); tower(ctx, [0, 2], -30, -52, 28, 12); tower(ctx, [3, 1, 0], 30, -52, 28, 12); },
  /** Muschelteller mit Perlen, die goldene ist die letzte. */
  nim(ctx, T) { oval(ctx, 0, -14, 66, 24, '#dfc384', 4); [-42, -21, 0, 21, 42].forEach((x, i) => pearl(ctx, x, -18 - Math.max(0, Math.sin(T * 2 + i)) * 4, 10, i ? '#ff9ad0' : '#ffc933')); },
  /** Zwei Würfel. */
  dice(ctx, T) { die(ctx, 3, -27, -22 - Math.max(0, Math.sin(T * 2)) * 4, 22, 0); die(ctx, 5, 29, -22 - Math.max(0, Math.sin(T * 2 + 2)) * 4, 22, 1); },
  /** Maschine, aus der ein Ding in einer anderen Farbe kommt. */
  turn(ctx, T) { const c = 1 + Math.floor(T / 2) % 3, col = ['#ff6b5e', '#3f8efc', '#ffd23f', '#7ed957']; maker(ctx, 0, 2, 1, { c }, false); at(ctx, -68, -18, () => shape(ctx, 'triangle', 19, col[0], 3)); at(ctx, 68, -18, () => shape(ctx, 'triangle', 19, col[c], 3)); },
  /** Formen schweben über dem Gras. */
  corners(ctx, T) { oval(ctx, 0, 0, 64, 12, 'rgba(36,64,90,.14)'); [['square', -44, '#ff9a4d'], ['triangle', 2, '#3f9bea'], ['pentagon', 46, '#ffc933']].forEach(([k, x, c], i) => at(ctx, x, -36 - i % 2 * 16 + Math.sin(T * 1.8 + i * 2) * 4, () => shape(ctx, k, 23, c, 3.5), 1, Math.sin(T + i) * .15)); },
  /** Tafel mit einem Blatt, das sich faltet. */
  fold(ctx, T) { for (const x of [-34, 34]) stroke(ctx, 8, '#a0744b', [x, 4], [x * .7, -104]); box(ctx, -48, -112, 96, 86, 9, PAPER, 4); at(ctx, 0, -69, () => { folded(ctx, [[-.9, -.6], [.9, -.6], [.9, .6], [-.9, .6]], 34, 90, Math.max(0, Math.sin(T * 1.2)) * .8); stroke(ctx, 3, '#f0b400', [0, -32], [0, 32]); }); },
  /** Großer Krug und Becher. */
  jug(ctx, T) { oval(ctx, 0, 0, 62, 11, 'rgba(36,64,90,.14)'); glass(ctx, -20, 2, 66, 88, .6 + Math.sin(T) * .06, true); glass(ctx, 48, 2, 30, 38, .8); },
  /** Balkenwaage mit Sack und Gewicht. */
  weigh(ctx, T) { const a = Math.sin(T) * .08; box(ctx, -28, -8, 56, 12, 4, '#a5673f', 3); box(ctx, -5, -102, 10, 96, 3, '#c98f5e', 3); for (const d of [-1, 1]) { const Y = -102 + d * Math.sin(a) * 58; stroke(ctx, 2.5, INK, [d * 58 - 22, Y + 62], [d * 58, Y], [d * 58 + 22, Y + 62]); if (d < 0) bag(ctx, -58, Y + 62, 34); else weight(ctx, 58, Y + 62, 32); box(ctx, d * 58 - 27, Y + 60, 54, 9, 4, '#ffd23f', 3); } stroke(ctx, 9, INK, [-58, -102 - Math.sin(a) * 58], [58, -102 + Math.sin(a) * 58]); },
  /** Zwei Krüge ohne Striche. */
  pour(ctx, T) { const q = .5 + Math.sin(T * .9) * .4; oval(ctx, 0, 0, 66, 11, 'rgba(36,64,90,.14)'); glass(ctx, -32, 2, 48, 82, q, false, '#3f8efc'); glass(ctx, 34, 2, 44, 56, 1 - q, false, '#ff914d'); },
  /** Kleiner Rundkurs. */
  loop(ctx, T) { const p = [[-58, 0], [58, 0], [58, -56], [-58, -56], [-58, 0]]; box(ctx, -70, -68, 140, 80, 12, '#b7dc8c', 3.5); stroke(ctx, 12, '#a5673f', ...p); stroke(ctx, 6, '#eef4f8', ...p); at(ctx, Math.sin(T * .8) * 40, -53, () => loco(ctx), .5); },
};
/** Zeichnet ein Bauwerk mit dem Fußpunkt bei x und y. `kind` ist die Aufgabe, die dort wartet, sonst null. `look` färbt den Teich. */
export function drawSite(ctx, set, x, y, s, T, kind, look) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; DRAW[set](ctx, T, kind, look); ctx.restore(); }
