// Welche Aufgabe kommt wo? Aufgaben gehören nicht fest zu einem Ort, sondern wandern zum Kind.
// Jeder Ort (Hindernis, Tierfreund, Beet, Teil einer Station) fragt hier nach der Art, die nach dem Lernstand als Nächstes dran ist.
// So übt ein Kind alles, auch wenn es immer auf seiner Lieblingsinsel bleibt.
import { AGES, MAX, START, ready } from './math.js';
import { due, today } from './practice.js';

export const KINDS = Object.keys(MAX);
/** Arten für Hindernisse, die einen Weg versperren. Säen, Teilen, Bezahlen, Fischfang und Glücksbeutel passen nur zu Tieren, Beeten und Stationen. */
export const WAYS = KINDS.filter(k => !['garden', 'animals', 'market', 'chart', 'luck'].includes(k));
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
/**
 * Art der Aufgabe an einem Ort. Sie bleibt dort, bis das Kind sie löst oder den Ort verlässt, damit das Bild in der Sprechblase nicht wechselt.
 * o: id, place = Ort in der Navigation, by = was dort zu Hause ist, way = versperrt einen Weg
 */
export function kindAt(P, o, r = Math.random) {
  if (o.by === 'bridge' && o.way && !P.skills.bridge.solved) return 'bridge'; // Der Anfang des Spiels ist immer eine Brücke.
  const old = P.jobs[o.id]; if (old && ready(old.k, P)) return old.k;
  const need = needs(P), here = Object.entries(P.jobs).filter(([id, j]) => id !== o.id && j.at === o.place).map(([, j]) => j.k);
  // Was hier zu Hause ist, hat einen kleinen Vorsprung, damit jeder Ort seinen Charakter behält. Zweimal dasselbe Zeichen nebeneinander ist selten.
  const score = k => need[k] + (k === o.by ? .6 : 0) - here.filter(h => h === k).length * 2 + r() * .4;
  const k = (o.way ? WAYS : KINDS).filter(k => k in need).map(k => [score(k), k]).sort((a, b) => b[0] - a[0])[0][1];
  P.jobs[o.id] = { k, at: o.place, n: solved(P) }; return k;
}
/** Nach einer gelösten Aufgabe: Der Ort ist frei und bekommt beim nächsten Mal eine neue. */
export function doneAt(P, id) { delete P.jobs[id]; }
/** Merkt sich die zuletzt gelösten Arten. */
export function trail(P, kind) { P.trail = [...P.trail, kind].slice(-TRAIL); }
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
