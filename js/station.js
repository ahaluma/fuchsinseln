// Gemeinsame Grundlage der Raumstation und der Unterwasserstation: schweben, Teile reparieren und den Freund besuchen.
import { rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, ease, go, size } from './core.js';
import { FRIENDS, greeted, hasWish, helped, known, total } from './friends.js';
import { doneAt, kindAt, live, moved } from './next.js';
import { HIGH, drawSite } from './sites.js';
import { save } from './store.js';
import { play } from './tasks.js';

const TAU = Math.PI * 2;
/** Ist nichts mehr zu tun, geht nach so vielen ruhigen Sekunden wieder ein Teil kaputt. So bleibt auch hier jede Lieblingsstation spannend. */
export const QUIET = 12;
/** Nach so vielen gelösten Aufgaben braucht ein Teil wieder Hilfe. */
export const AGAIN = 6;
/** Größe der Bauwerke auf einer Station. */
const SMALL = .72;
/** Läuft das Teil gerade? `mem` merkt sich, wie viele Aufgaben das Kind bei der Reparatur insgesamt gelöst hatte. */
export const running = (P, mem, k) => mem[k] !== undefined && total(P) < mem[k] + AGAIN;

export class Station extends Scene {
  /**
   * cfg:
   * mem     Feld im Spielstand
   * pal     Tier oder Freund aus FRIENDS, das hier wohnt
   * parts   Teile, je mit der Aufgabe, die dort zu Hause ist, und der Gruppe aus js/next.js
   * sites   Bauwerke aus js/sites.js, die fertig dastehen und nur rufen, wenn eine passende Aufgabe dran ist. `look` färbt den Teich
   * ship    Fahrzeug für den Rückweg, Trip: Szene für den Weg
   * tall, wide  Fußpunkte im Hoch- und Querformat als Anteil des Bildes
   * left    Teile, bei denen der Fuchs links wartet, high: Höhe der Sprechblasen
   * `home` erzeugt die Inselwelt, `sign` zeichnet das Zeichen einer Aufgabe, `from` ist das Teil, an dem der Fuchs gerade war.
   */
  constructor(cfg, home, sign, from) {
    super(); moved(G.P, cfg.mem); this.still = 0; this.cfg = cfg; this.pal = FRIENDS.find(f => f.k === cfg.pal); this.sites = cfg.sites.map(k => ({ id: `${cfg.mem}-${k}`, k, place: cfg.mem, set: k })); this.spots = [cfg.ship, cfg.pal, ...Object.keys(cfg.parts), ...cfg.sites]; this.home = home; this.sign = sign; this.mood = 'smile'; this.joy = 0; const a = this.stand(from || cfg.ship); this.f = { x: a.x, y: a.y, vx: 0, vy: 0, face: 1 }; if (!this.mem.seen) { this.mem.seen = 1; save(); }
  }
  get mem() { return G.P[this.cfg.mem]; }
  /** Welche Aufgabe hier gerade wartet, passend zum Lernstand. */
  task(k) { const place = this.cfg.mem, site = this.sites.find(o => o.k === k), [by, set] = k === this.pal.k ? [this.pal.by, 'pal'] : this.cfg.parts[k] || []; return kindAt(G.P, site || { id: k, place, by, set }); }
  /** Wird dieses Bauwerk gerade gebraucht? Zuerst suchen sich die Teile ihre Aufgaben aus. */
  wants(k) { if (this.onT !== G.T) { this.onT = G.T; for (const q of [this.pal.k, ...Object.keys(this.cfg.parts)]) if (this.calls(q)) this.task(q); this.on = live(G.P, this.sites); } return this.on.has(`${this.cfg.mem}-${k}`); }
  works(k) { return running(G.P, this.mem, k); }
  buttons() { return [this.corner('bHome', () => this.leave())]; }
  leave() { if (this.gone) return; this.gone = true; save(); const p = this.at(this.cfg.ship); go(() => new this.cfg.Trip(false, this.home), p.x, p.y); }
  /** Fußpunkt jedes Teils. */
  at(k) { const { W, H } = G, [x, y] = this.cfg[H > W ? 'tall' : 'wide'][k]; return { x: G.left + (W - G.left - G.right) * x, y: H * y }; }
  /** Wo der Fuchs neben einem Teil schwebt. */
  stand(k) { const p = this.at(k), s = size(), d = this.cfg.left.includes(k) ? -1 : 1; return { x: p.x + d * 82 * s, y: p.y + 8 * s }; }
  /** Was gerade Hilfe braucht. */
  calls(k) { return this.cfg.sites.includes(k) ? this.wants(k) : k === this.pal.k ? hasWish(G.P, this.pal) : k in this.cfg.parts && !this.works(k); }
  /** Kleine Überraschungen zum Antippen, true heißt: Der Tipp ist verbraucht. */
  toy() { return false; }
  down(x, y) {
    if (this.gone || this.toy(x, y)) return; const s = size(), far = k => Math.hypot(this.at(k).x - x, this.at(k).y - 55 * s - y);
    const k = this.spots.map(k => [k, far(k)]).filter(q => q[1] < 78 * s).sort((a, b) => a[1] - b[1])[0]?.[0], me = Math.hypot(this.f.x - x, this.f.y - 50 * s - y), onFox = me < 40 * s && !(k && far(k) < me); this.then = null;
    if (k && !onFox) { sfx.tap(); this.to = this.stand(k); this.then = () => this.use(k); } else if (onFox) { this.spin = G.T; sfx.hop(); } else this.to = { x: clamp(x, G.left + 40 * s, G.W - G.right - 40 * s), y: clamp(y + 40 * s, G.top + 130 * s, G.H - G.bottom - 10) };
  }
  use(k) {
    const P = G.P, { parts, ship, mem } = this.cfg, pal = this.pal, back = r => () => { const w = new this.constructor(this.home, this.sign, k); if (r) w.cheer(k); return w; }, sx = this.f.x, sy = this.f.y - 40;
    if (k === ship) return this.leave();
    if (k in parts) { const kind = this.task(k); return go(() => play(kind, mem, r => go(back(r)), () => { this.mem[k] = total(P); doneAt(P, k); }), sx, sy); }
    if (this.cfg.sites.includes(k)) {
      if (!this.wants(k)) { const p = this.at(k); sfx.ding(); return burst(p.x, p.y - 50 * size(), 9, { key: 'spark', s: .5, v: 150, g: 0 }); }
      const o = this.sites.find(o => o.k === k), kind = this.task(k); return go(() => play(kind, mem, r => go(back(r)), () => doneAt(P, o.id)), sx, sy);
    }
    if (!hasWish(P, pal)) { greeted(P, pal.k); save(); return this.cheer(k); }
    const first = !known(P, pal.k), kind = this.task(k); go(() => play(kind, mem, r => go(back(r)), () => { helped(P, k); doneAt(P, k); }, { gift: first ? pal.gift : null, pal: k }), sx, sy);
  }
  cheer(k) { const p = this.at(k), pal = k === this.pal.k; this.mood = 'joy'; this.joy = pal ? 1.8 : 0; sfx.pet(); burst(p.x, p.y - 80 * size(), 12, pal ? { key: 'heart', s: .5, v: 150, g: -50 } : { v: 220, g: 0 }); this.wait(1700).then(() => { this.mood = 'smile'; }); }
  update(dt) {
    const f = this.f; if (this.W !== G.W || this.H !== G.H) { if (this.W) { f.x *= G.W / this.W; f.y *= G.H / this.H; this.to = null; this.then = null; } this.W = G.W; this.H = G.H; }
    // Schweben: sanft beschleunigen und ausgleiten.
    if (this.to && !G.wipe && !this.gift) { const dx = this.to.x - f.x, dy = this.to.y - f.y; f.vx += dx * 9 * dt; f.vy += dy * 9 * dt; if (Math.abs(dx) > 12) f.face = Math.sign(dx); if (Math.hypot(dx, dy) < 9) { this.to = null; const t = this.then; this.then = null; t?.(); } }
    const k = Math.exp(-dt * (this.to ? 4.6 : 3)); f.vx *= k; f.vy *= k; f.x += f.vx * dt; f.y += f.vy * dt; this.joy = Math.max(0, this.joy - dt); this.drift(dt); this.wear(dt);
  }
  drift() {}
  /** Gibt es nichts mehr zu tun, braucht das Teil wieder Hilfe, das am längsten läuft. */
  wear(dt) {
    if (this.to || G.wipe || this.gone || [this.pal.k, ...Object.keys(this.cfg.parts)].some(k => this.calls(k))) { this.still = 0; return; } if ((this.still += dt) < QUIET) return;
    this.still = 0; const k = Object.keys(this.cfg.parts).sort((a, b) => this.mem[a] - this.mem[b])[0], p = this.at(k); delete this.mem[k]; save(); sfx.leaf(); burst(p.x, p.y - 60 * size(), 16, { cols: ['#fff', '#ffe27a', '#ff914d'], v: 220 });
  }
  /** Zeichnet die Bauwerke, etwas kleiner als auf den Inseln. */
  sites_(ctx) { const s = size(); for (const k of this.cfg.sites) { const p = this.at(k); drawSite(ctx, k, p.x, p.y, SMALL * s, G.T, this.wants(k) ? this.task(k) : null, this.cfg.look); } }
  bubbles_(ctx) { for (const k of this.spots) if (this.calls(k)) this.bubble(ctx, this.at(k), k); }
  /** Lage des schwebenden Fuchses: `draw` zeichnet ihn um 0,60 herum. */
  floating(ctx, draw) { const s = size(), T = G.T, f = this.f, turn = T - (this.spin ?? -9), rot = clamp(f.vx / 900, -.3, .3) + Math.sin(T * 1.1) * .06 + (turn < .9 ? ease(turn / .9) * TAU : 0); ctx.save(); ctx.translate(f.x, f.y + Math.sin(T * 1.8) * 6 * s - 60 * s); ctx.rotate(rot); draw(s); ctx.restore(); }
  /** Wartet das Kind länger, zeigt die Hand auf das nächste Ziel. */
  point(ctx) { if (this.idle > 7 && !this.to && !G.wipe) { const s = size(), k = this.spots.find(k => this.calls(k)) || this.cfg.ship, p = this.at(k); spr(ctx, 'hand', p.x + 8 * s, p.y - 30 * s + Math.abs(Math.sin(G.T * 3)) * 14, .8 * s); } }
  bubble(ctx, p, k) { const s = size() * .82, y = p.y - (this.cfg.sites.includes(k) ? HIGH[k] * SMALL + 40 : this.cfg.high[k] || 156) * size() + Math.sin(G.T * 3) * 5; ctx.save(); ctx.translate(p.x - 48 * s, y); ctx.scale(s, s); rr(ctx, -12, -14, 120, 56, 20); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(38, 40); ctx.lineTo(58, 40); ctx.lineTo(48, 56); ctx.fill(); this.sign(ctx, this.task(k)); ctx.restore(); }
}
