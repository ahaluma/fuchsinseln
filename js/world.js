// Die offene Welt: Inseln, Laufen, Segeln, Entdecken und Schmücken.
import { GROUPS, doneAt, kindAt, live, moved } from './next.js';
import { HIGH, SITES as BUILT, drawSite } from './sites.js';
import { play } from './tasks.js';
import { drawFox, item, loadItem, num, rod, rodColor, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, ease, giveItem, go, near, size } from './core.js';
import { Book } from './book.js';
import { FRIENDS, asks, greeted, hasWish, helped, known, total, visitors } from './friends.js';
import { GREEN, RIDES, SEATS, runs } from './park.js';
import { Coaster } from './coaster.js';
import { Seesaw } from './obstacles.js';
import { ISLE } from './math.js';
import { BRICKS, house } from './blocks.js';
import { plank } from './grove.js';
import { tick } from './hedge.js';
import { container, crate, pallet } from './pier.js';
import { arrow, tower } from './ice.js';
import { rail } from './rail.js';
import { die, pearl } from './reef.js';
import { glass, weight } from './lake.js';
import { folded, rule, shape } from './mirror.js';
import { find, medal } from './shore.js';
import { INK, PAPER, at as put, box, dot, oval } from './pen.js';
import { formPath, mini } from './shapes.js';
import { coin } from './market.js';
import { fish } from './chart.js';
import { marble } from './luck.js';
import { dial } from './clock.js';
import { balloon } from './dive.js';
import { frac, raft } from './water.js';
import { BASE, LANDS, REGIONS, RIVER, WALL, bridgeLand, region } from './lands.js';
import { WEAR, grown, quality } from './gifts.js';
import { Closet } from './closet.js';
import { Sky } from './sky.js';
import { Atlas, badge } from './atlas.js';
import { Card } from './album.js';
import { collect, deliver, waiting } from './post.js';
import { CLIMB, HERDS, drawWild, herd, petWild, roam } from './wild.js';
import { Mars, MarsFlight } from './mars.js';
import { Flight, Space } from './space.js';
import { Dive, Sea, submarine } from './sea.js';
import { boatOf, boatsWaiting, drawBoat, houseWaiting, hutOf, stars, takeBoat } from './stars.js';
import { Harbor, Houses } from './harbor.js';
import { save } from './store.js';
import { inside, waterways, wob } from './way.js';

/** Aussehen der Hindernisse. Am Einschnitt und an der Felswand passt jeweils nur ein Teil davon, sonst bleibt das Aussehen, das dort zu Hause ist. */
const DRAW = { bridge: 'drawBridge', steps: 'drawSteps', magic: 'drawSteps', pattern: 'drawSteps', gate: 'drawGate', lift: 'drawLift', wings: 'drawWings', drum: 'drawDrum', stairs: 'drawStairs', shapes: 'drawPath', water: 'drawRaft', dive: 'drawBalloon', clock: 'drawClock' }, WALLS = GROUPS.wall;
const TAU = Math.PI * 2, WW = 8700, WH = 4400;
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
export const ISLES = [...BASE];
/** Orte der Navigation und zu welchem Ort jede Insel gehört. */
const PLACES = [['iHome', 'home'], ['iWood', 'wood'], ['iLern', 'lern'], ['iGarden', 'garden'], ['iSnow', 'snow'], ['iDesert', 'desert'], ['iJungle', 'jungle'], ['iAnimals', 'bay'], ['iPlay', 'play'], ['iNepal', 'nepal'], ['iDino', 'dino'], ['iAussie', 'aussie'], ['iSavanna', 'savanna']];
/** Ziele der Rakete und alle Orte auf der Landkarte. */
const SKY = [['iSpace', 'space'], ['iMars', 'mars']], MAP = [...PLACES, ['iSea', 'sea'], ...SKY];
/** So viele Orte stehen höchstens am Bildrand, die nächsten zuerst. Im Hochformat sind es weniger, weil die Symbole dort sonst Aufgaben verdecken. Alle anderen zeigt die Landkarte. */
const NEAR = 7, NEAR_TALL = 3;
/** So viele Orte hebt die Landkarte für Kinder bis fünf Jahre hervor. Die anderen sind kleiner, aber offen. */
const FEW = 6, LITTLE = 5;
const HOME_OF = Object.fromEntries(PLACES.map(([, id]) => [id, id]));
const LINKS = LANDS.flatMap(l => { const { isles, bridges } = bridgeLand(l, ISLES.find(i => i.id === l.start)); ISLES.push(...isles); for (const i of isles) HOME_OF[i.id] = l.start; return bridges.map(b => ({ ...b, place: l.start })); });
const isle = Object.fromEntries(ISLES.map(i => [i.id, i]));
const isleAt = (x, y, k) => ISLES.find(i => inside(i, x, y, k));
for (const i of ISLES) {
  i.pts = Array.from({ length: 56 }, (_, n) => { const a = n / 56 * TAU, w = wob(i, a); return [Math.cos(a) * i.rx * w, Math.sin(a) * i.ry * w]; });
  const path = k => { const p = new Path2D(); i.pts.forEach(([x, y], n) => p[n ? 'lineTo' : 'moveTo'](x * k, y * k)); p.closePath(); return p; };
  i.foam = path(1.13); i.edge = path(1); i.land = path(i.high ? .94 : .88);
  const L = i.pts.reduce((a, b) => b[0] < a[0] ? b : a), R = i.pts.reduce((a, b) => b[0] > a[0] ? b : a), d = i.high ? 62 : 20;
  i.drop = d; i.side = new Path2D(); i.side.moveTo(L[0], L[1]); i.side.lineTo(R[0], R[1]); i.side.lineTo(R[0], R[1] + d); i.side.lineTo(L[0], L[1] + d); i.side.closePath();
}
const rim = (i, to, k) => { const a = Math.atan2((to.y - i.y) / i.ry, (to.x - i.x) / i.rx), w = wob(i, a) * k; return { x: i.x + Math.cos(a) * i.rx * w, y: i.y + Math.sin(a) * i.ry * w }; };
export const BRIDGES = LINKS.map(l => { const A = isle[l.a], B = isle[l.b]; return { ...l, p: rim(A, B, .95), q: rim(B, A, .95), pi: rim(A, B, .74), qi: rim(B, A, .7), by: 'bridge', ca: A.high ? A.id : 'low', cb: B.high ? B.id : 'low' }; });
// Große Landschaften: Ihre Hindernisse verbinden Bereiche derselben Insel.
for (const c of REGIONS) { const i = isle[c.isle]; i.region = region(c, i); for (const l of i.region.links) { l.place = c.isle; BRIDGES.push(l); } }
/** Fahrten übers Meer: um alle Inseln herum, die nicht Start oder Ziel sind. */
const route = waterways(ISLES);
for (const b of BRIDGES) b.m = { x: (b.p.x + b.q.x) / 2, y: (b.p.y + b.q.y) / 2 };
/** Abstand eines Tipps von der Brücke. */
const off = (b, x, y) => { const dx = b.q.x - b.p.x, dy = b.q.y - b.p.y, k = clamp(((x - b.p.x) * dx + (y - b.p.y) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - b.p.x - k * dx, y - b.p.y - k * dy); };
for (const b of BRIDGES) { b.way = true; b.set = !b.region ? 'span' : WALLS.includes(b.by) ? 'wall' : 'river'; }
const BEDS = [[-235, -120], [-10, -150], [225, -110], [-225, 90], [15, 60], [245, 95]].map(([x, y], n) => ({ id: 'd' + n, set: 'bed', by: 'garden', place: 'garden', x: isle.garden.x + x, y: isle.garden.y + y }));
/** So blüht ein Beet, das mit einer anderen Aufgabe als dem Säen gewonnen wurde. */
const BLOOM = [[3, 4], [2, 5], [3, 5], [4, 4]];
/** Bauwerke in Weltkoordinaten: Sie stehen immer fertig da und rufen nur, wenn eine passende Aufgabe dran ist. */
const SITES = BUILT.map(o => ({ ...o, x: isle[o.at].x + o.x, y: isle[o.at].y + o.y, own: ISLE.includes(o.by) }));
/** Inseln mit eigenen Spielen. Dort kommt der Fuchs in der Mitte an, wo alle Spiele zu sehen sind. */
const GAMES = { wood: [0, 30], lern: [10, 90] };
/** Passende Landschaft nach dem Alter: Bis fünf ist die Bauinsel auf der Landkarte kleiner, ab sieben die Waldinsel. Offen sind immer beide. */
const less = (id, age) => !!age && (id === 'lern' ? age <= LITTLE : id === 'wood' && age >= LITTLE + 2);
const PALS = FRIENDS.filter(f => f.at).map(f => ({ ...f, set: 'pal', x: isle[f.at].x + f.x, y: isle[f.at].y + f.y, seed: f.x }));
/** Geräte auf dem Spielplatz. */
const PLAY = Object.fromEntries(RIDES.map(r => [r.k, { ...r, x: isle.play.x + r.x, y: isle.play.y + r.y }]));
/** Hier fehlt manchmal ein Stück Schiene, und dafür gibt es eine Aufgabe. */
const TRACK = { id: 'coaster', set: 'span', by: 'bridge', place: 'play' };
let chairs = null; // Geräte, auf denen heute Tiere sitzen
let today = null; // Besuch auf dem Spielplatz, bleibt bis der Fuchs die Insel verlässt
/** Geschenke sind selten, deshalb gibt es diese früheren Kisten und Fässer nicht mehr. Ihre Namen bleiben frei, weil alte Spielstände sie kennen. */
const NO_GIFT = ['c0', 'c1', 'c2', 'c3', 'f0', 'f2', 'f3', 'f4'];
const CHESTS = [['i0', 10, 20], ['i1', -10, 25], ['i2', 20, 30], ['i3', 0, 20], ['i4', 0, 25]].map(([i, x, y], n) => ({ id: 'c' + n, x: isle[i].x + x, y: isle[i].y + y })).concat([[3180, 2520], [3380, 480], [1330, 1800], [2950, 1000], [300, 3200]].map(([x, y], n) => ({ id: 'f' + n, x, y, float: 1 })), ISLES.flatMap(i => i.region?.chests || [])).filter(c => !NO_GIFT.includes(c.id));
// Haus und Platz davor. Die Mitte der Heimatinsel bleibt frei für gesammelte Sachen, Bäume wachsen nur am Rand.
const HOUSE = { x: isle.home.x, y: isle.home.y - 75 }, DOOR = { x: isle.home.x, y: isle.home.y + 85 };
/** Steg am Südufer der Heimatinsel: Hier liegen neue Boote, und ein Tipp wechselt das Boot. */
/** Größe der Gegenstände auf der Insel je Qualität. Die schöneren Zeichnungen sind selbst schon größer. */
const FINE = [.95, .85, .8];
const DOCK = { x: isle.home.x - 150, y: isle.home.y + 435 };
/** Das U-Boot zur Unterwasserstation liegt im Meer westlich der Heimatinsel. */
const SUB = { x: 1400, y: 1950 };
/** Halbe Breite und Höhe des Hauses je Stufe. Dahinter wäre Aufgestelltes nicht zu sehen. */
const ROOM = [[100, 150], [165, 160], [200, 185], [220, 270], [285, 330], [285, 330]];
const hidden = (n, x, y) => { const [w, h] = ROOM[n]; return Math.abs(x) < w && y > -75 - h && y < -45; };
/** Vor den eigenen Spielen der Brückeninseln bleibt mehr Platz frei, damit kein Baum sie verdeckt. */
const PLANTS = [];
{ const r = rng(77), taken = [...BEDS.map(b => [b.x, b.y, 125]), ...SITES.flatMap(b => [[b.x, b.y - 10, b.clear], [b.x, b.y + 70, b.clear * .8], ...(b.own && isle[b.at].high ? [[b.x, b.y + 110, 120]] : [])]), ...PALS.flatMap(b => [[b.x, b.y, 105], [b.x + 80, b.y + 45, 45]]), ...Object.values(PLAY).flatMap(b => b.clear.map(([x, y, d]) => [b.x + x, b.y + y, d])), ...CHESTS.map(b => [b.x, b.y, 65]), ...BRIDGES.flatMap(b => [[b.pi.x, b.pi.y + 30, 100], [b.qi.x, b.qi.y, 60], [(b.p.x + b.q.x) / 2, (b.p.y + b.q.y) / 2, 70]]), ...ISLES.flatMap(i => (i.region?.marks || []).map(m => [m.x, m.y, m.r])), ...Object.entries(GAMES).map(([id, [x, y]]) => [isle[id].x + x, isle[id].y + y + 30, 120]), [HOUSE.x, HOUSE.y - 15, 150], [DOOR.x, DOOR.y - 35, 110], [DOCK.x, DOCK.y, 90]];
  for (const i of ISLES) for (const [kinds, n, gap] of [[i.trees, i.n, 58], [i.small || ['fl0', 'fl1', 'fl2', 'fl4', 'rock'], i.id === 'bay' ? 4 : Math.ceil(i.n * 1.1), 30]]) for (let k = 0, t = 0; k < n && t < 300; t++) {
    const a = r() * TAU, q = i.id === 'home' ? .66 + r() * .2 : Math.sqrt(r()) * .8, x = i.x + Math.cos(a) * i.rx * q, y = i.y + Math.sin(a) * i.ry * q;
    if (i.region?.gap(x, y, 34)) continue;
    if (taken.some(([X, Y, d]) => Math.hypot(x - X, y - Y) < Math.max(d, gap))) continue; taken.push([x, y, gap]); PLANTS.push({ k: kinds[Math.floor(r() * kinds.length)], x, y, s: .85 + r() * .4, t: -9, big: gap > 40 }); k++; }
  for (const i of ISLES) for (const m of i.region?.marks || []) PLANTS.push({ k: m.k, x: m.x, y: m.y, s: 1, t: -9, wide: m.r });
  for (const [k, x, y] of GREEN) PLANTS.push({ k, x: isle.play.x + x, y: isle.play.y + y, s: 1, t: -9, big: k.startsWith('tree') }); }

/** Freie Tiere je Insel. Sie bleiben, wo sie sind, solange das Spiel läuft. Über Schluchten und Felswände laufen sie nicht. */
const HERDS_AT = {}, wildAt = id => HERDS_AT[id] ||= herd(id, isle[id], ...room(id)), room = id => { const i = isle[id], g = i.region, near = g.links.flatMap(l => [l.pi, l.qi, l.m]), pals = PALS.filter(p => p.at === id); return [(x, y) => inside(i, x, y, .8) && !g.gap(x, y, 30) && near.every(p => Math.hypot(p.x - x, p.y - y) > 62) && pals.every(p => Math.hypot(p.x - x, p.y - y) > 95) && SITES.every(p => Math.hypot(p.x - x, p.y - y) > p.clear + 15) && g.marks.every(m => Math.hypot(m.x - x, m.y - y) > m.r * .7), (x, y) => g.zone(x, y)]; };
/** Bäume, in denen Koalas sitzen: die nächsten am Strand zuerst, damit sie gleich zu sehen sind. */
const KOALAS = Object.entries(CLIMB).flatMap(([id, n]) => { const got = []; for (const p of PLANTS.filter(p => p.k === 'gum' && inside(isle[id], p.x, p.y)).sort((a, b) => a.x - b.x)) if (got.length < n && got.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 90)) got.push(p); return got; });
export class World extends Scene {
  constructor(back) {
    super(); for (const k in G.P.grown) loadItem(k, quality(grown(G.P, k))); this.back = back; const P = this.P = G.P, p = P.pos || DOOR;
    this.f = { x: p.x, y: p.y, face: 1, walk: 0 }; this.path = []; this.cam = { x: p.x, y: p.y, z: this.zoom() }; this.fly = { x: p.x + 60, y: p.y - 120 }; this.mood = 'smile'; this.dolphin = { t: 3, x: 0, y: 0 };
    if (!P.pad) { P.pad = true; if (!P.home.some(h => h.k === 'rocket')) P.home.push({ k: 'rocket', ...this.beside({ x: 270, y: 130 }) }); }
    if (deliver(P)) save();
    this.pals = []; this.joy = {}; if (this.here() === 'play') this.meet(today); else today = null;
    this.clouds = Array.from({ length: 12 }, (_, i) => ({ x: i * 540 % WW, y: (i * 830 + 200) % WH, s: 1.2 + i % 3 * .4 }));
  }
  /** Weite Ansicht: die ganze Heimatinsel auf einmal, beim Spielen wie beim Schmücken. */
  wideZoom() { const H = isle.home, h = this.deco ? 124 : 0; return Math.min(G.W / (H.rx * 2.12), (G.H - h) / (H.ry * 2.2)); }
  toggleWide() { this.wide = !this.wide; if (this.deco) this.look(this.view.x, this.view.y); }
  zoom() { if (this.wide) return this.wideZoom(); return this.deco ? Math.min(G.W / 900, (G.H - 124) / 720) : clamp(Math.min(G.W, G.H) / 640, .55, 1.25); }
  get atHome() { return inside(isle.home, this.f.x, this.f.y); }
  buttons() {
    if (this.deco) { const r = this.btnR(), y = G.H - G.bottom - 64, b = [this.corner('bOk', () => this.endDeco(), true), this.corner(this.wide ? 'bNear' : 'bWide', () => this.toggleWide())]; if (this.pages() > 1) b.push({ key: 'bBack', x: G.left + r + 6, y, r: r * .85, act: () => { this.page = (this.page + this.pages() - 1) % this.pages(); } }, { key: 'bNext', x: G.W - G.right - r - 6, y, r: r * .85, act: () => { this.page = (this.page + 1) % this.pages(); } }); return b; }
    const top = this.corner('bBack', () => { this.keep(); go(this.back); }), b = [top, { ...top, key: 'bBook', y: top.y + top.r * 2 + 14, act: () => this.openBook() }, { ...top, key: 'bStar', ...this.starPlace(top), act: () => this.openSky() }, { ...top, key: 'bMap', ...this.mapPlace(top), act: () => this.openMap() }]; if (this.atHome) { const r = this.btnR() * 1.15; b.push({ key: 'bBag', r, x: G.W - G.right - r - 14, y: G.H - G.bottom - r - 14, act: () => this.startDeco() }, { key: 'bDress', r, x: G.W - G.right - r * 3 - 28, y: G.H - G.bottom - r - 14, act: () => this.openCloset() }, { key: this.wide ? 'bNear' : 'bWide', r, x: G.W - G.right - r * 5 - 42, y: G.H - G.bottom - r - 14, act: () => this.toggleWide() }); }
    return b.concat(this.bubbles());
  }
  /** Sternknopf: im Hochformat unter dem Freundebuch, im Querformat neben dem Zurück-Knopf. */
  starPlace(top) { const d = top.r * 2 + 14; return G.H > G.W ? { x: top.x, y: top.y + d * 2 } : { x: top.x + d, y: top.y }; }
  /** Landkarte: unter den Sternen, im Querformat neben ihnen. */
  mapPlace(top) { const d = top.r * 2 + 14; return G.H > G.W ? { x: top.x, y: top.y + d * 3 } : { x: top.x + d * 2, y: top.y }; }
  openMap() { this.keep(); go(() => new Atlas(() => new World(this.back), MAP, this.here(), id => { const w = new World(this.back); w.visit(id); return w; }, this.mapData()), G.left + 40, G.top + 140); }
  /** Was an einem Ort wartet, das Wichtigste zuerst: Post, zu Hause etwas Neues, eine Truhe, ein Wunsch eines Freundes. */
  signAt(id) {
    const P = this.P; if (waiting(P)?.place === id) return 'letter'; if (id === 'home') return boatsWaiting(P) || houseWaiting(P) ? 'gift' : null;
    if (CHESTS.some(c => !c.float && !P.chests[c.id] && HOME_OF[isleAt(c.x, c.y)?.id] === id)) return 'chest';
    return PALS.some(f => f.place === id && !f.always && known(P, f.k) && hasWish(P, f)) ? 'gift' : null;
  }
  /** Angaben für die Landkarte: Lage und Umriss der Inseln, geschaffte Wege und Zeichen. */
  mapData() {
    const P = this.P, f = this.f, at = id => id === 'sea' ? SUB : isle[id], land = MAP.map(m => m[1]).filter(id => at(id) && !less(id, P.age)), far = id => id === 'home' || id === this.here() || this.signAt(id) === 'letter' ? 0 : Math.hypot(at(id).x - f.x, at(id).y - f.y), few = P.age && P.age <= LITTLE && [...land].sort((a, b) => far(a) - far(b)).slice(0, FEW);
    return Object.fromEntries(MAP.map(([, id]) => {
      const i = at(id), own = BRIDGES.filter(b => b.place === id), ways = id === 'garden' ? [BEDS.filter(b => P.beds[b.id]).length, BEDS.length] : [own.filter(b => this.built(b)).length, own.length];
      return [id, i ? { x: i.x / WW, y: i.y / WH, pts: i.pts?.map(([x, y]) => [x / i.rx, y / i.ry]), top: i.top, ways, sign: this.signAt(id), small: less(id, P.age) || !!few && !few.includes(id) } : { small: !!few }];
    }));
  }
  openHouses() { this.keep(); go(() => new Houses(() => { const w = new World(this.back); w.makeRoom(); save(); return w; }), this.sx(HOUSE.x), this.sy(HOUSE.y) - 40); }
  openCloset() { this.keep(); go(() => new Closet(() => new World(this.back)), this.sx(HOUSE.x), this.sy(HOUSE.y) - 40); }
  openSky() { this.keep(); go(() => new Sky(() => new World(this.back)), G.left + 40, G.top + 100); }
  sx(x) { return (x - this.cam.x) * this.cam.z + G.W / 2; }
  sy(y) { return (y - this.cam.y) * this.cam.z + G.H / 2; }

  /* Ziele */
  /** Welche Aufgabe an einem Ort wartet, passend zum Lernstand. Tiere haben als Namen `k`. */
  task(o) { return kindAt(this.P, o.id ? o : { ...o, id: o.k }); }
  /** Womit ein Hindernis gezeichnet wird: gelöst nach der Aufgabe, die das Kind dort hatte, sonst nach der, die gerade wartet. */
  style(b) { const k = this.built(b) || this.snap?.b === b && !this.snap.hit ? this.P.made[b.id] : this.reach(b) && this.task(b); return b.region && DRAW[k] && WALLS.includes(k) === WALLS.includes(b.by) ? k : b.by; }
  built(b) { return !!this.P.bridges[b.id] && this.P.broken !== b.id; }
  /** Gibt es an diesem Ort gerade keine offene Aufgabe? Dann geht dort etwas kaputt, damit die Lieblingsinsel nie ausgespielt ist. */
  dry() { const h = this.here(); return !!h && BRIDGES.some(b => b.place === h && this.P.bridges[b.id]) && h !== 'home' && !this.spots().some(s => !s.quiet && s.b.place === h && s.kind !== 'chest' && s.kind !== 'site'); }
  /** Ab und zu springt der Delfin durch eine fertige Brücke, in großen Landschaften weht ein Wirbelwind. Tore bleiben offen. Es ist immer höchstens eine kaputt, und nie die direkt beim Fuchs. */
  wear(dt) {
    const P = this.P, f = this.f, done = BRIDGES.filter(b => P.bridges[b.id]), n = Object.values(P.skills).reduce((a, s) => a + s.solved, 0);
    if (this.snap && (this.snap.t += dt) > .6 && !this.snap.hit) { const m = this.snap.b.m, x = this.sx(m.x), y = this.sy(m.y); this.snap.hit = true; if (x > -80 && x < G.W + 80 && y > -80 && y < G.H + 80) { sfx.splash(); sfx.leaf(); burst(x, y, 20, { cols: ['#fff', '#bfeaf5', '#b9784c', '#e8d2a8'], v: 260 }); } }
    if (P.broken && !(this.dry() && BRIDGES.find(b => b.id === P.broken)?.place !== this.here()) || this.path.length || this.gift || G.wipe || this.deco || done.length < 3) { this.calm = 0; return; }
    this.calm = (this.calm || 0) + dt; const dry = this.dry(), all = done.length === BRIDGES.length || dry; if (all ? this.calm < 12 : this.calm < 4 || n - P.brokeAt < 3) return;
    const c = done.filter(b => (!dry || b.place === this.here()) && b.by !== 'gate' && b.id !== P.lastBroken && off(b, f.x, f.y) > 170).sort((a, b) => Math.hypot(a.m.x - f.x, a.m.y - f.y) - Math.hypot(b.m.x - f.x, b.m.y - f.y)).slice(0, 3), b = c[Math.floor(Math.random() * c.length)]; if (!b) return;
    P.broken = P.lastBroken = b.id; P.brokeAt = n; this.snap = { b, t: 0 }; save();
  }
/** Alle Bereiche, die von `c` aus über Fertiges erreichbar sind. */
  linked(c) { if (this.linkT !== G.T) { this.linkT = G.T; this.links = {}; } return this.links[c] ||= this.connect(c); }
  connect(c) { const seen = new Set([c]); for (const k of seen) for (const b of BRIDGES) if (this.built(b)) { if (b.ca === k) seen.add(b.cb); if (b.cb === k) seen.add(b.ca); } return seen; }
  /** Steht der Fuchs schon davor oder kommt er ohne neue Aufgabe hin? */
  reach(b) { const l = this.linked('low'), f = this.linked(this.comp(this.f.x, this.f.y)); return [l, f].some(z => z.has(b.ca) || z.has(b.cb)); }
  /** Hindernis als Ziel, von der Seite aus, die der Fuchs gerade erreicht. */
  spotOf(b) { const c = this.comp(this.f.x, this.f.y), l = this.linked(c), e = c !== b.ca && (c === b.cb || !l.has(b.ca) && l.has(b.cb)) ? b.qi : b.pi; return { kind: 'bridge', b, x: e.x, y: e.y, cx: b.m.x, cy: b.m.y, r: 70 }; }
  /** Die Bauwerke am Ort des Fuchses, die gerade gebraucht werden und ohne neue Aufgabe erreichbar sind. Volle Beete zählen mit. */
  calls() {
    const P = this.P, h = this.here(); if (this.callT === G.T && this.callAt === h) return this.on; this.callT = G.T; this.callAt = h; if (!h) return this.on = new Set();
    const l = this.linked(this.comp(this.f.x, this.f.y)), own = SITES.filter(o => o.place === h && l.has(this.comp(o.x, o.y))); return this.on = live(P, h === 'garden' && BEDS.every(b => P.beds[b.id]) ? [...own, ...BEDS] : own);
  }
  spots() {
    const P = this.P, s = [];
    for (const b of BRIDGES) if (this.reach(b) && !this.built(b)) s.push(this.spotOf(b));
    const full = BEDS.every(b => P.beds[b.id]), on = this.calls(); for (const b of BEDS) s.push({ kind: 'bed', b, x: b.x, y: b.y + 70, cx: b.x, cy: b.y, r: 95, quiet: P.beds[b.id] && !(full && on.has(b.id)) });
    for (const b of SITES) s.push({ kind: 'site', b, x: b.x - (b.set === 'tower' ? 62 : 0), y: b.y + (b.set === 'tower' ? 22 : b.set === 'well' ? 46 : b.own ? 34 : 72), cx: b.x, cy: b.y - (b.set === 'tower' ? 75 : b.set === 'well' ? 45 : b.own ? 35 : 0), r: b.set === 'well' ? 65 : 85, quiet: !on.has(b.id) });
    for (const f of PALS) s.push({ kind: 'friend', b: f, x: f.x + 80, y: f.y + 45, cx: f.x, cy: f.y - 30, r: 80, quiet: !hasWish(P, f) });
    for (const q of Object.values(PLAY)) s.push({ kind: 'play', b: q, x: q.x + q.stand[0], y: q.y + q.stand[1], cx: q.x + q.hit[0], cy: q.y + q.hit[1], r: q.hit[2], quiet: !(q.k === 'saw' || q.k === 'coaster' && !runs(P)) });
    for (const p of this.pals) if (this.asking(p)) s.push({ kind: 'ask', b: p, x: p.x + 74, y: p.y + 16, cx: p.x, cy: p.y - 30, r: 60 });
    const fly = this.rocketSpot(); if (fly) s.push(fly); s.push(this.subSpot());
    s.push({ kind: 'dock', b: DOCK, x: DOCK.x, y: DOCK.y, cx: DOCK.x + 45, cy: DOCK.y + 105, r: 95, quiet: !boatsWaiting(P) });
    for (const c of CHESTS) if (!P.chests[c.id]) s.push({ kind: 'chest', b: c, x: c.x + (c.float ? 70 : 60), y: c.y + 20, cx: c.x, cy: c.y - 20, r: 80 });
    return s;
  }
  /** Hat dieses Tier auf dem Spielplatz gerade einen Wunsch? Dann bleibt es stehen. */
  asking(p) { return !p.on && p.id && asks(this.P, p.id); }
  nextBridge() { const f = this.f; return BRIDGES.filter(b => !this.built(b) && this.reach(b)).sort((a, b) => Math.hypot(a.pi.x - f.x, a.pi.y - f.y) - Math.hypot(b.pi.x - f.x, b.pi.y - f.y))[0] || BRIDGES[1]; }
/** Der Ort, an dem der Fuchs gerade ist, sonst undefined. */
  here() { return HOME_OF[isleAt(this.f.x, this.f.y)?.id]; }
  /** Wohin ein Symbol führt: in Brücken- und Hindernislandschaften vor die nächste offene Stelle. */
  arrive(id) {
    const i = isle[id], post = waiting(this.P), pal = post?.place === id && PALS.find(p => p.k === post.k); if (pal) return { x: pal.x + 80, y: pal.y + 45 }; if (id === 'home') return DOOR; if (id === 'garden') return { x: i.x, y: i.y + 215 }; if (id === 'bay') return { x: i.x, y: i.y + 210 }; if (id === 'play') return { x: i.x + 40, y: i.y + 100 }; if (GAMES[id] && this.P.skills.bridge.solved) return { x: i.x + GAMES[id][0] - (G.H > G.W ? 25 : 0), y: i.y + GAMES[id][1] };
    const b = BRIDGES.find(b => b.place === id && !this.built(b) && this.reach(b)); return b ? this.spotOf(b) : i.region ? i.region.links[0].pi : i;
  }
  /** Navigation: Symbole für Orte, die gerade nicht zu sehen sind, am Bildrand in ihrer Richtung. */
  bubbles() {
    if (this.wide) return [];
    const r = clamp(Math.min(G.W, G.H) * .06, 25, 36), L = G.left + r + 8, R = G.W - G.right - r - 8, T = G.top + r + 10, B = G.H - G.bottom - r - (this.atHome ? this.btnR() * 2.3 + 22 : 10), side = this.btnR() * 2 + r + 24, here = this.here();
    // Der Rand als eine Linie: oben neben dem Zurück-Knopf beginnen, im Uhrzeigersinn bis unter den Knopf.
    const more = this.btnR() * 2 + 14, tall = G.H > G.W, x0 = G.left + side + (tall ? 0 : more * 2), y0 = G.top + side + more * (tall ? 3 : 1), a = R - x0, b = a + B - T, c = b + R - L, len = c + B - y0, at = t => t < a ? [x0 + t, T] : t < b ? [R, T + t - a] : t < c ? [R - t + b, B] : [L, B - t + c], out = [];
    // Steht der Fuchs am Steg, darf kein Symbol das Boot verdecken.
    const dock = Math.hypot(this.f.x - DOCK.x, this.f.y - DOCK.y) < 60 && [this.sx(DOCK.x + 100), this.sy(DOCK.y + 100)];
    // Punkt am Rand in Richtung eines Ortes und seine Stelle auf der Linie.
    const edge = (x, y) => { const cx = G.W / 2, cy = G.H / 2, dx = x - cx || .01, dy = y - cy || .01, k = Math.min(((dx > 0 ? R : L) - cx) / dx, ((dy > 0 ? B : T) - cy) / dy), X = cx + dx * k, Y = cy + dy * k; return [X, Y, Y <= T + 1 ? Math.max(0, X - x0) : X >= R - 1 ? a + Y - T : Y >= B - 1 ? b + R - X : Math.min(len, c + B - Y)]; };
    const f = this.f, post = waiting(this.P)?.place, near = MAP.filter(m => m[1] !== here && m[1] !== 'space' && m[1] !== 'mars').map(m => { const q = m[1] === 'sea' ? SUB : isle[m[1]]; return [m[1] === 'home' ? 0 : m[1] === post ? 1 : Math.hypot(q.x - f.x, q.y - f.y), m[1]]; }).sort((a, b) => a[0] - b[0]).slice(0, tall ? NEAR_TALL - (here === 'home') : NEAR).map(m => m[1]);
    for (const [key, id] of PLACES) {
      if (id === here || !near.includes(id)) continue; const p = this.arrive(id), x = this.sx(p.x), y = this.sy(p.y); if (x > 0 && x < G.W && y > 0 && y < G.H) continue;
      const [X, Y, t] = edge(x, y); out.push({ key, r, t: X < x0 && Y <= T + 1 && X - L < Y - T + 1 ? len : t, rx: x, ry: y, act: () => this.visit(id) });
    }
    // Der Weltraum liegt immer oben, sein Symbol steht zu Hause. Ist die Rakete schon im Bild, genügt ein Tipp auf sie.
    const fly = this.rocketSpot(), X = fly && this.sx(fly.cx), Y = fly && this.sy(fly.cy); if (here === 'home' && !(fly && X > 20 && X < G.W - 20 && Y > 40 && Y < G.H - 20)) out.push({ key: 'iSpace', r, t: a / 2, rx: x0 + a / 2, ry: -999, act: () => this.visitSpace() });
    const sx = this.sx(SUB.x), sy = this.sy(SUB.y); if (near.includes('sea') && !(sx > 0 && sx < G.W && sy > 0 && sy < G.H)) {
      const [X, Y, t] = edge(sx, sy); out.push({ key: 'iSea', r, t: X < x0 && Y <= T + 1 && X - L < Y - T + 1 ? len : t, rx: sx, ry: sy, act: () => this.goSpot(this.subSpot()) });
    }
    // Mindestabstand, damit sich die Symbole nie überdecken.
    out.sort((p, q) => p.t - q.t); const gap = Math.min(r * 2.95, len / Math.max(1, out.length - 1)); out.forEach((o, i) => { if (i) o.t = Math.max(o.t, out[i - 1].t + gap); });
    for (let i = out.length - 1, top = len; i >= 0; i--, top -= gap) out[i].t = Math.min(out[i].t, top, out[i + 1] ? out[i + 1].t - gap : len);
    for (const o of out) [o.x, o.y] = at(o.t);
    // Im Hochformat ist wenig Platz: Steht der Fuchs, verschwindet ein Symbol, das ein offenes Hindernis verdecken würde. Zuhause und Post bleiben.
    if (tall && !this.path.length) { const z = this.cam.z, open = BRIDGES.filter(b => !this.built(b)).map(b => [this.sx(b.m.x), this.sy(b.m.y)]), keep = ['iHome', PLACES.find(p => p[1] === post)?.[0]]; for (let i = out.length - 1; i >= 0; i--) if (!keep.includes(out[i].key) && open.some(([x, y]) => Math.abs(x - out[i].x) < 60 * z + r && y - out[i].y > -50 * z - r && y - out[i].y < 110 * z + r)) out.splice(i, 1); }
    return dock ? out.filter(o => Math.abs(o.x - dock[0]) > 110 * this.cam.z + r || Math.abs(o.y - dock[1]) > 90 * this.cam.z + r) : out;
  }
  /** Die aufgestellte Rakete als Ziel. Der Fuchs stellt sich auf der freien Seite daneben. */
  rocketSpot() { const h = this.P.home.find(h => h.k === 'rocket'); if (!h) return null; const H = isle.home, x = H.x + h.x, y = H.y + h.y, d = [66, -66].find(d => inside(H, x + d, y + 14, .9)) || 0; return { kind: 'rocket', b: h, x: x + d, y: y + 14, cx: x, cy: y - 55, r: 62, quiet: !!this.P.space.seen }; }
  subSpot() { return { kind: 'sub', b: SUB, x: SUB.x + 118, y: SUB.y + 24, cx: SUB.x, cy: SUB.y - 10, r: 85, quiet: !!this.P.sea.seen }; }
  /** Zur Rakete und auf Wunsch gleich weiter zu `to`, also 'space' oder 'mars'. Liegt sie noch in der Tasche, stellt sie sich zuerst auf der Heimatinsel auf. */
  visitSpace(to) {
    const P = this.P; if (!this.rocketSpot()) { this.look(isle.home.x, isle.home.y); const p = this.freeSpot(); P.home.push({ k: 'rocket', x: p.x, y: p.y }); save(); }
    this.goSpot({ ...this.rocketSpot(), to });
  }
  /** Start zur Raumstation oder zum Mars. */
  trip(to) { const home = () => new World(this.back), [Trip, Goal] = to === 'mars' ? [MarsFlight, Mars] : [Flight, Space]; return new Trip(true, () => new Goal(home, this.sign)); }
  visit(id) { if (id === 'sea') return this.goSpot(this.subSpot()); if (id === 'space' || id === 'mars') return this.visitSpace(id); const p = this.arrive(id); this.travel(p.x, p.y); }

  /* Wege */
  comp(x, y) { const i = isleAt(x, y); return i?.region ? i.region.zone(x, y) : i?.high ? i.id : 'low'; }
  travel(x, y, then) {
    x = clamp(x, 40, WW - 40); y = clamp(y, 60, WH - 40); const from = this.comp(this.f.x, this.f.y), to = this.comp(x, y);
    // Kürzester Weg über Fertiges. Offene Hindernisse kommen nur vor, wenn es ohne sie nicht geht.
    const prev = { [from]: null }, cost = { [from]: 0 }, todo = new Set([from]);
    while (todo.size) { const c = [...todo].sort((a, b) => cost[a] - cost[b])[0]; todo.delete(c); for (const b of BRIDGES) { const fw = b.ca === c; if (!fw && b.cb !== c) continue; const n = fw ? b.cb : b.ca, k = cost[c] + (this.built(b) ? 1 : 1000); if (!(k >= cost[n])) { cost[n] = k; prev[n] = { b, fw, c }; todo.add(n); } } }
    const legs = []; let c = to; while (prev[c]) { legs.unshift(prev[c]); c = prev[c].c; }
    this.path = []; this.then = then; let comp = from, at = { x: this.f.x, y: this.f.y }; const add = p => { this.path.push(...(comp === 'low' ? route(at, p) : (isleAt(at.x, at.y)?.region?.walk(at, p) || [p])).map(q => ({ x: q.x, y: q.y }))); at = p; };
    for (const { b, fw } of legs) { const [e, f] = fw ? [b.pi, b.qi] : [b.qi, b.pi]; add(e); if (!this.built(b)) { this.then = () => this.enter({ kind: 'bridge', b }); return this.arm(); } this.path.push({ ...f, bridge: b }); at = f; comp = fw ? b.cb : b.ca; }
    add({ x, y }); this.arm();
  }
  /** Länge des Weges, der noch vor dem Fuchs liegt. */
  left() { let a = this.f, n = 0; for (const p of this.path) { n += Math.hypot(p.x - a.x, p.y - a.y); a = p; } return n; }
  arm() { this.mark = { ...this.path.at(-1), t: 0 }; }
  /** Tipp auf eine Brücke: hinüberlaufen oder zur nächsten offenen Baustelle davor. */
  useBridge(b) { if (!this.built(b) && this.reach(b)) return this.goSpot(this.spotOf(b)); const back = this.built(b) && this.comp(this.f.x, this.f.y) === b.cb, e = back ? b.pi : b.qi; this.travel(e.x, e.y); }
  goSpot(s) { this.travel(s.x, s.y, () => this.enter(s)); }
  step(d) {
    const f = this.f, p = this.path[0]; if (!p) return; const dx = p.x - f.x, dy = p.y - f.y, dist = Math.hypot(dx, dy);
    if (dist <= d + 2) { f.x = p.x; f.y = p.y; this.path.shift(); if (!this.path.length) { this.keep(); const t = this.then; this.then = null; t?.(); } else if (d - dist > .5 && !p.bridge) this.step(d - dist); return; }
    const a = Math.atan2(dy, dx);
    f.x += Math.cos(a) * d; f.y += Math.sin(a) * d; f.walk += d; if (Math.abs(Math.cos(a)) > .15) f.face = Math.cos(a) < 0 ? -1 : 1;
  }
  keep() { this.P.pos = { x: Math.round(this.f.x), y: Math.round(this.f.y) }; save(); }

  enter(s) {
    const P = this.P, sx = this.sx(this.f.x), sy = this.sy(this.f.y) - 40, back = after => () => { const w = new World(this.back); after?.(w); return w; };
    if (s.kind === 'bridge') { const kind = this.task(s.b), far = this.comp(this.f.x, this.f.y) === s.b.cb; go(() => play(kind, s.b.place, r => go(back(w => { if (r) { w.cross(s.b, far); } })), r => { P.bridges[s.b.id] = r; P.made[s.b.id] = kind; doneAt(P, s.b.id); if (P.broken === s.b.id) P.broken = null; }, { gift: s.b.reward && !P.bridges[s.b.id] ? s.b.reward : null }), sx, sy); }
    else if (s.kind === 'bed') { const kind = this.task(s.b); go(() => play(kind, 'garden', () => go(back()), r => { P.beds[s.b.id] = kind === 'garden' ? r : BLOOM[Math.floor(Math.random() * BLOOM.length)]; doneAt(P, s.b.id); }), sx, sy); }
    else if (s.kind === 'site') { const o = s.b, kind = this.task(o); this.keep(); go(() => play(kind, o.place, () => go(back()), () => doneAt(P, o.id)), sx, sy); }
    else if (s.kind === 'ask') { const p = s.b, kind = this.task(p); this.keep(); go(() => play(kind, 'play', r => go(back(w => { if (r) { const q = w.pals.find(q => q.k === p.k) || p; q.x = p.x; q.y = p.y; w.hello(p.k, q.x, q.y); } })), () => { P.asked[p.id] = total(P); doneAt(P, p.id); if (known(P, p.k)) greeted(P, p.k); }, { pal: p.k }), sx, sy); }
    else if (s.kind === 'friend') this.meetFriend(s.b, back, sx, sy);
    else if (s.kind === 'play') { if (s.b.k === 'saw') { const pal = this.pals.find(p => p.on === 'saw')?.k || today[0]; go(() => new Seesaw(() => go(back()), () => {}, pal), sx, sy); } else if (s.b.k === 'coaster') {
      // Fehlt ein Stück Schiene, löst das Kind dafür eine Aufgabe. Danach geht die Fahrt gleich los.
      this.keep(); const trip = () => new Coaster(() => go(back()), today || []); const kind = !runs(P) && this.task(TRACK); go(runs(P) ? trip : () => play(kind, 'play', r => go(r ? trip : back()), () => { P.coaster = total(P); doneAt(P, TRACK.id); }), sx, sy);
    } else { this.ride = { k: s.b.k, t: 0 }; s.b.start?.(this.ride, G.T); this.mood = 'joy'; sfx.hop(); } }
    else if (s.kind === 'chest') this.openChest(s.b);
    else if (s.kind === 'dock') this.useDock();
    else if (s.kind === 'sub') { this.keep(); const home = () => new World(this.back); go(() => new Dive(true, () => new Sea(home, this.sign)), sx, sy); }
    else if (s.kind === 'rocket') { this.keep(); go(() => s.to ? this.trip(s.to) : new Atlas(() => new World(this.back), SKY, null, to => this.trip(to)), sx, sy); }
  }
  cross(b, far) { const [p, q] = far ? [b.qi, b.pi] : [b.pi, b.qi]; this.f.x = p.x; this.f.y = p.y; this.cam.x = p.x; this.cam.y = p.y; this.mood = 'joy'; this.wait(500).then(() => { this.travel(q.x, q.y, () => { burst(this.sx(this.f.x), this.sy(this.f.y) - 60, 20); sfx.win(); this.wait(900).then(() => { this.mood = 'smile'; }); }); }); }
/** Beim Tierfreund: einen Wunsch erfüllen oder einfach Hallo sagen. */
  meetFriend(f, back, sx, sy) {
    const P = this.P, first = !known(P, f.k); if (!hasWish(P, f)) { this.hello(f.k, f.x, f.y); if (greeted(P, f.k)) { this.stick = { k: f.k, t: 0, x: f.x, y: f.y }; } save(); return; }
    let card = null; const home = back(w => { w.hello(f.k, f.x, f.y); w.stick = { k: f.k, t: 0, x: f.x, y: f.y }; }), done = r => go(!r ? back() : card === null ? home : () => new Card(home, f, [card], true)), commit = () => { card = collect(P, f.k); helped(P, f.k); doneAt(P, f.k); }, kind = this.task(f);
    go(() => play(kind, f.place, done, commit, { gift: first ? f.gift : null, pal: f.k }), sx, sy);
  }
  hello(k, x, y) { this.joy[k] = 1.6; this.mood = 'joy'; sfx.pet(); burst(this.sx(x), this.sy(y) - 60, 9, { key: 'heart', s: .5, v: 150, g: -50 }); this.wait(1500).then(() => { this.mood = 'smile'; }); }
  openBook() { this.keep(); const back = () => new World(this.back); go(() => new Book(back, f => { const w = back(), p = PALS.find(p => p.k === f.k); if (!p) { if (f.place === 'sea') w.goSpot(w.subSpot()); else w.visitSpace(f.place); return w; } w.goSpot({ kind: 'friend', b: p, x: p.x + 80, y: p.y + 45 }); return w; }), G.left + 40, G.top + 100); }
  /** Zufällige Freunde kommen auf den Spielplatz: die ersten an die Geräte, die letzten zwei stehen auf der Wiese und bitten manchmal um Hilfe. */
  meet(list) { if (list && chairs) { today = list; } else { today = visitors(this.P); chairs = ['saw', ...SEATS.filter(k => k !== 'saw').map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]).slice(0, Math.max(0, today.length - 3))]; } const seats = chairs; this.pals = today.map((k, i) => { const slot = i - seats.length, x = isle.play.x + ([110, 240][slot] ?? -90 + i * 52), y = isle.play.y + 80 + i % 2 * 26; return { k, on: seats[i], id: slot >= 0 && slot < 2 ? 'ask' + slot : null, set: 'pal', place: 'play', x, y, tx: x, ty: y, w: i, hop: 0 }; }); }
  async openChest(c) { if (this.P.chests[c.id]) return; this.P.chests[c.id] = true; this.mood = 'joy'; const key = await giveItem(c.gift); burst(this.sx(c.x), this.sy(c.y) - 30, 26); sfx.win(); await this.wait(500); await this.reveal(key); this.mood = 'smile'; }

  /** Am Steg: ein neues Fahrzeug auspacken, sonst im Hafen eines aussuchen. */
  async useDock() {
    const P = this.P, x = this.sx(DOCK.x + 95), y = this.sy(DOCK.y + 135); if (!boatsWaiting(P)) { this.keep(); return go(() => new Harbor(() => new World(this.back)), x, y); }
    takeBoat(P); save(); this.mood = 'joy'; sfx.splash(); burst(x, y, 16, { cols: ['#fff', '#bfeaf5'], v: 200, life: .7 });
    sfx.win(); await this.reveal(boatOf(P).k); this.mood = 'smile';
  }
  /** Das Haus wächst eine Stufe, sobald der Fuchs zu Hause ist und das Haus im Bild steht. */
  growHouse(dt) {
    const P = this.P, g = this.grow;
    if (g) { if ((g.t += dt) > .9 && !g.done) { g.done = true; P.house++; P.hut = null; this.makeRoom(); save(); sfx.win(); for (const d of [-90, 0, 90]) burst(this.sx(HOUSE.x + d), this.sy(HOUSE.y - 40), 14); } if (g.t > 2.6) { this.grow = null; this.mood = 'smile'; } return; }
    const x = this.sx(HOUSE.x), y = this.sy(HOUSE.y); if (!houseWaiting(P) || !this.atHome || this.path.length || this.gift || G.wipe || this.deco || this.ride || x < 0 || x > G.W || y < 60 || y > G.H) { this.still = 0; return; }
    if ((this.still = (this.still || 0) + dt) > .7) { this.still = 0; this.grow = { t: 0 }; this.mood = 'joy'; sfx.drum(); }
  }
  /** Aufgestelltes, das hinter dem größeren Haus verschwinden würde, rückt an den nächsten freien Platz. */
  makeRoom() { for (const h of this.P.home) if (hidden(hutOf(this.P), h.x, h.y)) Object.assign(h, this.beside(h)); }
  beside(h, gap = 75) {
    const H = isle.home, solid = [...this.P.home.filter(o => o !== h).map(o => [o.x, o.y]), ...PLANTS.filter(p => p.big && inside(H, p.x, p.y)).map(p => [p.x - H.x, p.y - H.y]), [0, 60]];
    for (const d of [gap, 45, 0]) for (let r = 0; r < 900; r += 18) for (let k = 0; k < 24; k++) { const x = Math.round(h.x + Math.cos(k / 24 * TAU) * r), y = Math.round(h.y + Math.sin(k / 24 * TAU) * r * .75); if (inside(H, H.x + x, H.y + y, .8) && !hidden(hutOf(this.P), x, y) && !solid.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.2) < d)) return { x, y }; }
    return { x: h.x, y: h.y };
  }

  /* Schmücken */
  items() { return Object.keys(this.P.bag).filter(k => !WEAR[k] && !this.P.home.some(h => h.k === k)); }
  /** Qualität eines Gegenstands: 0 einfach, 1 schöner, 2 prächtig. */
  fine(k) { return quality(grown(this.P, k)); }
  trayW() { return G.W < 600 ? 62 : 84; }
  per() { return Math.max(2, Math.floor((G.W - G.left - G.right - (G.W < 600 ? 136 : 150)) / this.trayW())); }
  pages() { return Math.max(1, Math.ceil(this.items().length / this.per())); }
  tray() { const it = this.order || this.items(), n = this.per(), a = this.items().slice((this.page || 0) * n, (this.page || 0) * n + n), w = this.trayW(); return a.map((k, i) => ({ k, x: G.W / 2 + (i - (a.length - 1) / 2) * w, y: G.H - G.bottom - 64 })); }
  /** Beim Schmücken lässt sich die Ansicht über die Insel schieben. */
  look(x, y) { const H = isle.home, z = this.zoom(), a = Math.max(0, H.rx * 1.08 - G.W / 2 / z), b = Math.max(0, H.ry * 1.1 - (G.H - 124) / 2 / z); this.view = { x: clamp(x, H.x - a, H.x + a), y: clamp(y, H.y - b, H.y + b) }; this.room = { a, b }; }
  arrows() { if (this.wide) return []; const H = isle.home, v = this.view, { a, b } = this.room, m = G.H - G.bottom - 150, e = 30; return [[-1, 0, v.x - H.x + a, G.left + e, m / 2 + 20], [1, 0, H.x + a - v.x, G.W - G.right - e, m / 2 + 20], [0, -1, v.y - H.y + b, G.W / 2, G.top + e], [0, 1, H.y + b - v.y, G.W / 2, m]].filter(q => q[2] > 12).map(([dx, dy, , x, y]) => ({ dx, dy, x, y })); }
  /** Freier Platz mit möglichst viel Abstand zu allem, zuerst im sichtbaren Teil der Insel. */
  freeSpot() {
    const H = isle.home, z = this.zoom(), taken = [...this.P.home.map(h => [h.x, h.y]), ...PLANTS.filter(p => p.big && inside(H, p.x, p.y)).map(p => [p.x - H.x, p.y - H.y]), [0, -75], [0, -130], [0, 60], [DOCK.x - H.x, DOCK.y - H.y]]; let best = null, any = null;
    for (let k = 0; k < 400; k++) {
      const q = Math.sqrt((k + .5) / 400) * .8, x = Math.cos(k * 2.39996) * q * H.rx, y = Math.sin(k * 2.39996) * q * H.ry; if (!inside(H, H.x + x, H.y + y, .8) || hidden(hutOf(this.P), x, y)) continue; const d = Math.min(130, ...taken.map(([X, Y]) => Math.hypot(X - x, (Y - y) * 1.2)));
      const vis = Math.abs(H.x + x - this.view.x) < G.W / 2 / z - 60 && Math.abs(H.y + y - this.view.y) < (G.H - 124) / 2 / z - 80, o = { x: Math.round(x), y: Math.round(y), d };
      if (!any || d > any.d + 1) any = o; if (vis && (!best || d > best.d + 1)) best = o;
    }
    return best?.d > 80 ? best : any;
  }
  startDeco() { this.deco = true; this.look(this.f.x, this.f.y); this.path = []; this.then = null; this.page = 0; }
  endDeco() { this.deco = false; this.drag = null; sfx.win(); save(); }
  wx(x) { return (x - G.W / 2) / this.cam.z + this.cam.x; }
  wy(y) { return (y - G.H / 2) / this.cam.z + this.cam.y; }
  decoDown(x, y) {
    const P = this.P, t = this.tray().find(t => Math.abs(t.x - x) <= this.trayW() / 2 && Math.abs(t.y - y) < 54);
    if (t) {
      this.drag = { k: t.k, isNew: true, sx: x, sy: y, x, y, moved: false }; sfx.pick(); return;
    }
    const h = [...P.home].sort((a, b) => b.y - a.y).find(h => { const X = this.sx(isle.home.x + h.x), Y = this.sy(isle.home.y + h.y); const big = 1 + this.fine(h.k) * .25; return Math.abs(X - x) < 48 * big * this.cam.z + 10 && y < Y + 14 && y > Y - 96 * big * this.cam.z - 8; });
    const go_ = y < G.H - G.bottom - 128 && this.arrows().find(a => Math.hypot(a.x - x, a.y - y) < 32); if (go_) { const z = this.cam.z; sfx.tap(); this.look(this.view.x + go_.dx * G.W * .5 / z, this.view.y + go_.dy * (G.H - 124) * .5 / z); return; }
    if (h) { this.drag = { h, k: h.k, sx: x, sy: y, x, y, moved: false }; sfx.pick(); }
    else if (y < G.H - G.bottom - 128) this.drag = { pan: { ...this.view }, sx: x, sy: y, x, y, moved: false };
  }
  decoUp(x, y) {
    const d = this.drag, P = this.P; this.drag = null; if (!d || d.pan) return; const drop = y < G.H - G.bottom - 128, X = this.wx(x), Y = this.wy(y) + 30 / this.cam.z, H = isle.home;
    if (d.isNew) { let p = { x: X - H.x, y: Y - H.y }; if (!d.moved) { p = this.freeSpot(); if (Math.abs(H.x + p.x - this.view.x) > G.W / 2 / this.cam.z - 50 || Math.abs(H.y + p.y - this.view.y) > (G.H - 124) / 2 / this.cam.z - 60) this.look(H.x + p.x, H.y + p.y); p = { x: p.x, y: p.y }; } else if (!drop) return; if (!inside(H, H.x + p.x, H.y + p.y, .86)) { sfx.no(); return; } if (hidden(hutOf(P), p.x, p.y)) p = this.beside(p, 0); P.home.push({ k: d.k, x: Math.round(p.x), y: Math.round(p.y) }); sfx.rod(.5); burst(this.sx(H.x + p.x), this.sy(H.y + p.y) - 20, 10, { v: 140, life: .6 }); this.page = Math.min(this.page, this.pages() - 1); }
    else if (d.moved) { if (!drop) { P.home.splice(P.home.indexOf(d.h), 1); sfx.leaf(); } else if (inside(H, X, Y, .86)) { d.h.x = Math.round(X - H.x); d.h.y = Math.round(Y - H.y); if (hidden(hutOf(P), d.h.x, d.h.y)) Object.assign(d.h, this.beside(d.h, 0)); sfx.rod(.6); } else sfx.no(); } else { sfx.pet(); burst(x, y - 20, 5, { key: 'heart', s: .45, v: 130, g: -40 }); }
    save();
  }

  down(x, y) {
    if (this.deco) return this.decoDown(x, y);
    const X = this.wx(x), Y = this.wy(y);
    if (this.ride) { PLAY[this.ride.k].tap?.(this.ride); return; }
    const pal = this.pals.find(p => !p.on && !this.asking(p) && Math.hypot(p.x - X, p.y - 30 - Y) < 42); if (pal) { pal.hop = .5; sfx.pet(); burst(x, y - 20, 5, { key: 'heart', s: .45, v: 130, g: -40 }); return; }
    const br = BRIDGES.map(b => [off(b, X, Y), b]).filter(([d]) => d < 48).sort((a, b) => a[0] - b[0])[0]?.[1]; if (br && !(this.spots().some(s => s.kind !== 'bridge' && Math.hypot((s.cx ?? s.x) - X, (s.cy ?? s.y) - Y) < s.r))) { sfx.tap(); return this.useBridge(br); }
    // Zu Hause führt ein Tipp auf den Fuchs zum Kleiderschrank und ein Tipp auf das Haus zur Auswahl der Häuser.
    if (this.atHome && !this.path.length && Math.hypot(this.f.x - X, this.f.y - 60 - Y) < 45) { sfx.tap(); return this.openCloset(); }
    if (this.atHome && !this.path.length && !this.grow && (Math.abs(X - HOUSE.x) < ROOM[hutOf(this.P)][0] - 25 && Y < HOUSE.y && Y > HOUSE.y - ROOM[hutOf(this.P)][1])) { sfx.tap(); return this.openHouses(); }
    if (Math.hypot(this.f.x - X, this.f.y - 60 - Y) < 45 && !this.path.length) { this.hopT = G.T; sfx.hop(); return; }
    const s = this.spots().filter(s => Math.hypot((s.cx ?? s.x) - X, (s.cy ?? s.y) - Y) < s.r).sort((a, b) => Math.hypot((a.cx ?? a.x) - X, (a.cy ?? a.y) - Y) - Math.hypot((b.cx ?? b.x) - X, (b.cy ?? b.y) - Y))[0];
    if (s) { sfx.tap(); if (s.quiet && s.kind === 'site' && s.b.set !== 'bed') { this.travel(s.x, s.y); if (s.b.set === 'tower') { sfx.ding(); burst(x, y, 7, { key: 'spark', s: .5, v: 130, g: 0 }); } else { sfx.splash(); burst(x, y, 9, { cols: ['#fff', '#bfeaf5'], v: 150, life: .7 }); } } else if (s.quiet && (s.kind === 'bed' || s.kind === 'site')) { this.travel(s.x, s.y); burst(x, y, 6, { key: 'bflyA', s: .5, v: 120, g: -80 }); } else this.goSpot(s); return; }
    const ko = KOALAS.find(p => Math.hypot(p.x - X, p.y - 62 * p.s - Y) < 34); if (ko) { ko.t = G.T; ko.wake = G.T; sfx.pet(); burst(x, y - 20, 5, { key: 'heart', s: .45, v: 130, g: -40 }); return; }
    for (const id in HERDS) if (inside(isle[id], X, Y, 1.1) && petWild(wildAt(id), X, Y, x, y)) return;
    const t = PLANTS.find(p => Math.abs(p.x - X) < (p.big ? 40 : 20) && Y < p.y + 8 && Y > p.y - (p.big ? 115 : 40) * p.s); if (t) { t.t = G.T; sfx.leaf(); burst(x, y, 7, { cols: t.k === 'tree3' ? ['#f0a23c', '#e8733c'] : ['#5fbf6d', '#3fa564', '#ff8fb1'], v: 120, life: .9 }); }
    const here = isle[this.comp(this.f.x, this.f.y)], i = isleAt(X, Y) || ISLES.find(i => i.high && inside(i, X, Y - i.drop));
    // In einem Bereich einer großen Landschaft führt ein Tipp in Schlucht, Fels oder Meer bis an die letzte freie Stelle in dieser Richtung.
    const land = isleAt(this.f.x, this.f.y), reg = land?.region, c0 = this.comp(this.f.x, this.f.y);
    if (reg && (inside(land, X, Y) ? reg.gap(X, Y, 20) : c0 !== 'low')) { let e = this.f; for (let k = 1; k <= 60; k++) { const q = { x: this.f.x + (X - this.f.x) * k / 60, y: this.f.y + (Y - this.f.y) * k / 60 }; if (!inside(land, q.x, q.y, .92) || reg.gap(q.x, q.y, 24) || reg.zone(q.x, q.y) !== c0) break; e = q; } return this.travel(e.x, e.y); }
    const wide = isleAt(X, Y)?.region; if (wide?.gap(X, Y, 20)) { const e = wide.shore(X, Y); return this.travel(e.x, e.y); }
    // Von einer hohen Insel führt ein Tipp aufs Meer nur bis an den Rand, nicht den ganzen Weg zurück zum Boot.
    if (i ? i.high && !inside(i, X, Y, .9) : here) { const e = rim(i || here, { x: X, y: Y }, .72); return this.travel(e.x, e.y); }
    this.travel(X, Y);
  }
  move(x, y) { const d = this.drag; if (d) { d.moved ||= Math.hypot(x - d.sx, y - d.sy) > 10; d.x = x; d.y = y; if (d.pan && d.moved) { this.look(d.pan.x - (x - d.sx) / this.cam.z, d.pan.y - (y - d.sy) / this.cam.z); this.cam.x = this.view.x; this.cam.y = this.view.y + 62 / this.cam.z - 35; } } }
  up(x, y) { if (this.deco) this.decoUp(x, y); }

  update(dt) {
    const f = this.f, sea = !this.path[0]?.bridge && !isleAt(f.x, f.y); if (sea !== this.sea && this.sea !== undefined) { if (sea && boatOf(this.P).fly) sfx.leaf(); else sfx.splash(); burst(this.sx(f.x), this.sy(f.y), 12, { cols: ['#fff', '#bfeaf5'], v: 180, life: .6 }); } this.sea = sea; this.high = clamp((this.high || 0) + (sea ? dt : -dt) * 1.6, 0, 1); if (!sea) this.high = 0;
    if (!this.gift && !G.wipe && !this.deco && !this.ride && !this.grow) this.step((sea ? boatOf(this.P).v * (this.left() > 1400 ? 1.8 : 1) : 340) * dt); this.sail(dt); this.growHouse(dt);
    if (this.mark) this.mark.t += dt;
    this.wear(dt);
    if (this.wide && !this.deco && !this.atHome) this.wide = false;
    const c = this.cam, tz = this.zoom(), whole = this.wide && !this.deco, tx = this.deco ? this.view.x : whole ? isle.home.x : f.x, ty = this.deco ? this.view.y + 62 / tz - 35 : whole ? isle.home.y - 25 : f.y - 40,
      dr = this.drag;
    // Am Bildrand wandert die Ansicht mit, wenn das Kind dort etwas festhält.
    if (this.deco && dr?.moved && !dr.pan) { const e = 48, m = G.H - G.bottom - 128, v = 420 * dt / c.z, X = dr.x < e ? -1 : dr.x > G.W - e ? 1 : 0, Y = dr.y < e ? -1 : dr.y > m - e && dr.y < m ? 1 : 0; if (X || Y) this.look(this.view.x + X * v, this.view.y + Y * v); } else if (this.deco && !dr) this.look(this.view.x, this.view.y);
    near(c, tx, ty, dt, 5); c.z += (tz - c.z) * (1 - Math.exp(-dt * 5));
    moved(this.P, this.here()); if (this.here() === 'play') { if (!this.pals.length) this.meet(); } else if (this.pals.length && !sea) { this.pals = []; today = null; }
    for (const id in HERDS) { const i = isle[id]; if (Math.abs(i.x - this.cam.x) < i.rx + 1000 && Math.abs(i.y - this.cam.y) < i.ry + 900) roam(wildAt(id), dt, ...(this.rooms ||= {})[id] ||= room(id)); }
    for (const p of this.pals) { p.hop = Math.max(0, p.hop - dt); if (p.on || this.asking(p)) continue; const d = Math.hypot(p.tx - p.x, p.ty - p.y); if (d > 4) { p.x += (p.tx - p.x) / d * 60 * dt; p.y += (p.ty - p.y) / d * 60 * dt; p.w += dt * 9; } else if (Math.random() < dt * .4) { p.tx = isle.play.x + (Math.random() - .5) * 640; p.ty = isle.play.y + 72 + Math.random() * 44; } }
    for (const k in this.joy) this.joy[k] = Math.max(0, this.joy[k] - dt); if (this.stick && (this.stick.t += dt) > 1.5) { if (this.stick.t > 1.9) this.stick = null; }
    if (this.ride) { const R = this.ride, q = PLAY[R.k]; q.tick?.(R); if ((R.t += dt) > q.dur) { this.ride = null; f.x = q.x + q.out[0]; f.y = q.y + q.out[1]; burst(this.sx(f.x), this.sy(f.y) - 60, 8, { key: 'heart', s: .5, v: 150, g: -40 }); sfx.win(); this.wait(900).then(() => { this.mood = 'smile'; }); } }
    for (const q of this.clouds) q.x = (q.x + dt * 14) % (WW + 300);
    const D = this.dolphin; if ((D.t += dt) > 5) { D.t = 0; const a = Math.random() * TAU; D.x = f.x + Math.cos(a) * 330; D.y = f.y + Math.sin(a) * 330; D.ok = [-90, 0, 90].every(o => !isleAt(D.x + o, D.y, 1.2)) && D.y > 0; }
    // Das Glühwürmchen begleitet den Fuchs und fliegt bei Zögern zum nächsten Ziel voraus.
    const goal = this.idle > (this.P.skills.bridge.solved ? 8 : 3) && !this.path.length && !this.deco ? this.goal() : null; this.lead = goal; let fx = f.x + 55 * -f.face, fy = f.y - 130;
    if (goal) { const d = Math.hypot(goal.x - f.x, goal.y - f.y) || 1, k = (this.idle * .55 % 1) * Math.min(d, 230 / c.z); fx = f.x + (goal.x - f.x) / d * k; fy = f.y - 60 + (goal.y - f.y) / d * k; } near(this.fly, fx, fy, dt, 5);
  }
  /** Was Fahrzeuge hinter sich lassen: Schaum, Rauch oder Feuer. */
  sail(dt) {
    this.wake = (this.wake || []).filter(w => (w.t += dt) < 1.1); const b = boatOf(this.P), k = b.trail, f = this.f; if (!this.sea || !this.path.length || !k) return;
    if ((this.puff = (this.puff || 0) + dt) > (k === 'smoke' ? .22 : k === 'fire' ? .05 : .09)) { this.puff = 0; const [a, c] = b.tail; this.wake.push({ k, x: f.x + a * 1.1 * f.face, y: f.y + c * 1.1 - (b.fly || 0) * this.high * 1.1 + Math.random() * 10, t: 0, down: b.down }); }
  }
  goal() { if (!this.P.skills.bridge.solved) return this.nextBridge().pi; const l = this.linked(this.comp(this.f.x, this.f.y)); return this.spots().filter(s => !s.quiet && l.has(this.comp(s.x, s.y))).sort((a, b) => Math.hypot(a.x - this.f.x, a.y - this.f.y) - Math.hypot(b.x - this.f.x, b.y - this.f.y))[0]; }

  draw(ctx) {
    const { W, H, T } = G, c = this.cam, z = c.z, P = this.P, x0 = c.x - W / 2 / z, x1 = c.x + W / 2 / z, y0 = c.y - H / 2 / z, y1 = c.y + H / 2 / z, vis = (x, y, r = 130) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
    ctx.fillStyle = '#3fb4c9'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-c.x, -c.y);
    ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    for (let gx = Math.floor(x0 / 150); gx <= x1 / 150; gx++) for (let gy = Math.floor(y0 / 110); gy <= y1 / 110; gy++) { const h = Math.abs(Math.sin(gx * 12.9 + gy * 78.2) * 43758) % 1; if (h > .55) continue; const x = gx * 150 + h * 160 + Math.sin(T * .8 + h * 20) * 8, y = gy * 110 + h * 90; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 9, x + 18, y); ctx.quadraticCurveTo(x + 27, y + 9, x + 36, y); } ctx.stroke();
    const D = this.dolphin; if (D.ok && D.t < 1.3) { const k = D.t / 1.3; ctx.save(); ctx.beginPath(); ctx.rect(D.x - 200, D.y - 250, 400, 250); ctx.clip(); spr(ctx, 'dolphin', D.x - 80 + k * 160, D.y + 30 - Math.sin(k * Math.PI) * 110, 1, { rot: -.8 + k * 1.6 }); ctx.restore(); }
    const seen = ISLES.filter(i => vis(i.x, i.y, i.rx * 1.3 + 40)).sort((a, b) => a.y - b.y);
    for (const i of seen) { ctx.save(); ctx.translate(i.x, i.y + i.drop); const p = 1 + Math.sin(T * 1.2 + i.x) * .012; ctx.scale(p, p); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill(i.foam); ctx.restore(); }
    for (const i of seen) { ctx.save(); ctx.translate(i.x, i.y); ctx.fillStyle = i.wall || '#a0744b'; ctx.fill(i.side); ctx.translate(0, i.drop); ctx.fill(i.edge); ctx.translate(0, -i.drop); ctx.fillStyle = i.rim || '#f6dfa8'; ctx.fill(i.edge); ctx.fillStyle = i.top; ctx.fill(i.land); ctx.restore(); }
    for (const i of seen) if (i.region) this.drawRegion(ctx, i);
    for (const b of BRIDGES) if (vis(b.p.x, b.p.y, 400)) { const k = this.style(b); this[DRAW[k]](ctx, b, k); }
    for (const p of PLANTS) if (p.k === 'volcano0' && vis(p.x, p.y, 400)) for (let k = 0; k < 4; k++) { const q = (T * .18 + k / 4) % 1; ctx.beginPath(); ctx.arc(p.x + Math.sin(q * 5 + k) * 16 + q * 40, p.y - 200 - q * 130, 14 + q * 26, 0, TAU); ctx.fillStyle = `rgba(110,96,96,${.45 * (1 - q)})`; ctx.fill(); }
    for (const w of this.wake || []) { const L = w.k === 'fire' ? .55 : 1.1; if (w.t > L) continue; ctx.globalAlpha = (1 - w.t / L) * (w.k === 'foam' ? .7 : .85); ctx.fillStyle = w.k === 'fire' ? w.t < .16 ? '#ffe27a' : '#ff914d' : '#fff'; ctx.beginPath(); if (w.k === 'fire') ctx.arc(w.x, w.y + (w.down ? w.t * 110 : 0), 15 - w.t * 18, 0, TAU); else if (w.k === 'smoke') ctx.arc(w.x, w.y - w.t * 60, 9 + w.t * 16, 0, TAU); else ctx.ellipse(w.x, w.y, 10 + w.t * 26, 4 + w.t * 7, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    const L = [], put = (y, d) => L.push([y, d]);
    for (const b of BEDS) if (vis(b.x, b.y, 150)) this.drawBed(ctx, b, P.beds[b.id]);
    { const on = this.calls(); for (const o of SITES) if (vis(o.x, o.y, 220)) { const i = isle[o.at].region?.look.river; (o.set === 'bed' || o.set === 'pond' ? (y, d) => d() : put)(o.y, () => drawSite(ctx, o.set, o.x, o.y, 1, T, on.has(o.id) && !this.deco ? this.task(o) : null, i)); } }
    for (const p of PLANTS) if (vis(p.x, p.y, p.wide ? 320 : 130)) put(p.y, () => { const q = T - p.t; spr(ctx, p.k, p.x, p.y, p.s, { rot: q < .7 ? Math.sin(q * 22) * .09 * (1 - q / .7) : 0, alpha: (p.big || p.wide) && p.y > this.f.y && p.y < this.f.y + (p.wide ? 230 : 125) && Math.abs(p.x - this.f.x) < (p.wide || 62) ? .4 : 1 }); });
    if (vis(HOUSE.x, HOUSE.y, 440)) put(HOUSE.y, () => { const g = this.grow, q = g ? g.t < .9 ? 1 + Math.sin(g.t * 30) * .03 * g.t - g.t * .1 : 1 + Math.sin(Math.min((g.t - .9) * 5, Math.PI)) * .14 : 1, f = this.f; spr(ctx, 'house' + hutOf(P), HOUSE.x, HOUSE.y, 1.35 * q, { alpha: hidden(hutOf(P), f.x - isle.home.x, f.y - isle.home.y) && f.y < HOUSE.y ? .45 : 1 }); });
    if (vis(DOCK.x, DOCK.y, 260)) this.drawDock(ctx);
    if (vis(SUB.x, SUB.y, 200)) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(SUB.x, SUB.y + 24, 96 + Math.sin(T * 2) * 4, 22, 0, 0, TAU); ctx.stroke(); submarine(ctx, SUB.x, SUB.y + Math.sin(T * 1.8) * 5, 1, false); }
    // Aufgestelltes steht immer still. Ein Wackeln beim Antippen hatte sich früher im Spielstand festgesetzt.
    for (const h of P.home) { if (this.drag?.h === h && this.drag.moved) continue; const x = isle.home.x + h.x, y = isle.home.y + h.y; if (vis(x, y, 200)) put(h.k === 'pond' ? y - 60 : y, () => item(ctx, h.k, this.fine(h.k), x, y, FINE[this.fine(h.k)])); }
    for (const p of this.pals) if (!p.on && vis(p.x, p.y)) put(p.y, () => { spr(ctx, `${p.k}-${p.hop || this.joy[p.k] ? 'joy' : 'smile'}`, p.x, p.y - Math.abs(Math.sin(p.w)) * 6 - Math.sin(p.hop / .5 * Math.PI) * 34, .56); if (this.asking(p) && !this.joy[p.k]) this.wish(ctx, p, p.x + 48, p.y - 96 + Math.sin(T * 2.5 + p.x) * 5, p.x + 26, p.y - 66); });
    for (const id in HERDS) if (vis(isle[id].x, isle[id].y, 900)) for (const a of wildAt(id)) if (vis(a.x, a.y, 200)) put(a.y, () => drawWild(ctx, spr, a));
    for (const p of KOALAS) if (vis(p.x, p.y)) { const q = T - (p.wake ?? -99); put(p.y + 1, () => spr(ctx, q < 6 || Math.sin(T * .4 + p.x) > .1 ? 'w-tree1' : 'w-tree0', p.x + 2, p.y - 24 * p.s - (q < .5 ? Math.sin(q * 6.28) * 10 : 0), .6, { rot: Math.sin(T * 1.1 + p.x) * .03 })); }
    for (const q of Object.values(PLAY)) if (vis(q.x, q.y, 400)) put(q.y, () => this.drawPlay(ctx, q));
    for (const p of PALS) if (vis(p.x, p.y, 200)) put(p.y + 10, () => this.drawFriend(ctx, p));
    for (const q of CHESTS) if (vis(q.x, q.y) && !(q.float && P.chests[q.id])) put(q.y, () => q.float ? spr(ctx, 'barrel', q.x, q.y + Math.sin(T * 2 + q.x) * 5, 1, { rot: Math.sin(T * 1.4 + q.y) * .12 }) : spr(ctx, P.chests[q.id] ? 'chestOpen' : 'chest', q.x, q.y, .85));
    const f = this.f, go_ = this.path.length > 0; if (!this.ride) put(f.y + .5, () => {
      if (this.sea) { const b = boatOf(P); drawBoat(ctx, b, f.x, f.y + (b.fly ? Math.sin(T * 2) * 4 * this.high : 0), 1.15, { T, up: ease(this.high), f: f.face, rot: Math.sin(T * 2.4) * (b.fly ? .03 : .05), look: P.look, mood: this.mood }); }
      else { const q = T - (this.hopT ?? -9), j = go_ ? Math.abs(Math.sin(f.walk * .035)) * 13 : q < .5 ? Math.sin(q / .5 * Math.PI) * 44 : 0; drawFox(ctx, P.look, q < .5 ? 'joy' : this.mood, f.x, f.y - j, .8, { flip: f.face, rot: go_ ? Math.sin(f.walk * .035) * .05 : 0, sy: go_ ? 1 : 1 + Math.sin(T * 3) * .015 }); }
    });
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (!this.deco) for (const s of this.spots()) if (!s.quiet && vis(s.x, s.y, 200) && !(this.snap?.b === s.b && !this.snap.hit)) this.drawMark(ctx, s);
    if (this.snap?.t < 1.2) { const { b, t } = this.snap, k = t / 1.2; if (b.region) spr(ctx, 'whirl', b.m.x - 90 + k * 180, b.m.y + 40 - Math.sin(k * Math.PI) * 30, 1.1, { flip: Math.cos(t * 22), alpha: Math.min(1, k * 8, (1 - k) * 8) }); else spr(ctx, 'dolphin', b.m.x - 90 + k * 180, b.m.y + 60 - Math.sin(k * Math.PI) * 130, 1.1, { rot: -.8 + k * 1.6, alpha: Math.min(1, k * 8, (1 - k) * 8) }); }
    if (this.mark?.t < .7 && !this.deco) { ctx.strokeStyle = `rgba(255,255,255,${1 - this.mark.t / .7})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(this.mark.x, this.mark.y, 14 + this.mark.t * 50, 8 + this.mark.t * 26, 0, 0, TAU); ctx.stroke(); }
    spr(ctx, 'fly', this.fly.x, this.fly.y + Math.sin(T * 3) * 8, .85);
    for (const q of this.clouds) spr(ctx, 'cloud', q.x - 150, q.y, q.s, { alpha: .55 });
    ctx.restore();
    if (this.stick && !this.deco) { const b = this.buttons().find(b => b.key === 'bBook'), q = clamp((this.stick.t - .5) / 1, 0, 1), e = q * q * (3 - 2 * q), X = this.sx(this.stick.x), Y = this.sy(this.stick.y) - 90 * z, x = X + (b.x - X) * e, y = Y + (b.y - Y) * e, s = 1 - e * .62; ctx.globalAlpha = this.stick.t > 1.5 ? Math.max(0, 1 - (this.stick.t - 1.5) / .4) : 1; ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(x, y, 50 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 5 * s; ctx.strokeStyle = '#ff8f6b'; ctx.stroke(); spr(ctx, this.stick.k + '-joy', x, y + 32 * s, .62 * s); spr(ctx, 'heart', x + 38 * s, y - 22 * s, .9 * s); ctx.globalAlpha = 1; }
    if (this.deco) this.drawTray(ctx);
    else { if (this.lead && !P.skills.bridge.solved) { const X = clamp(this.sx(this.lead.x), 40, W - 60), Y = clamp(this.sy(this.lead.y), 90, H - 110); spr(ctx, 'hand', X, Y + Math.abs(Math.sin(T * 3)) * 14, .9 * size()); }
      for (const b of this.bubbles()) { const a = Math.atan2(b.ry - b.y, b.rx - b.x); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(b.r + 9, 0); ctx.lineTo(b.r - 5, -11); ctx.lineTo(b.r - 5, 11); ctx.fill(); ctx.restore(); } }
  }
  drawRegion(ctx, i) {
    const { look, s, rivers, walls } = i.region, X = u => i.x + s * u;
    if (!i.cuts) { i.cuts = rivers.map(r => { const p = new Path2D(); for (const [u, v] of r) p.lineTo(X(u), i.y + v); return p; }); i.clip = new Path2D(); i.clip.addPath(i.edge, new DOMMatrix([1, 0, 0, 1, i.x, i.y])); }
    ctx.save(); ctx.clip(i.clip); ctx.fillStyle = look.patch; for (const [u, v, a, b] of [[-520, -90, 130, 55], [0, 300, 170, 55], [10, -260, 160, 50], [470, 210, 140, 60]]) { ctx.beginPath(); ctx.ellipse(X(u), i.y + v, a, b, 0, 0, TAU); ctx.fill(); }
    ctx.lineCap = ctx.lineJoin = 'round'; for (const [c, w] of [[look.river.bank, RIVER * 2 + 6], [look.river.water, RIVER * 2 - 34]]) { ctx.strokeStyle = c; ctx.lineWidth = w; for (const p of i.cuts) ctx.stroke(p); } // Erst alle Ufer, dann alles Wasser, damit Flüsse ineinanderlaufen.
    // Felswände: abgerundete Blöcke, am Tor bleibt Platz.
    for (const w of walls) { const { from, to } = w, n = Math.max(1, Math.round((to - from) / 52)), q = (to - from) / n; for (const top of [0, 1]) for (let k = 0; k < n; k++) { const u = from + k * q, h = k * 7 % 3 * 9; rr(ctx, X(s > 0 ? u : u + q) - 3, i.y + w.y - 52 - h + (top ? 0 : 26), q + 6, top ? 64 + h : 70 + h, 17); ctx.fillStyle = look.rock[1 - top]; ctx.fill(); } }
    ctx.restore();
  }
  drawSteps(ctx, b, kind) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, near = this.reach(b); for (let k = 0; k < 3; k++) { const q = (k + .5) / 3, x = b.p.x + (b.q.x - b.p.x) * q, y = b.p.y + (b.q.y - b.p.y) * q + (k % 2 ? 9 : -3); ctx.beginPath(); ctx.ellipse(x, y, 20, 15, 0, 0, TAU);
      if (k === 1 && !done) { if (!near) continue; ctx.fillStyle = `rgba(255,255,255,${.25 + .16 * Math.sin(G.T * 4)})`; ctx.fill(); ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); continue; }
      ctx.save(); ctx.translate(0, 9); ctx.fillStyle = 'rgba(40,20,10,.45)'; ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.ellipse(x, y, 20, 15, 0, 0, TAU); ctx.fillStyle = '#fff1d6'; ctx.fill(); ctx.strokeStyle = 'rgba(36,64,90,.45)'; ctx.lineWidth = 3; ctx.stroke(); }
    if (kind === 'magic') { const x = b.p.x - Math.sign(b.q.x - b.p.x) * 14, y = b.p.y - 34; rr(ctx, x - 23, y - 46, 46, 44, 12); ctx.fillStyle = '#8d6fd1'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#24405a'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 24, 12, 0, TAU); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.save(); ctx.translate(x, y - 24); ctx.rotate(G.T); ctx.fillStyle = '#fff'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? 3 : 9; ctx.lineTo(Math.cos(k * TAU / 8) * q, Math.sin(k * TAU / 8) * q); } ctx.fill(); ctx.restore(); }
  }
  /** Zugbrücke: offen liegt sie flach, sonst steht das Brett schräg in der Luft. */
  drawLift(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, dx = b.q.x - b.p.x, len = Math.abs(dx), d = Math.sign(dx), near = this.reach(b), { x, y } = b.p;
    if (!done && near) this.blink(ctx, b);
    const e = done ? { x: b.q.x, y: b.q.y } : { x: x + d * len * .55, y: y - len * .8 }; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(e.x, e.y - 20); ctx.lineTo(e.x, e.y + 20); ctx.lineTo(x, y + 20); ctx.closePath(); ctx.fillStyle = '#b9784c'; ctx.fill(); ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); for (let k = 1; k < 7; k++) { const X = x + (e.x - x) * k / 7, Y = y + (e.y - y) * k / 7; ctx.moveTo(X, Y - 18); ctx.lineTo(X, Y + 18); } ctx.stroke();
    for (const o of [-24, 24]) { const X = x - d * 8; ctx.fillStyle = '#6b4226'; rr(ctx, X - 6, y + o - 62, 12, 66, 5); ctx.fill(); ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X, y + o - 56); ctx.lineTo(e.x, e.y + o * .8); ctx.stroke(); } spr(ctx, 'basket', x - d * 34, y + 6, .42);
  }
  /** Eine leere Stelle, an der der Fuchs gerade bauen kann. */
  blink(ctx, b) { const l = Math.min(b.p.x, b.q.x); rr(ctx, l + 4, b.m.y - 19, Math.abs(b.q.x - b.p.x) - 8, 38, 9); ctx.fillStyle = `rgba(255,255,255,${.22 + .16 * Math.sin(G.T * 4)})`; ctx.fill(); ctx.setLineDash([9, 8]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); }
  /** Schmetterling als Brücke. Vor der Lösung fehlt ihm ein Flügel. */
  drawWings(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, { x, y } = b.m, k = done ? 1 + Math.sin(G.T * 2.4) * .04 : 1; if (!done && this.reach(b)) this.blink(ctx, b); ctx.save(); ctx.translate(x, y); ctx.scale(k, 1); ctx.lineWidth = 4;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -12); ctx.bezierCurveTo(d * 20, -46, d * 74, -46, d * 66, -4); ctx.bezierCurveTo(d * 78, 34, d * 30, 48, 0, 14); ctx.closePath(); if (d < 0 || done) { ctx.fillStyle = '#cdb9f2'; ctx.fill(); ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); for (const [u, v, q, c] of [[40, -16, 10, '#ff6b5e'], [38, 15, 8, '#ffd23f']]) { ctx.beginPath(); ctx.arc(d * u, v, q, 0, TAU); ctx.fillStyle = c; ctx.fill(); } } else { ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); } }
    rr(ctx, -7, -30, 14, 58, 7); ctx.fillStyle = '#6b4a8f'; ctx.fill(); ctx.strokeStyle = '#24405a'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
  /** Trommel am Ufer. Nach der Lösung liegt ein Baumstamm über dem Fluss. */
  /** Floß am eigenen Ufer. Nach der Lösung liegt es quer im Fluss und trägt den Fuchs hinüber. */
  drawRaft(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, dx = b.q.x - b.p.x, len = Math.abs(dx), d = Math.sign(dx); if (!done && this.reach(b)) this.blink(ctx, b);
    ctx.save(); if (done) { ctx.translate(b.m.x, b.m.y); ctx.rotate(Math.atan2(b.q.y - b.p.y, dx) + (d < 0 ? Math.PI : 0)); raft(ctx, 0, 0, len + 12, 46); } else { ctx.translate(b.p.x + d * len * .3, b.p.y + 6 + Math.sin(G.T * 2) * 2); ctx.rotate(.1 * d); raft(ctx, 0, 0, len * .46, 40); } ctx.restore();
  }
  /** Ballon über dem Fluss. Nach der Lösung hängt an ihm ein Steg, über den der Fuchs läuft. */
  drawBalloon(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, dx = b.q.x - b.p.x, len = Math.abs(dx), d = Math.sign(dx), k = Math.sin(G.T * 1.6 + b.m.x) * 3; if (!done && this.reach(b)) this.blink(ctx, b);
    if (!done) return balloon(ctx, b.p.x + d * len * .3, b.p.y + 14 + k, .62, false);
    ctx.save(); ctx.translate(b.m.x, b.m.y); ctx.rotate(Math.atan2(b.q.y - b.p.y, dx) + (d < 0 ? Math.PI : 0)); rr(ctx, -len / 2 - 8, -17, len + 16, 36, 8); ctx.fillStyle = '#ffd98a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#a85f38'; ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); for (let x = -len / 2 + 8; x < len / 2; x += 16) { ctx.moveTo(x, -15); ctx.lineTo(x, 17); } ctx.stroke(); ctx.restore(); balloon(ctx, b.m.x, b.m.y - 34 + k, .5, false);
  }
  drawDrum(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, d = Math.sign(b.q.x - b.p.x), y = b.m.y, len = Math.abs(b.q.x - b.p.x); if (done) { rr(ctx, Math.min(b.p.x, b.q.x) - 10, y - 17, len + 20, 34, 16); ctx.fillStyle = '#a5673f'; ctx.fill(); ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); for (const v of [-6, 6]) { ctx.moveTo(b.p.x + d * 12, y + v); ctx.lineTo(b.q.x - d * 24, y + v); } ctx.stroke(); } else if (this.reach(b)) this.blink(ctx, b);
    const x = b.p.x - d * 20, z = y - 34, q = done ? 0 : Math.max(0, Math.sin(G.T * 5)) * 3; rr(ctx, x - 22, z - 26 + q, 44, 30 - q, 9); ctx.fillStyle = '#3f8efc'; ctx.fill(); ctx.strokeStyle = '#24405a'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, z - 26 + q, 23, 9, 0, 0, TAU); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.stroke();
  }
  drawGate(ctx, b) {
    const [c, d] = isle[b.region].region.look.rock, x = b.m.x, y = b.m.y + WALL - 4, open = this.built(b), box = (w, h, r, col) => { rr(ctx, x - w / 2, y - h, w, h, r); ctx.fillStyle = col; ctx.fill(); };
    box(128, 148, 36, d); box(114, 142, 32, c); box(74, 112, 32, d); if (open) { box(64, 106, 28, '#ffeeb0'); return; }
    box(64, 106, 28, '#8a5a3b'); ctx.save(); rr(ctx, x - 32, y - 106, 64, 106, 28); ctx.clip(); ctx.fillStyle = '#a5673f'; for (let k = 0; k < 3; k++) ctx.fillRect(x - 30 + k * 21, y - 106, 18, 106); ctx.restore();
  }
  /** Treppe an der Felswand. Vor der Lösung fehlen Stufen. */
  /** Tor mit einer Uhr darüber. */
  drawClock(ctx, b) { this.drawGate(ctx, b); const x = b.m.x, y = b.m.y + WALL - 152, done = this.built(b); if (!done && this.reach(b)) { ctx.beginPath(); ctx.arc(x, y, 38 + Math.sin(G.T * 4) * 2, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 5; ctx.stroke(); } dial(ctx, x, y, 31, done ? G.T * 4 : 600); }
  drawStairs(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, near = this.reach(b), x = b.m.x, y = b.m.y + WALL + 6; ctx.lineWidth = 3.5;
    for (let k = 0; k < 5; k++) { const v = 5 - k, w = 44 + v * 17, Y = y - (k + 1) * 23, miss = !done && k % 2; rr(ctx, x - w / 2, Y, w, 23, 6);
      if (!miss) { ctx.fillStyle = rodColor(v); ctx.fill(); ctx.strokeStyle = '#24405a'; ctx.stroke(); continue; } ctx.fillStyle = near ? `rgba(255,255,255,${.3 + .18 * Math.sin(G.T * 4)})` : 'rgba(40,30,20,.3)'; ctx.fill(); if (near) { ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); } }
  }
  /** Weg durch die Felswand. Vor der Lösung fehlt darin ein Stück. */
  drawPath(ctx, b) {
    const done = this.built(b) || this.snap?.b === b && !this.snap.hit, near = this.reach(b), { x, y } = b.m, h = WALL + 30; rr(ctx, x - 48, y - h - 24, 96, 2 * h + 24, 16); ctx.fillStyle = '#fff1d6'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(120,80,50,.6)'; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,80,50,.28)'; ctx.beginPath(); for (const d of [-58, 40]) { ctx.moveTo(x - 46, y + d); ctx.lineTo(x + 46, y + d); } ctx.stroke();
    if (done) return mini(ctx, 'star', x, y - 8, 30, '#ffd23f'); mini(ctx, 'star', x, y - 8, 30, '#6b442e'); if (near) { ctx.save(); ctx.globalAlpha = .55 + .35 * Math.sin(G.T * 4); ctx.translate(x, y - 8); formPath(ctx, 'star', 30); ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  }
  drawBridge(ctx, b) {
    const dx = b.q.x - b.p.x, dy = b.q.y - b.p.y, len = Math.hypot(dx, dy), r0 = this.P.bridges[b.id], v = r0 && !Array.isArray(r0) ? [5] : r0, whole = this.built(b) || this.snap?.b === b && !this.snap.hit; ctx.save(); ctx.translate(b.p.x, b.p.y); ctx.rotate(Math.atan2(dy, dx));
    const post = x => { for (const y of [-27, 27]) { ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); ctx.fillStyle = '#c98a55'; ctx.beginPath(); ctx.arc(x, y - 3, 7, 0, TAU); ctx.fill(); } };
    if (v && whole) {
      const sum = v.reduce((a, c) => a + c, 0); let x = 0; ctx.fillStyle = 'rgba(11,53,80,.2)'; ctx.fillRect(0, -10, len, 44); for (const r of v) { const w = r / sum * len; rod(ctx, r, x, -20, w, 40, { label: false, units: false }); x += w; }
      ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 5; for (const y of [-27, 27]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(len, y); ctx.stroke(); }
    } else {
      // Unfertig: abgebrochene Bretter an beiden Ufern, dazwischen klafft die Lücke.
      const near = this.reach(b), n = Math.max(1, Math.floor(len * .24 / 13)); ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 3;
      // Kaputt gegangen: Die bunten Stäbe des Kindes bleiben an beiden Ufern stehen.
      if (v) { const sum = v.reduce((a, c) => a + c, 0); for (const d of [1, -1]) { ctx.save(); ctx.translate(d > 0 ? 0 : len, 0); ctx.rotate(d * .13); ctx.beginPath(); const e = d * len * .3; ctx.moveTo(0, -24); for (const [k, y] of [[1, -24], [.8, -12], [1.05, 0], [.82, 12], [1, 24]]) ctx.lineTo(e * k, y); ctx.lineTo(0, 24); ctx.clip(); let x = d > 0 ? 0 : -len; for (const r of v) { const w = r / sum * len; rod(ctx, r, x, -20, w, 40, { label: false, units: false }); x += w; } ctx.restore(); } }
      else for (const [x0, d] of [[2, 1], [len - 2, -1]]) for (let k = 0; k <= n; k++) { const last = k === n; ctx.save(); ctx.translate(x0 + d * (k * 13 + 6), last ? 5 : 0); ctx.rotate(last ? d * .38 : 0); rr(ctx, -5.5, -21, 11, last ? 27 : 42, 3); ctx.fillStyle = '#b9784c'; ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.lineWidth = 4; ctx.strokeStyle = '#fff1d6'; for (const y of [-27, 27]) for (const [x0, d] of [[0, 1], [len, -1]]) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(x0 + d * len * .2, y + 3, x0 + d * len * .27, y + 17); ctx.stroke(); }
      if (near) { const e = len * .3; rr(ctx, e, -19, len - 2 * e, 38, 9); ctx.fillStyle = `rgba(255,255,255,${.22 + .16 * Math.sin(G.T * 4)})`; ctx.fill(); ctx.setLineDash([9, 8]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); }
    }
    post(0); post(len); ctx.restore();
  }
  drawBed(ctx, b, v) {
    const [rows, cols, n = rows * cols] = v || [3, 4], c = Math.min(170 / cols, 120 / rows, 34), w = cols * c, h = rows * c, x = b.x - w / 2, y = b.y - h / 2; rr(ctx, x - 9, y - 9, w + 18, h + 18, 14); ctx.fillStyle = v ? '#8a5a3b' : '#9c6a47'; ctx.fill();
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if (v && i * cols + j < n) spr(ctx, 'fl' + (v[2] ? 0 : i % 5), x + (j + .5) * c, y + (i + .92) * c, c / 44, { rot: Math.sin(G.T * 2 + j) * .06 }); else { rr(ctx, x + j * c + 3, y + i * c + 3, c - 6, c - 6, 6); ctx.fillStyle = '#7a4e33'; ctx.fill(); }
  }
  drawFriend(ctx, p) {
    const T = G.T, joy = this.joy[p.k] || 0, hop = joy ? Math.abs(Math.sin(joy * 8)) * 22 : 0, wish = hasWish(this.P, p);
    if (p.at === 'bay') { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .55); rr(ctx, -80, -46, 160, 110, 16); ctx.fillStyle = '#ff9a9a'; ctx.fill(); ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) ctx.fillRect(-64 + i * 38, -46, 14, 110); ctx.restore(); }
    spr(ctx, `${p.k}-${joy ? 'joy' : 'smile'}`, p.x, p.y + 4 - hop, .8, { sy: 1 + Math.sin(T * 3 + p.seed) * .02 }); if (known(this.P, p.k)) spr(ctx, 'heart', p.x - 52, p.y - 78, .6); if (this.P.post.from === p.k && !joy) spr(ctx, 'letter', p.x - 66, p.y - 30 + Math.sin(T * 4) * 4, .8, { rot: Math.sin(T * 2) * .1 });
    if (!wish || joy || this.deco) return; this.wish(ctx, p, p.x + 66, p.y - 112 + Math.sin(T * 2.5) * 5, p.x + 40, p.y - 78);
  }
  /** Denkblase eines Tiers mit dem Zeichen der Aufgabe, a und b sind die kleine Blase daneben. */
  wish(ctx, p, x, y, a, b) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 44, 30, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(a, b, 7, 0, TAU); ctx.fill(); ctx.save(); ctx.translate(x - 48 * .66, y - 10); ctx.scale(.66, .66); this.sign(ctx, this.task(p)); ctx.restore(); }
  /** Spielgeräte mit den Tieren und dem Fuchs, der gerade mitspielt. */
  drawPlay(ctx, q) {
    const T = G.T, R = this.ride?.k === q.k ? this.ride : null, pal = this.pals.find(p => p.on === q.k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    q.draw(ctx, q.x, q.y, { T, R, pal, broken: !runs(this.P), fox: (X, Y, { s = .58, ...o } = {}) => drawFox(ctx, this.P.look, 'joy', X, Y, s, o), pet: (X, Y, { s = .44, ...o } = {}) => pal && spr(ctx, pal.k + '-joy', X, Y, s, o) });
  }
  /** Bild in der Sprechblase: Stäbe, Zahlensteine, Muster, Formen, Zaubermaschine, Zugbrücke oder Waage. */
  sign(ctx, by) {
    if (by === 'garden') return spr(ctx, 'sack', 48, 36, .46); if (by === 'animals') { for (const [x, y] of [[26, 22], [48, 16], [70, 22]]) spr(ctx, 'cherry', x, y, 1.15); return; }
    if (by === 'market') { spr(ctx, 'apple', 24, 18, .8); coin(ctx, 1, 70, 15, 18); return; }
    if (by === 'chart') { ctx.lineWidth = 2.5; ctx.strokeStyle = '#24405a'; for (const [x, n, c] of [[2, 1, '#ffd23f'], [17, 3, '#ff6b5e'], [32, 2, '#3f8efc']]) for (let i = 0; i < n; i++) { rr(ctx, x, 21 - i * 10, 13, 10, 2.5); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); } fish(ctx, 74, 15, .62, 0); return; }
    if (by === 'luck') { marble(ctx, 0, 14, 16, 12); marble(ctx, 1, 42, 16, 12); num(ctx, '?', 74, 16, 26); return; }
    if (by === 'clock') { dial(ctx, 26, 15, 19, 180); num(ctx, '3:00', 74, 16, 19); return; }
    if (by === 'dive') { ctx.lineWidth = 3; ctx.strokeStyle = '#24405a'; ctx.beginPath(); ctx.moveTo(48, -4); ctx.lineTo(48, 34); for (const y of [1, 15, 29]) { ctx.moveTo(42, y); ctx.lineTo(54, y); } ctx.stroke(); ctx.strokeStyle = '#35b0c6'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = 0; x <= 34; x += 2) ctx.lineTo(x, 21 + Math.sin(x * .5) * 2); ctx.stroke(); spr(ctx, 'balloon', 17, 18, .17); num(ctx, '1', 74, 3, 17); num(ctx, '−1', 74, 26, 17); return; }
    if (by === 'water') { rr(ctx, 2, 4, 58, 23, 8); ctx.fillStyle = '#eef8fb'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#35b0c6'; ctx.fillRect(2, 4, 29, 23); ctx.restore(); rr(ctx, 2, 4, 58, 23, 8); ctx.lineWidth = 3; ctx.strokeStyle = '#24405a'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(31, 5); ctx.lineTo(31, 26); ctx.stroke(); frac(ctx, 1, 2, 80, 15, 17); return; }
    if (by === 'wings') { ctx.save(); ctx.translate(48, 15); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -5); ctx.bezierCurveTo(d * 10, -24, d * 40, -20, d * 34, -1); ctx.bezierCurveTo(d * 38, 17, d * 12, 22, 0, 7); if (d < 0) { ctx.fillStyle = '#cdb9f2'; ctx.fill(); } else ctx.setLineDash([5, 4]); ctx.lineWidth = 3; ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); ctx.setLineDash([]); } rr(ctx, -4, -14, 8, 30, 4); ctx.fillStyle = '#24405a'; ctx.fill(); ctx.restore(); return; }
    if (by === 'stairs') { ctx.lineWidth = 2.5; for (const [k, v] of [[0, 4], [1, 3], [2, 2], [3, 1]]) { rr(ctx, 78 - v * 18, 22 - k * 9, v * 18, 9, 2.5); if (k === 1) { ctx.setLineDash([4, 3]); ctx.strokeStyle = '#6b4fb0'; ctx.stroke(); ctx.setLineDash([]); continue; } ctx.fillStyle = rodColor(v); ctx.fill(); ctx.strokeStyle = '#24405a'; ctx.stroke(); } return; }
    if (by === 'drum') { rr(ctx, 2, 6, 40, 24, 8); ctx.fillStyle = '#3f8efc'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#24405a'; ctx.stroke(); ctx.beginPath(); ctx.ellipse(22, 6, 21, 7, 0, 0, TAU); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.stroke(); ctx.lineCap = 'round'; ctx.lineWidth = 4; for (const [i, q] of [[0, 9], [1, 16], [2, 23]]) { ctx.beginPath(); ctx.arc(46, 15, q, -.7, .7); ctx.strokeStyle = `rgba(255,107,94,${1 - i * .25})`; ctx.stroke(); } return; }
    if (by === 'sort') { mini(ctx, 'circle', 20, 14, 15, '#ff6b5e'); mini(ctx, 'triangle', 70, 14, 17, '#3f8efc'); return; }
    if (by === 'glance') { oval(ctx, 48, 14, 27, 16, '#fff', 3.5); dot(ctx, 48, 14, 10, INK); dot(ctx, 52, 10, 3.5, '#fff'); return; }
    if (by === 'birds') { spr(ctx, 'bird', 26, 33, .6); num(ctx, '+', 62, 8, 22); num(ctx, '−', 62, 24, 22); return; }
    if (by === 'knock') { spr(ctx, 'bird', 22, 33, .6); ctx.lineCap = 'round'; ctx.lineWidth = 4.5; ctx.strokeStyle = INK; for (const q of [9, 18, 27]) { ctx.beginPath(); ctx.arc(46, 15, q, -.75, .75); ctx.stroke(); } return; }
    if (by === 'more') { put(ctx, 48, 13, () => { plank(ctx, 42, .22); ctx.rotate(.22); for (const x of [-28, 20, 34]) dot(ctx, x, -9, 6.5, '#e8435a', 2); }); return; }
    if (by === 'cubes') { put(ctx, 46, 25, () => house(ctx, [[2, 1]], 15, { floor: false, line: 2 })); return; }
    if (by === 'views') { oval(ctx, 22, 14, 21, 13, '#fff', 3.5); dot(ctx, 22, 14, 8, '#3f8efc'); dot(ctx, 22, 14, 4, INK); [2, 1].forEach((n, i) => { for (let z = 0; z < n; z++) { rr(ctx, 56 + i * 15, 15 - z * 15, 15, 15, 2); ctx.fillStyle = BRICKS[z][0]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); } }); return; }
    if (by === 'feed') { spr(ctx, 'bunny-smile', 26, 33, .3); spr(ctx, 'carrot', 68, 22, .8); return; }
    if (by === 'check') { spr(ctx, 'carrot', 14, 22, .7); put(ctx, 46, 14, () => tick(ctx, 14)); num(ctx, '?', 78, 15, 28); return; }
    if (by === 'memory') { for (const x of [26, 70]) { rr(ctx, x - 13, -4, 26, 36, 6); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); spr(ctx, 'apple', x, 18, .42); } return; }
    if (by === 'pairs') { for (const [x, k] of [[24, 'carrot'], [72, 'pear']]) { dot(ctx, x, 14, 20, '#fffdf5', 3); spr(ctx, 'cherry', x + 7, 19, .6); spr(ctx, k, x - 8, 14, .27); } return; }
    if (by === 'cargo') { pallet(ctx, 0, 30, 56); crate(ctx, 66, 30, 24); return; }
    if (by === 'place') { container(ctx, 48, 14, 84, 32, 1000); return; }
    if (by === 'column') { num(ctx, '34', 64, 2, 19, INK, 'right'); num(ctx, '+ 25', 64, 21, 19, INK, 'right'); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(18, 33); ctx.lineTo(70, 33); ctx.stroke(); return; }
    if (by === 'plan') { for (const [x, k] of [[24, 0], [72, 1]]) { box(ctx, x - 19, -5, 38, 38, 7, '#fbeec9', 2.5); put(ctx, x, 14, () => find(ctx, k, 13)); } return; }
    if (by === 'order') { [12, 22, 33].forEach((h, i) => box(ctx, 18 + i * 21, 32 - h, 19, h, 4, ['#ff9ad0', '#7ed957', '#3f8efc'][i], 2.5)); return; }
    if (by === 'rank') { spr(ctx, 'frog-smile', 26, 33, .33); medal(ctx, 72, 9, 15, 3); return; }
    if (by === 'track') { box(ctx, 4, 16, 88, 18, 4, '#ffe27a', 2.5); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.beginPath(); for (let i = 1; i < 8; i++) { ctx.moveTo(4 + i * 11, 17); ctx.lineTo(4 + i * 11, i % 2 ? 22 : 26); } ctx.stroke(); rail(ctx, 15, -5, 55, 17); return; }
    if (by === 'loop') { ctx.lineJoin = 'round'; for (const [w, c] of [[9, '#a5673f'], [4, '#eef4f8']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.strokeRect(14, 0, 46, 28); } num(ctx, '?', 80, 15, 26); return; }
    if (by === 'route') { arrow(ctx, 'r', 28, 14, 24); arrow(ctx, 'u', 68, 14, 24); return; }
    if (by === 'scoop') { tower(ctx, [0, 3], 30, 34, 16, 8); tower(ctx, [1, 2], 66, 34, 16, 8); return; }
    if (by === 'nim') { [0, 1, 2, 3].forEach(i => pearl(ctx, 15 + i * 22, 14, 9.5, i ? '#ff9ad0' : '#ffc933')); return; }
    if (by === 'turn') { put(ctx, 12, 15, () => shape(ctx, 'triangle', 13, '#ff6b5e', 2.5)); ctx.lineWidth = 3; box(ctx, 30, -3, 36, 36, 8, '#b9a2e6', 3); put(ctx, 48, 15, () => rule(ctx, { c: 1 }, 12)); put(ctx, 85, 15, () => shape(ctx, 'triangle', 13, '#3f8efc', 2.5)); return; }
    if (by === 'corners') { put(ctx, 26, 14, () => { shape(ctx, 'square', 21, '#ffc933', 3); for (const x of [-16, 16]) for (const y of [-16, 16]) dot(ctx, x, y, 4.5, '#ff6b5e', 2); }); num(ctx, '4', 70, 15, 28); return; }
    if (by === 'fold') { put(ctx, 48, 14, () => { folded(ctx, [[-.95, -.6], [.95, -.6], [.95, .6], [-.95, .6]], 26, 90, .7); ctx.setLineDash([5, 4]); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.stroke(); ctx.setLineDash([]); }); return; }
    if (by === 'jug') { glass(ctx, 24, 33, 28, 36, .7, true); num(ctx, '½ l', 72, 15, 22); return; }
    if (by === 'weigh') { weight(ctx, 24, 32, 32); num(ctx, 'kg', 72, 15, 24); return; }
    if (by === 'pour') { glass(ctx, 20, 33, 24, 37, .8, false, '#3f8efc'); glass(ctx, 76, 33, 22, 27, .3, false, '#ff914d'); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(40, 10); ctx.lineTo(56, 10); ctx.moveTo(50, 4); ctx.lineTo(57, 10); ctx.lineTo(50, 16); ctx.stroke(); return; }
    if (by === 'dice') { die(ctx, 2, 26, 14, 15, 0); die(ctx, 4, 70, 14, 15, 1); return; }
    if (by === 'pattern') { for (const [k, f, c] of [[0, 'circle', '#ff6b5e'], [1, 'square', '#3f8efc'], [2, 'circle', '#ff6b5e'], [3, 'square', null]]) mini(ctx, f, 9 + k * 26, 14, 12, c, c ? null : [4, 3]); return; }
    if (by === 'shapes') { mini(ctx, 'triangle', 22, 14, 19, null, [5, 4]); mini(ctx, 'triangle', 72, 14, 19, '#ffd23f'); return; }
    if (by === 'magic') { for (const x of [0, 70]) { rr(ctx, x, 1, 26, 28, 8); ctx.fillStyle = '#ffd98a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#a85f38'; ctx.stroke(); num(ctx, x ? '2' : '1', x + 13, 15, 19); } rr(ctx, 32, -2, 32, 33, 9); ctx.fillStyle = '#8d6fd1'; ctx.fill(); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(43, 7); ctx.lineTo(53, 15); ctx.lineTo(43, 23); ctx.stroke(); return; }
    if (by === 'lift') { ctx.lineCap = 'round'; ctx.strokeStyle = '#b9784c'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(18, 27); ctx.lineTo(84, 6); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(46, 20, 7, 0, TAU); ctx.fill(); spr(ctx, 'cherry', 20, 13, .75); spr(ctx, 'cherry', 8, 17, .75); return; }
    if (by === 'bridge') { rod(ctx, 4, 0, 0, 56, 28, { label: false }); rod(ctx, 5, 58, 0, 38, 28, { label: false, units: false }); return; }
    if (by === 'steps') { for (const k of [0, 1, 2]) { rr(ctx, 2 + k * 33, 0, 27, 28, 8); if (k === 1) { ctx.setLineDash([5, 4]); ctx.lineWidth = 3; ctx.strokeStyle = '#a85f38'; ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = '#ffd98a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#a85f38'; ctx.stroke(); num(ctx, String(k + 1), 15.5 + k * 33, 14, 19); } } return; }
    ctx.strokeStyle = '#24405a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(48, 30); ctx.lineTo(48, 0); ctx.moveTo(18, 1); ctx.lineTo(78, 1); ctx.moveTo(38, 30); ctx.lineTo(58, 30); ctx.stroke(); for (const [x, c] of [[18, '#ff6b5e'], [78, '#7ed957']]) { rr(ctx, x - 12, 7, 24, 17, 5); ctx.fillStyle = c; ctx.fill(); }
  }
  /** Über den Knöpfen: Zahl der Sterne und ein Päckchen am Haus-Symbol, wenn zu Hause etwas Neues wartet. */
  drawButtons(ctx) {
    super.drawButtons(ctx); if (this.deco) return; const P = this.P, n = stars(P), post = waiting(P);
    for (const b of this.buttons()) if (b.key === 'bStar') num(ctx, n, b.x, b.y + b.r * .06, b.r * (n > 99 ? .5 : .62)); else if (b.key === 'iHome' && (boatsWaiting(P) || houseWaiting(P))) spr(ctx, 'gift', b.x + b.r * .75, b.y - b.r * .35 + Math.sin(G.T * 4) * 2, b.r / 95);
      else if (post && (b.key === 'bMap' || b.key === PLACES.find(p => p[1] === post.place)[0])) badge(ctx, 'letter', b.x + b.r * .72, b.y - b.r * .6, b.r * .44);
  }
  drawDock(ctx) {
    const { x, y } = DOCK, T = G.T, P = this.P; ctx.fillStyle = '#7a4e33'; for (const d of [40, 88, 136]) for (const e of [-27, 27]) ctx.fillRect(x + e - 5, y + d - 6, 10, 34);
    for (let i = 0; i < 9; i++) { rr(ctx, x - 34, y + i * 17, 68, 15, 4); ctx.fillStyle = i % 2 ? '#c98a55' : '#b9784c'; ctx.fill(); }
    if (!this.sea) { const b = boatOf(P), w = b.k === 'cruise' || b.k === 'starship' || b.k === 'jet' || b.k === 'shuttle' ? 182 : 150; if (b.fly) { ctx.beginPath(); ctx.ellipse(x + w, y + 134, 112, 26, 0, 0, TAU); ctx.fillStyle = '#b9784c'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff1d6'; ctx.stroke(); } drawBoat(ctx, b, x + (b.k === 'boat' ? 132 : w), y + 122, .95, { T, rot: b.fly ? 0 : Math.sin(T * 2) * .035 }); } if (boatsWaiting(P)) spr(ctx, 'gift', x, y + 128 - Math.abs(Math.sin(T * 3)) * 12, .72);
  }
  drawMark(ctx, s) {
    const T = G.T, x = s.cx ?? s.x, y = s.cy ?? s.y, bob = Math.sin(T * 3) * 7; if (s.kind === 'friend' || s.kind === 'ask') return;
    if (s.kind === 'play') { ctx.save(); ctx.translate(x - 48, y - (s.b.k === 'saw' ? 92 : 60) + bob); rr(ctx, -12, -14, 120, 56, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(58, 40); ctx.lineTo(48, 56); ctx.fill(); this.sign(ctx, s.b.k === 'saw' ? 'gate' : this.task(TRACK)); ctx.restore(); return; }
    if (s.kind === 'bridge') { const k = (T * .8) % 1; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, 28 + k * 42, 16 + k * 24, 0, 0, TAU); ctx.stroke(); ctx.save(); ctx.translate(x - 48, y - 104 + bob); rr(ctx, -12, -14, 120, 56, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(58, 40); ctx.lineTo(48, 56); ctx.fill(); this.sign(ctx, this.task(s.b)); ctx.restore(); }
    else if (s.kind === 'bed' || s.kind === 'site') { ctx.save(); ctx.translate(x - 48, (s.kind === 'site' ? s.b.y - HIGH[s.b.set] - 42 : y - 40) + bob); rr(ctx, -12, -14, 120, 56, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(58, 40); ctx.lineTo(48, 56); ctx.fill(); this.sign(ctx, this.task(s.b)); ctx.restore(); }
    else for (let i = 0; i < 3; i++) { const a = T * 1.6 + i * 2.1; ctx.fillStyle = `rgba(255,244,160,${.5 + .5 * Math.sin(T * 5 + i * 2)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 56, y - 14 + Math.sin(a) * 38, 6, 0, TAU); ctx.fill(); }
  }
  drawTray(ctx) {
    for (const a of this.arrows()) { const k = Math.sin(G.T * 4) * 4; ctx.save(); ctx.translate(a.x + a.dx * k, a.y + a.dy * k); ctx.rotate(Math.atan2(a.dy, a.dx)); ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-7, -15); ctx.lineTo(8, 0); ctx.lineTo(-7, 15); ctx.strokeStyle = 'rgba(36,64,90,.55)'; ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
    const { W, H } = G, y = H - G.bottom - 124; ctx.save(); ctx.shadowColor = 'rgba(11,53,80,.35)'; ctx.shadowBlur = 14; rr(ctx, 8 + G.left, y, W - 16 - G.left - G.right, 116, 30); ctx.fillStyle = 'rgba(255,250,240,.97)'; ctx.fill(); ctx.restore();
    for (const t of this.tray()) item(ctx, t.k, this.fine(t.k), t.x, t.y + 36, this.fine(t.k) ? .3 : t.k === 'balloon' ? .45 : t.k === 'rainbow' || t.k === 'pond' ? .48 : .6);
    if (!this.items().length) spr(ctx, 'gift', W / 2, H - G.bottom - 36, .6, { alpha: .25 });
    const d = this.drag; if (d?.moved && !d.pan) item(ctx, d.k, this.fine(d.k), d.x, d.y + 30, FINE[this.fine(d.k)] * this.cam.z, { alpha: .85 });
  }
}
