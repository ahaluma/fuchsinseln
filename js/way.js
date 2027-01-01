// Wasserwege: Das Boot fährt um Inseln herum, statt sie zu überqueren.
// Nur die Insel, auf der die Fahrt beginnt oder endet, wird betreten.
const CELL = 40, WW = 8700, WH = 4400, NX = Math.ceil(WW / CELL), NY = Math.ceil(WH / CELL);
/** Abstand des Bootes zum Ufer: gewöhnlich, und in einer engen Durchfahrt, wenn sie einen großen Umweg spart. */
const SHORE = 58, NARROW = 34;

/** Welle am Ufer einer Insel in der Richtung a. */
export const wob = (i, a) => 1 + .055 * Math.sin(3 * a + i.x) + .035 * Math.sin(5 * a + i.y);
/** Liegt der Punkt auf der Insel? k vergrößert sie im Verhältnis, more um einen festen Rand. */
export const inside = (i, x, y, k = 1, more = 0) => { const u = (x - i.x) / (i.rx + more), v = (y - i.y) / (i.ry + more); if (u * u + v * v > k * k * 1.2) return false; const q = k * wob(i, Math.atan2(v, u)); return u * u + v * v < q * q; };

/** Versperrt diese Insel dem Boot hier den Weg? Am eigenen Ufer (`own`) bleiben nur Schluchten, Felswände und das Land dahinter gesperrt. */
function shut(i, x, y, own, shore) {
  if (own) return !!i.region && (inside(i, x, y, 1, shore) && i.region.zone(x, y) !== 'low' || inside(i, x, y, 1.05) && i.region.gap(x, y, 8));
  return inside(i, x, y, 1, shore) || !!i.high && inside(i, x, y - i.drop, 1, shore - 20);
}

/** Wegsuche für eine Welt aus Inseln. Gibt eine Funktion zurück: route(von, nach) nennt die Punkte bis zum Ziel, das Ziel eingeschlossen. */
export function waterways(isles) {
  const wide = channel(isles, SHORE), narrow = channel(isles, NARROW), long = (a, way) => way ? way.reduce((n, p) => { n += Math.hypot(p.x - a.x, p.y - a.y); a = p; return n; }, 0) : Infinity;
  return (from, to) => { const a = wide(from, to); if (a?.length === 1) return a; const b = narrow(from, to); return (long(from, b) < long(from, a) * .85 ? b : a) || [to]; };
}

function channel(isles, shore) {
  let grid = null; // je Feld: welche Inseln es versperren, als Bitmuster
  const build = () => { grid = new Uint32Array(NX * NY); isles.forEach((i, n) => { for (let c = 0; c < NX * NY; c++) if (shut(i, ...mid(c), false, shore)) grid[c] |= 1 << n; }); };
  const mid = c => [(c % NX + .5) * CELL, (Math.floor(c / NX) + .5) * CELL];
  return (from, to) => {
    if (!grid) build();
    const own = isles.map(i => !i.high && [from, to].some(p => inside(i, p.x, p.y))), mask = own.reduce((m, o, n) => o ? m & ~(1 << n) : m, ~0), mine = isles.filter((i, n) => own[n] && i.region);
    const solid = (x, y, d) => isles.some((i, n) => shut(i, x, y, own[n], d));
    const clear = (a, b, d = shore) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 16); for (let k = 0; k <= n; k++) if (solid(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n, d)) return false; return true; };
    const known = new Int8Array(NX * NY), open = c => { if (!known[c]) known[c] = grid[c] & mask || mine.some(i => shut(i, ...mid(c), true, shore)) ? 1 : 2; return known[c] === 2; };
    if (from.x === to.x && from.y === to.y || clear(from, to)) return [to];
    // Das nächste freie Feld, wenn der Fuchs oder das Ziel dicht am Ufer liegt.
    const berth = p => { const near = []; for (let c = 0; c < NX * NY; c++) { const [x, y] = mid(c), d = Math.hypot(x - p.x, y - p.y); if (d < 520 && open(c)) near.push([d, c, { x, y }]); } near.sort((a, b) => a[0] - b[0]); return (near.find(q => clear(p, q[2], 2)) || near[0])?.[1] ?? -1; };
    const a = berth(from), b = berth(to); if (a < 0 || b < 0) return null;
    const cells = search(a, b, open); if (!cells) return null;
    // Unnötige Zwischenpunkte weglassen, dann die Ecken abrunden.
    const raw = [from, ...cells.map(c => { const [x, y] = mid(c); return { x, y }; }), to], pts = [from]; for (let k = 0; k < raw.length - 1;) { let j = raw.length - 1; while (j > k + 1 && !clear(raw[k], raw[j])) j--; pts.push(raw[j]); k = j; }
    let way = pts; for (let r = 0; r < 3; r++) way = way.flatMap((p, k) => {
      const o = way[k - 1], n = way[k + 1]; if (!o || !n) return [p]; const cut = q => { const d = Math.hypot(q.x - p.x, q.y - p.y), m = Math.min(d / 4, 150) / (d || 1); return { x: p.x + (q.x - p.x) * m, y: p.y + (q.y - p.y) * m }; }, A = cut(o), B = cut(n); return clear(A, B) ? [A, B] : [p];
    });
    return way.slice(1);
  };
}

/** Kürzester Weg über freie Felder (A*), oder null. */
function search(a, b, open) {
  const cost = new Float32Array(NX * NY).fill(Infinity), prev = new Int32Array(NX * NY).fill(-1), done = new Uint8Array(NX * NY), heap = [], bx = b % NX, by = Math.floor(b / NX);
  const left = c => { const x = Math.abs(c % NX - bx), y = Math.abs(Math.floor(c / NX) - by); return Math.max(x, y) + .4142 * Math.min(x, y); };
  const push = (f, c) => { let k = heap.push([f, c]) - 1; while (k) { const u = k - 1 >> 1; if (heap[u][0] <= heap[k][0]) break; [heap[u], heap[k]] = [heap[k], heap[u]]; k = u; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let k = 0;;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
  cost[a] = 0; push(left(a), a);
  while (heap.length) {
    const c = pop(); if (c === b) { const out = []; for (let q = b; q >= 0; q = prev[q]) out.unshift(q); return out; } if (done[c]) continue; done[c] = 1;
    const x = c % NX, y = Math.floor(c / NX);
    for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const X = x + dx, Y = y + dy, n = Y * NX + X; if (!dx && !dy || X < 0 || Y < 0 || X >= NX || Y >= NY || done[n] || !open(n)) continue; const k = cost[c] + (dx && dy ? 1.4142 : 1); if (k < cost[n]) { cost[n] = k; prev[n] = c; push(k + left(n), n); } }
  }
  return null;
}
