import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLE, MAX } from '../js/math.js';
import { FORM, MAKE, RIGHT, fits, folds, pearls, pourWay, shortest, suits, tip, ways } from '../js/isletasks.js';
import { cellAt, iso } from '../js/blocks.js';

const each = (kind, f) => { for (let l = 0; l <= MAX[kind]; l++) for (let i = 0; i < 1500; i++) f(MAKE[kind](l), l); }, sum = a => a.reduce((x, v) => x + v, 0);
test('jede Inselaufgabe hat eine Lösung, die der Prüfer annimmt', () => { assert.deepEqual(Object.keys(MAKE), ISLE); for (const k of ISLE) each(k, (t, l) => assert.ok(RIGHT[k](t, t.sol), `${k} ${l}`)); });
test('unter drei Karten stimmt genau eine, und alle sind verschieden', () => { for (const k of ['glance', 'birds', 'knock', 'more', 'views']) each(k, (t, l) => { assert.equal(t.choices.length, 3, `${k} ${l}`); assert.equal(new Set(t.choices.map(String)).size, 3); assert.equal(t.choices.filter(c => RIGHT[k](t, c)).length, 1, `${k} ${l} ${JSON.stringify(t)}`); }); });
test('Zahlen bleiben im Rahmen der Stufe', () => {
  const top = { glance: [3, 5, 6, 9, 19], birds: [4, 7, 9, 12, 15], knock: [3, 5, 7, 10, 11] }; for (const k in top) each(k, (t, l) => assert.ok(t.sol >= 1 && t.sol <= top[k][l], `${k} ${l} ${t.sol}`));
  each('birds', t => { let n = t.start; for (const d of t.steps) { n += d; assert.ok(n >= 1 && n <= 15); } }); each('more', t => { for (const a of [t.left, t.right]) assert.ok(a.every(v => v >= 1) && sum(a) <= 11); });
});
test('beim Sortieren passt jedes Ding in genau einen Korb, und kein Korb bleibt leer', () => each('sort', (t, l) => { for (const d of t.items) assert.equal(t.baskets.filter(b => fits(b, d)).length, 1, `${l}`); assert.equal(new Set(t.sol).size, t.baskets.length); assert.ok(!RIGHT.sort(t, t.sol.map(i => (i + 1) % t.baskets.length))); }));
test('im Bild des Würfelhauses ist kein Turm verdeckt, und falsche Farben oder Höhen zählen nicht', () => each('cubes', (t, l) => {
  for (let y = 0; y < t.d; y++) for (let x = 0; x < t.w; x++) { const n = t.h[y][x]; assert.ok(n <= t.top && (!y || n <= t.h[y - 1][x]) && (!x || n <= t.h[y][x - 1])); const [X, Y] = iso(x, y, n, t.w, t.d, 40); assert.deepEqual(cellAt(t.h, 40, X, Y), [x, y], `${l}`); }
  const a = t.sol.map(r => r.map(c => [...c])); a[0][0].pop(); assert.ok(!RIGHT.cubes(t, a)); const b = t.sol.map(r => r.map(c => c.map(() => 0))); assert.equal(RIGHT.cubes(t, b), t.cols < 2);
}));
test('Möhren: Es passt immer in die Kiste, und beim Prüfen stimmt die Vorgabe mal und mal nicht', () => {
  const top = [3, 6, 5, 9, 10], right = [0, 0]; for (const k of ['feed', 'check']) each(k, (t, l) => { assert.ok(t.n >= 1 && t.n <= top[l] && t.start >= 0 && t.start <= 10, `${k} ${l}`); if (k === 'feed') assert.ok(t.start < t.n); else right[+(t.start === t.n)]++; if (t.parts) assert.equal(sum(t.parts), t.n); });
  assert.ok(right.every(n => n > 1000), String(right));
});
test('Kartenpaare gehen auf, und halbe oder doppelte Antworten zählen nicht', () => each('memory', (t, l) => {
  assert.equal(t.cards.length, [6, 8, 12, 12, 16][l]); for (const c of t.cards) { const m = t.cards.filter(q => q.k === c.k); assert.equal(m.length, 2); if (l > 2) assert.notEqual(m[0].art, m[1].art); } assert.ok(!RIGHT.memory(t, t.sol.slice(1))); assert.ok(!RIGHT.memory(t, t.sol.map(() => t.sol[0])));
}));
test('auf beiden Scheiben ist genau ein Bild gleich, und die Bilder überdecken sich nicht', () => {
  const size = [.38, .34, .3, .27, .25]; each('pairs', (t, l) => { assert.equal(t.rounds.length, 3); for (const { a, b } of t.rounds) { assert.equal(a.length, l + 3); assert.equal(a.filter(q => b.some(o => o.k === q.k)).length, 1); for (const d of [a, b]) for (const q of d) { assert.ok(Math.hypot(q.x, q.y) + size[l] < 1); for (const o of d) if (o !== q) assert.ok(Math.hypot(q.x - o.x, q.y - o.y) > size[l] * 1.9); } } });
});
test('Kistenschiff: Die Ladung passt an Bord, Übertrag gibt es erst ab Stufe 4', () => each('cargo', (t, l) => {
  if (t.mode === 'fill') return assert.ok(t.start < t.goal && t.goal <= 67 && t.goal % 10 && (t.tens || t.goal < 20)); assert.equal(t.mode === 'join' ? t.a + t.b : t.a - t.b, t.goal); assert.ok(t.a > 0 && t.b > 0 && t.goal > 0 && t.b < 50);
  if (t.mode === 'join') assert.equal(t.a % 10 + t.b % 10 > 9, l === 3); else assert.ok(t.a % 10 < t.b % 10 && t.a < 60);
}));
test('große Zahlen und schriftliches Rechnen bleiben im Zahlenraum der Stufe', () => {
  const most = [99, 999, 9999, 999999, 999999]; each('place', (t, l) => { assert.ok(t.sol > 9 && t.sol <= most[l], `${l} ${t.sol}`); if (t.round) assert.ok(t.n !== t.sol && t.sol % t.round === 0 && Math.abs(t.n - t.sol) <= t.round / 2); });
  each('column', (t, l) => { assert.equal(t.op, l < 2 ? '+' : l === 2 ? '−' : l === 3 ? '·' : t.op); assert.ok(t.sol > 99 && t.sol <= (l > 3 ? 999999 : l > 2 ? 8991 : 999)); if (l < 2) assert.equal(String(t.a).split('').some((d, i) => +d + +String(t.b)[i] > 9), l === 1); });
});
test('Strandplan: Jedes Ding hat ein Feld, und ein vertauschtes zählt nur bei gleichen Dingen', () => each('plan', (t, l) => {
  assert.equal(t.plan.filter(k => k !== null).length, t.items.length); assert.equal(t.plan.length, t.w * t.h); const a = [...t.sol]; [a[0], a[1]] = [a[1], a[0]]; assert.equal(RIGHT.plan(t, a), t.items[0] === t.items[1], `${l}`); assert.ok(!RIGHT.plan(t, t.sol.map(() => t.sol[0])));
}));
test('Brettertreppe: lauter verschiedene Bretter, nie schon geordnet', () => each('order', (t, l) => { assert.equal(new Set(t.v).size, [3, 4, 5, 5, 6][l]); assert.ok(!RIGHT.order(t, t.v) && !RIGHT.order(t, [...t.sol].reverse())); assert.ok(Math.max(...t.v) <= (l > 3 ? 20 : 10)); }));
test('genau ein Frosch sitzt auf dem gesuchten Platz', () => each('rank', t => { assert.equal(Array.from({ length: t.n }, (_, i) => i).filter(i => RIGHT.rank(t, i)).length, 1); assert.ok(t.p >= 1 && t.p <= Math.min(9, t.n)); }));
test('Gleise: Am Maßband passt genau ein Stück, sonst führt das größte passende immer zum Ziel', () => each('track', (t, l) => {
  if (l < 2) { assert.equal(t.pieces.length, 3); assert.equal(new Set(t.pieces).size, 3); assert.equal(t.pieces.filter(v => RIGHT.track(t, [v])).length, 1); assert.ok(l ? t.from > 0 && t.from + t.n <= 10 && t.pieces.includes(t.from + t.n) : !t.from); return; }
  let left = t.n; const a = []; while (left > 0) { const v = Math.max(...t.pieces.filter(v => v <= left)); assert.ok(v > 0); a.push(v); left -= v; } assert.ok(RIGHT.track(t, a) && a.length < 9);
}));
test('Rundkurs: Die Lösung passt aufs Feld, und bei gleicher Länge zählt auch die Fläche', () => each('loop', (t, l) => {
  const [a, b] = t.sol, half = t.n / 2, all = Array.from({ length: half - 1 }, (_, i) => [i + 1, half - 1 - i]), good = all.filter(r => RIGHT.loop(t, r)); assert.ok(a <= half - 1 && b <= Math.floor(t.n / 4) && t.n <= 16); if (l < 2) assert.equal(good.length, all.length); else { assert.ok(good.length && good.length <= 2); if (t.area) assert.ok(good.every(([x, y]) => x * y === t.area)); else assert.equal(good[0][0] * good[0][1], Math.max(...all.map(([x, y]) => x * y))); }
}));
test('Weg zum Eisladen: Es gibt einen Weg, und auf der letzten Stufe zählt nur der kürzeste', () => each('route', (t, l) => {
  const best = shortest(t); assert.ok(best && best.length <= t.max && RIGHT.route(t, best)); if (l === 4) assert.equal(t.max, best.length); assert.ok(!RIGHT.route(t, best.slice(0, -1))); assert.ok(!t.holes.some(h => [t.start, t.goal, ...t.balls].some(p => p[0] === h[0] && p[1] === h[1])));
}));
test('Eisbecher: Reihenfolge zählt nach Karte, in Zahlen nur die Anzahl', () => each('scoop', (t, l) => { const back = [...t.sol].reverse(); assert.equal(RIGHT.scoop(t, back), l === 4 || String(back) === String(t.sol)); assert.ok(!RIGHT.scoop(t, t.sol.slice(1)) && t.n <= 7); if (l === 4) assert.ok(t.k > 0 && t.k < t.n); }));
test('Perlen nehmen: Wer beginnt, hat immer einen sicheren Zug, und damit gewinnt das Kind gegen jede Antwort', () => each('nim', t => { assert.ok(pearls(t.n, t.k) > 0); for (let x = 1; x <= t.k; x++) { let left = t.n; const a = []; for (;;) { const v = pearls(left, t.k); assert.ok(v > 0); a.push(v); left -= v; if (!left) break; const o = Math.min(x, left); a.push(o); left -= o; assert.ok(left > 0); } assert.ok(RIGHT.nim(t, a)); } }));
test('Zwei Würfel: erst mit allen Möglichkeiten fertig, und keine zählt doppelt', () => each('dice', t => { const w = ways(t); assert.ok(w.length >= 2 && w.length <= 6); assert.ok(!RIGHT.dice(t, w.slice(1)) && !RIGHT.dice(t, [...w.slice(1), w[1]])); }));
test('Dinge verwandeln: Von drei Karten passt genau eine, und keine doppelt', () => each('turn', (t, l) => { assert.equal(t.choices.length, 3); assert.equal(new Set(t.choices.map(c => JSON.stringify(Object.entries(c).sort()))).size, 3); assert.equal(t.choices.filter(c => RIGHT.turn(t, c)).length, 1, `${l} ${JSON.stringify(t)}`); assert.equal(t.m.length, [1, 1, 2, 1, 2][l]); assert.equal(t.m.filter(m => !m).length, l > 2 ? 1 : 0); }));
test('Formen fangen: Es gibt immer passende und andere Formen, und jede zählt', () => each('corners', t => { const n = t.list.filter(f => suits(t.want, f.k)).length; assert.ok(n > 1 && n < t.list.length && t.list.length <= 9 && t.list.every(f => FORM[f.k])); assert.ok(!RIGHT.corners(t, t.sol.slice(1)) && !RIGHT.corners(t, t.list.map((_, i) => i))); }));
test('Falten: Alle Faltlinien stehen zur Wahl, dazu immer falsche', () => each('fold', (t, l) => { const all = Array.from({ length: 180 }, (_, w) => w).filter(w => folds(t.p, w)); assert.deepEqual(t.sol, all); assert.ok(l === 4 ? [5, 6].includes(t.sol.length) : t.sol.length === l + 1); assert.ok(t.w.length > t.sol.length && !RIGHT.fold(t, t.w)); }));
test('Krug und Waage: Das größte passende Stück führt immer zum Ziel', () => { for (const k of ['jug', 'weigh']) each(k, t => { let left = t.n; const a = []; while (left > 0) { const v = Math.max(...t.pieces.filter(v => v <= left)); assert.ok(v > 0); a.push(v); left -= v; } assert.ok(RIGHT[k](t, a) && a.length < 9); assert.ok(!RIGHT[k](t, a.slice(1))); if (t.sacks) assert.equal(sum(t.sacks), t.n); }); });
test('Umfüllen: Mit jeder Stufe braucht es mehr Handgriffe, und von jedem Stand aus geht es weiter', () => each('pour', (t, l) => { assert.equal(t.sol.length, 2 * l + 2); let s = [0, 0]; for (const k of ['fa', 'ab', 'ea', 'ba', 'fb', 'eb']) { s = tip(t, s, k); assert.ok(s[0] >= 0 && s[0] <= t.a && s[1] >= 0 && s[1] <= t.b && pourWay(t, s)); } }));
