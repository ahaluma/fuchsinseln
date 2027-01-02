// Aufgaben der Inseln mit eigenen Spielen: Waldinsel (Vorschule) und Bauinsel (Grundschule).
// Jede Aufgabe entsteht rückwärts: zuerst die Lösung (`sol`), daraus die Aufgabe. Der Prüfer `right` kennt `sol` nicht und nimmt jede Antwort an, die stimmt.
// Kennt weder Bild noch Ton. Jede Art hat fünf Stufen, im Code 0 bis 4.
import { int, shuffle } from './math.js';

const sum = a => a.reduce((x, v) => x + v, 0), pick = (r, a) => a[int(r, 0, a.length - 1)];
/** Drei Antworten zur Auswahl, der Größe nach. Die richtige ist immer dabei. */
const three = (r, n, near = [n - 1, n + 1, n - 2, n + 2]) => [...shuffle(r, [...new Set(near)].filter(v => v > 0 && v !== n)).slice(0, 2), n].sort((a, b) => a - b);

/* ---------- Waldinsel ---------- */
const FRUIT = ['apple', 'pear', 'melon', 'carrot'], FORMS = ['circle', 'triangle', 'square', 'hexagon'];
/** Gehört das Ding in diesen Korb? Ein Korb verlangt nur, was auf seinem Schild steht. */
export const fits = (basket, d) => Object.keys(basket).every(m => basket[m] === d[m]);
/** Sortieren. Merkmale: k Art oder Form, c Farbe, g Größe 0 bis 2. sol: je Ding die Nummer des Korbs. */
export function sort(level, r = Math.random) {
  const forms = shuffle(r, FORMS).slice(0, 3), cols = shuffle(r, [0, 1, 2, 3]).slice(0, 3), n = [4, 5, 6, 6, 8][level];
  const baskets = [() => shuffle(r, FRUIT).slice(0, 2).map(k => ({ k })), () => cols.map(c => ({ c })), () => forms.map(k => ({ k })), () => [0, 1, 2].map(g => ({ g })), () => [0, 1].flatMap(i => [0, 1].map(j => ({ k: forms[i], c: cols[j] })))][level]();
  const sol = shuffle(r, [...baskets.keys(), ...Array.from({ length: n - baskets.length }, () => int(r, 0, baskets.length - 1))]);
  return { baskets, items: sol.map(i => ({ k: level === 3 ? 'apple' : pick(r, forms), c: pick(r, cols), g: 2, ...baskets[i] })), sol };
}
/** Glühwürmchen auf einen Blick. groups: Gruppen, seats: Plätze im Feld von drei mal drei, show: Punkte oder Zahlen auf den Karten. */
export function glance(level, r = Math.random) {
  const groups = [() => [int(r, 1, 3)], () => [int(r, 2, 5)], () => [int(r, 4, 6)], () => [5, int(r, 1, 4)], () => [10, int(r, 1, 9)]][level](), sol = sum(groups);
  return { groups, seats: level < 2 ? shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, sol) : null, show: level < 2 ? 'dots' : 'num', choices: three(r, sol), sol };
}
/** Vögel kommen und fliegen weg. steps: Änderungen der Reihe nach, leaves: Blätter verdecken, wie viele dann da sitzen. */
export function birds(level, r = Math.random) {
  for (;;) {
    const start = int(r, ...[[1, 3], [2, 6], [2, 7], [2, 6], [4, 9]][level]), some = (a, b) => int(r, a, b) * (r() < .5 ? -1 : 1), steps = [() => [1], () => [some(1, 1)], () => [some(1, 3)], () => [start], () => [some(1, 4), some(1, 4)]][level](), sol = start + sum(steps);
    if (sol < 1 || start + steps[0] < 1 || start + steps[0] > 15 || sol > (level === 2 ? 9 : 15)) continue; return { start, steps, leaves: level > 1, show: 'num', choices: three(r, sol, [sol - 1, sol + 1, sol + 2, start]), sol };
  }
}
/** Der Specht klopft: zählen mit den Ohren, zuletzt zwei Gruppen zusammen. */
export function knock(level, r = Math.random) {
  const groups = [() => [int(r, 1, 3)], () => [int(r, 2, 5)], () => [int(r, 4, 7)], () => [int(r, 6, 10)], () => [int(r, 3, 6), int(r, 2, 5)]][level](), sol = sum(groups); return { groups, show: level < 2 ? 'dots' : 'num', choices: three(r, sol), sol };
}
/** Auf welcher Seite der Wippe liegt mehr? -1 links, 0 gleich viel, 1 rechts. wide: Diese Seite liegt weiter auseinander, before: So viele lagen zuerst auf jeder Seite. */
export function more(level, r = Math.random) {
  const sol = pick(r, level ? [-1, 0, 1] : [-1, 1]), wide = pick(r, [-1, 1]), choices = [-1, 0, 1];
  if (level === 3) { const n = int(r, 4, 7); return { left: [n + (sol < 0)], right: [n + (sol > 0)], before: n, wide, choices, sol }; }
  const few = int(r, ...[[1, 3], [2, 5], [4, 8], 0, [5, 9]][level]), many = few + (level === 0 ? 2 : level === 4 ? int(r, 1, 2) : 1), a = sol < 0 ? many : few, b = sol > 0 ? many : few;
  if (level < 4) return { left: [a], right: [b], wide, choices, sol }; const t = int(r, 1, a - 1); return { left: [t, a - t], right: [b], sacks: true, choices, sol };
}

/* ---------- Bauinsel ---------- */
const SIZE = [[2, 2, 1], [2, 2, 2], [3, 2, 3], [3, 3, 3], [4, 3, 3]], FEW = [2, 3, 6, 9, 12], MANY = [4, 7, 12, 18, 24];
/** Würfelhaus: h sind die Höhen, Zeile 0 liegt hinten. Nach vorne wird es nie höher, damit das Bild keinen Würfel verdeckt. plan: statt des Bildes Zahlen von oben. cols: so viele Farben zeigt das Bild, jedes Stockwerk hat seine eigene. */
export function cubes(level, r = Math.random) {
  const [w, d, top] = SIZE[level];
  for (;;) {
    const h = Array.from({ length: d }, () => Array(w).fill(0)); for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) h[y][x] = int(r, !x && !y ? top : 0, Math.min(top, y ? h[y - 1][x] : top, x ? h[y][x - 1] : top));
    const n = sum(h.flat()), plan = level > 2; if (n >= FEW[level] && n <= MANY[level]) return { w, d, top, h, n, plan, cols: plan ? 0 : Math.min(3, Math.max(...h.flat())), sol: h.map(row => row.map(k => Array.from({ length: k }, (_, z) => z % 3))) };
  }
}
/** Umriss eines Würfelhauses von links vorne (-1) oder rechts vorne (1), als Höhen von links nach rechts. */
export const outlineOf = (h, side) => side < 0 ? h[0].map((_, x) => Math.max(...h.map(row => row[x]))) : h.map(row => Math.max(...row)).reverse();
/** Welcher Umriss passt zur Blickrichtung? */
export function views(level, r = Math.random) {
  for (;;) {
    const { h } = cubes(Math.min(3, level + (level < 3 ? 1 : 0)), r), side = level ? pick(r, [-1, 1]) : -1, sol = outlineOf(h, side), top = Math.max(...sol);
    const near = [outlineOf(h, -side), [...sol].reverse(), ...sol.flatMap((_, i) => [-1, 1].map(d => sol.map((v, j) => i === j ? v + d : v)))].filter(a => a.length === sol.length && a.every(v => v >= 0 && v <= top + 1) && Math.max(...a) > 0);
    const wrong = [...new Set(shuffle(r, near).map(String))].filter(a => a !== String(sol)).slice(0, 2).map(a => a.split(',').map(Number)); if (wrong.length === 2) return { h, side, tint: level < 3, choices: shuffle(r, [sol, ...wrong]), sol };
  }
}

/** Stimmt die Antwort? Gerechnet wird nur aus der Aufgabe, nie aus `sol`. */
export const RIGHT = {
  sort: (t, a) => a.length === t.items.length && a.every((i, j) => !!t.baskets[i] && fits(t.baskets[i], t.items[j])),
  glance: (t, n) => n === sum(t.groups), birds: (t, n) => n === t.start + sum(t.steps), knock: (t, n) => n === sum(t.groups), more: (t, n) => n === Math.sign(sum(t.right) - sum(t.left)),
  /** a: je Feld die Farben von unten nach oben. Zeigt das Bild verschiedene Farben, zählen sie mit. */
  cubes: (t, a) => t.h.every((row, y) => row.every((n, x) => a[y][x].length === n && (t.cols < 2 || a[y][x].every((c, z) => c === z % 3)))),
  views: (t, a) => String(a) === String(outlineOf(t.h, t.side)),
};
export const MAKE = { sort, glance, birds, knock, more, cubes, views };
