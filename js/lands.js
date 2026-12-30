// Bausteine der Inselwelt.
// REGIONS: große Landschaften. Flüsse oder Schluchten und Felswände teilen eine Insel in Bereiche, dazwischen liegen Hindernisse.
// LANDS: Brückenketten aus kleinen hohen Inseln, die von einer beliebigen Insel ausgehen.
// Eine neue Landschaft braucht nur einen Eintrag. Wege, Rätsel, Reparaturen und Spielstand richten sich danach.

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
};

const I = (id, x, y, rx, ry, top, o = {}) => ({ id, x, y, rx, ry, top, ...o });
/** Inseln, die der Fuchs mit dem Boot erreicht. */
export const BASE = [
  I('home', 2400, 1900, 760, 560, '#86d17a', { trees: ['tree', 'tree2'], n: 12 }),
  I('wood', 1400, 1080, 235, 175, '#5fbb74', { trees: ['pine'], n: 7 }),
  I('play', 4870, 2935, 720, 460, '#a9dd86', { n: 0 }),
  I('desert', 950, 3800, 760, 455, '#f5cd80', { n: 26, trees: LOOKS.wueste.trees, small: LOOKS.wueste.small, rim: LOOKS.wueste.rim, wall: LOOKS.wueste.wall }),
  I('snow', 3610, 3690, 790, 465, '#f4fafd', { trees: ['snowpine'], n: 26, small: LOOKS.schnee.small, rim: LOOKS.schnee.rim, wall: LOOKS.schnee.wall }),
  I('jungle', 5600, 1950, 780, 460, '#3da866', { n: 30, trees: LOOKS.regenwald.trees, small: LOOKS.regenwald.small, rim: LOOKS.regenwald.rim, wall: LOOKS.regenwald.wall }),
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

/**
 * Große Landschaft auf einer Insel aus BASE. Alle Maße gehen von der Inselmitte aus.
 * landing    Seite, an der das Boot anlegt: 'west' oder 'east'. x zählt von dort ins Landesinnere.
 * rivers     Einschnitte von oben nach unten, vom Ufer ins Innere sortiert: x in der Mitte, lean = Neigung.
 * walls      Felswände quer im Bereich `in` (1 = hinter dem ersten Einschnitt) auf der Höhe y.
 * obstacles  Hindernisse. Die Aufgabe wechselt, siehe js/next.js. by = was dort zu Hause ist und das Aussehen in alten Spielständen: bridge, steps (Hüpfsteine), pattern (Hüpfsteine mit Mustern), magic (Hüpfsteine mit Zaubermaschine), lift (Zugbrücke), wings (Schmetterling), drum (Trommel) gate (Felsentor), stairs (Treppe) oder shapes (Loch im Weg). Die letzten drei stehen nur an einer Wand. Die ids stehen im Spielstand.
 * chests     Kisten mit x und y, auf Wunsch mit festem Geschenk.
 */
export const REGIONS = [
  { id: 'w', isle: 'desert', look: 'wueste', landing: 'east', rivers: [{ x: -270, lean: .1 }, { x: 250, lean: -.08 }], walls: [{ in: 1, y: 10 }, { in: 2, y: -10 }],
    obstacles: [{ id: 'w0', by: 'bridge', river: 0, y: -190 }, { id: 'w1', by: 'steps', river: 0, y: 190 }, { id: 'w2', by: 'shapes', in: 1, x: 0 }, { id: 'w3', by: 'bridge', river: 1, y: 205 }, { id: 'w4', by: 'pattern', river: 1, y: -170 }, { id: 'w5', by: 'gate', in: 2, x: 430 }, { id: 'w6', by: 'stairs', in: 2, x: 610 }],
    chests: [{ id: 'w-c0', x: 20, y: 290 }] },
  { id: 'n', isle: 'snow', look: 'schnee', landing: 'west', rivers: [{ x: -400, lean: -.08 }, { x: 10, lean: .1 }, { x: 410, lean: -.06 }], walls: [{ in: 1, y: 15 }, { in: 2, y: 5 }],
    obstacles: [{ id: 'n0', by: 'lift', river: 0, y: -150 }, { id: 'n1', by: 'magic', river: 0, y: 170 }, { id: 'n2', by: 'bridge', river: 1, y: -215 }, { id: 'n3', by: 'lift', river: 1, y: 215 }, { id: 'n4', by: 'gate', in: 2, x: 215 }, { id: 'n5', by: 'magic', river: 2, y: -165 }, { id: 'n6', by: 'steps', river: 2, y: 180 }, { id: 'n7', by: 'stairs', in: 1, x: -195 }],
    chests: [{ id: 'n-c1', x: 600, y: 150, gift: 'igloo' }] },
  { id: 'r', isle: 'jungle', look: 'regenwald', landing: 'west', rivers: [{ x: -390, lean: .1 }, { x: 30, lean: -.1 }, { x: 420, lean: .05 }], walls: [{ in: 1, y: -5 }, { in: 2, y: 10 }],
    obstacles: [{ id: 'r0', by: 'wings', river: 0, y: -165 }, { id: 'r1', by: 'drum', river: 0, y: 160 }, { id: 'r2', by: 'gate', in: 1, x: -180 }, { id: 'r3', by: 'bridge', river: 1, y: -200 }, { id: 'r4', by: 'wings', river: 1, y: 195 }, { id: 'r5', by: 'drum', river: 2, y: -170 }, { id: 'r6', by: 'magic', river: 2, y: 165 }, { id: 'r7', by: 'stairs', in: 2, x: 225 }],
    chests: [{ id: 'r-c1', x: 610, y: 120, gift: 'treehouse' }] },
];
export const RIVER = 62, WALL = 46;

/** Rechnet eine Landschaft aus: Bereiche, Hindernisse in Weltkoordinaten und die Frage, wo der Fuchs stehen darf. */
export function region(cfg, isle) {
  const look = LOOKS[cfg.look], s = cfg.landing === 'east' ? -1 : 1, at = (x, y) => ({ x: isle.x + s * x, y: isle.y + y }), line = (r, v) => r.x + r.lean * v;
  const col = (u, v) => cfg.rivers.filter(r => u > line(r, v)).length;
  /** Bereich an einer Stelle der Insel. Das Ufer am Anleger gehört zum offenen Meer ('low'). */
  const zone = (x, y) => { const v = y - isle.y, c = col(s * (x - isle.x), v), w = cfg.walls.find(w => w.in === c); return c ? `${cfg.isle}-${c}${w ? v < w.y ? 'n' : 's' : ''}` : 'low'; };
  /** Liegt die Stelle in einem Einschnitt oder einer Felswand? */
  const gap = (x, y, more = 0) => { const u = s * (x - isle.x), v = y - isle.y, c = col(u, v); return cfg.rivers.some(r => Math.abs(u - line(r, v)) < RIVER + more) || cfg.walls.some(w => w.in === c && Math.abs(v - w.y) < WALL + more); };
  const links = cfg.obstacles.map(o => {
    const river = cfg.rivers[o.river], wall = cfg.walls.find(w => w.in === o.in), u = river ? line(river, o.y) : o.x, v = river ? o.y : wall.y, e = d => river ? at(u + d, v) : at(u, v - d), h = river ? RIVER : WALL;
    const l = { id: o.id, by: o.by, region: cfg.isle, scene: look.scene, p: e(-h), q: e(h), pi: e(-h - 52), qi: e(h + 52) }; return { ...l, ca: zone(l.pi.x, l.pi.y), cb: zone(l.qi.x, l.qi.y) };
  });
  return { cfg, isle, look, s, zone, gap, links, line, chests: cfg.chests.map(c => ({ ...c, ...at(c.x, c.y) })) };
}
