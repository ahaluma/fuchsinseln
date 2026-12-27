// Muster und Formen: Aufgaben ohne Zahlen. Reine Funktionen ohne Bild und Ton, damit sie testbar bleiben.
import { int, pick, shuffle } from './math.js';

/* ---------- Muster ---------- */
/** Bilder auf den Steinen. Ein Bild ist die Zahl 10 * Form + Farbe, damit ein Stein wie bei den Hüpfsteinen genau einen Wert hat. */
export const PICTURES = ['circle', 'square', 'triangle', 'star', 'heart'];
const periodic = (seq, q) => seq.every((v, i) => i < q || v === seq[i - q]);
/** Folgt die Reihe einer Regel, die sich nach höchstens `p` Steinen wiederholt? Form und Farbe dürfen sich unabhängig wiederholen. */
export const follows = (seq, p) => [v => Math.floor(v / 10), v => v % 10].every(f => Array.from({ length: p }, (_, q) => q + 1).some(q => periodic(seq.map(f), q)));
/** Alle Arten, die Lücken mit Werten aus `choices` zu füllen, bei denen die Reihe einer Regel folgt. */
export function patternWays({ seq, missing, choices, p }) {
  const values = [...new Set(choices)], ways = [], go = (s, k) => { if (k === missing.length) { if (follows(s, p)) ways.push(s); return; } for (const v of values) go(s.map((o, i) => i === missing[k] ? v : o), k + 1); };
  go(seq, 0); return ways;
}
/**
 * Alle Antworten, die ein Kind gut begründen kann: Die sichtbaren Steine wiederholen sich nach q Steinen, und jede Lücke hat einen sichtbaren Stein als Vorbild.
 * Auch längere Muster zählen, solange sich mindestens zwei Steine wiederholen.
 */
export function readings({ seq, missing, choices }) {
  const n = seq.length, fill = f => {
    const all = [];
    for (let q = 1; q <= n - 2; q++) {
      const seen = Array.from({ length: q }, () => new Set()); seq.forEach((v, i) => { if (!missing.includes(i)) seen[i % q].add(f(v)); });
      if (seen.every(s => s.size < 2) && missing.every(i => seen[i % q].size)) all.push(missing.map(i => [...seen[i % q]][0]));
    }
    return all;
  };
  const ways = new Set(); for (const a of fill(v => Math.floor(v / 10))) for (const b of fill(v => v % 10)) { const w = a.map((v, k) => 10 * v + b[k]); if (w.every(v => choices.includes(v))) ways.add(w.join()); }
  return [...ways].map(w => w.split(',').map(Number));
}
/** Muster auf den Hüpfsteinen: `seq` wiederholt sich nach `p` Steinen, an den Stellen `missing` fehlt ein Bild. Es gibt immer genau eine Lösung. */
export function pattern(level, r = Math.random) {
  // Grundmuster (null: Form und Farbe laufen getrennt), Länge, Lücken, fehlt der letzte Stein?, falsche Steine
  const [units, n, gaps, last, extra] = [[['AB'], 6, 1, true, 1], [['AB'], 6, 1, false, 2], [['ABC'], 6, 1, true, 2], [['AAB', 'ABB'], 6, 1, false, 2], [['ABC', 'AABB'], 7, 1, false, 2], [['AAB', 'ABB', 'ABC', 'AABB'], 7, 2, false, 2], [['ABAC', 'ABBC', 'AABC'], 7, 2, false, 2], [null, 7, 2, false, 2]][level];
  for (;;) {
    const f = shuffle(r, [0, 1, 2, 3, 4]), c = shuffle(r, [0, 1, 2, 3, 4]), unit = units && pick(r, units), p = unit ? unit.length : 3;
    const seq = Array.from({ length: n }, (_, i) => unit ? 11 * f['ABC'.indexOf(unit[i % p])] : 10 * f[i % 2] + c[i % 3]), missing = last ? [n - 1] : shuffle(r, Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, gaps).sort();
    const need = missing.map(i => seq[i]), near = shuffle(r, [...new Set(seq)]), more = unit ? shuffle(r, [0, 1, 2, 3, 4].map(v => 11 * v)) : [], wrong = [...new Set([...near, ...more])].filter(v => !need.includes(v)).slice(0, extra);
    const t = { seq, missing, choices: shuffle(r, [...need, ...wrong]), p }; if (wrong.length === extra && patternWays(t).length === 1 && readings(t).length === 1) return t;
  }
}

/* ---------- Formen ---------- */
/** Ähnliche Formen, die ein Kind genau ansehen muss. */
const ALIKE = [['square', 'rect', 'rhomb', 'trapez'], ['circle', 'oval', 'half', 'drop'], ['triangle', 'corner', 'kite']];
/*
 * Zusammengesetzte Formen liegen auf einem Gitter. Jedes Feld hat vier Dreiecke: 1 oben, 2 rechts, 4 unten, 8 links.
 * 15 ist ein ganzes Quadrat, 3, 6, 12 und 9 sind halbe. Ein Teil ist eine Liste von [x, y, Dreiecke].
 */
const PIECES = {
  square: [[[0, 0, 15]]], pair: [[[0, 0, 15], [1, 0, 15]], [[0, 0, 15], [0, 1, 15]]], half: [3, 6, 12, 9].map(b => [[0, 0, b]]),
  roof: [[[0, 0, 6], [1, 0, 12]], [[0, 0, 3], [1, 0, 9]], [[0, 0, 6], [0, 1, 3]], [[0, 0, 12], [0, 1, 9]]],
  slant: [[[0, 0, 6], [1, 0, 9]], [[0, 0, 3], [1, 0, 12]]], ramp: [[[0, 0, 15], [1, 0, 12]], [[0, 0, 6], [1, 0, 15]], [[0, 0, 15], [1, 0, 9]], [[0, 0, 3], [1, 0, 15]]],
  hook: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map(l => l.map(i => [i % 2, i >> 1, 15])),
};
const id = p => p.map(c => c.join()).join(';');
/** Breite und Höhe eines Teils in Feldern. */
export const extent = p => ({ w: Math.max(...p.map(c => c[0])) + 1, h: Math.max(...p.map(c => c[1])) + 1 });
/** Legt ein Teil an die Stelle dx, dy und nimmt seine Fläche aus dem Loch. null, wenn es dort nicht passt. */
export function cut(hole, piece, dx, dy) {
  const rest = hole.map(c => [...c]);
  for (const [x, y, b] of piece) { const c = rest.find(c => c[0] === x + dx && c[1] === y + dy); if (!c || (c[2] & b) !== b) return null; c[2] -= b; }
  return rest.filter(c => c[2]);
}
/** Alle Arten, das Loch mit Teilen aus `pieces` genau zu füllen, als Listen von { i, dx, dy }. */
export function fills(hole, pieces, used = []) {
  if (!hole.length) return [used];
  // Das erste offene Dreieck muss irgendein Teil bedecken.
  const [X, Y, B] = hole[0], bit = B & -B, ways = [];
  pieces.forEach((p, i) => { if (used.some(u => u.i === i)) return; for (const [x, y, b] of p) if (b & bit) { const rest = cut(hole, p, X - x, Y - y); if (rest) ways.push(...fills(rest, pieces, [...used, { i, dx: X - x, dy: Y - y }])); } });
  return ways;
}
/** Umriss eines Teils oder Lochs als Liste von Ecken. null, wenn es zerfällt, sich nur an einer Ecke berührt oder innen hohl ist. */
export function outline(cells) {
  const edges = new Map();
  for (const [x, y, b] of cells) {
    const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], m = [x + .5, y + .5];
    for (let k = 0; k < 4; k++) if (b >> k & 1) for (const [a, z] of [[q[k], q[(k + 1) % 4]], [q[(k + 1) % 4], m], [m, q[k]]]) { const back = `${z}>${a}`; if (edges.has(back)) edges.delete(back); else edges.set(`${a}>${z}`, [a, z]); }
  }
  const next = new Map(); for (const [a, z] of edges.values()) { if (next.has(String(a))) return null; next.set(String(a), z); }
  const start = [...edges.values()][0][0], path = [start]; for (let p = next.get(String(start)); String(p) !== String(start); p = next.get(String(p))) path.push(p);
  if (path.length !== edges.size) return null;
  return path.filter((p, i) => { const a = path.at(i - 1), z = path[(i + 1) % path.length]; return (p[0] - a[0]) * (z[1] - p[1]) !== (p[1] - a[1]) * (z[0] - p[0]); });
}
/**
 * Formen: ein Loch im Weg und Steine zur Auswahl.
 * Bis Stufe 4 ist es eine einzelne Form `form`, die Steine heißen { form, turn }. Danach ist `hole` ein Umriss aus Feldern, und mehrere Steine füllen ihn zusammen.
 */
export function shapes(level, r = Math.random) {
  if (level < 4) {
    const all = level === 0 ? ['circle', 'square', 'triangle', 'star'] : level === 1 ? ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon', 'rect', 'half'] : pick(r, ALIKE), [form, ...rest] = shuffle(r, all), others = level === 3 ? shuffle(r, ['star', 'heart', 'hexagon']).slice(0, 1) : [];
    return { form, choices: shuffle(r, [form, ...rest.slice(0, level ? 2 : 1), ...others]).map(form => ({ form, turn: level === 3 ? 30 * int(r, 1, 11) : 0 })) };
  }
  const [kinds, parts, extra, W, H, corners] = [[['square', 'pair', 'half', 'roof'], 2, 1, 3, 3, 6], [['square', 'pair', 'half', 'roof', 'slant', 'ramp'], 2, 2, 3, 3, 7], [['square', 'pair', 'half', 'roof', 'hook'], 3, 1, 3, 3, 8], [['pair', 'half', 'roof', 'slant', 'ramp', 'hook'], 3, 2, 4, 3, 9]][level - 4], pool = kinds.flatMap(k => PIECES[k]);
  for (;;) {
    const need = shuffle(r, pool).slice(0, parts), cells = new Map(); let ok = true;
    for (const p of need) { const dx = int(r, 0, W - 1), dy = int(r, 0, H - 1); for (const [x, y, b] of p) { const k = `${x + dx},${y + dy}`, was = cells.get(k) || 0; if (was & b || x + dx >= W || y + dy >= H) ok = false; cells.set(k, was | b); } }
    if (!ok) continue; const raw = [...cells].map(([k, b]) => [...k.split(',').map(Number), b]), x0 = Math.min(...raw.map(c => c[0])), y0 = Math.min(...raw.map(c => c[1])), hole = raw.map(([x, y, b]) => [x - x0, y - y0, b]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const line = outline(hole); if (!line || line.length > corners) continue;
    const wrong = shuffle(r, pool.filter(p => !need.includes(p))).slice(0, extra), choices = shuffle(r, [...need, ...wrong]), key = l => l.map(id).sort().join('|'), goal = key(need);
    if (fills(hole, choices).every(w => key(w.map(u => choices[u.i])) === goal)) return { hole, choices };
  }
}
