// Aufgaben der Inseln mit eigenen Spielen: Wald-, Igel-, Strand- und Eisinsel (Vorschule), Bau-, Kisten-, Bahn- und Krakeninsel (Grundschule).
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

/* ---------- Igelinsel ---------- */
/** Kaninchen: jedem eine Möhre. show: here = alle zu sehen, brief = nur kurz, num = nur die Zahl am Schild. start: so viele Möhren liegen schon da. */
export function feed(level, r = Math.random) { const sol = int(r, ...[[1, 3], [3, 6], [2, 5], [4, 9], [6, 10]][level]); return { n: sol, start: level === 4 ? int(r, 2, sol - 1) : 0, show: ['here', 'here', 'brief', 'num', 'num'][level], sol }; }
/** Stimmt das? `start` Möhren liegen schon da. Das Kind ändert nur, wenn es nicht passt. parts: Auf dem Schild steht eine Rechnung. */
export function check(level, r = Math.random) { const sol = int(r, ...[[2, 3], [4, 6], [3, 5], [4, 9], [5, 9]][level]), a = int(r, 1, sol - 1); return { n: sol, start: Math.max(1, Math.min(10, sol + pick(r, level < 3 ? [-1, 0, 1] : [-2, -1, 0, 0, 1, 2]))), show: ['here', 'here', 'brief', 'num', 'num'][level], ...(level === 4 && { parts: [a, sol - a] }), sol }; }
/** Bilder auf den Karten, Namen aus js/art.js. */
export const PICS = ['apple', 'pear', 'cherry', 'melon', 'carrot', 'teddy', 'kite', 'umbrella', 'rocket', 'balloon', 'sandcastle', 'birdhouse', 'bird', 'lighthouse', 'igloo', 'fl0'];
/** Kartenpaare: gleiche Bilder, später Zahl und Punkte. sol: die Paare als Nummern der Karten. */
export function memory(level, r = Math.random) {
  const n = [3, 4, 6, 6, 8][level], nums = level > 2, keys = nums ? shuffle(r, Array.from({ length: level > 3 ? 10 : 6 }, (_, i) => i + 1)).slice(0, n) : shuffle(r, PICS).slice(0, n);
  const cards = shuffle(r, keys.flatMap(k => nums ? [{ k, art: 'num' }, { k, art: 'dots' }] : [{ k }, { k }])); return { cards, sol: keys.map(k => cards.flatMap((c, i) => c.k === k ? [i] : [])) };
}
/** Plätze auf einer Scheibe: ein Ring, ab sechs Bildern dazu eines in der Mitte. */
const RING = n => { const m = n > 5 ? n - 1 : n, q = n < 4 ? .5 : n < 6 ? .58 : .66; return [...Array.from({ length: m }, (_, i) => [Math.sin(i / m * Math.PI * 2) * q, -Math.cos(i / m * Math.PI * 2) * q]), ...(n > 5 ? [[0, 0]] : [])]; };
/** Gleiches Bild: drei Runden mit je zwei Scheiben a und b. Genau ein Bild ist auf beiden. */
export function pairs(level, r = Math.random) {
  const n = level + 3, rounds = [], sol = []; while (sol.length < 3) {
    const p = shuffle(r, PICS); if (sol.includes(p[0])) continue; const disc = list => { const o = shuffle(r, RING(n)); return list.map((k, i) => ({ k, x: o[i][0], y: o[i][1], s: level > 1 ? .8 + r() * .2 : 1, r: level > 1 ? r() * 1.2 - .6 : 0 })); };
    rounds.push({ a: disc([p[0], ...p.slice(1, n)]), b: disc([p[0], ...p.slice(n, 2 * n - 1)]) }); sol.push(p[0]);
  } return { rounds, sol };
}

/* ---------- Kisteninsel ---------- */
/** Kistenschiff. mode: fill = laden, bis `goal` Kisten an Bord sind, join = a liegt an Bord und b kommt dazu, give = von a Kisten b herausgeben. tens: Es gibt ganze Paletten zu zehn. sol ist die gesuchte Anzahl. */
export function cargo(level, r = Math.random) {
  if (!level) { const goal = int(r, 11, 16); return { mode: 'fill', goal, start: goal - int(r, 3, 6), tens: false, sol: goal }; } if (level === 1) { const goal = int(r, 2, 6) * 10 + int(r, 1, 7); return { mode: 'fill', goal, start: 0, tens: true, sol: goal }; }
  // Zuerst die Summe, dann zwei Ladungen daraus, auf Stufe 4 mit Übertrag.
  if (level < 4) { const c = level - 2, z = int(r, 2, 7), e = c ? int(r, 1, 8) : int(r, 2, 9), a = int(r, Math.max(1, z - 3 - c), Math.min(4, z - 1)) * 10 + (c ? int(r, Math.max(4, e + 1), 9) : int(r, 1, Math.min(6, e - 1))), goal = z * 10 + e; return { mode: 'join', a, b: goal - a, goal, sol: goal }; }
  // Die Einer zusammen sind über zehn. Eine Palette muss also geöffnet werden.
  const z = int(r, 0, 2), e = int(r, 2, 9), b = z * 10 + e, goal = int(r, z ? 0 : 1, 4 - z) * 10 + int(r, 11 - e, Math.min(9, 15 - e)); return { mode: 'give', a: b + goal, b, goal, sol: b };
}
/** Große Zahlen. parts: [Wert, Anzahl] je Stellenwert, auf der letzten Stufe n auf `round` runden. */
export function place(level, r = Math.random) {
  if (level === 4) { const round = pick(r, [10, 100, 1000]), k = String(round).length + int(r, 1, 2), sol = int(r, 10 ** (k - 1) / round + 1, 10 ** k / round - 1) * round; for (;;) { const n = sol + int(r, -round / 2, round / 2 - 1); if (n !== sol) return { n, round, sol }; } }
  for (;;) {
    const len = [2, 3, 4, int(r, 5, 6)][level], z = Array.from({ length: len }, (_, i) => int(r, i ? 0 : 1, 9)); if (z.filter(Boolean).length < 2 || (level === 1 || level === 2) && !z.includes(0) && r() < .6) continue;
    const parts = z.map((v, i) => [10 ** (len - 1 - i), v]).filter(t => t[1]); return { parts: level ? shuffle(r, parts) : parts, sol: Number(z.join('')) };
  }
}
const carries = (a, b) => { let c = 0, n = 0; while (a || b) { c = a % 10 + b % 10 + c > 9 ? 1 : 0; n += c; a = Math.floor(a / 10); b = Math.floor(b / 10); } return n; };
/** Schriftlich rechnen. Plus und Minus zerlegen ein Ergebnis, beim Malnehmen stehen beide Faktoren zuerst fest. */
export function column(level, r = Math.random) {
  if (level === 3) { const b = int(r, 2, 9), a = int(r, 102, 999); return { a, b, op: '·', sol: a * b }; }
  for (;;) { const top = level === 4, g = top ? int(r, 10000, 999999) : int(r, 210, 999), b = top ? int(r, 1000, g - 1000) : int(r, 101, g - 101), a = g - b, u = carries(a, b); if (a < 100 || (level ? !u : u)) continue; return level === 2 || top && r() < .5 ? { a: g, b, op: '−', sol: a } : { a, b, op: '+', sol: g }; }
}

/* ---------- Strandinsel ---------- */
/** Nach Plan legen. plan: je Feld das Ding 0 bis 3 oder null, items: die Dinge in der Auswahl, hide: Der Plan ist nur kurz zu sehen. sol: je Ding sein Feld. */
export function plan(level, r = Math.random) {
  const [w, h, n] = [[3, 1, 2], [2, 2, 3], [3, 2, 4], [3, 3, 5], [3, 3, 5]][level], sol = shuffle(r, Array.from({ length: w * h }, (_, i) => i)).slice(0, n), items = level < 3 ? shuffle(r, [0, 1, 2, 3]).slice(0, n) : Array.from({ length: n }, () => int(r, 0, 3)), plan = Array(w * h).fill(null); sol.forEach((p, i) => { plan[p] = items[i]; }); return { w, h, plan, items, hide: level === 4, sol };
}
/** Der Größe nach ordnen. v: die Bretter durcheinander, down: von groß nach klein, nums: Es sind nur Zahlen zu sehen. */
export function order(level, r = Math.random) {
  const n = [3, 4, 5, 5, 6][level], down = level > 1 && r() < .5, from = (a, k) => Array.from({ length: k }, (_, i) => a + i), sol = shuffle(r, [[2, 5, 8], [1, 3, 5, 7, 9], from(2, 7), from(3, 8), from(2, 19)][level]).slice(0, n).sort((a, b) => down ? b - a : a - b); for (;;) { const v = shuffle(r, sol); if (String(v) !== String(sol)) return { v, down, nums: level === 4, sol }; }
}
/** Der Erste bis Neunte von n Fröschen, gezählt ab der Fahne. front: wo sie steht, card: Ein Bild zeigt die Reihe. sol: Platz von links, ab 0. */
export function rank(level, r = Math.random) { const n = [3, 5, 6, 8, 10][level], p = int(r, level > 2 ? 4 : 1, level > 3 ? 9 : n), front = level > 1 ? pick(r, ['left', 'right']) : 'left'; return { n, p, front, card: level < 2, sol: front === 'left' ? p - 1 : n - p }; }

/* ---------- Bahninsel ---------- */
const BITS = { cm: [50, 20, 10], dm: [10, 5, 1], km: [1000, 500, 100], kmk: [1000, 500, 100], mk: [100, 50, 5], mm: [10, 5, 1] };
/** Gleise nach Maß. n: Länge der Lücke in der kleinsten Einheit, pieces: Stücke zur Auswahl, jedes beliebig oft. Mit `from` liegt ein Maßband daneben, das dort beginnt, und genau ein Stück passt. */
export function track(level, r = Math.random) {
  if (level < 2) { const sol = int(r, 2, level ? 6 : 9), from = level ? int(r, 1, 10 - sol) : 0, near = shuffle(r, [sol - 1, sol + 1, sol + 2]).filter(v => v > 0 && v <= 10), wrong = [...new Set([...(level ? [from + sol] : []), ...near])].slice(0, 2); return { n: sol, from, unit: 'm', pieces: [sol, ...wrong].sort((a, b) => a - b), sol: [sol] }; }
  const unit = pick(r, [['cm'], ['dm', 'km'], ['kmk', 'mk', 'mm']][level - 2]), pieces = BITS[unit]; for (;;) { const z = [int(r, unit === 'cm' ? 0 : 1, 3), int(r, 0, 1), int(r, 0, 4)]; if (!z[1] && !z[2] || sum(z) < 2 || sum(z) > 7) continue; const sol = z.flatMap((k, i) => Array(k).fill(pieces[i])); return { n: sum(sol), unit, pieces, sol }; }
}
/** Rundkurs: ein Rechteck aus genau n Schienen. area: so viele Felder soll es umschließen, most: möglichst viele. Die Antwort sind Breite und Höhe. */
export function loop(level, r = Math.random) {
  const n = pick(r, [[8, 10], [12, 14], [10, 12], [14, 16], [12, 14, 16]][level]), half = n / 2, b = level === 4 ? Math.floor(half / 2) : int(r, 1, Math.floor(half / 2)), sol = [half - b, b]; return { n, ...((level === 2 || level === 3) && { area: sol[0] * sol[1] }), ...(level === 4 && { most: true }), sol };
}

/* ---------- Eisinsel ---------- */
export const DIR = { l: [-1, 0], u: [0, -1], d: [0, 1], r: [1, 0] };
const find = (a, x, y) => a.findIndex(p => p[0] === x && p[1] === y);
/** Läuft Schritte ab. end: Platz, got: eingesammelte Kugeln, stop: 'edge' oder 'hole', wenn Schritt i nicht weitergeht. */
export function trip(t, steps) { let [x, y] = t.start, i = 0; const got = new Set(); for (const d of steps) { const a = x + DIR[d][0], b = y + DIR[d][1]; if (a < 0 || b < 0 || a >= t.w || b >= t.h) return { end: [x, y], got, stop: 'edge', i }; x = a; y = b; if (find(t.holes, x, y) >= 0) return { end: [x, y], got, stop: 'hole', i }; const k = find(t.balls, x, y); if (k >= 0) got.add(k); i++; } return { end: [x, y], got, i }; }
/** Kürzester Weg über alle übrigen Kugeln zum Ziel. */
export function shortest(t, from = t.start, have = new Set()) {
  const key = (x, y, g) => `${x},${y},${[...g].sort()}`, todo = [{ p: from, g: new Set(have), s: [] }], seen = new Set([key(...from, have)]);
  for (const q of todo) { if (q.p[0] === t.goal[0] && q.p[1] === t.goal[1] && q.g.size === t.balls.length) return q.s; for (const d in DIR) { const x = q.p[0] + DIR[d][0], y = q.p[1] + DIR[d][1]; if (x < 0 || y < 0 || x >= t.w || y >= t.h || find(t.holes, x, y) >= 0) continue; const g = new Set(q.g), k = find(t.balls, x, y); if (k >= 0) g.add(k); const n = key(x, y, g); if (!seen.has(n)) { seen.add(n); todo.push({ p: [x, y], g, s: [...q.s, d] }); } } }
  return null;
}
/** Weg zum Eisladen. Zuerst entsteht ein Weg ohne Kreuzung, dann kommen Löcher und Kugeln dazu. live: Jeder Tipp ist ein Schritt, max: so viele Schritte sind erlaubt. */
export function route(level, r = Math.random) {
  const [w, h, n, holes, balls] = [[3, 2, 2, 0, 0], [4, 3, 4, 0, 0], [4, 3, 4, 3, 0], [5, 3, 5, 3, 1], [5, 4, 6, 4, 2]][level];
  for (;;) {
    const p = [[int(r, 0, w - 1), int(r, 0, h - 1)]], sol = []; while (sol.length < n) { const [x, y] = p.at(-1), d = shuffle(r, Object.keys(DIR)).find(d => { const a = x + DIR[d][0], b = y + DIR[d][1]; return a >= 0 && b >= 0 && a < w && b < h && find(p, a, b) < 0; }); if (!d) break; sol.push(d); p.push([x + DIR[d][0], y + DIR[d][1]]); } if (sol.length < n) continue;
    const free = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (find(p, x, y) < 0) free.push([x, y]);
    const t = { w, h, start: p[0], goal: p.at(-1), holes: shuffle(r, free).slice(0, holes), balls: shuffle(r, p.slice(1, -1)).slice(0, balls), live: level < 2, max: 12 }, best = shortest(t); if (best.length < Math.min(n, 2 + level)) continue; if (level === 4) t.max = best.length; return { ...t, sol: level === 4 ? best : sol };
  }
}
/** Eisbecher. card: Sorten von unten nach oben, show: 'card', 'flash' (nur kurz) oder 'count'. Dann zählt nur: n Kugeln, davon k von der Sorte c. */
export function scoop(level, r = Math.random) {
  const n = [2, 3, 4, int(r, 4, 5), int(r, 5, 7)][level]; if (level === 4) { const c = int(r, 0, 3), k = int(r, 2, n - 2); return { n, c, k, show: 'count', sol: [...Array(k).fill(c), ...Array(n - k).fill((c + 1) % 4)] }; }
  const sol = Array.from({ length: n }, () => int(r, 0, level ? 3 : 2)); return { n, card: [...sol], show: level === 3 ? 'flash' : 'card', sol };
}

/* ---------- Krakeninsel ---------- */
/** Perlen nehmen: abwechselnd 1 bis k, das Kind beginnt, wer die letzte nimmt, gewinnt. Vom letzten Zug aus rückwärts gebaut. clever: Der Krake nutzt jeden Fehler. sol: alle Züge. */
export function nim(level, r = Math.random) { const k = [2, 2, 3, 3, 4][level], rounds = pick(r, [[1, 2], [2, 3], [1, 2], [2, 3, 4], [3, 4]][level]), sol = [int(r, 1, k)]; for (let i = 0; i < rounds; i++) { const x = int(r, 1, k); sol.unshift(k + 1 - x, x); } return { n: sum(sol), k, clever: level > 0, sol }; }
/** Sicherer Zug: Danach bleibt ein Vielfaches von k + 1 übrig. Gibt es keinen, 0. */
export const pearls = (rest, k) => rest % (k + 1);
/** Alle Möglichkeiten, mit dem roten und dem blauen Würfel n zu erreichen, als Ziffernpaare. */
export const ways = ({ n, op }) => Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, i % 6 + 1]).filter(([a, b]) => (op === '×' ? a * b : a + b) === n).map(p => p.join(''));
/** Zwei Würfel: alle Möglichkeiten für n finden, auf der letzten Stufe mit Mal. */
export function dice(level, r = Math.random) { const t = { n: pick(r, [[3, 4], [5, 9], [6, 8], [7], [4, 6, 12]][level]), op: level === 4 ? '×' : '+' }; return { ...t, sol: shuffle(r, ways(t)) }; }

/** Stimmt die Antwort? Gerechnet wird nur aus der Aufgabe, nie aus `sol`. */
export const RIGHT = {
  sort: (t, a) => a.length === t.items.length && a.every((i, j) => !!t.baskets[i] && fits(t.baskets[i], t.items[j])),
  glance: (t, n) => n === sum(t.groups), birds: (t, n) => n === t.start + sum(t.steps), knock: (t, n) => n === sum(t.groups), more: (t, n) => n === Math.sign(sum(t.right) - sum(t.left)),
  /** a: je Feld die Farben von unten nach oben. Zeigt das Bild verschiedene Farben, zählen sie mit. */
  cubes: (t, a) => t.h.every((row, y) => row.every((n, x) => a[y][x].length === n && (t.cols < 2 || a[y][x].every((c, z) => c === z % 3)))),
  views: (t, a) => String(a) === String(outlineOf(t.h, t.side)),
  feed: (t, n) => n === t.n, check: (t, n) => n === (t.parts ? sum(t.parts) : t.n),
  /** a: gefundene Paare. Alle Karten müssen vergeben sein, jede nur einmal. */
  memory: (t, a) => new Set(a.flat()).size === t.cards.length && a.length * 2 === t.cards.length && a.every(([i, j]) => i !== j && t.cards[i].k === t.cards[j].k),
  pairs: (t, a) => a.length === t.rounds.length && t.rounds.every((q, i) => [q.a, q.b].every(d => d.some(b => b.k === a[i]))),
  cargo: (t, n) => n === (t.mode === 'fill' ? t.goal : t.mode === 'join' ? t.a + t.b : t.b), place: (t, n) => n === (t.round ? Math.floor(t.n / t.round + .5) * t.round : sum(t.parts.map(([v, k]) => v * k))),
  column: (t, n) => n === (t.op === '+' ? t.a + t.b : t.op === '−' ? t.a - t.b : t.a * t.b),
  plan: (t, a) => a.length === t.items.length && new Set(a).size === a.length && a.every((p, i) => t.plan[p] === t.items[i]), order: (t, a) => a.length === t.v.length && a.every((x, i) => t.v.includes(x) && (!i || (t.down ? x < a[i - 1] : x > a[i - 1]))),
  rank: (t, i) => (t.front === 'left' ? i + 1 : t.n - i) === t.p, track: (t, a) => a.every(v => t.pieces.includes(v)) && sum(a) === t.n,
  loop: (t, [a, b]) => a > 0 && b > 0 && 2 * (a + b) === t.n && (!t.area || a * b === t.area) && (!t.most || Math.abs(a - b) < 2),
  route: (t, a) => { const e = trip(t, a); return !e.stop && a.length <= t.max && e.end[0] === t.goal[0] && e.end[1] === t.goal[1] && e.got.size === t.balls.length; },
  scoop: (t, a) => a.length === t.n && (t.card ? a.every((v, i) => v === t.card[i]) : a.filter(v => v === t.c).length === t.k),
  nim: (t, a) => a.length % 2 === 1 && a.every(v => v >= 1 && v <= t.k) && sum(a) === t.n,
  dice: (t, a) => new Set(a).size === a.length && a.length === ways(t).length && a.every(k => (t.op === '×' ? k[0] * k[1] : Number(k[0]) + Number(k[1])) === t.n),
};
export const MAKE = { sort, glance, birds, knock, more, cubes, views, feed, check, memory, pairs, cargo, place, column, plan, order, rank, track, loop, route, scoop, nim, dice };
