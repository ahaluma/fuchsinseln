// Mars: das zweite Ziel der Rakete. Der Fuchs schwebt über den roten Sand, hilft an drei Teilen und trifft den Marsfreund.
import { spr } from './art.js';
import { sfx } from './audio.js';
import { G, burst, clamp, ease, size } from './core.js';
import { Flight, astronaut, rocket, starsky } from './space.js';
import { Station } from './station.js';

const TAU = Math.PI * 2, INK = '#24405a';
/** Teile auf dem Mars und die Aufgabe, die dort zu Hause ist, und ihre Gruppe aus js/next.js. */
export const PARTS = { rover: ['steps', 'rover'], dome: ['garden', 'bed'], dish: ['wings', 'dish'] };

/** Flug zum Mars. Der Planet kommt näher, auf dem Rückweg wird er kleiner. */
export class MarsFlight extends Flight {
  planet(ctx, k) {
    const { W, H } = G, r = Math.min(W, H) * (.05 + ease(clamp((k - .25) / .75, 0, 1)) * .36), x = W * .5, y = H * .2; ctx.save(); ctx.globalAlpha = clamp((k - .2) * 4, 0, 1); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#d9683f'; ctx.fill(); ctx.clip();
    for (const [a, b, q] of [[-.4, -.2, .2], [.3, .1, .28], [-.1, .5, .16], [.5, -.45, .13], [-.65, .35, .12]]) { ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, q * r, q * r * .8, 0, 0, TAU); ctx.fillStyle = '#b8502f'; ctx.fill(); } ctx.beginPath(); ctx.ellipse(x, y - r * .97, r * .5, r * .16, 0, 0, TAU); ctx.fillStyle = '#fff1e4'; ctx.fill(); ctx.restore();
  }
}

export class Mars extends Station {
  constructor(home, sign, from) {
    super({
      mem: 'mars', pal: 'alien', parts: PARTS, sites: ['pond', 'well', 'tower'], look: { bank: '#8f3f28', water: '#5f2a1c' }, ship: 'rocket', Trip: MarsFlight, left: ['alien', 'dish'], high: { dome: 158, rover: 150, dish: 150, alien: 150 },
      tall: { rocket: [.2, .91], alien: [.78, .91], rover: [.46, .73], dome: [.26, .53], dish: [.77, .57], pond: [.5, .96], well: [.14, .72], tower: [.5, .54] },
      wide: { rocket: [.13, .9], dome: [.32, .72], rover: [.5, .95], alien: [.69, .8], dish: [.88, .93], pond: [.33, .91], well: [.14, .6], tower: [.45, .6] },
    }, home, sign, from); this.dust = { t: 2 };
  }
  /** Der kleine Wirbelwind zerstäubt beim Antippen. */
  toy(x, y) { const d = this.dust; if (d.x === undefined || Math.hypot(d.x - x, d.y - 30 * size() - y) >= 46) return false; sfx.leaf(); burst(d.x, d.y - 20, 18, { cols: ['#ffb48a', '#e08a5c', '#fff1e4'], v: 240 }); d.t = 0; d.x = undefined; return true; }
  drift(dt) { const d = this.dust; if ((d.t += dt) > 8) { d.t = 0; d.y = G.H * (.6 + Math.random() * .3); } if (d.y && d.t < 5) d.x = G.W * (-.1 + d.t / 5 * 1.2); else d.x = undefined; }
  draw(ctx) {
    const { W, H, T } = G, s = size(), top = H * (H > W ? .4 : .42), g = ctx.createLinearGradient(0, 0, 0, top + 40); g.addColorStop(0, '#2c1c48'); g.addColorStop(.6, '#a8506a'); g.addColorStop(1, '#f2a874'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, top * .55); ctx.clip(); starsky(ctx, .9); ctx.restore();
    // Die Erde ist von hier nur ein kleiner blauer Punkt.
    const ex = W * .8, ey = H * .1, r = 15 * s; ctx.beginPath(); ctx.arc(ex, ey, r * 1.5, 0, TAU); ctx.fillStyle = 'rgba(130,200,255,.2)'; ctx.fill(); ctx.beginPath(); ctx.arc(ex, ey, r, 0, TAU); ctx.fillStyle = '#4db4e8'; ctx.fill(); for (const [a, b, q] of [[-.3, -.2, .42], [.35, .3, .35]]) { ctx.beginPath(); ctx.arc(ex + a * r, ey + b * r, q * r, 0, TAU); ctx.fillStyle = '#7ed08a'; ctx.fill(); }
    ctx.fillStyle = '#b4573f'; ctx.beginPath(); ctx.moveTo(0, top + 50); ctx.lineTo(0, top - 26 * s); ctx.quadraticCurveTo(W * .12, top - 40 * s, W * .24, top - 6 * s); ctx.lineTo(W * .4, top - 92 * s); ctx.lineTo(W * .52, top - 92 * s); ctx.lineTo(W * .74, top - 10 * s); ctx.quadraticCurveTo(W * .88, top - 60 * s, W, top - 30 * s); ctx.lineTo(W, top + 50); ctx.fill();
    ctx.fillStyle = '#d9754c'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, top); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, top + Math.sin(x * .012 + 1) * 12 * s); ctx.lineTo(W, H); ctx.fill();
    for (const [a, b, q] of [[.08, .5, 34], [.55, .5, 26], [.93, .7, 40], [.1, .74, 28], [.6, .85, 30], [.42, .97, 44]]) { ctx.beginPath(); ctx.ellipse(W * a, H * b, q * s, q * s * .34, 0, 0, TAU); ctx.fillStyle = '#c05f3b'; ctx.fill(); ctx.beginPath(); ctx.ellipse(W * a, H * b + 4 * s, q * s * .8, q * s * .22, 0, 0, TAU); ctx.fillStyle = '#a94f30'; ctx.fill(); }
    this.sites_(ctx); this.dome(ctx); this.dish(ctx); this.rover(ctx); const p = this.at('rocket'); ctx.beginPath(); ctx.ellipse(p.x, p.y + 4 * s, 60 * s, 16 * s, 0, 0, TAU); ctx.fillStyle = '#8f3f28'; ctx.fill(); rocket(ctx, p.x, p.y, 1.05 * s, 0, false);
    const o = this.at('alien'), hop = this.joy ? Math.abs(Math.sin(T * 8)) * 16 * s : 0; spr(ctx, `alien-${this.joy ? 'joy' : 'smile'}`, o.x, o.y - hop, .78 * s, { sy: 1 + Math.sin(T * 2.6) * .012 });
    const d = this.dust; if (d.x !== undefined) spr(ctx, 'whirl', d.x, d.y, .8 * s, { flip: Math.cos(T * 14) });
    this.bubbles_(ctx); astronaut(ctx, this); this.point(ctx);
  }
  /** Gewächshaus: Läuft es, blüht darin alles. */
  dome(ctx) {
    const p = this.at('dome'), s = size(), on = this.works('dome'), R = 74 * s; ctx.beginPath(); ctx.ellipse(p.x, p.y, R * 1.08, 15 * s, 0, 0, TAU); ctx.fillStyle = '#8f3f28'; ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, R, Math.PI, 0); ctx.closePath(); ctx.fillStyle = on ? 'rgba(200,245,220,.75)' : 'rgba(230,220,235,.4)'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#7a4a35'; ctx.fillRect(p.x - R, p.y - 14 * s, R * 2, 16 * s);
    if (on) for (const [k, x, z] of [['fl0', -46, 1.1], ['fern', -22, .9], ['fl2', 4, 1.35], ['fern', 28, .85], ['fl4', 50, 1.05]]) spr(ctx, k, p.x + x * s, p.y - 10 * s, z * s, { rot: Math.sin(G.T * 1.6 + x) * .06 }); else for (const x of [-40, 0, 40]) { ctx.beginPath(); ctx.arc(p.x + x * s, p.y - 24 * s, 9 * s, 0, TAU); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); } ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, R * .45, R, 0, Math.PI, 0); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - R); ctx.stroke(); ctx.beginPath(); ctx.arc(p.x, p.y, R, Math.PI, 0); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  }
  /** Marsauto: Ohne das mittlere Rad steht es still. */
  rover(ctx) { const p = this.at('rover'), s = size(), on = this.works('rover'), v = on ? Math.sin(G.T * .7) : 0; spr(ctx, on ? 'rover' : 'rovergap', p.x + v * 24 * s, p.y - (on ? Math.abs(Math.sin(G.T * 9)) * 1.5 : 0), .92 * s, { flip: on && Math.cos(G.T * .7) < 0 ? -1 : 1 }); }
  /** Antenne aus zwei gleichen Flügeln. Ist sie kaputt, fehlt einer. */
  dish(ctx) {
    const p = this.at('dish'), s = size(), on = this.works('dish'), T = G.T; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.ellipse(0, 2, 44, 11, 0, 0, TAU); ctx.fillStyle = '#8f3f28'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(0, -48); ctx.lineTo(20, 0); ctx.moveTo(0, -48); ctx.lineTo(0, -70); ctx.stroke(); ctx.translate(0, -72); ctx.rotate(on ? Math.sin(T * .9) * .12 : .12); ctx.lineWidth = 4;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 5, 12); ctx.lineTo(d * 56, 2); ctx.lineTo(d * 48, -36); ctx.lineTo(d * 5, -20); ctx.closePath(); if (d < 0 || on) { ctx.fillStyle = '#3f8efc'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(d * 28, 7); ctx.lineTo(d * 26, -28); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke(); ctx.strokeStyle = INK; } else { ctx.setLineDash([7, 6]); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = INK; } }
    ctx.beginPath(); ctx.arc(0, -4, 12, 0, TAU); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); if (on) for (let i = 0; i < 3; i++) { const q = (T * .7 + i / 3) % 1; ctx.beginPath(); ctx.arc(0, -20, 10 + q * 40, -2.2, -.94); ctx.strokeStyle = `rgba(255,226,122,${1 - q})`; ctx.stroke(); } ctx.restore();
  }
}
