import test from 'node:test';
import assert from 'node:assert/strict';
import { LATER, MAX, forAge, record } from '../js/math.js';
import { FRIENDS, asks, hasWish, helped, total } from '../js/friends.js';
import { REGIONS } from '../js/lands.js';
import { KINDS, TRAIL, WAYS, ageOf, cleanNext, doneAt, kindAt, moved, trail } from '../js/next.js';
import { fresh } from '../js/store.js';

const kid = age => { const P = fresh(0); P.age = age; P.skills = forAge(P.skills, age); P.skills.bridge.solved = 1; return P; };
const WOOD = Array.from({ length: 8 }, (_, i) => ({ id: 'b' + (i + 1), by: 'bridge' })), STATION = { space: { panel: 'shapes', tower: 'stairs' }, sea: { door: 'gate', crane: 'lift' } };
/** Ein Kind löst n Aufgaben und bleibt dabei immer an einem Ort. `like` ist seine Lieblingsaufgabe. */
function stay(place, age, n, like) {
  const P = kid(age), ways = (place === 'wood' ? WOOD : REGIONS.find(r => r.isle === place)?.obstacles || []).map(o => ({ ...o, place, way: true })), count = {}, built = new Set(); moved(P, place);
  for (let i = 0; i < n; i++) {
    let c = ways.filter(o => !built.has(o.id)).slice(0, 2); if (ways.length && !c.length) { const b = ways[i % ways.length]; built.delete(b.id); c = [b]; }
    if (place === 'garden') { if (built.size >= 6) built.clear(); for (let k = 0; k < 6; k++) if (!built.has('d' + k)) c.push({ id: 'd' + k, by: 'garden', place }); }
    if (place === 'play') for (const id of ['ask0', 'ask1']) if (asks(P, id)) c.push({ id, place });
    for (const [id, by] of Object.entries(STATION[place] || {})) c.push({ id, by, place }); for (const f of FRIENDS) if (f.place === place && hasWish(P, f)) c.push({ ...f, id: f.k, pal: 1 });
    const kinds = c.map(o => kindAt(P, o)), j = kinds.includes(like) ? kinds.indexOf(like) : i % c.length, o = c[j], k = kinds[j];
    P.skills[k] = record(P.skills[k], k, i % 7 === 6 ? 2 : 0, false, age); trail(P, k); doneAt(P, o.id); if (o.pal) helped(P, o.id); else if (place === 'play') P.asked[o.id] = total(P); else if (!STATION[place]) built.add(o.id); count[k] = (count[k] || 0) + 1;
  }
  return count;
}
const PLACES = ['wood', 'garden', 'bay', 'snow', 'desert', 'jungle', 'play', 'space', 'sea'];
test('auf jeder Lieblingsinsel kommen alle Arten von Aufgaben regelmäßig vor', () => {
  for (const age of [5, 7, 9]) for (const p of PLACES) { const c = stay(p, age, 200); for (const k of KINDS) if (!LATER[k] || age >= LATER[k].age) assert.ok(c[k] >= 4, `${p} ${age} ${k} ${c[k]}`); }
});
test('auch wer immer seine Lieblingsaufgabe antippt, übt die anderen', () => {
  for (const [p, like] of [['garden', 'garden'], ['bay', 'animals'], ['jungle', 'drum'], ['play', 'shapes']]) { const c = stay(p, 5, 200, like); assert.ok(c[like] < 70, `${p} ${c[like]}`); for (const k of KINDS) if (!LATER[k]) assert.ok(c[k] >= 3, `${p} ${k} ${c[k]}`); }
});
test('was zurückliegt, kommt eher dran als das, was das Kind schon kann', () => {
  const P = kid(7); P.trail = [...KINDS, ...KINDS]; for (const k of KINDS) P.skills[k].l = MAX[k]; P.skills.gate.l = 1; let n = 0;
  for (let i = 0; i < 60; i++) { P.jobs = {}; P.trail.sort(() => Math.random() - .5); if (kindAt(P, { id: 'x', place: 'snow', way: true }) === 'gate') n++; } assert.ok(n > 20, String(n));
});
test('ein Zeichen bleibt stehen, bis die Aufgabe gelöst ist oder das Kind den Ort verlässt', () => {
  const P = kid(6), o = { id: 'n0', by: 'lift', place: 'snow', way: true }; moved(P, 'snow'); const k = kindAt(P, o); for (let i = 0; i < 50; i++) assert.equal(kindAt(P, o), k);
  moved(P, undefined); assert.equal(P.jobs.n0.k, k); moved(P, 'desert'); assert.equal(P.jobs.n0, undefined); kindAt(P, o); doneAt(P, 'n0'); assert.deepEqual(P.jobs, {});
});
test('nebeneinander stehen verschiedene Aufgaben', () => { for (let i = 0; i < 50; i++) { const P = kid(5), k = Array.from({ length: 6 }, (_, n) => kindAt(P, { id: 'd' + n, by: 'garden', place: 'garden' })); assert.equal(new Set(k).size, 6); } });
test('die Zaubermaschine kommt erst ab 6 oder wenn das Kind sicher bis 10 zählt', () => {
  const some = P => { for (let i = 0; i < 300; i++) { P.jobs = {}; if (kindAt(P, { id: 'n1', by: 'magic', place: 'snow', way: true }) === 'magic') return true; } return false; };
  assert.ok(!some(kid(5)) && !some(kid(4)) && !some(kid(null)) && some(kid(6))); const P = kid(5); P.jobs.n1 = { k: 'magic', at: 'snow', n: 0 }; assert.notEqual(kindAt(P, { id: 'n1', by: 'magic', place: 'snow', way: true }), 'magic'); P.skills.steps.l = 4; assert.ok(some(P));
});
test('das Spiel beginnt mit einer Brücke, und Wege stellen nie Säen oder Teilen', () => {
  const P = kid(5); P.skills.bridge.solved = 0; assert.equal(kindAt(P, { id: 'b0', by: 'bridge', place: 'home', way: true }), 'bridge'); P.skills.bridge.solved = 1;
  for (let i = 0; i < 300; i++) { P.jobs = {}; assert.ok(WAYS.includes(kindAt(P, { id: 'b0', by: 'bridge', place: 'home', way: true }))); } assert.ok(!WAYS.includes('garden') && !WAYS.includes('animals') && !WAYS.includes('market'));
});
test('Stufen verschiedener Aufgaben lassen sich als Alter vergleichen', () => { for (const k of KINDS) { let a = 0; for (let l = 0; l <= MAX[k]; l++) { const b = ageOf(k, l); assert.ok(b >= a && b <= 12, `${k} ${l}`); a = b; } } });
test('kaputte Angaben im Spielstand fallen weg', () => {
  const f = { jobs: { a: { k: 'x', at: 'snow', n: 1 }, b: { k: 'gate', at: 'snow', n: 1 }, c: null }, made: { n0: 'nix', n1: 'drum' }, trail: ['gate', 7, ...Array(60).fill('drum')], at: 5, asked: { ask0: 3, ask1: 'x' } }; cleanNext(f);
  assert.deepEqual(f.jobs, { b: { k: 'gate', at: 'snow', n: 1 } }); assert.deepEqual(f.made, { n1: 'drum' }); assert.equal(f.trail.length, TRAIL); assert.equal(f.at, null); assert.deepEqual(f.asked, { ask0: 3 });
});
