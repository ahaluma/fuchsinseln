import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLE, LATER, MAX, forAge, record } from '../js/math.js';
import { FRIENDS, asks, hasWish, helped, total } from '../js/friends.js';
import { REGIONS } from '../js/lands.js';
import { SITES } from '../js/sites.js';
import { GROUPS, KINDS, LIVE, TRAIL, ageOf, cleanNext, doneAt, kindAt, live, moved, trail } from '../js/next.js';
import { fresh } from '../js/store.js';
import { PARTS as MARS } from '../js/mars.js';
import { PARTS as SEA } from '../js/sea.js';
import { PARTS as SPACE } from '../js/space.js';

const kid = age => { const P = fresh(0); P.age = age; P.skills = forAge(P.skills, age); P.skills.bridge.solved = 1; return P; };
const ROWS = Object.fromEntries([['wood', [1, 2, 3, 4]], ['lern', [6, 7, 8, 9]]].map(([p, n]) => [p, n.map(i => ({ id: 'b' + i, by: 'bridge', set: 'span' }))]));
const STATION = { space: [SPACE, ['bed', 'pond', 'well']], sea: [SEA, ['bed', 'pond', 'tower']], mars: [MARS, ['pond', 'well', 'tower']] }, WALL = GROUPS.wall;
const sitesAt = place => STATION[place] ? STATION[place][1].map(set => ({ id: `${place}-${set}`, set, place })) : SITES.filter(o => o.place === place);
/** Ein Kind löst n Aufgaben und bleibt dabei immer an einem Ort. `like` ist seine Lieblingsaufgabe. */
function stay(place, age, n, like) {
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647; // Fester Zufall, damit der Test immer gleich ausgeht.
  const P = kid(age), ways = (ROWS[place] || REGIONS.find(r => r.isle === place)?.obstacles || []).map(o => ({ set: WALL.includes(o.by) ? 'wall' : 'river', ...o, place, way: true })), sites = sitesAt(place), count = {}, built = new Set(); moved(P, place);
  // Die eigenen Spiele einer Insel zählen nicht mit: Sie kommen dazu und ersetzen keine der anderen Arten.
  for (let i = 0, common = 0; common < n; i++) {
    let c = ways.filter(o => !built.has(o.id)).slice(0, 2); if (ways.length && !c.length) { const b = ways[i % ways.length]; built.delete(b.id); c = [b]; }
    const beds = place === 'garden' ? Array.from({ length: 6 }, (_, k) => ({ id: 'd' + k, set: 'bed', by: 'garden', place })) : [], open = beds.filter(b => !built.has(b.id)); c.push(...open);
    if (place === 'play') for (const id of ['ask0', 'ask1']) if (asks(P, id)) c.push({ id, set: 'pal', place });
    for (const [id, [by, set]] of Object.entries(STATION[place]?.[0] || {})) c.push({ id, by, set, place }); for (const f of FRIENDS) if (f.place === place && hasWish(P, f)) c.push({ ...f, id: f.k, set: 'pal', pal: 1 });
    for (const o of c) kindAt(P, o, r); { const all = open.length ? sites : [...sites, ...beds], on = live(P, all); assert.ok([...on].filter(id => !ISLE.some(k => id.endsWith('-' + k))).length <= LIVE); c.push(...all.filter(o => on.has(o.id))); }
    const kinds = c.map(o => kindAt(P, o, r)), j = kinds.includes(like) ? kinds.indexOf(like) : i % c.length, o = c[j], k = kinds[j];
    P.skills[k] = (ISLE.includes(k) || common++, record)(P.skills[k], k, i % 7 === 6 ? 2 : 0, false, age); trail(P, k); doneAt(P, o.id); if (o.pal) helped(P, o.id); else if (place === 'play') P.asked[o.id] = total(P); else if (ways.includes(o) || o.id.match(/^d\d$/)) built.add(o.id); count[k] = (count[k] || 0) + 1;
  }
  return count;
}
const PLACES = ['wood', 'lern', 'garden', 'bay', 'snow', 'desert', 'jungle', 'dino', 'aussie', 'savanna', 'nepal', 'play', 'space', 'sea', 'mars'];
/** Was ein Ort mit seinen Hindernissen, Tieren, Teilen und Bauwerken überhaupt stellen kann. */
const offers = p => new Set([...sitesAt(p).map(o => o.set), 'pal', ...(REGIONS.some(r => r.isle === p) ? ['river', 'wall'] : []), ...(ROWS[p] ? ['span'] : []), ...(p === 'garden' ? ['bed'] : []), ...Object.values(STATION[p]?.[0] || {}).map(q => q[1])].flatMap(g => GROUPS[g]).filter(k => KINDS.includes(k)));
test('jeder Ort auf der Erde kann jede Art von Aufgabe stellen, die Stationen fast jede', () => { for (const p of PLACES) assert.ok(offers(p).size >= (STATION[p] ? KINDS.length - 1 : KINDS.length), `${p} ${KINDS.filter(k => !offers(p).has(k))}`); });
test('auf jeder Lieblingsinsel kommen alle Arten von Aufgaben regelmäßig vor', () => {
  for (const age of [5, 7, 9]) for (const p of PLACES) { const c = stay(p, age, 300); for (const k of offers(p)) if (!LATER[k] || age >= LATER[k].age) assert.ok(c[k] >= 3, `${p} ${age} ${k} ${c[k]}`); }
});
test('auch wer immer seine Lieblingsaufgabe antippt, übt die anderen', () => {
  for (const [p, like] of [['garden', 'garden'], ['bay', 'animals'], ['jungle', 'drum'], ['play', 'shapes']]) { const c = stay(p, 5, 300, like); assert.ok(c[like] < 165, `${p} ${c[like]}`); for (const k of KINDS) if (!LATER[k]) assert.ok(c[k] >= 3, `${p} ${k} ${c[k]}`); }
});
test('was zurückliegt, kommt eher dran als das, was das Kind schon kann', () => {
  const P = kid(7); P.trail = [...KINDS, ...KINDS]; for (const k of KINDS) P.skills[k].l = MAX[k]; P.skills.gate.l = 1; let n = 0;
  for (let i = 0; i < 60; i++) { P.jobs = {}; P.trail.sort(() => Math.random() - .5); if (kindAt(P, { id: 'x', place: 'snow', set: 'wall', way: true }) === 'gate') n++; } assert.ok(n > 22, String(n));
});
test('ein Zeichen bleibt stehen, bis die Aufgabe gelöst ist oder das Kind den Ort verlässt', () => {
  const P = kid(6), o = { id: 'n0', by: 'lift', set: 'river', place: 'snow', way: true }; moved(P, 'snow'); const k = kindAt(P, o); for (let i = 0; i < 50; i++) assert.equal(kindAt(P, o), k);
  moved(P, undefined); assert.equal(P.jobs.n0.k, k); moved(P, 'desert'); assert.equal(P.jobs.n0, undefined); kindAt(P, o); doneAt(P, 'n0'); assert.deepEqual(P.jobs, {});
});
test('nebeneinander stehen verschiedene Aufgaben', () => { for (let i = 0; i < 50; i++) { const P = kid(9), k = Array.from({ length: 5 }, (_, n) => kindAt(P, { id: 'n' + n, by: 'bridge', set: 'river', place: 'snow' })); assert.equal(new Set(k).size, 5); } });
test('die Zaubermaschine kommt erst ab 6 oder wenn das Kind sicher bis 10 zählt', () => {
  const some = P => { for (let i = 0; i < 300; i++) { P.jobs = {}; if (kindAt(P, { id: 'n1', by: 'magic', set: 'river', place: 'snow', way: true }) === 'magic') return true; } return false; };
  assert.ok(!some(kid(5)) && !some(kid(4)) && !some(kid(null)) && some(kid(6))); const P = kid(5); P.jobs.n1 = { k: 'magic', at: 'snow', n: 0 }; assert.notEqual(kindAt(P, { id: 'n1', by: 'magic', set: 'river', place: 'snow', way: true }), 'magic'); P.skills.steps.l = 4; assert.ok(some(P));
});
test('das Spiel beginnt mit einer Brücke, vorher ruft kein Bauwerk', () => {
  const P = kid(5), b0 = { id: 'b0', by: 'bridge', set: 'span', place: 'home', way: true }; P.skills.bridge.solved = 0; assert.equal(kindAt(P, b0), 'bridge'); assert.equal(live(P, sitesAt('garden')).size, 0);
});
test('jede Stelle stellt nur, was zu ihr passt, auch mit einem alten Spielstand', () => {
  for (const [set, kinds] of Object.entries(GROUPS)) if (set !== 'well') for (let i = 0; i < 60; i++) { const P = kid(9); P.jobs.x = { k: KINDS[i % KINDS.length], at: 'snow', n: 0 }; assert.ok(kinds.includes(kindAt(P, { id: 'x', set, place: 'snow' })), set); }
  const all = [...SITES, ...FRIENDS.map(f => ({ ...f, set: 'pal' })), ...Object.values(STATION).flatMap(s => Object.values(s[0]).map(([by, set]) => ({ by, set })))]; for (const o of all) assert.ok(GROUPS[o.set].includes(o.by), `${o.id || o.k} ${o.by}`);
});
test('ein Bauwerk ruft nur, wenn seine Aufgabe dran ist, und sonst steht es still', () => {
  const P = kid(9), sites = sitesAt('garden'), day = k => { P.jobs = {}; P.trail = KINDS.filter(q => q !== k); return live(P, sites); };
  assert.ok(day('water').has('garden-well')); assert.equal(P.jobs['garden-well'].k, 'water'); assert.ok(day('clock').has('garden-tower')); assert.equal(P.jobs['garden-tower'].k, 'clock');
  P.jobs = {}; P.trail = [...KINDS.filter(k => k !== 'water'), 'water']; const on = live(P, sites); assert.ok(!on.has('garden-well') && on.size > 0); assert.deepEqual([...live(P, sites)].sort(), [...on].sort());
  const young = kid(5); for (let i = 0; i < 30; i++) { young.jobs = {}; assert.ok(!live(young, sites).has('garden-well')); }
});
test('Stufen verschiedener Aufgaben lassen sich als Alter vergleichen', () => { for (const k of KINDS) { let a = 0; for (let l = 0; l <= MAX[k]; l++) { const b = ageOf(k, l); assert.ok(b >= a && b <= 12, `${k} ${l}`); a = b; } } });
test('kaputte Angaben im Spielstand fallen weg', () => {
  const f = { jobs: { a: { k: 'x', at: 'snow', n: 1 }, b: { k: 'gate', at: 'snow', n: 1 }, c: null }, made: { n0: 'nix', n1: 'drum' }, trail: ['gate', 7, ...Array(60).fill('drum')], at: 5, asked: { ask0: 3, ask1: 'x' } }; cleanNext(f);
  assert.deepEqual(f.jobs, { b: { k: 'gate', at: 'snow', n: 1 } }); assert.deepEqual(f.made, { n1: 'drum' }); assert.equal(f.trail.length, TRAIL); assert.equal(f.at, null); assert.deepEqual(f.asked, { ask0: 3 });
});
test('eigene Spiele einer Insel warten immer und ändern nicht, was anderswo dran ist', () => {
  const P = kid(5), sites = sitesAt('wood'), own = sites.filter(o => ISLE.includes(o.set)); assert.equal(own.length, 17); assert.equal(sitesAt('lern').filter(o => ISLE.includes(o.set)).length, 12); assert.deepEqual([...own, ...sitesAt('lern').filter(o => ISLE.includes(o.set))].map(o => o.set).sort(), [...ISLE].sort());
  const on = live(P, sites); for (const o of own) { assert.ok(on.has(o.id)); assert.equal(kindAt(P, o), o.by); assert.equal(P.jobs[o.id], undefined); } const before = [...P.trail]; for (const k of ISLE) trail(P, k); assert.deepEqual(P.trail, before);
  P.skills.bridge.solved = 0; assert.equal(live(P, sites).size, 0); for (const k of ISLE) assert.ok(!KINDS.includes(k)); for (const p of PLACES) if (p !== 'wood' && p !== 'lern') assert.ok(sitesAt(p).every(o => !ISLE.includes(o.by)));
});
