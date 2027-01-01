import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES, MAX, rounds, forAge, animals, bridge, garden, gardenArea, gardenOk, seedsLeft, sown, giveUp, newSkill, gate, drum, flipX, flipY, lift, magic, morph, olderLevel, sameTile, wings, oldBridge, record, startLevel, steps, subset, fillRows, stairs, deadEnd } from '../js/math.js';
const each = (kind, f) => { for (let l = 0; l <= MAX[kind]; l++) for (let i = 0; i < 2000; i++) f(l); };

test('jede Brücke ist lösbar und nie schon fertig', () => each('bridge', l => {
  const b = bridge(l), done = b.fixed.reduce((a, c) => a + c, 0);
  assert.ok(done < b.gap); assert.ok(b.rods.every(v => Number.isInteger(v) && v > 0), JSON.stringify(b));
  assert.ok(subset(b.rods, b.gap - done), `${l} ${JSON.stringify(b)}`);
}));
test('erste Brücke hat nur einen Stab', () => { for (let i = 0; i < 100; i++) assert.equal(bridge(0).rods.length, 1); });
test('jedes Beet ist lösbar, und wo es um gleiche Reihen geht, reicht eine Reihe nicht', () => each('garden', l => {
  const g = garden(l); let n = 0;
  for (let a = 1; a <= g.rows; a++) for (let b = 1; b <= g.cols; b++) if (gardenOk(g, a, b)) n++;
  assert.ok(n > 0, JSON.stringify(g));
  if (g.count) { assert.ok(l < 4 && n === 1, JSON.stringify(g)); } else assert.ok(l > 3 && (g.n > g.cols || g.fixed), `${l} ${JSON.stringify(g)}`);
}));
test('auf kleinen Bildschirmen bleibt das Beet lösbar und klein genug', () => { for (const fit of [{ rows: 6, cols: 7 }, { rows: 3, cols: 12 }, { rows: 12, cols: 8 }]) for (let l = 7; l <= MAX.garden; l++) for (let i = 0; i < 1000; i++) { const g = garden(l, Math.random, fit); assert.ok(g.rows <= Math.max(6, fit.rows) && g.cols <= Math.max(6, fit.cols)); let ok = false; for (let a = 1; a <= g.rows; a++) for (let b = 1; b <= g.cols; b++) ok ||= gardenOk(g, a, b); assert.ok(ok, JSON.stringify(g)); } });
test('Kirschen gehen auf, der Rest ist kleiner als die Zahl der Tiere', () => each('animals', l => {
  const a = animals(l); assert.equal(a.k * a.q + a.rest, a.n); assert.ok(a.rest < a.k);
  if (a.portion) { assert.ok(a.choices.includes(1) && a.choices.length > 1); let q = a.q, n = 0; while (q) { q -= a.choices.findLast(v => v <= q); n++; } assert.equal(n, rounds(a.q)); assert.ok(n <= 5); }
}));
test('die Zahlenräume der Brücken wachsen langsam: 5, 10, 20, 100, 1000', () => {
  const top = [3, 5, 5, 5, 10, 10, 10, 20, 20, 50, 100, 100, 100, 1000, 1000, 10, 100]; assert.equal(top.length, MAX.bridge + 1);
  each('bridge', l => { const b = bridge(l); assert.ok(b.gap <= top[l], `${l} ${b.gap}`); if ([2, 5, 9].includes(l)) assert.ok(!b.rods.includes(b.gap), `${l} ${JSON.stringify(b)}`); });
});
test('die Stufe steigt erst nach mehreren Aufgaben ohne Fehlversuch und sinkt bei Mühe', () => {
  const run = (n, age) => { let s = newSkill(); for (let i = 0; i < n; i++) s = record(s, 'bridge', 0, false, age); return s.l; };
  assert.deepEqual([3, 4, 15, 16, 27, 28].map(n => run(n, 5)), [0, 1, 3, 4, 6, 7]); assert.deepEqual([2, 3].map(n => run(n, 9)), [0, 1]); assert.equal(run(4, null), 1);
  let s = { ...newSkill(), l: 3, streak: 3 }; s = record(s, 'bridge', 1); assert.deepEqual([s.l, s.streak], [3, 2]); s = record(s, 'bridge', 2); assert.deepEqual([s.l, s.streak], [2, 0]);
});
test('alte Brückenstufen werden übertragen, bis 6 Jahre beginnt es im Zahlenraum 5', () => {
  assert.equal(oldBridge(6, 5), 0); assert.equal(oldBridge(6, 9), 12); assert.equal(oldBridge(8, null), 14); assert.ok(oldBridge(8, 6) <= 3);
});
test('wer nur der gezeigten Lösung folgt, steigt nicht auf', () => {
  let s = newSkill(); for (let i = 0; i < 10; i++) s = record(s, 'bridge', 0, true); assert.equal(s.l, 0); assert.equal(s.clean, 0); assert.equal(s.solved, 10);
});
test('Abbruch nach Fehlversuchen macht es leichter, auch an einem neuen Ort', () => {
  const k = { bridge: { ...newSkill(), l: 14, solved: 9 }, garden: newSkill(), animals: newSkill() };
  k.garden = giveUp({ ...k.garden, l: startLevel(k, 'garden') }); assert.equal(startLevel(k, 'garden'), 9); assert.equal(giveUp(newSkill()).l, 0);
});
test('neue Orte starten nach dem Können', () => {
  const k = { bridge: newSkill(), garden: newSkill(), animals: newSkill() };
  assert.equal(startLevel(k, 'garden'), 0); k.bridge = { l: 14, streak: 0, solved: 5, clean: 5 }; assert.equal(startLevel(k, 'garden'), 10); assert.equal(startLevel(k, 'garden', 5), 0);
});
test('ein neues Alter ändert keine Stufe, die das Kind schon erreicht hat', () => {
  const s = { bridge: { ...newSkill(), l: 9, streak: 2, solved: 30 }, garden: { ...newSkill(), l: 2, quit: 1 }, animals: newSkill() }, t = forAge(s, 6); assert.deepEqual(t.bridge, s.bridge); assert.deepEqual(t.garden, s.garden); assert.equal(t.animals.l, 1);
});
test('das Alter setzt gültige Startstufen, die nie fallen', () => {
  let last = { bridge: 0, garden: 0, animals: 0 }; const base = { bridge: newSkill(), garden: newSkill(), animals: newSkill() };
  for (const a of AGES) { const s = forAge(base, a); for (const k in s) { assert.ok(s[k].l >= last[k] && s[k].l <= MAX[k], `${a} ${k}`); last[k] = s[k].l; } }
  assert.equal(forAge(base, 5).garden.l, 0); assert.equal(startLevel(forAge(base, 9), 'garden'), forAge(base, 9).garden.l);
});
test('Hüpfsteine: jede Lücke hat genau einen passenden Stein, der Zahlenraum wächst langsam', () => {
  const top = [5, 5, 10, 10, 10, 20, 20, 20, 100, 100, 100, 1000]; assert.equal(top.length, MAX.steps + 1);
  each('steps', l => { const s = steps(l), j = JSON.stringify(s); assert.ok(s.seq.every(v => v > 0 && v <= top[l]), `${l} ${j}`); assert.ok(s.choices.every(v => v > 0 && v <= top[l]), `${l} ${j}`); assert.ok(!s.missing.includes(0)); assert.ok(s.choices.length > s.missing.length, `${l} ${j}`); assert.equal(new Set(s.choices).size, s.choices.length); for (const i of s.missing) assert.ok(s.choices.includes(s.seq[i])); });
});
test('Waage: immer lösbar, nie schon im Gleichgewicht, der Zahlenraum wächst langsam', () => {
  const top = [3, 5, 5, 5, 10, 10, 10, 20, 20, 20, 100, 100, 100, 100, 100, 1000, 100, 100], sum = a => a.reduce((x, v) => x + v, 0); assert.equal(top.length, MAX.gate + 1);
  each('gate', l => { const g = gate(l), n = sum(g.left), j = JSON.stringify(g); assert.ok(n <= top[l], `${l} ${j}`); assert.ok([...g.left, ...g.fixed, ...g.choices].every(v => Number.isInteger(v) && v > 0), `${l} ${j}`); assert.equal(g.boxes, { 9: 1, 13: 1, 14: 2, 17: 1 }[l] || 0); assert.equal(sum(g.fixed) + g.need * (g.boxes || 1), n, `${l} ${j}`); assert.ok(g.need > 0 && g.choices.includes(g.need), `${l} ${j}`); assert.ok(g.choices.length > 1, `${l} ${j}`); });
});
test('Zugbrücke: der eigene Korb kann das andere Ufer immer genau erreichen', () => {
  const top = [5, 5, 5, 10, 10, 10, 20, 20, 100, 100, 100, 1000, 100]; assert.equal(top.length, MAX.lift + 1);
  each('lift', l => { const t = lift(l), j = `${l} ${JSON.stringify(t)}`; assert.ok(t.diff !== 0 && t.need === t.far + t.diff && t.far >= 1 && t.need >= 1 && t.far <= top[l] && t.need <= top[l], j); assert.equal(t.need % t.units.at(-1), 0, j); assert.ok(!t.dots || Math.abs(t.diff) <= 4, j); });
});
test('Zaubermaschine: kein Stein passt ohne Maschine, genau einer passt danach', () => {
  const top = [5, 5, 10, 10, 20, 20, 20, 20, 100, 100, 100, 100, 100, 100, 100, 100, 1000, 100000]; assert.equal(top.length, MAX.magic + 1); assert.equal(morph([['/', 2], ['/', 2]], 12), 3); assert.equal(morph([['*', 2], ['-', 3]], 5), 7);
  each('magic', l => { const t = magic(l), j = `${l} ${JSON.stringify(t)}`, need = t.seq[t.missing[0]], all = [...t.seq, ...t.choices, ...t.choices.map(v => morph(t.rules, v))]; assert.ok(all.every(v => Number.isInteger(v) && v > 0 && v <= top[l]), j); assert.ok(!t.choices.includes(need), j); assert.equal(t.choices.filter(v => morph(t.rules, v) === need).length, 1, j); assert.equal(new Set(t.choices).size, t.choices.length); assert.ok(t.choices.length >= (l ? 3 : 2), j); });
});
test('geheime Regel: drei Beispiele legen sie eindeutig fest und verraten die Lösung nicht', () => {
  const list = []; for (let n = 1; n <= 30; n++) for (const op of '+-*/') list.push([op, n]);
  each('magic', l => { const t = magic(l), j = `${l} ${JSON.stringify(t)}`; assert.equal(!!t.pairs, l === 12 || l === 15, j); if (!t.pairs) return; assert.equal(t.rules.length, 1); assert.equal(t.pairs.length, 3); for (const [a, b] of t.pairs) { assert.equal(morph(t.rules, a), b, j); assert.ok(!t.choices.includes(a) && b !== t.seq[t.missing[0]], j); }
    const fit = list.filter(q => t.pairs.every(([a, b]) => morph([q], a) === b)); assert.equal(new Set(fit.map(q => morph([q], t.raw))).size, 1, j); });
});
test('alte Stufen von Waage und Zaubermaschine führen zu denselben Aufgaben', () => {
  assert.deepEqual([0, 6, 7, 8, 9, 10, 11].map(olderLevel.magic), [0, 6, 8, 9, 13, 14, 16]); assert.deepEqual([0, 8, 9, 10, 11, 12].map(olderLevel.gate), [0, 8, 10, 11, 12, 15]);
});
test('Schmetterling: das Bild ist wirklich gespiegelt, jedes leere Feld hat eine passende Kachel', () => {
  each('wings', l => {
    const t = wings(l), at = (i, j) => t.cells[i * t.cols + j], left = [...t.choices]; for (let i = 0; i < t.rows; i++) for (let j = 0; j < t.cols; j++) { if (t.axis !== 'y') assert.ok(sameTile(at(i, j), flipX(at(i, t.cols - 1 - j)))); if (t.axis !== 'x') assert.ok(sameTile(at(i, j), flipY(at(t.rows - 1 - i, j)))); }
    for (const b of t.blanks) { const k = left.findIndex(c => sameTile(c, t.cells[b])); assert.ok(k >= 0, `${l}`); left.splice(k, 1); } for (const c of left) assert.ok(!t.blanks.some(b => sameTile(t.cells[b], c)), `${l}`);
  });
});
test('Trommel: der Zahlenraum wächst langsam, die richtige Karte ist genau einmal dabei', () => {
  const top = [3, 5, 5, 8, 10, 9, 16, 25, 36, 56]; assert.equal(top.length, MAX.drum + 1);
  each('drum', l => { const t = drum(l), n = t.a * t.b; assert.ok(n >= 1 && n <= top[l], `${l} ${n}`); if (t.cards) { assert.equal(t.cards.length, 4); assert.equal(new Set(t.cards).size, 4); assert.ok(t.cards.includes(n)); } else assert.ok(t.max > n); });
});
test('Treppe: jede Stufe ist gleich viel kürzer, die Blöcke gehen genau auf, der Zahlenraum wächst langsam', () => {
  const top = [3, 5, 5, 5, 5, 10, 10, 20, 20, 45, 100, 100], split = [4, 6, 8, 10, 11]; assert.equal(top.length, MAX.stairs + 1);
  each('stairs', l => {
    const t = stairs(l), j = `${l} ${JSON.stringify(t)}`, d = t.rows[0] - t.rows[1], need = t.open.map(i => t.rows[i]); assert.ok(t.rows[0] <= top[l], j); assert.ok(t.rows.every((v, i) => v > 0 && (!i || t.rows[i - 1] - v === d)), j);
    assert.ok(t.open.length && t.open.length < t.rows.length, j); assert.ok(t.choices.every(v => Number.isInteger(v) && v > 0 && v <= t.rows[0]), j); assert.ok(t.choices.length > need.length, j);
    const plan = fillRows(need, t.choices); assert.ok(plan, j); plan.forEach((p, k) => assert.equal(p.reduce((a, i) => a + t.choices[i], 0), need[k], j)); if (split.includes(l)) assert.ok(!t.choices.includes(need[0]) && plan[0].length > 1, j);
  });
  assert.equal(fillRows([5], [2, 4]), null); assert.deepEqual(fillRows([5, 2], [2, 3, 5]).map(p => p.map(i => [2, 3, 5][i])), [[5], [2]]);
});
test('Treppe: kein angenommener Block führt in eine Sackgasse', () => {
  assert.ok(deadEnd({ rows: [5, 4, 3, 2, 1], open: [0, 1], choices: [5, 4, 2, 1] })); assert.ok(!deadEnd({ rows: [5, 4, 3, 2, 1], open: [0, 1], choices: [5, 4, 3] }));
  each('stairs', l => { const t = stairs(l); assert.ok(!deadEnd(t), JSON.stringify(t)); });
});
test('Garten: erst zählen, dann Reihen, der Zahlenraum wächst langsam', () => {
  const top = [3, 5, 10, 20, 10, 12, 16, 25, 48, 90, 90, 144]; assert.equal(top.length, MAX.garden + 1);
  each('garden', l => { const g = garden(l); assert.ok(g.n > 0 && g.n <= top[l], `${l} ${g.n}`); assert.equal(!!g.count, l < 4); assert.equal(g.live, l < 7); });
  assert.equal(gardenArea({ count: true, cols: 5 }, 2, 2), 7); assert.equal(gardenArea({ cols: 5 }, 2, 2), 4); assert.equal(gardenArea({ count: true, cols: 5 }, 0, 0), 0);
});
test('jeder Samen im Beet fehlt im Sack', () => {
  for (let n = 1; n <= 12; n++) { for (let k = 0; k <= n; k++) assert.equal(seedsLeft(n, k) + k, n); assert.equal(seedsLeft(n, n + 3), 0); let last = n; for (let t = 0; t <= .65; t += .01) { const left = seedsLeft(n, sown(n, t)); assert.ok(left <= last); last = left; } assert.equal(last, 0); assert.equal(seedsLeft(n, sown(n, 0)), n); }
});
