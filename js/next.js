// Welche Aufgabe kommt wo? Jede Stelle hat eine Gruppe von Aufgaben, die zu ihr passt: Am Beet wird gesät, am Fluss gebaut.
// Innerhalb der Gruppe wählt der Lernstand, was als Nächstes dran ist.
// Beete, Teiche, Brunnen und Türme (js/sites.js) stehen an jedem Ort. So übt ein Kind alles, auch wenn es immer auf seiner Lieblingsinsel bleibt.
import { AGES, ISLE, MAX, START, ready } from './math.js';
import { due, today } from './practice.js';

/** Arten, die überall vorkommen. Die eigenen Spiele einer Insel (ISLE) gehören nicht dazu: Sie stehen nur dort und warten immer. */
export const KINDS = Object.keys(MAX).filter(k => !ISLE.includes(k));
const own = o => ISLE.includes(o.set);
/** Welche Aufgaben zu welcher Stelle passen. Jede Stelle nennt ihre Gruppe in `set`. */
export const GROUPS = {
  bed: ['garden', 'wings'],
  river: ['bridge', 'lift', 'steps', 'pattern', 'magic', 'water', 'dive', 'drum', 'wings'],
  wall: ['gate', 'stairs', 'shapes', 'clock'],
  span: ['bridge', 'lift'],
  pal: ['animals', 'market', 'chart', 'luck', 'drum'],
  // Bauwerke aus js/sites.js
  pond: ['bridge', 'lift', 'steps', 'pattern', 'magic', 'dive'],
  well: ['water'],
  tower: ['stairs', 'gate', 'shapes', 'clock'],
  // Teile der Stationen
  panel: ['shapes', 'pattern'], mast: ['stairs', 'clock'], lock: ['gate', 'clock', 'shapes'], crane: ['lift'], rover: ['steps', 'magic'], dish: ['wings'],
  // Eigene Spiele der Waldinsel und der Bauinsel
  ...Object.fromEntries(ISLE.map(k => [k, [k]])),
};
/** Ein Bauwerk wird gebraucht, wenn eine seiner Aufgaben zu den dringendsten gehört: TOP Arten kommen infrage, höchstens LIVE Bauwerke je Ort rufen gleichzeitig. */
export const TOP = 7, LIVE = 3;
/** So viele zuletzt gelöste Arten merkt sich das Spiel. */
export const TRAIL = 36;
const solved = P => Object.values(P.skills).reduce((a, s) => a + s.solved, 0);

/** Das Alter, zu dem Stufe `l` einer Art passt. Damit lassen sich verschieden lange Stufenleitern vergleichen. */
export function ageOf(kind, l) {
  const S = START[kind]; if (l >= S.at(-1)) return AGES.at(-1);
  const i = S.findLastIndex(v => v <= l); return AGES[i] + (l - S[i]) / (S[i + 1] - S[i]);
}
/** Wie dringend jede Art für dieses Kind ist: Wo es weiter zurückliegt, was lange nicht dran war und was wiederholt werden soll, zählt mehr. */
export function needs(P, day = today()) {
  const kinds = KINDS.filter(k => ready(k, P)), ages = Object.fromEntries(kinds.map(k => [k, ageOf(k, P.skills[k].l)])), mean = kinds.reduce((a, k) => a + ages[k], 0) / kinds.length;
  // Je mehr Arten es gibt, desto länger zählt das Warten. Sonst gälten zu viele als gleich lange her.
  const long = kinds.length + 3;
  return Object.fromEntries(kinds.map(k => {
    const at = P.trail.lastIndexOf(k), rest = at < 0 ? TRAIL : P.trail.length - 1 - at, p = P.practice[k];
    return [k, Math.max(-1.5, Math.min(1.5, mean - ages[k])) + Math.min(rest, long) / long * 3 + (p && due(p, P.skills[k].l, day) !== null ? .8 : 0)];
  }));
}
/** Die Aufgabe, die an einer Stelle schon wartet. Passt sie nicht zur Gruppe, zum Beispiel aus einem alten Spielstand, zählt sie nicht. */
const job = (P, o) => { const k = P.jobs[o.id]?.k; return k && GROUPS[o.set].includes(k) && ready(k, P) ? k : null; };
/**
 * Welche der Bauwerke an einem Ort gerade gebraucht werden. Die anderen stehen fertig da und gehören einfach zur Insel.
 * Was hier schon an einer anderen Stelle wartet, braucht kein Bauwerk. Eines ruft immer, damit es überall etwas zu tun gibt.
 */
export function live(P, all) {
  const sites = all.filter(o => !own(o)); if (sites.length < all.length) return new Set(P.skills.bridge.solved ? [...all.filter(own).map(o => o.id), ...live(P, sites)] : []);
  const on = new Set(sites.filter(o => job(P, o)).map(o => o.id)); if (!sites.length || !P.skills.bridge.solved) return on;
  const need = needs(P), order = Object.keys(need).sort((a, b) => need[b] - need[a]), place = sites[0].place, taken = new Set(Object.values(P.jobs).filter(j => j.at === place).map(j => j.k));
  for (const [n, k] of order.entries()) {
    if (on.size >= LIVE || n >= TOP && on.size) break; if (taken.has(k)) continue;
    const o = sites.find(o => !on.has(o.id) && GROUPS[o.set].includes(k)); if (o) { on.add(o.id); P.jobs[o.id] = { k, at: place, n: solved(P) }; }
  }
  return on;
}
/**
 * Art der Aufgabe an einem Ort. Sie bleibt dort, bis das Kind sie löst oder den Ort verlässt, damit das Bild in der Sprechblase nicht wechselt.
 * o: id, place = Ort in der Navigation, set = Gruppe aus GROUPS, by = was dort zu Hause ist, way = versperrt einen Weg
 */
export function kindAt(P, o, r = Math.random) {
  if (own(o)) return o.set;
  if (o.by === 'bridge' && o.way && !P.skills.bridge.solved) return 'bridge'; // Der Anfang des Spiels ist immer eine Brücke.
  const old = job(P, o); if (old) return old;
  const need = needs(P), here = Object.entries(P.jobs).filter(([id, j]) => id !== o.id && j.at === o.place).map(([, j]) => j.k);
  // Was hier zu Hause ist, hat einen kleinen Vorsprung, damit jeder Ort seinen Charakter behält. Zweimal dasselbe Zeichen nebeneinander ist selten.
  const score = k => need[k] + (k === o.by ? .6 : 0) - here.filter(h => h === k).length * 2 + r() * .4;
  const k = GROUPS[o.set].filter(k => k in need).map(k => [score(k), k]).sort((a, b) => b[0] - a[0])[0][1];
  P.jobs[o.id] = { k, at: o.place, n: solved(P) }; return k;
}
/** Nach einer gelösten Aufgabe: Der Ort ist frei und bekommt beim nächsten Mal eine neue. */
export function doneAt(P, id) { delete P.jobs[id]; }
/** Merkt sich die zuletzt gelösten Arten. Die eigenen Spiele einer Insel zählen nicht, sonst gälte nach ihnen alles andere als lange her. */
export function trail(P, kind) { if (KINDS.includes(kind)) P.trail = [...P.trail, kind].slice(-TRAIL); }
/** Kommt das Kind an einen anderen Ort, wird für den alten Ort und für länger nicht besuchte neu ausgewählt. */
export function moved(P, place) {
  if (!place || place === P.at) return; const n = solved(P);
  for (const [id, j] of Object.entries(P.jobs)) if (j.at === P.at || j.n < n && j.at !== place || j.n < n - 6) delete P.jobs[id]; P.at = place;
}
/** Prüft gespeicherte Angaben. Ältere Spielstände haben noch keine. */
export function cleanNext(f) {
  const ok = k => KINDS.includes(k), obj = o => Object.entries(o && typeof o === 'object' ? o : {});
  f.jobs = Object.fromEntries(obj(f.jobs).filter(([, j]) => j && ok(j.k) && typeof j.at === 'string' && Number.isFinite(j.n)));
  f.made = Object.fromEntries(obj(f.made).filter(([, k]) => ok(k))); f.trail = f.trail.filter(ok).slice(-TRAIL); if (typeof f.at !== 'string') f.at = null;
  f.asked = Object.fromEntries(obj(f.asked).filter(([, n]) => Number.isInteger(n) && n >= 0));
}
