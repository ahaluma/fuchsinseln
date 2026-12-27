// Üben mit Abstand: Dieselbe Aufgabe kommt nicht gleich wieder, und gelernte Stufen kehren nach einigen Tagen kurz zurück.

/** So viele der letzten Aufgaben jeder Art merkt sich das Spiel. */
export const KEEP = 6;
/** Nach so vielen Tagen kommt eine gelernte Stufe wieder. */
export const DAYS = [2, 5, 10];
/** Zwischen zwei Wiederholungen liegen mindestens so viele gewöhnliche Aufgaben derselben Art. */
export const BETWEEN = 2;
/** recent: Kennzeichen der letzten Aufgaben, learned: je Stufe Tag und Zahl der Wiederholungen, run: gewöhnliche Aufgaben seit der letzten Wiederholung. */
export const newPractice = () => ({ recent: [], learned: {}, run: 0 });

/** Fortlaufende Nummer des Tages nach der Uhr des Geräts. */
export const today = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);

/** Kurzes Kennzeichen einer Aufgabe. Die Auswahl und ihre Reihenfolge zählen nicht dazu. */
export function mark(task) {
  const { rods, choices, pairs, pace, uneven, ...rest } = task; let h = 5381;
  for (const c of JSON.stringify(rest)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36);
}
/** Erzeugt mit `make` eine Aufgabe, die nicht unter den letzten war. Gibt es auf einer Stufe zu wenige verschiedene, kommt die, die am längsten her ist. */
export function unlike(p, make) {
  let best, at = Infinity;
  for (let i = 0; i < 40 && at >= 0; i++) { const t = make(), k = p.recent.lastIndexOf(mark(t)); if (k < at) { best = t; at = k; } }
  p.recent = [...p.recent, mark(best)].slice(-KEEP); return best;
}

/** Merkt sich, dass das Kind Stufe `l` geschafft hat. */
export function learn(p, l, day) { p.learned[l] ??= [day, 0]; }
/** Die leichteste Stufe unter `level`, die heute wieder dran ist, oder null. */
export function due(p, level, day) {
  if (p.run < BETWEEN) return null;
  const l = Object.keys(p.learned).map(Number).sort((a, b) => a - b).find(l => l < level && day - p.learned[l][0] >= DAYS[p.learned[l][1]]); return l ?? null;
}
/** Nach einer Wiederholung: Gelang sie, kommt die nächste erst nach der nächsten Frist, sonst beginnen die Fristen neu. War die Pause lang, fallen verpasste Fristen weg. */
export function repeated(p, l, ok, day) {
  p.run = 0; if (!ok) { p.learned[l] = [day, 0]; return; }
  const n = DAYS.filter(d => day - p.learned[l][0] >= d).length; if (n >= DAYS.length) delete p.learned[l]; else p.learned[l][1] = n;
}

/** Prüft gespeicherte Angaben. Ältere Spielstände haben noch keine. */
export function cleanPractice(raw, day = today()) {
  const p = newPractice(); if (!raw || typeof raw !== 'object') return p;
  if (Array.isArray(raw.recent)) p.recent = raw.recent.filter(k => typeof k === 'string' && k.length < 9).slice(-KEEP);
  // Lag die Uhr des Geräts einmal in der Zukunft, zählt der Tag als heute.
  for (const [l, v] of Object.entries(raw.learned || {})) if (/^\d{1,2}$/.test(l) && Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] >= 0 && v[1] < DAYS.length) p.learned[l] = [Math.min(v[0], day), v[1]];
  if (Number.isInteger(raw.run) && raw.run >= 0) p.run = raw.run; return p;
}
