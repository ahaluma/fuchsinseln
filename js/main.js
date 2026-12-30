import { FONT, drawFox, loadArt, loadFox, loadTitle, rr, spr } from './art.js';
import { pause, setSound, sfx, unlock } from './audio.js';
import { G, Scene, drawParts, drawWipe, go, size } from './core.js';
import { applyLang, t } from './i18n.js';
import { openParents } from './parents.js';
import { load, save, store } from './store.js';
import { World } from './world.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d'), TAU = Math.PI * 2;

/** Alle übrigen Bilder. Sie entstehen, während das Startbild schon zu sehen ist, und die Inselwelt wartet auf sie. */
let art;
const play = (x, y) => art.then(() => go(() => new World(() => new Title()), x, y));

class Title extends Scene {
  constructor() { super(); this.refresh(); }
  refresh() { store.slots.forEach(s => loadFox(s.look)); }
  seats() { const { W, H } = G, tall = H > W * 1.15, s = tall ? Math.min(W / 330, H / 900) : Math.min(W / 760, H / 400); return [0, 1, 2].map(i => tall ? { x: W / 2 + (i === 0 ? 0 : i === 1 ? -88 : 88) * s, y: H * (i === 0 ? .5 : .76), s: 1.08 * s } : { x: W / 2 + (i - 1) * 215 * s, y: H * .74, s: 1.3 * s }); }
  parents() { return this.corner('bParents', () => {}, true); }
  onParents(x, y) { const g = this.parents(); return Math.hypot(x - g.x, y - g.y) < g.r + 8; }
  buttons() { return [{ ...this.corner(store.sound ? 'bSound' : 'bMute', () => { store.sound = !store.sound; setSound(store.sound); save(); }) }]; }
  down(x, y) {
    if (this.press = this.onParents(x, y)) return;
    const i = this.seats().findIndex(p => Math.abs(x - p.x) < 80 * p.s && y < p.y + 40 * p.s && y > p.y - 160 * p.s); if (i < 0 || G.wipe || this.on !== undefined) return;
    G.P = store.slots[i]; G.P.played = true; this.on = i; sfx.win(); save(); const p = this.seats()[i]; play(p.x, p.y - 70 * p.s);
  }
  /** Erst beim Loslassen, damit derselbe Tipp nicht schon eine Taste der Frage trifft. */
  up(x, y) { const open = this.press && this.onParents(x, y) && !G.wipe; this.press = false; if (open) openParents(P => { G.P = P; loadFox(P.look); play(); }); }
  /** Name und Untertitel oben zwischen den beiden Knöpfen. */
  sign() {
    const g = this.parents(), L = t(), max = (g.x - g.r - 14 - G.W / 2) * 2, y = g.y;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fffaf0';
    const line = (s, f, y, col) => { ctx.font = `800 ${f}px ${FONT}`; const w = ctx.measureText(s).width; if (w > max) { f *= max / w; ctx.font = `800 ${f}px ${FONT}`; } ctx.lineWidth = f * .26; ctx.strokeText(s, G.W / 2, y); ctx.fillStyle = col; ctx.fillText(s, G.W / 2, y); return f; };
    const big = line(L.title, Math.min(56 * size(), G.H * .1), y, '#d9541e'); line(L.subtitle, Math.max(big * .52, 15), y + big * 1.02, '#24405a');
  }
  draw() {
    const { W, H, T } = G, gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6fc8f2'); gr.addColorStop(.62, '#d8f0ea'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    const s = size(), sea = H * .4; ctx.fillStyle = '#fff4b8'; ctx.beginPath(); ctx.arc(W * .72, H * .17, 46 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#3fb4c9'; ctx.fillRect(0, sea, W, H - sea);
    ctx.fillStyle = '#9bd8c4'; for (const [x, r] of [[.12, 90], [.9, 120], [.45, 70]]) { ctx.beginPath(); ctx.ellipse(W * x, sea, r * s, r * .55 * s, 0, Math.PI, 0); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = (i * 173 + Math.sin(T + i) * 12) % W, y = sea + 24 + (i * 97) % (H - sea); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 9, x + 18, y); ctx.quadraticCurveTo(x + 27, y + 9, x + 36, y); ctx.stroke(); }
    spr(ctx, 'cloud', (T * 10 + W * .1) % (W + 240) - 120, H * .13, 1.2 * s); spr(ctx, 'cloud', (T * 7 + W * .6) % (W + 240) - 120, H * .24, .8 * s); spr(ctx, 'balloon', W * .3, H * .33 + Math.sin(T * .9) * 10, .8 * s); spr(ctx, 'boat', W * .86 - Math.sin(T * .15) * 40, sea + 34, .7 * s, { rot: Math.sin(T * 2) * .04 });
    this.sign();
    this.seats().forEach((p, i) => { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 22 * p.s, 84 * p.s, 31 * p.s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#a0744b'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 14 * p.s, 71 * p.s, 26 * p.s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f6dfa8'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 4 * p.s, 71 * p.s, 26 * p.s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#86d17a'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 1 * p.s, 60 * p.s, 20 * p.s, 0, 0, TAU); ctx.fill();
      const P = store.slots[i], k = (T + i * .5) % 3, hop = this.on === i ? Math.abs(Math.sin(T * 9)) * 22 : k < .45 ? Math.sin(k / .45 * Math.PI) * 20 : 0; drawFox(ctx, P.look, this.on === i ? 'joy' : 'smile', p.x, p.y - hop * p.s, p.s, { sy: 1 + Math.sin(T * 3 + i) * .015 }); P.friends.slice(0, 3).forEach((f, n) => spr(ctx, f + '-smile', p.x + (n - 1) * 44 * p.s, p.y + 16 * p.s, .27 * p.s)); });
    this.seats().forEach((p, i) => { const n = store.slots[i].name.trim(); if (!n) return; const f = 21 * p.s; ctx.font = `800 ${f}px ${FONT}`; const w = Math.min(ctx.measureText(n).width, 128 * p.s) + f * 1.2, y = p.y + 50 * p.s; rr(ctx, p.x - w / 2, y - f * .78, w, f * 1.56, f * .78); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.fillStyle = '#24405a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, p.x, y + f * .06, 128 * p.s); });
    if (this.idle > 3) { const p = this.seats()[Math.floor(T / 2) % 3]; spr(ctx, 'hand', p.x + 12 * p.s, p.y - 40 * p.s + Math.abs(Math.sin(T * 3.1)) * 14, p.s * .8); }
    const g = this.parents(); spr(ctx, 'bParents', g.x, g.y, g.r / 45, { alpha: .85 });
  }
}

function resize() {
  const d = Math.min(2, devicePixelRatio || 1), cs = getComputedStyle(document.documentElement), v = k => parseFloat(cs.getPropertyValue(k)) || 0;
  G.W = Math.max(280, innerWidth); G.H = Math.max(280, innerHeight); G.top = v('padding-top'); G.bottom = v('padding-bottom'); G.left = v('padding-left'); G.right = v('padding-right');
  cv.width = Math.round(G.W * d); cv.height = Math.round(G.H * d); ctx.setTransform(cv.width / G.W, 0, 0, cv.height / G.H, 0, 0);
}
const NIL = document.createElement('canvas').getContext('2d'); // für Tests ohne Bild
/** Ein Bild der Spielzeit. Auch die Tests rufen diese Funktion auf. */
function frame(dt, show = true) {
  G.T += dt; const s = G.scene; s.tick(dt); if (G.scene !== s) return;
  if (!show) { drawParts(NIL, dt); if (s.gift) s.gift.t += dt; drawWipe(NIL, dt); return; }
  ctx.clearRect(0, 0, G.W, G.H); s.draw(ctx, dt); drawParts(ctx, dt); s.drawButtons(ctx); s.drawGift(ctx, dt); drawWipe(ctx, dt);
}
let last = 0, run = true; const loop = t => { if (run) { frame(Math.min(.05, (t - last) / 1000 || 0)); last = t; } requestAnimationFrame(loop); };

let finger = null; const at = e => [e.clientX, e.clientY];
cv.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); if (finger !== null || G.wipe) return; finger = e.pointerId; try { cv.setPointerCapture(finger); } catch { /* egal */ } G.scene.onDown(...at(e)); });
cv.addEventListener('pointermove', e => { if (e.pointerId === finger) G.scene.onMove(...at(e)); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { unlock(); if (e.pointerId === finger) { finger = null; G.scene.onUp(...at(e)); } });
for (const n of ['touchstart', 'touchmove', 'contextmenu', 'gesturestart', 'dblclick']) cv.addEventListener(n, e => e.preventDefault(), { passive: false });
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
document.addEventListener('visibilitychange', () => { pause(document.hidden); if (document.hidden) { if (G.scene?.keep) G.scene.keep(); else save(); } });

load(); applyLang(); setSound(store.sound); resize();
await Promise.all([loadTitle(store.slots.flatMap(s => s.friends.slice(0, 3).map(f => f + '-smile'))), ...store.slots.map(s => loadFox(s.look))]);
G.scene = new Title(); document.getElementById('wait').remove(); requestAnimationFrame(loop);
art = new Promise(done => setTimeout(done, 50)).then(loadArt);
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
/** Neue Fassung: Auf dem Startbild lädt das Spiel sofort neu, sonst beim nächsten Startbild oder Zurückkehren. So spielt niemand tagelang mit einem alten Stand. */
if ('serviceWorker' in navigator && window.top === window) {
  const sw = navigator.serviceWorker, known = !!sw.controller; let fresh = false, reg;
  const calm = () => document.getElementById('parents').hidden && !G.wipe, renew = () => { if (fresh && calm()) { fresh = false; save(); location.reload(); } };
  sw.addEventListener('controllerchange', () => { fresh = known; });
  setInterval(() => { if (G.scene instanceof Title && G.scene.on === undefined && !G.scene.press) renew(); }, 700);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; renew(); reg?.update().catch(() => {}); });
  sw.register('sw.js').then(r => { reg = r; }).catch(() => {});
}
globalThis.fuchs = { G, store, step: (s, dt = 1 / 60, show) => { run = false; for (let t = 0; t < s; t += dt) frame(dt, show); }, live: () => { run = true; } };
