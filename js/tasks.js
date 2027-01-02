// Alle Arten von Aufgaben an einer Stelle, damit jeder Ort jede davon stellen kann.
import { PETS } from './art.js';
import { Cubes, Views } from './build.js';
import { Chart } from './chart.js';
import { Clock } from './clock.js';
import { Balloon } from './dive.js';
import { Birds, Glance, Knock, More, Sort } from './grove.js';
import { Drum, Wings } from './jungle.js';
import { LOOKS } from './lands.js';
import { Check, Feed, Memory, Pairs } from './hedge.js';
import { Lift, Magic } from './machines.js';
import { Luck } from './luck.js';
import { Market } from './market.js';
import { Gate, Steps } from './obstacles.js';
import { Cargo, Column, Place } from './pier.js';
import { Animals, Bridge, Garden } from './puzzles.js';
import { Route, Scoops } from './ice.js';
import { Loop, Track } from './rail.js';
import { Dice, Nim } from './reef.js';
import { Corners, Fold, Turn } from './mirror.js';
import { Jug, Pour, Weigh } from './lake.js';
import { Order, Plan, Rank } from './shore.js';
import { Patterns, Shapes } from './shapes.js';
import { Stairs } from './stairs.js';
import { Water } from './water.js';

const TASKS = { bridge: Bridge, steps: Steps, gate: Gate, lift: Lift, magic: Magic, wings: Wings, drum: Drum, stairs: Stairs, pattern: Patterns, shapes: Shapes, water: Water, dive: Balloon, clock: Clock, chart: Chart, luck: Luck, sort: Sort, glance: Glance, birds: Birds, knock: Knock, more: More, cubes: Cubes, views: Views, feed: Feed, check: Check, memory: Memory, pairs: Pairs, cargo: Cargo, place: Place, column: Column, plan: Plan, order: Order, rank: Rank, track: Track, loop: Loop, route: Route, scoop: Scoops, nim: Nim, dice: Dice, turn: Turn, corners: Corners, fold: Fold, jug: Jug, weigh: Weigh, pour: Pour };
/** Kulisse je Ort. */
const LOOK = { wood: 'wald', snow: 'schnee', desert: 'wueste', jungle: 'regenwald', play: 'spiel', space: 'weltraum', sea: 'meer', dino: 'urzeit', aussie: 'outback', savanna: 'savanne', nepal: 'himalaya', mars: 'mars' };
/** Boden beim Säen und Teilen je Ort. */
const GROUND = { garden: ['#a4db7d', '#8fcb68'], wood: ['#7ccf8c', '#66bd78'], lern: ['#9ed68f', '#86c676'], snow: ['#eef6fb', '#d5e6f2'], desert: ['#f5cd80', '#e6b866'], jungle: ['#56b878', '#43a566'], play: ['#f3e2a0', '#e3cf85'], space: ['#c9cfe8', '#b3bbdb'], sea: ['#f0d9a0', '#e0c484'], dino: ['#86c97b', '#6fb866'], aussie: ['#eda06c', '#e08a52'], savanna: ['#efcf7e', '#e0b850'], nepal: ['#93d186', '#7cc070'], mars: ['#e08a5c', '#cf7547'] };
/** Startet eine Aufgabe der Art `kind` an einem Ort. `pal` ist das Tier, das beim Teilen vorne sitzt oder am Marktstand steht, `gift` ein festes Geschenk. */
export function play(kind, place, done, commit, { gift = null, pal } = {}) {
  const q = kind === 'garden' ? new Garden(done, commit) : kind === 'animals' ? new Animals(done, commit, PETS.includes(pal) ? pal : PETS[0]) : kind === 'market' ? new Market(done, commit, gift, LOOKS[LOOK[place] || 'wald'].scene, PETS.includes(pal) ? pal : null) : new TASKS[kind](done, commit, gift, LOOKS[LOOK[place] || 'wald'].scene);
  if (GROUND[place]) q.ground = GROUND[place]; if (gift) q.giftKey = gift; return q;
}
