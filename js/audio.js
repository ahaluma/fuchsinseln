// Alle Töne entstehen im Gerät, es werden keine Tondateien geladen.
let ac, out, on = true, timer;
const hz = n => 440 * 2 ** ((n - 69) / 12);
export function unlock() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); music();
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export function setSound(v) { on = v; if (out) out.gain.setTargetAtTime(v ? .5 : 0, ac.currentTime, .03); }
export function pause(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => {}); }
function tone(n, t = 0, d = .3, v = .3, type = 'triangle', to) {
  if (!ac || !on || ac.state !== 'running') return;
  const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(hz(n), s); if (to) o.frequency.exponentialRampToValueAtTime(hz(to), s + d);
  a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(v, s + .012); a.gain.exponentialRampToValueAtTime(.001, s + d);
  o.connect(a).connect(out); o.start(s); o.stop(s + d + .02);
}
function noise(d = .4, f = 900, v = .4) {
  if (!ac || !on || ac.state !== 'running') return;
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = v;
  s.connect(q).connect(a).connect(out); s.start();
}
const P = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
/** Tonhöhe aus der Leiter, auch wenn die Zahl außerhalb liegt. Ein viel zu schweres Gewicht verlangte sonst einen Ton, den es nicht gibt. */
const step = i => P[Math.max(0, Math.min(P.length - 1, Math.round(i) || 0))];
const sounds = {
  tap: () => tone(76, 0, .12, .2), pick: () => tone(72, 0, .1, .2, 'sine', 79),
  rod: (rel = .5) => { tone(step((1 - rel) * 8), 0, .5, .35); noise(.06, 500, .3); },
  count: i => tone(step(i), 0, .28, .28), boing: () => tone(50, 0, .4, .35, 'sine', 64),
  splash: () => { noise(.6, 700, .8); tone(70, .05, .3, .15, 'sine', 50); }, no: () => { tone(57, 0, .2, .2); tone(54, .16, .3, .2); },
  win: () => [60, 64, 67, 72, 76].forEach((n, i) => tone(n, i * .09, .5, .28)), gift: () => [72, 76, 79, 84, 88].forEach((n, i) => tone(n, i * .07, .6, .2, 'sine')),
  boost: () => { noise(1.6, 240, .9); tone(40, 0, 1.5, .3, 'sine', 64); },
  // Handylautsprecher geben unter etwa 300 Hz kaum etwas wieder. Deshalb trägt die Trommel ihren Klang in den Mitten, die Tiefe kommt nur dazu.
  drum: () => { tone(69, 0, .3, .75, 'triangle', 57); tone(76, 0, .16, .45, 'triangle', 67); tone(50, 0, .3, .4, 'sine', 38); noise(.1, 1300, 1.6); }, ding: () => tone(86, 0, .35, .45, 'sine'),
  hop: () => tone(64, 0, .13, .2, 'sine', 76), leaf: () => noise(.2, 2500, .25), pet: () => { tone(79, 0, .1, .2, 'sine', 84); tone(84, .12, .14, .2, 'sine', 79); },
};
/** Ein Ton darf nie eine Aufgabe anhalten: Geht er schief, bleibt es nur still. */
export const sfx = Object.fromEntries(Object.entries(sounds).map(([k, f]) => [k, (...a) => { try { f(...a); } catch (e) { console.warn('Ton', k, e); } }]));
function music() {
  let i = 3; clearTimeout(timer);
  const step = () => { if (on && ac.state === 'running' && !document.hidden && Math.random() < .72) { i = Math.max(0, Math.min(9, i + Math.floor(Math.random() * 5) - 2)); tone(P[i], 0, 1.6, .05, 'sine'); if (Math.random() < .25) tone(P[i] - 12, 0, 2.2, .06, 'sine'); } timer = setTimeout(step, 520); };
  step();
}
