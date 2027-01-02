import { AGES, forAge, newSkill, olderGarden, olderLevel, oldBridge } from './math.js';
import { cleanLook, noPets, unique } from './gifts.js';
import { cleanNext } from './next.js';
import { cleanPost, newPost } from './post.js';
import { cleanPractice } from './practice.js';
// Spielstand: drei Plätze, nur auf diesem Gerät.
const KEY = 'fuchsinseln.v1';
export const fresh = i => ({ name: '', age: null, look: cleanLook({}, i), skills: { bridge: newSkill(), garden: newSkill(), animals: newSkill(), steps: newSkill(), gate: newSkill(), lift: newSkill(), magic: newSkill(), wings: newSkill(), drum: newSkill(), stairs: newSkill(), pattern: newSkill(), shapes: newSkill(), market: newSkill(), water: newSkill(), dive: newSkill(), clock: newSkill(), chart: newSkill(), luck: newSkill(), sort: newSkill(), glance: newSkill(), birds: newSkill(), knock: newSkill(), more: newSkill(), cubes: newSkill(), views: newSkill(), feed: newSkill(), check: newSkill(), memory: newSkill(), pairs: newSkill(), cargo: newSkill(), place: newSkill(), column: newSkill(), plan: newSkill(), order: newSkill(), rank: newSkill(), track: newSkill(), loop: newSkill(), route: newSkill(), scoop: newSkill(), nim: newSkill(), dice: newSkill(), turn: newSkill(), corners: newSkill(), fold: newSkill(), jug: newSkill(), weigh: newSkill(), pour: newSkill() }, practice: {}, jobs: {}, trail: [], at: null, asked: {}, bridges: {}, made: {}, broken: null, lastBroken: null, brokeAt: 0, beds: {}, chests: {}, guests: {}, friends: [], hearts: {}, met: {}, wish: {}, space: {}, sea: {}, mars: {}, castle: {}, coaster: null, post: newPost(), bag: { rocket: 1 }, pad: false, home: [], gifts: 0, grown: {}, grew: false, since: 0, boats: 1, boat: 0, house: 0, hut: null, pos: null, map: 12, steps: 4, played: false });
export const store = { sound: true, lang: null, digits: null, slots: [fresh(0), fresh(1), fresh(2)] };
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
function clean(raw, i) {
  const f = fresh(i); if (!isObj(raw)) return f; const added = Object.keys(f.skills).filter(k => !raw.skills?.[k]);
  for (const k of Object.keys(f)) if (raw[k] !== undefined && (Array.isArray(f[k]) ? Array.isArray(raw[k]) : isObj(f[k]) ? isObj(raw[k]) : true)) f[k] = raw[k];
  for (const k of Object.keys(fresh(i).skills)) { const s = { ...newSkill(), ...(isObj(f.skills[k]) ? f.skills[k] : {}) }; for (const q in s) s[q] = Number.isFinite(s[q]) ? s[q] : 0; f.skills[k] = s; }
  f.name = typeof f.name === 'string' ? f.name.slice(0, 14) : ''; if (!AGES.includes(f.age)) f.age = null;
  if (raw.map !== 12) { f.pos = null; if (![7, 8, 9, 10, 11].includes(raw.map)) f.broken = null; f.map = 12; } // Die Inseln liegen anders als früher, zuletzt wurden Spiegelinsel und Wasserinsel größer.
  if (!f.bridges[f.broken]) f.broken = null; if (!Number.isFinite(f.brokeAt)) f.brokeAt = 0;
  // Neue Arten von Aufgaben beginnen in alten Spielständen auf der Stufe, die zum Alter passt.
  for (const k of added) if (f.age) f.skills[k] = forAge(f.skills, f.age)[k] || f.skills[k];
  if (![2, 3, 4].includes(raw.steps)) { const b = f.skills.bridge; b.l = oldBridge(b.l, f.age); b.streak = 0; }
  if (![3, 4].includes(raw.steps)) for (const k in olderLevel) if (!added.includes(k)) f.skills[k].l = olderLevel[k](f.skills[k].l);
  if (raw.steps !== 4) {
    const g = f.skills.garden, p = f.practice.garden; if (g.solved || g.quit) { g.l = olderGarden(g.l); g.streak = 0; } else f.skills.garden = forAge({ garden: { ...g, l: 0 } }, f.age).garden;
    if (isObj(p?.learned)) p.learned = Object.fromEntries(Object.entries(p.learned).map(([l, v]) => [olderGarden(l), v]));
  }
  f.steps = 4;
  f.bag.rocket ||= 1; f.pad = f.pad === true; // Die Rakete gehört wie das erste Boot von Anfang an dazu.
  f.home = f.home.filter(h => isObj(h) && typeof h.k === 'string' && Number.isFinite(h.x) && Number.isFinite(h.y)).map(({ k, x, y }) => ({ k, x, y })); noPets(f); unique(f); // `t`, der Moment des letzten Antippens, gilt nur bis zum Neustart.
  const whole = (v, a, b) => Number.isInteger(v) ? Math.max(a, Math.min(b, v)) : a; f.boats = whole(f.boats, 1, 16); f.boat = whole(f.boat, 0, f.boats - 1); f.house = whole(f.house, 0, 5); f.hut = Number.isInteger(f.hut) && f.hut >= 0 && f.hut < f.house ? f.hut : null;
  for (const k in f.grown) { f.grown[k] = whole(f.grown[k], 1, 10); if (!f.bag[k] || f.grown[k] < 2) delete f.grown[k]; } f.since = whole(f.since, 0, 10); f.grew = !!f.grew;
  for (const [at, parts] of [['space', ['seen', 'panel', 'tower']], ['sea', ['seen', 'door', 'crane']], ['mars', ['seen', 'rover', 'dome', 'dish']], ['castle', ['seen', 'spring', 'lamp', 'chime']]]) f[at] = Object.fromEntries(parts.filter(k => Number.isInteger(f[at][k]) && f[at][k] >= 0).map(k => [k, f[at][k]]));
  if (!Number.isInteger(f.coaster) || f.coaster < 0) f.coaster = null;
  cleanNext(f); f.post = cleanPost(f.post); f.look = cleanLook(f.look, i); f.practice = Object.fromEntries(Object.keys(f.skills).map(k => [k, cleanPractice(f.practice[k])]));
  return f;
}
export function apply(raw) { if (!isObj(raw) || !Array.isArray(raw.slots)) return false; store.sound = raw.sound !== false; store.lang = ['de', 'en', 'ne'].includes(raw.lang) ? raw.lang : null; store.digits = ['latin', 'deva'].includes(raw.digits) ? raw.digits : null; store.slots = [0, 1, 2].map(i => clean(raw.slots[i], i)); return true; }
/** Ein Gast, wenn Eltern selbst spielen. Er steht in keinem Platz und wird deshalb nie gespeichert. */
export const guest = age => { const P = fresh(0); return { ...P, age, skills: forAge(P.skills, age), played: true }; };
/** Ein Platz ist belegt, sobald jemand gespielt oder ein Profil angelegt hat. */
export const taken = s => s.played || !!s.name || s.age !== null || Object.values(s.skills).some(k => k.l > 0);
export function load() { try { apply(JSON.parse(localStorage.getItem(KEY))); } catch { /* ohne Speicher spielt es sich trotzdem */ } }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* siehe oben */ } }
