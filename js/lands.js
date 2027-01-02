// Bausteine der Inselwelt.
// REGIONS: große Landschaften. Flüsse oder Schluchten und Felswände teilen eine Insel in Bereiche, dazwischen liegen Hindernisse.
// LANDS: Brückenketten aus kleinen hohen Inseln, die von einer beliebigen Insel ausgehen.
// Eine neue Landschaft braucht nur einen Eintrag. Wege, Rätsel, Reparaturen und Spielstand richten sich danach.
import { inside } from './way.js';

/** Aussehen: Inseln und Pflanzen in der Welt, dazu die Kulisse beim Brückenbauen (`scene`). */
export const LOOKS = {
  spiel: { scene: { sky: ['#7fd0f5', '#fff3cf'], hills: ['#c9ecb0', '#a5dc8b'], cliff: '#c79a6b', line: '#a97c50', grass: '#8fd67a', trees: ['tree', 'tree3', 'tree2', 'tree'], train: true } },
  weltraum: { scene: { sky: ['#141a3c', '#4a4c98'], hills: ['#7b81ab', '#9aa0c6'], cliff: '#7d83a8', line: '#5f658c', grass: '#d5d9ec', trees: ['rock', 'rock', 'rock', 'rock'], space: true } },
  meer: { scene: { sky: ['#1a6fa8', '#6fcfda'], hills: ['#3f9fbf', '#2f8aa8'], cliff: '#c9a873', line: '#a98655', grass: '#f0d9a0', trees: ['coral', 'weed', 'weed', 'coral'], sea: true, drummer: 'octopus' } },
  wald: {
    wall: '#9b7049', rim: '#c79a6b',
    scene: { sky: ['#6fc8f2', '#fdf0cf'], hills: ['#9bd8c4', '#6cc3a4'], cliff: '#b98a5e', line: '#a0744b', grass: '#58b368', trees: ['pine', 'tree', 'tree2', 'pine'] },
  },
  schnee: {
    wall: '#86a0b8', rim: '#d3e4ef', tops: ['#f4fafd', '#e6f2f9'], trees: ['snowpine'], small: ['rock', 'icicle', 'icicle'], patch: '#e1edf6',
    river: { bank: '#9db7cb', water: '#48b0cf' }, rock: ['#b4c9da', '#8ea9c0'],
    scene: { sky: ['#8fb4e8', '#f3e9f7'], hills: ['#d5e4f3', '#bcd3ea'], cliff: '#8ea9c0', line: '#7590a8', grass: '#f7fbfe', trees: ['snowpine', 'snowpine', 'snowpine', 'snowpine'], snow: true },
  },
  regenwald: {
    wall: '#6f5a3a', rim: '#8fbf6a', trees: ['jungle', 'jungle', 'palm'], small: ['fern', 'fern', 'orchid', 'rock'], patch: '#2f9358',
    river: { bank: '#7a6440', water: '#3f9fae' }, rock: ['#8fa873', '#667f50'],
    scene: { sky: ['#8fd6d2', '#fdf3c4'], hills: ['#7cc88f', '#4aa86c'], cliff: '#8f7048', line: '#775b38', grass: '#3da866', trees: ['jungle', 'palm', 'jungle', 'jungle'] },
  },
  wueste: {
    wall: '#b8683f', rim: '#dd9a5c', tops: ['#f5cd80'], trees: ['cactus', 'cactus', 'palm'], small: ['rock', 'cactus2', 'cactus2', 'fl3'], patch: '#ecbb66',
    river: { bank: '#8f4d31', water: '#6d3720' }, rock: ['#c67a4a', '#a85f38'],
    scene: { sky: ['#7cc8ee', '#ffe3b0'], hills: ['#f3cf8e', '#e8b46a'], cliff: '#c67a4a', line: '#a85f38', grass: '#f5cd80', trees: ['cactus', 'palm', 'cactus', 'cactus'] },
  },
  urzeit: {
    wall: '#5d4a3c', rim: '#a58a62', trees: ['cycad', 'cycad', 'jungle'], small: ['fern', 'fern', 'shellrock', 'rock'], patch: '#5fa85a',
    river: { bank: '#54382f', water: '#ff7a2f' }, rock: ['#a08a76', '#75614f'],
    scene: { sky: ['#8fd0c8', '#ffe2b8'], hills: ['#a9cfa0', '#7db57c'], cliff: '#8a705a', line: '#6f5846', grass: '#74bd68', trees: ['cycad', 'jungle', 'cycad', 'cycad'], drummer: 'trice' },
  },
  outback: {
    wall: '#9c4527', rim: '#c9693c', trees: ['gum', 'gum', 'acacia'], small: ['spinifex', 'spinifex', 'redrock', 'fl3'], patch: '#d67a45',
    river: { bank: '#8c3d22', water: '#46a9b8' }, rock: ['#c9562f', '#a03f20'],
    scene: { sky: ['#6fbfee', '#ffd9a8'], hills: ['#e8a06a', '#d67f4c'], cliff: '#c05a34', line: '#9c4527', grass: '#e6915a', trees: ['gum', 'acacia', 'gum', 'gum'], drummer: 'koala' },
  },
  savanne: {
    wall: '#a3712f', rim: '#cf9f4c', trees: ['acacia', 'acacia', 'acacia', 'tree3'], small: ['savgrass', 'savgrass', 'termite', 'rock'], patch: '#d6a63f',
    river: { bank: '#8f6a33', water: '#5aa9b0' }, rock: ['#c79a5c', '#a3763c'],
    scene: { sky: ['#ffb877', '#fff0c4'], hills: ['#efcf7e', '#dcb055'], cliff: '#b98444', line: '#986830', grass: '#e3b94f', trees: ['acacia', 'acacia', 'acacia', 'acacia'], drummer: 'elephant' },
  },
  himalaya: {
    wall: '#6d7f8f', rim: '#a9b7bd', trees: ['rhodo', 'pine', 'rhodo'], small: ['fl0', 'fl3', 'rock', 'fern'], patch: '#6fb765',
    river: { bank: '#7f93a0', water: '#58c4cf' }, rock: ['#b3bfc6', '#8797a3'],
    scene: { sky: ['#6fb0ee', '#eaf5ff'], hills: ['#c4d5ea', '#92aece'], cliff: '#8d9aa3', line: '#72808a', grass: '#7cc070', trees: ['rhodo', 'pine', 'rhodo', 'pine'], drummer: 'redpanda' },
  },
  mars: { scene: { sky: ['#5a2f5c', '#f2a874'], hills: ['#c9694a', '#b4573f'], cliff: '#a94f30', line: '#8f3f28', grass: '#d9754c', trees: ['redrock', 'redrock', 'redrock', 'redrock'], space: true, drummer: 'alien' } },
};

const I = (id, x, y, rx, ry, top, o = {}) => ({ id, x, y, rx, ry, top, ...o });
/** Inseln, die der Fuchs mit dem Boot erreicht. */
export const BASE = [
  I('home', 2400, 1900, 760, 560, '#86d17a', { trees: ['tree', 'tree2'], n: 12 }),
  // Waldinsel: Anfang der Inseln für Vorschulkinder. Bauinsel: Anfang der Inseln für Grundschulkinder. Siehe LANDS.
  I('wood', 1400, 1080, 400, 245, '#5fbb74', { trees: ['pine'], n: 5 }), I('lern', 1290, 450, 270, 195, '#8fce7f', { trees: ['tree', 'tree2'], n: 5 }),
  I('play', 4870, 2935, 780, 505, '#a9dd86', { n: 0 }),
  I('desert', 950, 3800, 760, 455, '#f5cd80', { n: 26, trees: LOOKS.wueste.trees, small: LOOKS.wueste.small, rim: LOOKS.wueste.rim, wall: LOOKS.wueste.wall }),
  I('snow', 3610, 3690, 790, 465, '#f4fafd', { trees: ['snowpine'], n: 26, small: LOOKS.schnee.small, rim: LOOKS.schnee.rim, wall: LOOKS.schnee.wall }),
  I('jungle', 5600, 1950, 780, 460, '#3da866', { n: 30, trees: LOOKS.regenwald.trees, small: LOOKS.regenwald.small, rim: LOOKS.regenwald.rim, wall: LOOKS.regenwald.wall }),
  // Ferne Länder im Osten, siehe REGIONS.
  I('nepal', 5850, 610, 780, 455, '#82c974', { n: 24, trees: LOOKS.himalaya.trees, small: LOOKS.himalaya.small, rim: LOOKS.himalaya.rim, wall: LOOKS.himalaya.wall }),
  I('dino', 7650, 900, 780, 465, '#6fb866', { n: 26, trees: LOOKS.urzeit.trees, small: LOOKS.urzeit.small, rim: LOOKS.urzeit.rim, wall: LOOKS.urzeit.wall }),
  I('aussie', 7600, 2090, 770, 455, '#e58f58', { n: 17, trees: LOOKS.outback.trees, small: LOOKS.outback.small, rim: LOOKS.outback.rim, wall: LOOKS.outback.wall }),
  I('savanna', 6950, 3330, 780, 460, '#e6bd55', { n: 22, trees: LOOKS.savanne.trees, small: LOOKS.savanne.small, rim: LOOKS.savanne.rim, wall: LOOKS.savanne.wall }),
  I('garden', 3880, 1240, 590, 410, '#a4db7d', { trees: ['tree', 'tree2'], n: 7 }), I('bay', 950, 2780, 480, 330, '#f3e2a0', { trees: ['palm'], n: 8 }),
  I('i0', 330, 1620, 150, 110, '#f3e2a0', { trees: ['palm'], n: 2 }), I('i1', 2250, 3180, 160, 115, '#a4db7d', { trees: ['tree3'], n: 3 }), I('i2', 3750, 2850, 210, 150, '#8cc9a1', { trees: ['pine', 'palm'], n: 5 }), I('i3', 4550, 2150, 150, 115, '#f3e2a0', { trees: ['palm'], n: 3 }), I('i4', 4300, 380, 160, 115, '#c9b8ea', { trees: ['tree3'], n: 3 }),
];

/**
 * id      Anfang der Brücken-Namen im Spielstand (b1, b2 …). Nach der Veröffentlichung nicht mehr ändern.
 * first   Nummer der ersten Brücke, sonst 0.
 * start   Insel, von der die Kette ausgeht. Sie muss in BASE stehen.
 * look    Eintrag aus LOOKS.
 * reward  Geschenk für die letzte Brücke (Name aus art.js). Ohne Angabe gibt es das nächste normale Geschenk.
 * more    Zusätzliche Brücken für Rundwege: Name, Anfang, Ende. Die Namen stehen im Spielstand und dürfen sich nicht mehr ändern.
 * path    Inseln der Reihe nach: x und y als Abstand zur Startinsel, dazu bei Bedarf rx, ry, top, trees und n (Zahl der Bäume).
 */
export const LANDS = [
  { id: 'b', start: 'home', look: 'wald', path: [{ x: 1020, y: 60, rx: 130, ry: 105, top: '#9adb80', trees: ['tree2'], n: 2 }] },
  // Inseln für Vorschulkinder, von der Waldinsel aus.
  { id: 'b', first: 1, start: 'wood', look: 'wald', path: [
    // Igelinsel mit eigenen Spielen
    { x: -916, y: 93, rx: 300, ry: 225, top: '#7fcf7a', trees: ['tree', 'tree2'], n: 4 }, // Strandinsel mit eigenen Spielen
    { x: -1107, y: -524, rx: 255, ry: 185, top: '#f3e2a0', trees: ['palm'], n: 3 }, // Eisinsel mit eigenen Spielen
    { x: -662, y: -859, rx: 230, ry: 165, top: '#f4fafd', trees: ['snowpine'], n: 3, small: LOOKS.schnee.small, wall: LOOKS.schnee.wall, rim: LOOKS.schnee.rim },
    { x: -596, y: -369, rx: 242, ry: 178, top: '#cbb6ec', trees: ['tree3'], n: 3 }],
    more: [['b10', 'p-b1', 'p-b4'], ['b11', 'p-b2', 'p-b4'], ['b12', 'wood', 'p-b4']] },
  // Inseln für Grundschulkinder, von der Bauinsel aus. Die frühere Brücke b5 dazwischen gibt es nicht mehr, ihr Name bleibt frei.
  { id: 'b', first: 6, start: 'lern', look: 'wald', reward: 'balloon', path: [
    // Kisteninsel mit eigenen Spielen
    { x: 635, y: -200, rx: 270, ry: 190, top: '#d9cf96', trees: ['tree3'], n: 3 }, // Bahninsel mit eigenen Spielen
    { x: 993, y: 228, rx: 240, ry: 175, top: '#9ed68f', trees: ['pine', 'tree3'], n: 3 }, { x: 1338, y: -214, rx: 255, ry: 175, top: '#b7a4e0', trees: ['tree3'], n: 3 }, { x: 1636, y: 265, rx: 280, ry: 200, top: '#8fdcc4', trees: ['tree2', 'palm'], n: 3 }],
    more: [['b13', 'p-b6', 'p-b8'], ['b14', 'p-b7', 'p-b9']] },
];

/** Baut aus einem Eintrag die Inseln und Brücken. `from` ist die Startinsel mit x und y. */
export function bridgeLand(land, from) {
  const look = LOOKS[land.look], isles = [], bridges = []; let last = from.id;
  land.path.forEach((p, k) => {
    const id = land.id + ((land.first || 0) + k), isle = { rx: 170, ry: 125, n: 5, top: look.tops?.[k % look.tops.length], trees: look.trees, small: look.small, wall: look.wall, rim: look.rim, ...p, id: 'p-' + id, high: 1, x: from.x + p.x, y: from.y + p.y };
    isles.push(isle); bridges.push({ id, a: last, b: isle.id, scene: look.scene, reward: k === land.path.length - 1 ? land.reward : undefined }); last = isle.id;
  });
  for (const [id, a, b] of land.more || []) bridges.push({ id, a, b, scene: look.scene });
  return { isles, bridges };
}

/**
 * Große Landschaft auf einer Insel aus BASE. Alle Maße gehen von der Inselmitte aus.
 * landing    Seite, an der das Boot anlegt: 'west' oder 'east'. x zählt von dort ins Landesinnere.
 * rivers     Einschnitte. Entweder `path`, eine Linie aus Punkten [x, y], oder `ring` [x, y, rx, ry], ein Graben rundherum.
 * walls      Felswände: waagerecht durch den Punkt [x, y], nach beiden Seiten bis zum nächsten Einschnitt oder Ufer.
 * obstacles  Hindernisse. Die Aufgabe wechselt, siehe js/next.js. by = was dort zu Hause ist und das Aussehen in alten Spielständen: bridge, steps (Hüpfsteine), pattern (Hüpfsteine mit Mustern), magic (Hüpfsteine mit Zaubermaschine), lift (Zugbrücke), wings (Schmetterling), drum (Trommel) gate (Felsentor), stairs (Treppe) oder shapes (Loch im Weg). Die letzten drei stehen nur an einer Wand.
 *            Mit `river` und y über einen Einschnitt, der dort steil verlaufen muss. Kreuzt er diese Höhe mehrmals, wählt `near` die Stelle mit dem nächsten x. Mit `wall` und x durch eine Wand. Die ids stehen im Spielstand.
 * chests     Kisten mit x und y, auf Wunsch mit festem Geschenk.
 * marks      Wahrzeichen: Bild k aus art.js, x und y des Fußpunkts, r = Platz drumherum.
 * Die Bereiche ergeben sich von selbst aus dem, was Einschnitte und Wände trennen.
 */
export const REGIONS = [
  // Wüste: eine Schlucht, dahinter eine Oase in einem runden Graben.
  { id: 'w', isle: 'desert', look: 'wueste', landing: 'east', rivers: [{ path: [[-300, -560], [-420, -200], [-345, 0], [-410, 200], [-480, 560]] }, { ring: [170, 0, 210, 185] }], walls: [[-190, -110], [-190, 110], [590, 0]],
    obstacles: [{ id: 'w0', by: 'bridge', river: 0, y: -200 }, { id: 'w1', by: 'steps', river: 0, y: 200 }, { id: 'w2', by: 'shapes', wall: 0, x: -190 }, { id: 'w3', by: 'bridge', river: 1, y: 0, near: -40 }, { id: 'w4', by: 'pattern', river: 1, y: -95, near: 360 }, { id: 'w5', by: 'gate', wall: 2, x: 590 }, { id: 'w6', by: 'stairs', wall: 1, x: -190 }],
    chests: [{ id: 'w-c0', x: 170, y: 55 }] },
  // Schnee: ein Fluss, der sich gabelt, und ein Gletscherbach vor der Ostspitze.
  { id: 'n', isle: 'snow', look: 'schnee', landing: 'west', rivers: [{ path: [[-95, -560], [-100, -270], [-235, -130], [-300, 0], [-330, 170], [-340, 560]] }, { path: [[-100, -270], [55, -130], [125, 0], [160, 170], [170, 560]] }, { path: [[520, -560], [475, -100], [500, 120], [450, 560]] }], walls: [[-60, 95], [330, 95]],
    obstacles: [{ id: 'n0', by: 'lift', river: 0, y: -15 }, { id: 'n1', by: 'magic', river: 0, y: 225 }, { id: 'n2', by: 'bridge', river: 1, y: -15 }, { id: 'n3', by: 'lift', river: 1, y: 225 }, { id: 'n4', by: 'gate', wall: 1, x: 320 }, { id: 'n5', by: 'magic', river: 0, y: -340 }, { id: 'n6', by: 'steps', river: 2, y: -70 }, { id: 'n7', by: 'stairs', wall: 0, x: -85 }],
    chests: [{ id: 'n-c1', x: 625, y: 70, gift: 'igloo' }] },
  // Regenwald: zwei Flüsse kreuzen sich, ein dritter liegt vor dem Baumhaus.
  { id: 'r', isle: 'jungle', look: 'regenwald', landing: 'west', rivers: [{ path: [[-410, -560], [-340, -260], [-255, -120], [-110, 15], [100, 130], [225, 260], [290, 560]] }, { path: [[290, -560], [225, -260], [100, -110], [-110, 15], [-255, 130], [-340, 260], [-410, 560]] }, { path: [[400, -560], [455, -150], [420, 0], [450, 160], [390, 560]] }], walls: [[250, 10]],
    obstacles: [{ id: 'r0', by: 'wings', river: 0, y: -260 }, { id: 'r1', by: 'drum', river: 1, y: 260 }, { id: 'r2', by: 'gate', wall: 0, x: 188 }, { id: 'r3', by: 'bridge', river: 1, y: -270 }, { id: 'r4', by: 'wings', river: 0, y: 270 }, { id: 'r5', by: 'drum', river: 2, y: -150 }, { id: 'r6', by: 'magic', river: 2, y: 155 }, { id: 'r7', by: 'stairs', wall: 0, x: 308 }],
    chests: [{ id: 'r-c1', x: 625, y: 75, gift: 'treehouse' }] },
  // Dinosaurierinsel: ein großer Ring aus Lava, in der Mitte der Vulkan.
  { id: 'j', isle: 'dino', look: 'urzeit', landing: 'west', rivers: [{ ring: [0, 0, 450, 290] }, { path: [[0, 20], [15, 150], [0, 290]] }], walls: [[-200, 20], [200, 20]],
    obstacles: [{ id: 'j0', by: 'drum', river: 0, y: -130, near: -400 }, { id: 'j1', by: 'steps', river: 0, y: 150, near: -400 }, { id: 'j2', by: 'gate', wall: 0, x: -290 }, { id: 'j3', by: 'wings', river: 1, y: 160 }, { id: 'j4', by: 'stairs', wall: 0, x: -130 }, { id: 'j5', by: 'shapes', wall: 1, x: 250 }, { id: 'j6', by: 'lift', river: 0, y: -130, near: 400 }, { id: 'j7', by: 'pattern', river: 0, y: 150, near: 400 }],
    chests: [], marks: [{ k: 'volcano0', x: 20, y: -85, r: 120 }] },
  // Australien: Ein Fluss schlingt sich um den roten Felsen.
  { id: 'a', isle: 'aussie', look: 'outback', landing: 'west', rivers: [{ path: [[-250, -560], [-280, -260], [-270, -60], [-190, 130], [0, 215], [190, 130], [270, -60], [280, -260], [250, -560]] }, { path: [[0, 215], [15, 340], [0, 560]] }], walls: [[-430, 125], [470, 70]],
    obstacles: [{ id: 'a0', by: 'pattern', river: 0, y: -30, near: -270 }, { id: 'a1', by: 'lift', river: 1, y: 345 }, { id: 'a2', by: 'stairs', wall: 0, x: -480 }, { id: 'a3', by: 'drum', river: 0, y: -30, near: 270 }, { id: 'a4', by: 'bridge', river: 0, y: -250, near: -270 }, { id: 'a5', by: 'gate', wall: 1, x: 500 }, { id: 'a6', by: 'shapes', wall: 0, x: -345 }],
    chests: [], marks: [{ k: 'uluru', x: 20, y: -130, r: 125 }] },
  // Savanne: Zwei Flüsse laufen schräg über die ganze Insel.
  { id: 's', isle: 'savanna', look: 'savanne', landing: 'west', rivers: [{ path: [[390, -560], [170, -250], [-25, 0], [-190, 230], [-380, 560]] }, { path: [[550, -560], [470, -170], [450, 60], [355, 240], [220, 560]] }], walls: [[240, -45]],
    obstacles: [{ id: 's0', by: 'steps', river: 0, y: -240 }, { id: 's1', by: 'magic', river: 0, y: 55 }, { id: 's2', by: 'stairs', wall: 0, x: 180 }, { id: 's3', by: 'lift', river: 0, y: 260 }, { id: 's4', by: 'drum', river: 1, y: 70 }, { id: 's5', by: 'gate', wall: 0, x: 325 }, { id: 's6', by: 'bridge', river: 1, y: -165 }, { id: 's7', by: 'wings', river: 1, y: 250 }],
    chests: [], marks: [{ k: 'baobab0', x: -185, y: -130, r: 85 }] },
  // Nepal: Terrassen übereinander, und ein Wasserfall stürzt durch die oberen.
  { id: 'h', isle: 'nepal', look: 'himalaya', landing: 'west', rivers: [{ path: [[-330, -560], [-400, -220], [-425, 0], [-400, 240], [-330, 560]] }, { path: [[40, -560], [60, -230], [80, 0], [75, 130]] }], walls: [[-200, -115], [300, -115], [-200, 130], [300, 130]],
    obstacles: [{ id: 'h0', by: 'bridge', river: 0, y: 5 }, { id: 'h1', by: 'lift', river: 0, y: 240 }, { id: 'h2', by: 'stairs', wall: 3, x: 490 }, { id: 'h3', by: 'shapes', wall: 0, x: -130 }, { id: 'h4', by: 'stairs', wall: 1, x: 460 }, { id: 'h5', by: 'gate', wall: 2, x: -220 }, { id: 'h6', by: 'drum', river: 1, y: -235 }, { id: 'h7', by: 'magic', river: 1, y: 5 }],
    chests: [], marks: [{ k: 'himal', x: 355, y: -235, r: 125 }, { k: 'stupa0', x: 60, y: 310, r: 85 }, { k: 'poles', x: -600, y: -65, r: 80 }, { k: 'poles', x: 620, y: 5, r: 70 }] },
];
export const RIVER = 62, WALL = 46;

/** Eine glatte Linie durch die Punkte, mit `loop` geschlossen. */
function smooth(pts, n = 6) {
  const at = k => pts[Math.max(0, Math.min(pts.length - 1, k))], out = [];
  for (let k = 0; k < pts.length - 1; k++) { const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)]; for (let i = 0; i < n; i++) { const t = i / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1)]); } }
  return [...out, pts.at(-1)];
}
const ring = ([x, y, rx, ry], n = 36) => Array.from({ length: n + 1 }, (_, k) => [x + Math.cos(k / n * Math.PI * 2) * rx, y + Math.sin(k / n * Math.PI * 2) * ry]);
/** Abstand eines Punkts von einer Linie. */
function away(line, u, v) { let d = Infinity; for (let k = 1; k < line.length; k++) { const [a, b] = line[k - 1], X = line[k][0] - a, Y = line[k][1] - b, q = Math.max(0, Math.min(1, ((u - a) * X + (v - b) * Y) / (X * X + Y * Y))); const x = u - a - q * X, y = v - b - q * Y, e = x * x + y * y; if (e < d) d = e; } return Math.sqrt(d); }

/** Feldgröße für Bereiche und Wege an Land. */
const CELL = 20;
/** Rechnet eine Landschaft aus: Bereiche, Hindernisse in Weltkoordinaten, Wege an Land und die Frage, wo der Fuchs stehen darf. */
export function region(cfg, isle) {
  const look = LOOKS[cfg.look], s = cfg.landing === 'east' ? -1 : 1, at = (x, y) => ({ x: isle.x + s * x, y: isle.y + y }), rivers = cfg.rivers.map(r => r.ring ? ring(r.ring) : smooth(r.path)), wet = (u, v) => Math.min(...rivers.map(r => away(r, u, v)));
  const walls = cfg.walls.map(([x, y]) => { const end = d => { let u = x; while (wet(u, y) > RIVER - 8 && Math.abs(u) < isle.rx * 1.12) u += d * 4; return u; }; return { y, from: end(-1), to: end(1) }; });
  /** Liegt die Stelle in einem Einschnitt oder einer Felswand? `more` ist zusätzlicher Abstand. */
  const gap = (x, y, more = 0) => { const u = s * (x - isle.x), v = y - isle.y; return wet(u, v) < RIVER + more || walls.some(w => Math.abs(v - w.y) < WALL + more && u > w.from - more && u < w.to + more); };
  // Feldkarte: zusammenhängendes Land bekommt denselben Namen, Einschnitte und Wände gehören zum nächsten Bereich.
  const nx = Math.ceil(isle.rx * 2.5 / CELL), ny = Math.ceil(isle.ry * 2.6 / CELL), x0 = isle.x - nx * CELL / 2, y0 = isle.y - ny * CELL / 2, mid = c => ({ x: x0 + (c % nx + .5) * CELL, y: y0 + (Math.floor(c / nx) + .5) * CELL }), cell = (x, y) => Math.max(0, Math.min(ny - 1, Math.floor((y - y0) / CELL))) * nx + Math.max(0, Math.min(nx - 1, Math.floor((x - x0) / CELL)));
  const next = c => { const x = c % nx, out = []; if (x) out.push(c - 1); if (x < nx - 1) out.push(c + 1); if (c >= nx) out.push(c - nx); if (c < nx * (ny - 1)) out.push(c + nx); return out; };
  const land = Array.from({ length: nx * ny }, (_, c) => { const p = mid(c); return inside(isle, p.x, p.y) && !gap(p.x, p.y); }), name = Array(nx * ny).fill(null), sizes = {};
  const flood = (c, k) => { const todo = [c]; name[c] = k; for (const q of todo) for (const n of next(q)) if (land[n] && !name[n]) { name[n] = k; todo.push(n); } sizes[k] = todo.length; };
  const pier = at(-isle.rx * .8, 0); flood(cell(pier.x, pier.y), 'low'); let n = 0; land.forEach((ok, c) => { if (ok && !name[c]) flood(c, `${cfg.isle}-${++n}`); });
  for (const c of name.keys()) if (sizes[name[c]] < 12) name[c] = null; // winzige Reste am Ufer
  { const todo = [...name.keys()].filter(c => name[c]); for (const c of todo) for (const q of next(c)) if (!name[q]) { name[q] = name[c]; todo.push(q); } }
  /** Bereich an einer Stelle der Insel. Das Ufer am Anleger gehört zum offenen Meer ('low'). */
  const zone = (x, y) => name[cell(x, y)];
  const links = cfg.obstacles.map(o => {
    const wall = walls[o.wall]; let u = o.x, v = wall?.y, h = WALL;
    if (!wall) { v = o.y; const hits = []; const r = rivers[o.river]; for (let k = 1; k < r.length; k++) { const [a, b] = r[k - 1], [c, d] = r[k]; if ((b - v) * (d - v) <= 0 && b !== d) hits.push([a + (c - a) * (v - b) / (d - b), Math.hypot(c - a, d - b) / Math.abs(d - b)]); } const near = o.near ?? hits[0][0], [x, lean] = hits.sort((a, b) => Math.abs(a[0] - near) - Math.abs(b[0] - near))[0]; u = x; h = RIVER * lean; }
    const e = d => wall ? at(u, v - d) : at(u + d, v), l = { id: o.id, by: o.by, region: cfg.isle, scene: look.scene, p: e(-h), q: e(h), pi: e(-h - 52), qi: e(h + 52) }; return { ...l, ca: zone(l.pi.x, l.pi.y), cb: zone(l.qi.x, l.qi.y) };
  });
  /** Nächste freie Stelle, für Tipps in einen Einschnitt oder auf eine Wand. */
  const shore = (x, y) => { let best = null, far = Infinity; for (let c = 0; c < land.length; c++) { if (!land[c]) continue; const p = mid(c), d = Math.hypot(p.x - x, p.y - y); if (d < far && inside(isle, p.x, p.y, .92) && !gap(p.x, p.y, 24)) { far = d; best = p; } } return best || { x, y }; };
  /** Weg an Land innerhalb eines Bereichs, um Gräben und Wände herum. */
  const walk = (from, to) => {
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10); for (let k = 0; k <= n; k++) if (gap(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n, 6)) return false; return true; }; if (clear(from, to)) return [to];
    const k = zone(from.x, from.y), free = c => { const p = mid(c); return land[c] && name[c] === k && inside(isle, p.x, p.y, .97) && !gap(p.x, p.y, 16); }, near = p => { let best = -1, far = Infinity; for (let c = 0; c < land.length; c++) { const m = mid(c), d = Math.hypot(m.x - p.x, m.y - p.y); if (d < far && free(c)) { far = d; best = c; } } return best; };
    const a = near(from), b = near(to), cost = new Map([[a, 0]]), prev = new Map(), todo = [a]; if (a < 0 || b < 0) return [to];
    for (const c of todo) { const x = c % nx; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const q = c + dx + dy * nx; if (!dx && !dy || x + dx < 0 || x + dx >= nx || q < 0 || q >= land.length || !free(q)) continue; const d = cost.get(c) + Math.hypot(dx, dy); if (d < (cost.get(q) ?? Infinity) - .001) { cost.set(q, d); prev.set(q, c); todo.push(q); } } }
    if (!cost.has(b)) return [to]; const cells = []; for (let c = b; c !== undefined; c = prev.get(c)) cells.unshift(mid(c));
    const raw = [from, ...cells, to], out = []; for (let i = 0; i < raw.length - 1;) { let j = raw.length - 1; while (j > i + 1 && !clear(raw[i], raw[j])) j--; out.push(raw[j]); i = j; } return out;
  };
  return { cfg, isle, look, s, zone, gap, links, rivers, walls, shore, walk, chests: cfg.chests.map(c => ({ ...c, ...at(c.x, c.y) })), marks: (cfg.marks || []).map(m => ({ ...m, ...at(m.x, m.y) })) };
}
