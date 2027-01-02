// Aufgaben und Schwierigkeit. Reine Funktionen ohne Bild und Ton, damit sie testbar bleiben.
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const MAX = { bridge: 16, garden: 11, animals: 6, steps: 11, gate: 17, lift: 12, magic: 17, wings: 9, drum: 9, stairs: 11, pattern: 7, shapes: 7, market: 9, water: 9, dive: 9, clock: 8, chart: 7, luck: 6, sort: 4, glance: 4, birds: 4, knock: 4, more: 4, cubes: 4, views: 4, feed: 4, check: 4, memory: 4, pairs: 4, cargo: 4, place: 4, column: 4, plan: 4, order: 4, rank: 4, track: 4, loop: 4, route: 4, scoop: 4, nim: 4, dice: 4, turn: 4, corners: 4, fold: 4, jug: 4, weigh: 4, pour: 4 };
/** Eigene Spiele von Wald-, Igel-, Strand-, Eis-, Spiegel-, Bau-, Kisten-, Bahn-, Kraken- und Wasserinsel, siehe js/isletasks.js. */
export const ISLE = ['sort', 'glance', 'birds', 'knock', 'more', 'cubes', 'views', 'feed', 'check', 'memory', 'pairs', 'cargo', 'place', 'column', 'plan', 'order', 'rank', 'track', 'loop', 'route', 'scoop', 'nim', 'dice', 'turn', 'corners', 'fold', 'jug', 'weigh', 'pour'];

/** Findet Stäbe, deren Summe genau `goal` ergibt, oder null. */
export function subset(rods, goal) {
  let best = null;
  const go = (i, sum, used) => {
    if (sum === goal) { if (!best || used.length < best.length) best = used; return; }
    if (i >= rods.length || sum > goal) return;
    go(i + 1, sum + rods[i], [...used, i]);
    go(i + 1, sum, used);
  };
  go(0, 0, []);
  return best;
}

/** Brücke: eine Lücke `gap`, feste Stäbe `fixed`, Auswahl `rods`.
 * Kommastufen rechnen bei jeder Art in ganzen Zehnteln oder Hundertsteln, `unit` sagt, wie viele davon ein Ganzes sind. */
export function bridge(level, r = Math.random) {
  let gap, fixed = [], need, extra = [];
  const near = (v, ds, step = 1) => ds.map(d => v + d * step).filter(x => x > 0);
  switch (level) {
    // Zahlenraum 5
    case 0: gap = int(r, 2, 3); need = [gap]; break;
    case 1: gap = int(r, 3, 5); need = [gap]; extra = near(gap, [-1, 1]); break;
    case 2: { gap = int(r, 3, 5); const a = int(r, 1, gap - 1); need = [a, gap - a]; extra = [int(r, 1, gap - 1)]; break; }
    case 3: { gap = int(r, 3, 5); const a = int(r, 1, gap - 1); fixed = [a]; need = [gap - a]; extra = near(gap - a, [-1, 1]); break; }
    // Zahlenraum 10
    case 4: gap = int(r, 6, 10); need = [gap]; extra = near(gap, [-1, -2]); break;
    case 5: { gap = int(r, 6, 10); const a = int(r, 1, gap - 1); need = [a, gap - a]; extra = [int(r, 1, 5)]; break; }
    case 6: { gap = int(r, 6, 10); const a = int(r, 2, gap - 2); fixed = [a]; need = [gap - a]; extra = near(gap - a, [-1, 1, 2]); break; }
    // Zahlenraum 20
    case 7: gap = int(r, 11, 19); fixed = [10]; need = [gap - 10]; extra = near(gap - 10, [-1, 1]); break;
    case 8: { gap = int(r, 12, 20); const a = int(r, 4, 8), rest = gap - a, b = int(r, Math.max(2, rest - 10), Math.min(10, rest - 2)); fixed = [a]; need = [b, rest - b]; extra = near(b, [1, -1]); break; }
    // Zahlenraum 100
    case 9: { gap = 10 * int(r, 3, 5); const a = 10 * int(r, 1, gap / 10 - 1); need = [a, gap - a]; extra = [10 * int(r, 1, gap / 10 - 1)]; break; }
    case 10: { gap = 10 * int(r, 4, 10); const a = 10 * int(r, 1, gap / 10 - 2), b = gap - a; const c = b > 20 ? 10 * int(r, 1, b / 10 - 1) : 0; need = c ? [a, c, b - c] : [a, b]; extra = [pick(r, [15, 25, 35])]; break; }
    case 11: { const a = 10 * int(r, 2, 9), b = int(r, 2, 9); gap = a + b; need = [a, b]; extra = [b + pick(r, [-1, 1]), a - 10]; break; }
    case 12: { gap = int(r, 40, 100); const a = int(r, Math.ceil(gap * .3), Math.floor(gap * .7)); fixed = [a]; need = [gap - a]; extra = near(gap - a, [10, -10, 1]); break; }
    // Zahlenraum 1000
    case 13: { gap = 50 * int(r, 6, 20); const a = 50 * int(r, 2, gap / 50 - 3), b = gap - a, c = 50 * int(r, 1, b / 50 - 1); need = [a, c, b - c]; extra = [50 * int(r, 1, 6) + 25]; break; }
    case 14: { gap = int(r, 200, 1000); const a = int(r, Math.ceil(gap * .3), Math.floor(gap * .7)); fixed = [a]; need = [gap - a]; extra = near(gap - a, [10, -10, 100]); break; }
    // Zehntel
    case 15: { gap = pick(r, [10, 10, int(r, 6, 9)]); const a = int(r, 2, gap - 2); fixed = [a]; need = [gap - a]; extra = near(gap - a, [-1, 1, 2]); break; }
    default: { gap = int(r, 21, 100); const a = int(r, Math.ceil(gap * .3), Math.floor(gap * .7)); fixed = [a]; need = [gap - a]; extra = near(gap - a, [10, -10, 1]); }
  }
  extra = [...new Set(extra)].filter(x => !need.includes(x));
  return { gap, fixed, rods: shuffle(r, [...need, ...extra]), ticks: gap <= 20, label: level >= 3, ...(level > 14 && { unit: 10 }) };
}

/** Garten: `n` Samen, das Beet darf höchstens `rows` × `cols` groß sein. `fit` sagt, wie viele Felder in guter Größe auf den Bildschirm passen. */
export function garden(level, r = Math.random, fit = { rows: 12, cols: 12 }) {
  const make = (rows, cols, live, a, b) => ({ rows, cols, live, n: a * b, fixed: 0 }), most = (n, k) => Math.min(n, Math.max(6, fit[k])), R = most(12, 'rows'), C = most(12, 'cols');
  // Zählbeete: Blume für Blume in Reihen zu fünf, die letzte Reihe darf kürzer sein.
  const count = (rows, n) => ({ rows, cols: 5, live: true, n, fixed: 0, count: true });
  switch (level) {
    case 0: return count(1, int(r, 1, 3));
    case 1: return count(1, int(r, 2, 5));
    case 2: return count(2, int(r, 4, 10));
    case 3: return count(4, int(r, 11, 20));
    case 4: return { ...make(2, 5, true, 2, int(r, 1, 5)), fixed: 2 };
    case 5: return make(3, 5, true, ...pick(r, [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4]]));
    case 6: return make(4, 5, true, ...pick(r, [[2, 4], [2, 5], [3, 3], [3, 4], [3, 5], [4, 4]]));
    case 7: return make(5, 6, false, ...pick(r, [[2, 4], [3, 3], [2, 5], [3, 4], [3, 5], [4, 4], [4, 5], [5, 5]]));
    case 8: { const a = int(r, 2, 6), b = int(r, a === 2 ? 5 : 3, Math.min(8, C)); return make(6, Math.min(8, C), false, a, b); }
    case 9: return make(Math.min(10, R), Math.min(10, C), false, int(r, 3, Math.min(9, R)), int(r, 4, Math.min(10, C)));
    case 10: { const a = int(r, 3, Math.min(9, R)); return { ...make(a, Math.min(10, C), false, a, int(r, 3, Math.min(10, C))), fixed: a }; }
    default: return make(R, C, false, int(r, 4, R), int(r, 6, C));
  }
}
/** So viele Felder hat ein Beet bis Reihe `a` und Spalte `b`. Im Zählbeet ist das die Stelle der letzten Blume, sonst die Ecke eines Rechtecks. */
export const gardenArea = (g, a, b) => !(a * b) ? 0 : g.count ? (a - 1) * g.cols + b : a * b;
export const gardenOk = (g, a, b) => gardenArea(g, a, b) === g.n && a <= g.rows && b <= g.cols && (!g.fixed || a === g.fixed);
/** Wie viele Samen nach `time` Sekunden schon im Beet liegen, und wie viele dann noch im Sack sind. */
export const sown = (area, time) => Math.max(0, Math.min(area, Math.ceil(time * area * 2)));
export const seedsLeft = (n, out) => Math.max(0, n - out);

/** Tiere: `n` Kirschen gerecht an `k` Tiere. Ab Stufe 3 verteilt das Kind Runde für Runde eine Handvoll an jedes Tier, `choices` sind die Größen. */
export function animals(level, r = Math.random) {
  if (level <= 2) {
    const [k, q] = level === 0 ? [2, int(r, 1, 2)] : level === 1 ? pick(r, [[2, 3], [2, 4], [3, 1], [3, 2]]) : pick(r, [[3, 2], [3, 3], [3, 4], [4, 2], [4, 3]]);
    return { k, n: k * q, q, rest: 0, portion: false, choices: [] };
  }
  const k = level === 3 ? int(r, 2, 5) : int(r, 3, 9);
  const q = level === 3 ? int(r, 2, 5) : level < 6 ? int(r, 3, 10) : int(r, 11, 25);
  const rest = level >= 5 ? int(r, 1, k - 1) : 0;
  return { k, n: k * q + rest, q, rest, portion: true, choices: HANDS.filter(v => v <= q) };
}
/** So viele Kirschen passen in eine Handvoll. */
export const HANDS = [1, 2, 5, 10];
/** So wenige Runden reichen, damit jedes Tier `q` Kirschen bekommt. */
export const rounds = q => [...HANDS].reverse().reduce((n, v) => { const k = Math.floor(q / v); q -= k * v; return n + k; }, 0);

/** Hüpfsteine: eine Zahlenreihe `seq` mit Lücken an den Stellen `missing`, dazu `choices` zum Einsetzen. */
export function steps(level, r = Math.random) {
  const top = [5, 5, 10, 10, 10, 20, 20, 20, 100, 100, 100, 1000][level]; let a = 1, d = 1, gaps = 1, extra = 2, late = 1;
  switch (level) {
    case 0: late = 3; extra = 1; break;
    case 1: break;
    case 2: a = int(r, 2, 6); break;
    case 3: a = int(r, 5, 10); d = -1; break;
    case 4: a = int(r, 1, 2); d = 2; break;
    case 5: a = int(r, 8, 16); gaps = 2; break;
    case 6: a = int(r, 2, 12); d = 2; break;
    case 7: a = int(r, 1, 4); d = int(r, 3, 4); break;
    case 8: a = 10 * int(r, 1, 6); d = 10; gaps = 2; break;
    case 9: a = 5 * int(r, 1, 16); d = 5; gaps = 2; break;
    case 10: d = pick(r, [3, 4, 6, 7, 8, 9]); if (r() < .4) { a = int(r, 45, 100); d = -d; } else a = int(r, 5, 40); gaps = 2; break;
    default: d = pick(r, [25, 50, 100, 110]); a = d * int(r, 1, 5); gaps = 2;
  }
  const seq = Array.from({ length: 5 }, (_, i) => a + i * d), missing = shuffle(r, [1, 2, 3, 4].filter(i => i >= late)).slice(0, gaps).sort(), need = missing.map(i => seq[i]);
  const near = need.flatMap(v => [v - 1, v + 1, v + d, v - d, v + 10]), wrong = [...new Set(near)].filter(v => v > 0 && v <= top && !need.includes(v));
  // Zahlen, die schon als Stein daliegen, sind die leichteren falschen Steine und kommen zuletzt.
  const rest = shuffle(r, wrong).sort((x, y) => seq.includes(x) - seq.includes(y));
  return { seq, missing, choices: shuffle(r, [...need, ...rest.slice(0, extra)]), dots: level <= 3 };
}

/** Waage am Felsentor: rechts kommt zu `fixed` dazu, was links in `left` liegt. Mit `boxes` stehen rechts schon ein oder zwei gleiche Geheimnis-Kisten, und gesucht ist das Gewicht `need` einer Kiste. */
export function gate(level, r = Math.random) {
  const split = (n, max = n - 1) => { const a = int(r, Math.max(1, n - max), Math.min(max, n - 1)); return [a, n - a]; };
  let n, left, fixed = [], ds = [-1, 1], boxes = 0;
  switch (level) {
    case 0: n = int(r, 1, 3); left = [n]; ds = [n === 3 ? -1 : 1]; break;
    case 1: n = int(r, 2, 5); left = [n]; ds = [-1, n === 5 ? -2 : 1]; break;
    case 2: n = int(r, 2, 5); left = split(n); ds = [-1, n === 5 ? -2 : 1]; break;
    case 3: n = int(r, 3, 5); left = [n]; fixed = [int(r, 1, n - 1)]; break;
    case 4: n = int(r, 6, 10); left = split(n); ds = [-1, n === 10 ? -2 : 1]; break;
    case 5: n = int(r, 6, 10); left = [n]; fixed = [int(r, 2, n - 1)]; break;
    case 6: n = int(r, 6, 10); left = split(n); fixed = [int(r, 1, n - 1)]; break;
    case 7: n = int(r, 11, 20); left = split(n, 10); break;
    case 8: n = int(r, 11, 20); left = split(n, 10); fixed = [int(r, 2, 10)]; ds = [-1, 1, 2]; break;
    case 9: n = int(r, 8, 20); left = [n]; fixed = [int(r, 2, n - 3)]; boxes = 1; ds = [-1, 1, 2]; break;
    case 10: { n = 10 * int(r, 4, 10); left = split(n / 10).map(v => v * 10); fixed = [10 * int(r, 1, n / 10 - 1)]; ds = [-10, 10, 20]; break; }
    case 11: n = int(r, 30, 100); left = split(n, n - 10); ds = [-10, 10, 1]; break;
    case 12: n = int(r, 30, 100); left = split(n, n - 10); fixed = [int(r, 10, n - 10)]; ds = [-10, 10, 1]; break;
    case 13: n = int(r, 30, 100); left = r() < .5 ? [n] : split(n, n - 10); fixed = [int(r, 10, n - 12)]; boxes = 1; ds = [-10, 10, 1]; break;
    case 14: { const x = int(r, 4, 40), a = r() < .4 ? 0 : int(r, 2, 20); n = 2 * x + a; left = [n]; if (a) fixed = [a]; boxes = 2; ds = [-1, 2, x]; break; }
    case 15: n = int(r, 200, 1000); left = split(n, n - 50); fixed = [int(r, 50, n - 50)]; ds = [-10, 10, 100]; break;
    // Zehntel
    case 16: n = int(r, 21, 100); left = split(n, n - 5); fixed = [int(r, 5, n - 5)]; ds = [-10, 10, 1]; break;
    default: n = int(r, 21, 100); left = r() < .5 ? [n] : split(n, n - 5); fixed = [int(r, 5, n - 6)]; boxes = 1; ds = [-10, 10, 1];
  }
  const need = (n - fixed.reduce((a, v) => a + v, 0)) / (boxes || 1);
  return { left, fixed, boxes, need, choices: shuffle(r, [...new Set([need, ...ds.map(d => need + d).filter(v => v > 0)])]), dots: level <= 3, ...(level > 15 && { unit: 10 }) };
}

/** Zugbrücke: drüben liegen `far` Früchte, das andere Ufer ist um `diff` Schritte höher oder tiefer. Der eigene Korb braucht `far + diff`. */
export function lift(level, r = Math.random) {
  const top = [5, 5, 5, 10, 10, 10, 20, 20, 100, 100, 100, 1000, 100][level], sign = r() < .5 ? -1 : 1; let far, d, step = 1;
  switch (level) {
    case 0: far = int(r, 1, 3); d = 1; break;
    case 1: far = int(r, 1, 4); d = sign; break;
    case 2: far = int(r, 1, 5); d = 2 * sign; break;
    case 3: far = int(r, 4, 9); d = sign; break;
    case 4: far = int(r, 3, 8); d = sign * int(r, 2, 3); break;
    case 5: far = int(r, 2, 9); d = sign * int(r, 2, 5); break;
    case 6: far = int(r, 7, 18); d = sign * int(r, 1, 5); break;
    case 7: far = int(r, 4, 18); d = sign * int(r, 4, 9); break;
    case 8: far = int(r, 1, 9); d = sign * int(r, 1, 5); step = 10; break;
    case 9: far = int(r, 12, 90); d = sign * int(r, 3, 9); break;
    case 10: far = int(r, 15, 85); d = sign * int(r, 11, 50); break;
    case 11: far = int(r, 10, 90); d = sign * int(r, 5, 45); step = 10; break;
    default: far = int(r, 5, 85); d = sign * int(r, 2, 35); // Zehntel
  }
  far *= step; d *= step; if (far + d < 1 || far + d > top) d = -d;
  if (far + d < 1 || far + d > top) return lift(level, r);
  return { far, diff: d, need: far + d, max: top, live: level === 0, dots: level <= 4, units: top <= 10 ? [1] : top === 20 ? [10, 1] : level === 8 ? [10] : top === 100 ? [10, 1] : [100, 10], ...(level > 11 && { unit: 10 }) };
}

/** Was die Zaubermaschine aus einer Zahl macht. Mehrere Regeln laufen nacheinander. */
export const morph = (rules, v) => rules.reduce((a, [op, n]) => op === '+' ? a + n : op === '-' ? a - n : op === '/' ? a / n : a * n, v);
/** Zaubermaschine: eine Zahlenreihe mit einer Lücke. Der passende Stein entsteht erst in der Maschine. Bei `pairs` ist die Regel geheim, und das Kind sieht nur, was aus drei anderen Zahlen geworden ist. */
export function magic(level, r = Math.random) {
  if (level > 16) return shift(r);
  const top = [5, 5, 10, 10, 20, 20, 20, 20, 100, 100, 100, 100, 100, 100, 100, 100, 1000][level], pm = () => r() < .5 ? '+' : '-', ok = v => Number.isInteger(v) && v >= 1 && v <= top;
  const [rows, make] = [
    [[0], () => [['+', 1]]], [[1], () => [['-', 1]]], [[2], () => [[pm(), 1]]], [[2, 4], () => [[pm(), 2]]], [[5], () => [['+', 10]]], [[5, 6], () => [[pm(), int(r, 3, 5)]]], [[6], () => [['*', 2]]],
    [[2, 3, 4], () => [['/', 2]]], [[8], () => [[pm(), 10 * int(r, 1, 3)]]], [[8, 9], () => [['*', 2]]], [[8, 9, 10], () => [['/', 2]]], [[4, 5, 6], () => [['/', 2], ['/', 2]]],
    [[6, 7, 9], () => [pick(r, [['+', int(r, 3, 9)], ['-', int(r, 3, 9)], ['*', 2], ['/', 2]])]],
    [[9, 10], () => [['+', 10], [pm(), int(r, 1, 5)]]], [[10], () => [['*', 2], [pm(), int(r, 1, 9)]]],
    [[7, 9, 10], () => [pick(r, [['*', 3], ['*', 4], ['*', 5], ['/', 3], ['/', 4]])]], [[11], () => [['*', 10], [pm(), 5 * int(r, 2, 10)]]],
  ][level], hidden = level === 12 || level === 15;
  for (;;) {
    const { seq } = steps(pick(r, rows), r), i = int(r, level ? 1 : 2, 4), need = seq[i], rules = make(), all = v => rules.every((_, k) => ok(morph(rules.slice(0, k + 1), v)));
    const raw = [...rules].reverse().reduce((a, [op, n]) => op === '+' ? a - n : op === '-' ? a + n : op === '/' ? a * n : a / n, need); if (!ok(raw) || raw === need || !all(raw)) continue;
    // Beim Halbieren und Teilen liegen nur Zahlen zur Wahl, die aufgehen.
    const part = rules.reduce((a, [op, n]) => op === '/' ? a * n : a, 1), s = part > 1 ? part : level >= 7 && level !== 16 && raw % 10 === 0 ? 10 : 1, wrong = shuffle(r, [raw - s, raw + s, raw + 2 * s, raw - 2 * s, raw + 3 * s, raw - 3 * s].filter(v => ok(v) && v !== need && all(v)));
    if (wrong.length < 2) continue; const choices = shuffle(r, [raw, ...wrong.slice(0, level ? 2 : 1)]); let pairs = null;
    if (hidden) { const free = shuffle(r, Array.from({ length: 12 }, (_, k) => (k + 1) * part)).filter(v => v > 1 && !choices.includes(v) && all(v) && morph(rules, v) !== need); if (free.length < 3) continue; pairs = free.slice(0, 3).sort((a, b) => a - b).map(v => [v, morph(rules, v)]); }
    return { seq, missing: [i], rules, raw, choices, pairs, dots: level <= 3, show: level <= 3 || part > 1 && !hidden };
  }
}
/** Mal und geteilt durch 10 und 100. Alles zählt in Hundertsteln, falsche Steine haben das Komma an der falschen Stelle oder eine Ziffer daneben. */
function shift(r) {
  const top = 1e5, ok = v => Number.isInteger(v) && v > 0 && v <= top;
  for (;;) {
    const rule = pick(r, [['*', 10], ['*', 100], ['/', 10], ['/', 100]]), k = rule[1], g = rule[0] === '*' ? pick(r, [1, 10]) : k === 10 ? pick(r, [10, 100]) : pick(r, [100, 1000]), raw = g * int(r, 2, 99), need = morph([rule], raw), f = v => ok(v) && ok(morph([rule], v)) && v !== need && v !== raw;
    const G = morph([rule], g), d = G * pick(r, [1, 2, 5]), i = int(r, 1, 4), a = need - i * d; if (!ok(need) || a <= 0 || a + 4 * d > top) continue;
    const comma = shuffle(r, [raw * 10, raw / 10, raw * 100, raw / 100].filter(f)), next = shuffle(r, [raw + g, raw - g].filter(f)), wrong = [...comma.slice(0, 1), ...next].slice(0, 2); if (wrong.length < 2) continue;
    return { seq: Array.from({ length: 5 }, (_, n) => a + n * d), missing: [i], rules: [rule], raw, choices: shuffle(r, [raw, ...wrong]), pairs: null, dots: false, show: false, unit: 100 };
  }
}
/** Stufen von Waage und Zaubermaschine aus älteren Spielständen auf die heutigen übertragen, in denen neue Stufen dazwischenliegen. */
/** Der Garten beginnt seit Fassung 4 mit viel mehr Zählen. Wer bei gleichen Reihen war, übt vorher noch einmal Mengen oder Doppeltes. */
export const olderGarden = l => [0, 2, 4, 8, 9, 10, 11][l] ?? 0;
export const olderLevel = { gate: l => l < 9 ? l : l < 12 ? l + 1 : 15, magic: l => l < 7 ? l : l < 9 ? l + 1 : l < 11 ? l + 4 : 16 };

/** Kachel im Schmetterling: c = Farbe, k = 0 voll oder 1 bis 4 für die gefüllte Ecke oben links, oben rechts, unten rechts, unten links. */
export const sameTile = (a, b) => a.c === b.c && a.k === b.k;
export const flipX = t => ({ c: t.c, k: [0, 2, 1, 4, 3][t.k] }), flipY = t => ({ c: t.c, k: [0, 4, 3, 2, 1][t.k] });
/** Schmetterling: `cells` ist das fertige Bild, `blanks` sind die leeren Felder. axis x = links und rechts, y = oben und unten, xy = beides. */
export function wings(level, r = Math.random) {
  // Zeilen und Spalten des vorgegebenen Teils, Farben, Zahl der Ecken-Kacheln, Achse, leere Felder (0 = der ganze zweite Flügel), falsche Kacheln
  const [q, p, colors, wedges, axis, holes, extra] = [[1, 2, 2, 0, 'x', 0, 0], [2, 2, 3, 0, 'x', 0, 0], [1, 2, 3, 1, 'x', 0, 1], [2, 2, 3, 2, 'x', 0, 1], [3, 2, 3, 0, 'x', 0, 1], [3, 2, 3, 3, 'x', 0, 1], [3, 3, 3, 4, 'x', 6, 1], [2, 3, 3, 3, 'y', 0, 1], [2, 2, 3, 1, 'xy', 5, 1], [2, 3, 4, 3, 'xy', 7, 1]][level];
  for (;;) {
    const part = Array.from({ length: q * p }, () => ({ c: int(r, 0, colors - 1), k: 0 })); for (const i of shuffle(r, part.map((_, i) => i)).slice(0, wedges)) part[i].k = int(r, 1, 4);
    const lines = axis === 'y' ? Array.from({ length: p }, (_, c) => part.filter((_, i) => i % p === c)) : Array.from({ length: q }, (_, k) => part.slice(k * p, k * p + p));
    if (lines.some(l => l.every(t => sameTile(t, l[0])))) continue; // sonst sähe Abschreiben genauso aus wie Spiegeln
    const dx = axis !== 'y', dy = axis !== 'x', rows = dy ? 2 * q : q, cols = dx ? 2 * p : p, cells = [], other = [];
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const y = i >= q, x = j >= p; let t = part[(y ? rows - 1 - i : i) * p + (x ? cols - 1 - j : j)]; if (x) t = flipX(t); if (y) t = flipY(t); cells.push(t); if (x || y) other.push(i * cols + j); }
    const blanks = (holes ? shuffle(r, other).slice(0, holes) : other).sort((a, b) => a - b), need = blanks.map(i => cells[i]), wrong = need.filter(t => t.k).flatMap(t => [flipX(t), flipY(t)]).concat(need.map(t => ({ c: (t.c + 1) % colors, k: t.k }))).filter(t => !need.some(n => sameTile(n, t)));
    if (wrong.length < extra) continue; return { rows, cols, axis, cells, blanks, choices: shuffle(r, [...need, ...wrong.slice(0, extra)]) };
  }
}

/** Trommel: `a` Gruppen mit je `b` Schlägen. Mit `cards` wählt das Kind die Zahl aller Schläge, sonst trommelt es nach. */
export function drum(level, r = Math.random) {
  let a = 1, b, pace, uneven = false, cards = null;
  switch (level) {
    case 0: b = int(r, 1, 3); pace = 900; break;
    case 1: b = int(r, 2, 5); pace = 800; break;
    case 2: b = int(r, 3, 5); pace = 600; uneven = true; break;
    case 3: b = int(r, 5, 8); pace = 700; break;
    case 4: b = int(r, 6, 10); pace = 560; uneven = true; break;
    case 5: a = int(r, 2, 3); b = int(r, 2, 3); pace = 420; break;
    case 6: a = int(r, 2, 4); b = int(r, 3, 4); pace = 360; break;
    case 7: a = int(r, 2, 5); b = int(r, 3, 5); pace = 300; break;
    case 8: a = int(r, 3, 6); b = int(r, 4, 6); pace = 240; break;
    default: a = int(r, 4, 7); b = int(r, 5, 8); pace = 200;
  }
  const n = a * b; if (level >= 6) { const w = shuffle(r, [...new Set([n - b, n + b, n + a, n - a, n + 1, a + b])].filter(v => v > 0 && v !== n)); cards = [n, ...w.slice(0, 3)].sort((x, y) => x - y); }
  return { a, b, pace, uneven, cards, max: Math.max(5, Math.min(20, n + 5)) };
}

/** Füllt alle Stufen `rests` genau mit Blöcken: je Stufe die Stellen in `blocks`, oder null, wenn es nicht aufgeht. */
export function fillRows(rests, blocks) {
  const go = (k, left, from, used, list) => {
    if (k === rests.length) return [];
    if (left === 0) { const more = go(k + 1, rests[k + 1], 0, used, []); return more && [list, ...more]; }
    for (let i = from; i < blocks.length; i++) if (!used.includes(i) && blocks[i] <= left) { const r = go(k, left - blocks[i], i + 1, [...used, i], [...list, i]); if (r) return r; }
    return null;
  };
  return go(0, rests[0], 0, [], []);
}
/** Darf Block `v` auf eine Stufe, auf der noch `rest` fehlt? Danach muss sie sich mit den übrigen Blöcken `free` noch füllen lassen. */
export const blockFits = (rest, v, free) => rest === v || rest > v && !!fillRows([rest - v], free);
/** Kann das Kind Blöcke so legen, dass jeder einzelne angenommen wird und die Treppe am Ende doch nicht aufgeht? */
export function deadEnd({ rows, open, choices }) {
  const seen = new Set(), go = (rests, free) => {
    const key = `${rests}|${free}`, left = rests.filter(v => v > 0); if (seen.has(key) || !left.length) return false; seen.add(key);
    if (!fillRows(left, free)) return true;
    return free.some((v, i) => { const more = free.filter((_, k) => k !== i); return rests.some((q, k) => q > 0 && blockFits(q, v, more) && go(rests.map((o, m) => m === k ? o - v : o), more)); });
  };
  return go(open.map(i => rows[i]), choices);
}
/** Treppe: `rows` sind die Längen der Stufen von unten nach oben, in den Stufen `open` fehlen Blöcke. Bei `split` braucht eine Stufe zwei Blöcke. */
export function stairs(level, r = Math.random) {
  let n = 5, a = 1, d = 1, gaps = 1, split = 0, extra = 1, step = 1;
  switch (level) {
    case 0: n = 3; break;
    case 1: break;
    case 2: gaps = 2; break;
    case 3: gaps = 3; break;
    case 4: split = 1; break;
    case 5: a = int(r, 3, 6); gaps = 2; break;
    case 6: a = int(r, 3, 6); split = 1; break;
    case 7: d = int(r, 2, 4); a = d + int(r, 0, d === 4 ? 0 : 2); gaps = 2; extra = 2; break;
    case 8: d = int(r, 2, 4); a = d + int(r, 0, d === 4 ? 0 : 2); split = 3; break;
    case 9: d = int(r, 5, 9); a = d; gaps = 2; extra = 2; break;
    case 10: d = a = 20; split = 20; step = 10; break;
    default: d = int(r, 11, 18); a = int(r, 12, 100 - 4 * d); split = 12;
  }
  const rows = Array.from({ length: n }, (_, i) => a + (n - 1 - i) * d), max = rows[0], small = Math.max(split, level === 7 ? 3 : 1), can = rows.map((_, i) => i).filter(i => rows[i] >= Math.max(small, 2 * split)), open = shuffle(r, can).slice(0, gaps).sort((x, y) => x - y);
  let need = open.map(i => rows[i]); if (split) { const v = need[0], b = step * int(r, split / step, (v - split) / step); need = [b, v - b]; }
  const whole = open.map(i => rows[i]), near = need.flatMap(v => [v - step, v + step, v + d, v - d, v + 2 * step]), wrong = shuffle(r, [...new Set(near)].filter(v => v >= small && v <= max && !need.includes(v) && !whole.includes(v)));
  // Bei drei Lücken im Zahlenraum 5 führt fast jeder fremde Block in eine Sackgasse. Dann liegt einer der richtigen doppelt da.
  const task = { rows, open, choices: shuffle(r, [...need, ...(gaps === 3 ? shuffle(r, [...wrong, ...need]) : wrong).slice(0, extra)]) };
  return deadEnd(task) ? stairs(level, r) : task;
}

/** Marktstand: `goods` sind die Waren mit Preis `p` und Anzahl `n`. Das Kind legt Münzen aus `coins`, bis `goal` erreicht ist. Mit `paid` hat ein Tier schon bezahlt, und `goal` ist das Rückgeld.
 * Ab Stufe 6 (`cent`) zählt alles in kleinen Münzen, 100 davon sind ein Taler. So bleibt jede Rechnung ganzzahlig. */
export function market(level, r = Math.random) {
  const one = p => [{ p, n: 1 }], tens = (a, b) => 10 * int(r, a, b); let goods, coins, paid = 0;
  switch (level) {
    case 0: goods = one(int(r, 2, 10)); coins = [1, 2, 5]; break;
    case 1: goods = one(int(r, 8, 20)); coins = [1, 2, 5, 10]; break;
    case 2: { const n = int(r, 7, 20), a = int(r, 2, n - 2); goods = [...one(a), ...one(n - a)]; coins = [1, 2, 5, 10]; break; }
    case 3: goods = one(int(r, 21, 99)); coins = [1, 2, 5, 10, 20, 50]; break;
    case 4: paid = pick(r, [10, 20, 20]); goods = one(paid === 10 ? int(r, 3, 9) : int(r, 8, 19)); coins = [1, 2, 5, 10]; break;
    case 5: paid = pick(r, [50, 100]); goods = one(paid - int(r, 3, 48)); coins = [1, 2, 5, 10, 20]; break;
    // Kleine Münzen: ab hier in Hundertsteln eines Talers
    case 6: goods = one(r() < .2 ? 100 : 5 * int(r, 5, 19)); coins = [5, 10, 20, 50]; break;
    case 7: goods = one(tens(11, 99)); coins = [10, 20, 50, 100, 200, 500]; break;
    case 8: { const a = tens(6, 45), b = tens(6, 45); goods = [...one(a), ...one(b)]; paid = a + b < 450 ? 500 : 1000; coins = [10, 20, 50, 100, 200, 500]; break; }
    default: { const n = int(r, 2, 4); goods = [{ p: 5 * int(r, 11, n === 4 ? 49 : 60), n }]; coins = [5, 10, 20, 50, 100, 200, 500]; }
  }
  const price = goods.reduce((a, g) => a + g.p * g.n, 0); return { goods, price, paid, goal: paid ? paid - price : price, coins, cent: level >= 6 };
}
/** Mit so wenigen Münzen lässt sich `v` legen. */
export const fewest = (coins, v) => [...coins].reverse().reduce((n, c) => { const k = Math.floor(v / c); v -= k * c; return n + k; }, 0);
/** Die größte Münze, die noch passt. Weil die kleinste immer aufgeht, führt kein angenommener Schritt in eine Sackgasse. */
export const nextCoin = (coins, rest) => coins.findLast(c => c <= rest) ?? null;

const gcd = (a, b) => b ? gcd(b, a % b) : a;
/** Wasserwerk: Das Wasser muss genau so hoch steigen, wie der Bruch auf der Tafel sagt. `mode` ist die Art zu antworten:
 * fill = das Rohr aus `d` Teilen bis `need` füllen, die Tafel zeigt `terms` mit `op` dazwischen,
 * tanks = von drei Fässern mit den Brüchen `tanks` das vollste öffnen,
 * rest = im Rohr sind schon `have` von `d` Teilen, aus `choices` kommt der fehlende Bruch dazu,
 * part = der Bruch `terms[0]` von `n` Litern, `choices` sind Zahlen. */
export function water(level, r = Math.random) {
  const fill = (terms, d, need, op = null) => ({ mode: 'fill', terms, op, d, need });
  switch (level) {
    case 0: { const [a, b, d] = pick(r, [[1, 2, 2], [1, 2, 4], [2, 2, 2]]); return fill([[a, b]], d, a * d / b); }
    case 1: { const a = pick(r, [1, 2, 3, 3, 4]); return fill([[a, 4]], 4, a); }
    case 2: { const a = int(r, 1, 8); return fill([[a, 8]], 8, a); }
    case 3: { const d = pick(r, [3, 5, 5, 6, 6]), a = int(r, 1, d - 1); return fill([[a, d]], d, a); }
    // Gleich viel in einem anders geteilten Rohr, feiner oder gröber
    case 4: { const [a, b, d] = pick(r, [[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 2, 10], [1, 3, 6], [2, 3, 6], [1, 3, 9], [2, 3, 9], [1, 4, 8], [3, 4, 8], [2, 5, 10], [3, 5, 10], [4, 5, 10], [2, 4, 2], [4, 6, 3], [2, 6, 3], [6, 8, 4], [2, 8, 4], [4, 10, 5], [6, 10, 5]]); return fill([[a, b]], d, a * d / b); }
    // Gleiche Nenner, gleiche Zähler oder beides verschieden
    case 5: for (;;) {
      const kind = int(r, 0, 2), d = pick(r, [4, 5, 6, 8]), a = int(r, 1, 3), t = Array.from({ length: 3 }, () => kind === 0 ? [int(r, 1, d - 1), d] : kind === 1 ? [a, pick(r, [2, 3, 4, 5, 6, 8, 10])] : (b => [int(r, 1, b - 1), b])(pick(r, [2, 3, 4, 5, 6, 8])));
      const tanks = t.sort((x, y) => x[0] / x[1] - y[0] / y[1]), v = tanks.map(([x, y]) => x / y); if (v[2] >= 1 || v[1] - v[0] < .08 || v[2] - v[1] < .08) continue; return { mode: 'tanks', tanks, choices: shuffle(r, tanks) };
    }
    case 6: { const d = pick(r, [4, 5, 6, 8, 10, 12]), have = int(r, 1, d - 1), need = d - have, wrong = [...new Set([have, need - 1, need + 1, need + 2, need - 2])].filter(v => v > 0 && v < d && v !== need); return { mode: 'rest', d, have, need, choices: shuffle(r, [need, ...shuffle(r, wrong).slice(0, 3)].map(v => [v, d])) }; }
    case 7: { const d = pick(r, [5, 6, 8, 10]); if (r() < .5) { const n = int(r, 3, d), a = int(r, 1, n - 1); return fill([[a, d], [n - a, d]], d, n, '+'); } const a = int(r, 3, d), c = int(r, 1, a - 1); return fill([[a, d], [c, d]], d, a - c, '-'); }
    // Halbe, Viertel und Achtel gemischt. Das Rohr ist schon so fein geteilt wie der kleinere Bruch.
    case 8: for (;;) { const d = pick(r, [4, 8, 8]), b = pick(r, d === 4 ? [2] : [2, 4]), x = [int(r, 1, b - 1), b], y = [int(r, 1, d - 1), d], [p, q] = r() < .5 ? [x, y] : [y, x], op = pick(r, ['+', '-']), v = p[0] * d / p[1] + (op === '+' ? 1 : -1) * q[0] * d / q[1]; if (y[0] % 2 === 0 || v < 1 || v > d) continue; return fill([p, q], d, v, op); }
    default: {
      const b = pick(r, [2, 3, 4, 5, 6, 8, 10]), a = b === 2 ? 1 : pick(r, Array.from({ length: b - 1 }, (_, i) => i + 1).filter(v => gcd(v, b) === 1)), q = int(r, 2, Math.min(10, Math.floor((b === 10 ? 100 : 60) / b))), n = b * q, need = a * q;
      const near = shuffle(r, [...new Set([q, n - need, need + q, need - q, need + 1, need - 1, need + 2])].filter(v => v > 0 && v <= n && v !== need)); return { mode: 'part', terms: [[a, b]], n, need, choices: shuffle(r, [need, ...near.slice(0, 3)]) };
    }
  }
}

/** Ballon und Taucher: ein senkrechter Zahlenstrahl von `lo` bis `hi` in Schritten von `step`, beschriftet alle `every`. Die Wasserlinie ist die Null.
 * Das Kind steuert von `start` nach `need`. Mit `terms` steht statt der Zahl eine Rechnung auf der Tafel. Mit `ends` ist der Unterschied zwischen Höhe und Tiefe gesucht, zur Wahl stehen `choices`. */
export function dive(level, r = Math.random) {
  const line = (lo, hi, step, every, more = {}) => { let need; do need = lo + step * int(r, 0, (hi - lo) / step); while (need % every === 0); return { lo, hi, step, every, start: 0, need, ...more }; };
  /** Von `a` aus steigen oder sinken, meistens über die Null. */
  const move = (n, step, every) => { for (;;) { const a = int(r, -n, n), d = int(r, 2, n + 2) * pick(r, [-1, 1]), b = a + d; if (!a || !b || Math.abs(b) > n || a * b > 0 && r() < .6) continue; return { lo: -n * step, hi: n * step, step, every, start: a * step, need: b * step, terms: [a * step, d * step] }; } };
  switch (level) {
    case 0: return line(0, 10, 1, 5);
    case 1: return line(0, 20, 1, 10);
    case 2: return line(0, 100, 5, 50);
    case 3: return line(0, 1000, 50, 500);
    case 4: { const t = line(-5, 5, 1, 5); return r() < .3 ? t : { ...t, need: -Math.abs(t.need) }; }
    case 5: return move(10, 1, 5);
    case 6: { const a = int(r, 1, 9), b = -int(r, 1, 9), need = a - b, near = shuffle(r, [...new Set([Math.abs(a + b), need - 1, need + 1, need + 2, Math.max(a, -b)])].filter(v => v > 0 && v !== need)); return { lo: -10, hi: 10, step: 1, every: 5, start: a, ends: [a, b], need, choices: shuffle(r, [need, ...near.slice(0, 3)]) }; }
    case 7: return r() < .4 ? line(-100, 100, 10, 50) : move(10, 10, 50);
    // Zehntel. Beim letzten Mal ist ein Ausschnitt mit zwei Ganzen zu sehen, damit die Striche weit genug auseinanderliegen.
    case 8: return line(0, 20, 1, 10, { unit: 10 });
    default: { const [lo, hi] = pick(r, [[-20, 0], [-20, 0], [-10, 10]]); let t; do t = line(lo, hi, 1, 10, { unit: 10 }); while (t.need > 0 && r() < .7); return t; }
  }
}

/** Uhrenturm: Alle Zeiten zählen in Minuten seit Mitternacht. Das Kind stellt die Zeiger von `start` auf `need`, Minuten rasten in Schritten von `snap` ein.
 * Mit `add` steht auf der Tafel, wie viel später es sein soll. Mit `day` geht es um 24 Stunden. Mit `to` ist die Dauer `need` von `start` bis `to` gesucht, zur Wahl stehen `choices`. */
export function clock(level, r = Math.random) {
  const set = (h, m, snap, more = {}) => ({ start: 0, need: h * 60 + m, snap, ...more }), hour = () => int(r, 1, 12), five = (a, b) => 5 * int(r, a / 5, b / 5);
  const later = (start, add, snap) => ({ start, add, need: start + add, snap });
  switch (level) {
    case 0: return set(int(r, 1, 11), 0, 60);
    case 1: return set(hour(), 30, 30);
    case 2: return set(hour(), pick(r, [15, 45, 15, 45, 30]), 15);
    case 3: return set(hour(), 5 * pick(r, [1, 2, 4, 5, 7, 8, 10, 11]), 5);
    case 4: return set(pick(r, [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]), pick(r, [0, 15, 30, 45, five(5, 55)]) || 5, 5, { day: true });
    case 5: return later(hour() * 60 + pick(r, [0, 30]), 30 * int(r, 1, 8), 30);
    case 6: { const m = five(0, 45); return later(hour() * 60 + m, five(5, 55 - m), 5); }
    case 7: { const m = five(15, 55); return later(hour() * 60 + m, five(65 - m, 55), 5); }
    default: {
      const m = five(5, 55), start = hour() * 60 + m, need = five(Math.max(15, 65 - m), 95), wrong = shuffle(r, [...new Set([need + 10, need - 10, need + 5, need - 5, need + 40])].filter(v => v > 0)).slice(0, 3);
      return { start, to: start + need, need, choices: shuffle(r, [need, ...wrong]) };
    }
  }
}

/** Fischfang: drei Säulen. `v` ist die richtige Zahl an Fischen, ein Kästchen steht für `unit` Fische. Säulen mit `open` baut das Kind.
 * show: net = Fische im Netz zählen, nums = Zahlen übertragen, minus = Unterschied der ersten beiden, sum = aus der Gesamtzahl `total`, level = Säulen ausgleichen, von `from` nach `v`, mean = Mittelwert `mean`, eine Säule fehlt */
export function chart(level, r = Math.random) {
  const three = (a, b, ok) => { for (;;) { const v = [int(r, a, b), int(r, a, b), int(r, a, b)]; if (ok(v[0] + v[1] + v[2], v)) return v; } }, all = (v, unit = 1) => v.map(n => ({ v: n * unit, open: true })), uneven = (s, v) => new Set(v).size > 1;
  switch (level) {
    case 0: return { show: 'net', unit: 1, rows: 5, cols: all(three(1, 5, uneven)) };
    case 1: return { show: 'net', unit: 1, rows: 10, cols: all(three(2, 10, (s, v) => s >= 13 && s <= 20 && Math.max(...v) > 5 && uneven(s, v))) };
    case 2: { const a = int(r, 4, 10), b = int(r, 1, a - 1); return { show: 'minus', unit: 1, rows: 10, cols: [{ v: a }, { v: b }, { v: a - b, open: true }] }; }
    case 3: return { show: 'net', unit: 2, rows: 6, cols: all(three(1, 6, (s, v) => s >= 6 && s <= 10 && uneven(s, v)), 2) };
    case 4: { const unit = pick(r, [5, 10]); return { show: 'nums', unit, rows: 10, cols: all(three(1, 10, (s, v) => new Set(v).size > 2), unit) }; }
    case 5: { const unit = pick(r, [2, 5, 10]), v = three(1, 9, uneven), o = int(r, 0, 2); return { show: 'sum', unit, rows: 10, total: (v[0] + v[1] + v[2]) * unit, cols: v.map((n, i) => i === o ? { v: n * unit, open: true } : { v: n * unit }) }; }
    case 6: { const v = three(1, 10, (s, v) => s % 3 === 0 && Math.max(...v) - Math.min(...v) > 2), m = (v[0] + v[1] + v[2]) / 3; return { show: 'level', unit: 1, rows: 10, cols: v.map(from => ({ v: m, from, open: true })) }; }
    default: { const o = int(r, 0, 2), v = three(1, 10, (s, v) => s % 3 === 0 && v[o] !== s / 3 && uneven(s, v)); return { show: 'mean', unit: 1, rows: 10, mean: (v[0] + v[1] + v[2]) / 3, cols: v.map((n, i) => i === o ? { v: n, open: true } : { v: n }) }; }
  }
}

/** Glücksbeutel: Ein Beutel ist [gesuchte Kugeln, andere]. Mit `bags` ist der Beutel `need` richtig.
 * show: sure = `ask` sagt, ob die Farbe immer, vielleicht oder nie kommen soll, best = beste Chance, fair = von `balls` aus alle Farben gleich oft, outfits = alle Paare aus `hats` und `scarves`, chance = `need` als Bruch aus `choices`, fill = Beutel mit der Chance `need` */
export function luck(level, r = Math.random) {
  const most = bags => bags.reduce((b, [x, y], i) => x * (bags[b][0] + bags[b][1]) > bags[b][0] * (x + y) ? i : b, 0), same = ([a, b], [c, d]) => a * d === b * c;
  switch (level) {
    case 0: { const all = shuffle(r, [['yes', [int(r, 3, 6), 0]], ['maybe', [int(r, 1, 3), int(r, 1, 3)]], ['no', [0, int(r, 3, 6)]]]), ask = pick(r, ['yes', 'maybe', 'no']); return { show: 'sure', ask, bags: all.map(b => b[1]), need: all.findIndex(b => b[0] === ask) }; }
    case 1: { const n = int(r, 5, 8), bags = shuffle(r, Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, 3).map(a => [a, n - a]); return { show: 'best', bags, need: most(bags) }; }
    // Die meisten gesuchten Kugeln liegen nie im besten Beutel. Zählen allein reicht also nicht.
    case 2: for (;;) { const bags = [0, 0, 0].map(() => { const n = int(r, 3, 10), a = int(r, 1, n - 1); return [a, n - a]; }), need = most(bags), q = bags.map(([a, b]) => a / (a + b)); if (new Set(bags.map(([a, b]) => a + b)).size > 2 && q.every((v, i) => i === need || q[need] - v > .12) && bags.some(b => b[0] > bags[need][0])) return { show: 'best', bags, need }; }
    case 3: for (;;) { const balls = Array.from({ length: int(r, 2, 3) }, () => int(r, 1, 5)); if (new Set(balls).size > 1) return { show: 'fair', balls }; }
    case 4: { const [h, s] = pick(r, [[2, 2], [2, 3], [3, 2], [3, 3]]), some = n => shuffle(r, [0, 1, 2, 3]).slice(0, n); return { show: 'outfits', hats: some(h), scarves: some(s) }; }
    case 5: { const n = int(r, 5, 10), a = int(r, 1, n - 1), need = [a, n], wrong = []; for (const f of [[a, n - a], [n - a, n], ...shuffle(r, Array.from({ length: n - 1 }, (_, i) => [i + 1, n]))]) if (f[0] < f[1] && wrong.length < 3 && ![need, ...wrong].some(o => same(o, f))) wrong.push(f); return { show: 'chance', balls: [a, n - a], need, choices: shuffle(r, [need, ...wrong]) }; }
    default: for (;;) { const need = pick(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]), [p, q] = need, k = int(r, 2, q > 4 ? 2 : 3), balls = [int(r, 0, k * p), int(r, 0, k * (q - p))], n = balls[0] + balls[1]; if (n > 1 && balls[0] * q !== p * n) return { show: 'fill', need, balls }; }
  }
}

export const newSkill = () => ({ l: 0, streak: 0, solved: 0, clean: 0, quit: 0 });

/** So viele Aufgaben ohne Fehlversuch braucht es für die nächste Stufe. Jüngere und Kinder ohne Altersangabe üben länger. */
export const needed = age => age >= 8 ? 3 : 4;

/** Passt die Stufe nach einer gelösten Aufgabe an. Mit gezeigter Lösung (`helped`) steigt sie nicht. */
export function record(skill, kind, misses, helped = false, age = null) {
  const s = { ...skill, solved: skill.solved + 1, clean: skill.clean + (misses || helped ? 0 : 1) };
  if (misses === 0 && !helped) { if (++s.streak >= needed(age)) { s.l++; s.streak = 0; } }
  else if (misses >= 2) { s.l--; s.streak = 0; } else s.streak = Math.max(0, s.streak - 1);
  s.l = Math.max(0, Math.min(MAX[kind], s.l));
  return s;
}

/** Nach mindestens zwei Fehlversuchen abgebrochen: eine Stufe leichter. */
export const giveUp = skill => ({ ...skill, l: Math.max(0, skill.l - 1), streak: 0, quit: (skill.quit || 0) + 1 });

export const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12];
export const START = { bridge: [0, 0, 2, 6, 10, 12, 13, 14, 14], garden: [0, 0, 2, 4, 7, 8, 10, 11, 11], animals: [0, 0, 1, 2, 3, 4, 5, 6, 6], steps: [0, 0, 2, 4, 6, 8, 9, 10, 11], gate: [0, 0, 2, 4, 7, 9, 11, 13, 15], lift: [0, 0, 2, 4, 6, 8, 9, 10, 11], magic: [0, 0, 2, 3, 5, 9, 10, 12, 16], wings: [0, 0, 1, 3, 4, 5, 6, 8, 9], drum: [0, 0, 1, 3, 4, 6, 7, 8, 9], stairs: [0, 0, 2, 5, 6, 8, 9, 10, 11], pattern: [0, 0, 1, 3, 4, 5, 6, 7, 7], shapes: [0, 0, 1, 2, 4, 5, 6, 7, 7], market: [0, 0, 0, 2, 4, 6, 7, 8, 8], water: [0, 0, 0, 0, 1, 2, 4, 6, 8], dive: [0, 0, 0, 1, 2, 4, 5, 6, 8], clock: [0, 0, 0, 1, 3, 5, 6, 7, 7], chart: [0, 0, 0, 1, 2, 4, 5, 6, 6], luck: [0, 0, 0, 0, 0, 1, 3, 4, 5], sort: [0, 1, 2, 3, 4, 4, 4, 4, 4], glance: [0, 1, 2, 3, 3, 4, 4, 4, 4], birds: [0, 1, 2, 2, 3, 4, 4, 4, 4], knock: [0, 1, 2, 3, 4, 4, 4, 4, 4], more: [0, 1, 2, 3, 3, 4, 4, 4, 4], cubes: [0, 0, 0, 1, 1, 2, 3, 3, 4], views: [0, 0, 0, 1, 1, 2, 3, 3, 4], feed: [0, 1, 2, 3, 4, 4, 4, 4, 4], check: [0, 1, 2, 3, 4, 4, 4, 4, 4], memory: [0, 1, 2, 3, 4, 4, 4, 4, 4], pairs: [0, 1, 2, 3, 3, 4, 4, 4, 4], cargo: [0, 0, 0, 1, 2, 4, 4, 4, 4], place: [0, 0, 0, 0, 1, 2, 3, 4, 4], column: [0, 0, 0, 0, 0, 1, 3, 4, 4], plan: [0, 1, 2, 3, 3, 4, 4, 4, 4], order: [0, 1, 2, 3, 4, 4, 4, 4, 4], rank: [0, 1, 2, 3, 3, 4, 4, 4, 4], track: [0, 0, 0, 0, 1, 3, 4, 4, 4], loop: [0, 0, 0, 1, 1, 2, 3, 4, 4], route: [0, 1, 2, 2, 3, 4, 4, 4, 4], scoop: [0, 1, 2, 3, 3, 4, 4, 4, 4], nim: [0, 0, 0, 1, 1, 2, 3, 4, 4], dice: [0, 0, 0, 1, 1, 2, 3, 4, 4], turn: [0, 1, 2, 3, 3, 4, 4, 4, 4], corners: [0, 1, 2, 2, 3, 4, 4, 4, 4], fold: [0, 0, 1, 2, 2, 3, 4, 4, 4], jug: [0, 0, 0, 0, 1, 2, 3, 4, 4], weigh: [0, 0, 0, 0, 1, 2, 3, 4, 4], pour: [0, 0, 0, 0, 1, 1, 2, 3, 4] };
/** Arten, die nicht von Anfang an kommen: ab diesem Alter oder sobald eine andere Art (`after`) Stufe `l` erreicht hat. */
export const LATER = { magic: { age: 6, after: 'steps', l: 4 }, market: { age: 6, after: 'gate', l: 4 }, water: { age: 7, after: 'garden', l: 4 }, dive: { age: 7, after: 'steps', l: 6 }, clock: { age: 6, after: 'steps', l: 5 }, chart: { age: 6, after: 'drum', l: 3 }, luck: { age: 8, after: 'water', l: 2 } };
/** Darf diese Art schon kommen? Wer dort bereits weiter ist, behält sie. */
export const ready = (kind, { age, skills }) => { const w = LATER[kind]; return !w || age >= w.age || skills[w.after].l >= w.l || skills[kind].l >= 2; };
/** Setzt die Startstufen passend zum Alter, aber nur für Aufgaben, die das Kind noch nicht gespielt hat. Eine erreichte Stufe ändert sich dadurch nie. */
export function forAge(skills, age) {
  const i = AGES.indexOf(age); if (i < 0) return skills;
  return Object.fromEntries(Object.entries(skills).map(([k, s]) => [k, s.solved || s.quit ? s : { ...s, l: START[k][i], streak: 0 }]));
}

/** Stufen der Brücken aus alten Spielständen (0 bis 8) auf die feineren Stufen übertragen. Bis 6 Jahre beginnt es neu, weil es dort zu schnell schwer wurde. */
export const oldBridge = (l, age) => age && age <= 6 ? START.bridge[AGES.indexOf(age)] : [0, 1, 2, 6, 8, 10, 12, 13, 14][l] ?? 0;

/** Ohne Altersangabe starten neue Orte etwas leichter als das, was das Kind anderswo schon kann. */
export function startLevel(skills, kind, age = null) {
  if (age || skills[kind].solved || skills[kind].quit) return skills[kind].l; const top = k => START[k].at(-1); // Was darüber liegt, ist Zugabe und kein Maß für andere Arten.
  const o = Object.entries(skills).filter(([k, s]) => k !== kind && s.solved).map(([k, s]) => Math.min(1, s.l / top(k)));
  return Math.max(skills[kind].l, o.length ? Math.max(0, Math.floor(Math.max(...o) * top(kind)) - 1) : 0);
}
