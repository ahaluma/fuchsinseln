// Baustein „Brückenlandschaft“: eine Kette hoher Inseln, die von einer beliebigen Insel ausgeht.
// Eine neue Landschaft braucht nur einen Eintrag in LANDS. Wege, Rätsel, Reparaturen und Spielstand richten sich danach.

/** Aussehen: Inseln und Pflanzen in der Welt, dazu die Kulisse beim Brückenbauen (`scene`). */
export const LOOKS = {
  wald: {
    wall: '#9b7049', rim: '#c79a6b',
    scene: { sky: ['#6fc8f2', '#fdf0cf'], hills: ['#9bd8c4', '#6cc3a4'], cliff: '#b98a5e', line: '#a0744b', grass: '#58b368', trees: ['pine', 'tree', 'tree2', 'pine'] },
  },
  schnee: {
    wall: '#86a0b8', rim: '#d3e4ef', tops: ['#f4fafd', '#e6f2f9'], trees: ['snowpine'], small: ['rock', 'icicle', 'icicle'],
    scene: { sky: ['#8fb4e8', '#f3e9f7'], hills: ['#d5e4f3', '#bcd3ea'], cliff: '#8ea9c0', line: '#7590a8', grass: '#f7fbfe', trees: ['snowpine', 'snowpine', 'snowpine', 'snowpine'], snow: true },
  },
  wueste: {
    wall: '#b8683f', rim: '#dd9a5c', tops: ['#f5cd80', '#efbd6b'], trees: ['cactus', 'cactus', 'palm'], small: ['rock', 'cactus2', 'cactus2', 'fl3'],
    scene: { sky: ['#7cc8ee', '#ffe3b0'], hills: ['#f3cf8e', '#e8b46a'], cliff: '#c67a4a', line: '#a85f38', grass: '#f5cd80', trees: ['cactus', 'palm', 'cactus', 'cactus'] },
  },
};

const I = (id, x, y, rx, ry, top, o = {}) => ({ id, x, y, rx, ry, top, ...o });
/** Inseln, die der Fuchs mit dem Boot erreicht. */
export const BASE = [
  I('home', 2400, 1900, 760, 560, '#86d17a', { trees: ['tree', 'tree2'], n: 12 }),
  I('wood', 1400, 1080, 235, 175, '#5fbb74', { trees: ['pine'], n: 7 }),
  I('snow', 3000, 3270, 235, 175, '#f4fafd', { trees: ['snowpine'], n: 6, small: LOOKS.schnee.small, rim: LOOKS.schnee.rim, wall: LOOKS.schnee.wall }),
  I('desert', 420, 3640, 235, 175, '#f5cd80', { trees: LOOKS.wueste.trees, n: 5, small: LOOKS.wueste.small, rim: LOOKS.wueste.rim, wall: LOOKS.wueste.wall }),
  I('garden', 3880, 1240, 500, 350, '#a4db7d', { trees: ['tree', 'tree2'], n: 7 }), I('bay', 950, 2780, 480, 330, '#f3e2a0', { trees: ['palm'], n: 8 }),
  I('i0', 330, 1620, 150, 110, '#f3e2a0', { trees: ['palm'], n: 2 }), I('i1', 2250, 3180, 160, 115, '#a4db7d', { trees: ['tree3'], n: 3 }), I('i2', 3750, 2850, 210, 150, '#8cc9a1', { trees: ['pine', 'palm'], n: 5 }), I('i3', 4550, 2150, 150, 115, '#f3e2a0', { trees: ['palm'], n: 3 }), I('i4', 4300, 380, 160, 115, '#c9b8ea', { trees: ['tree3'], n: 3 }),
];

/**
 * id      Anfang der Brücken-Namen im Spielstand (b1, b2 …). Nach der Veröffentlichung nicht mehr ändern.
 * first   Nummer der ersten Brücke, sonst 0.
 * start   Insel, von der die Kette ausgeht. Sie muss in BASE stehen.
 * look    Eintrag aus LOOKS.
 * reward  Geschenk für die letzte Brücke (Name aus art.js). Ohne Angabe gibt es das nächste normale Geschenk.
 * path    Inseln der Reihe nach: x und y als Abstand zur Startinsel, dazu bei Bedarf rx, ry, top, trees und n (Zahl der Bäume).
 */
export const LANDS = [
  { id: 'b', start: 'home', look: 'wald', path: [{ x: 1020, y: 60, rx: 130, ry: 105, top: '#9adb80', trees: ['tree2'], n: 2 }] },
  { id: 'b', first: 1, start: 'wood', look: 'wald', reward: 'balloon', path: [
    { x: -490, y: -50, rx: 175, ry: 128, top: '#4fb06c', trees: ['pine'] }, { x: -920, y: -230, rx: 165, ry: 128, top: '#4fb06c', trees: ['pine', 'tree'] }, { x: -980, y: -685, top: '#4fb06c', trees: ['tree3'] },
    { x: -550, y: -760, ry: 122, top: '#6cc27a', trees: ['tree3', 'pine'] }, { x: -110, y: -630, rx: 175, top: '#4fb06c', trees: ['pine'] }, { x: 320, y: -770, ry: 122, top: '#6cc27a', trees: ['tree', 'tree2'] },
    { x: 730, y: -580, top: '#4fb06c', trees: ['pine', 'tree3'] }, { x: 1170, y: -740, rx: 190, ry: 145, top: '#b7a4e0', trees: ['tree3'], n: 3 }] },
  { id: 's', start: 'snow', look: 'schnee', reward: 'igloo', path: [
    { x: 470, y: 130 }, { x: 910, y: 40 }, { x: 1330, y: 190 }, { x: 1290, y: 620 }, { x: 850, y: 560 }, { x: 420, y: 640 }, { x: -20, y: 560, rx: 190, ry: 145, n: 3 }] },
  { id: 'w', start: 'desert', look: 'wueste', reward: 'camel', path: [
    { x: 475, y: 60, n: 4 }, { x: 905, y: -60, n: 4 }, { x: 1345, y: 45, n: 4 }, { x: 1790, y: 0, n: 4 }, { x: 1750, y: 425, n: 4 }, { x: 1310, y: 480, n: 4 }, { x: 870, y: 420, n: 4 }, { x: 420, y: 465, rx: 190, ry: 145, n: 3 }] },
];

/** Baut aus einem Eintrag die Inseln und Brücken. `from` ist die Startinsel mit x und y. */
export function bridgeLand(land, from) {
  const look = LOOKS[land.look], isles = [], bridges = []; let last = from.id;
  land.path.forEach((p, k) => {
    const id = land.id + ((land.first || 0) + k), isle = { rx: 170, ry: 125, n: 5, top: look.tops?.[k % look.tops.length], trees: look.trees, small: look.small, wall: look.wall, rim: look.rim, ...p, id: 'p-' + id, high: 1, x: from.x + p.x, y: from.y + p.y };
    isles.push(isle); bridges.push({ id, a: last, b: isle.id, scene: look.scene, reward: k === land.path.length - 1 ? land.reward : undefined }); last = isle.id;
  });
  return { isles, bridges };
}
