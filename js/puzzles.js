// Die drei Handlungen: Brücke bauen, Beet anlegen, gerecht teilen.
import { PETS, drawFox, num, rod, rr, spr } from './art.js';
import { sfx } from './audio.js';
import { G, Scene, burst, clamp, earn, ease, go, lerp, near, reward, size } from './core.js';
import { deci } from './i18n.js';
import { MAX, animals, bridge, garden, gardenArea, gardenOk, giveUp, record, rounds, seedsLeft, sown, startLevel, subset } from './math.js';
import { LOOKS } from './lands.js';
import { trail } from './next.js';
import { due, learn, newPractice, repeated, today, unlike } from './practice.js';
import { save } from './store.js';
import { wagon } from './track.js';

const TAU = Math.PI * 2;
const vgrad = (c, h, a, b) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

export class Puzzle extends Scene {
  constructor(kind, done) {
    super(); this.kind = kind; this.done = done; this.skill = G.P.skills[kind]; this.level = startLevel(G.P.skills, kind, G.P.age);
    // Ab und zu kommt eine früher gelernte Stufe zurück. Die eigentliche Stufe des Kindes ändert sich dadurch nicht.
    this.practice = G.P.practice[kind] ??= newPractice(); this.again = due(this.practice, this.level, today()); if (this.again !== null) this.level = this.again;
    this.first = this.skill.solved === 0; this.misses = 0; this.shownFor = 0; this.busy = false; this.mood = 'smile'; this.fox = { x: 0, y: 0, hop: 0 };
  }
  buttons() { return this.won ? [] : [this.corner('bHome', () => this.leave())]; }
  /** Abbruch: War die Aufgabe zu schwer, wird die nächste leichter. */
  leave() { if (this.misses >= 2 && this.again !== null) { repeated(this.practice, this.again, false, today()); save(); } else if (this.misses >= 2) { G.P.skills[this.kind] = giveUp({ ...this.skill, l: this.level }); save(); } this.done(null); }
  tick(dt) { super.tick(dt); if (!this.won && !this.gift && this.help() && this.reveals()) this.shownFor += dt; }
  /** Erzeugt die Aufgabe mit einer Funktion aus math.js, möglichst keine der letzten. */
  fresh(make, ...more) { return unlike(this.practice, () => make(this.level, ...more)); }
  /** Wie lange das Kind in Ruhe überlegen darf, bevor die Hand erscheint. */
  patience() { return this.first ? 2.5 : this.misses >= 2 ? 4 : 8 + 4 * Math.max(0, this.level * (MAX[this.kind] > 6 ? 8 / MAX[this.kind] : 1) - 2); }
  /** Verrät die Hand gerade die Lösung? Das tut sie bei der allerersten Aufgabe, nach zwei Fehlversuchen oder nach sehr langem Warten. Dann zählt die Aufgabe nicht als selbst gelöst. */
  reveals() { return this.first || this.misses >= 2 || this.idle > this.patience() + 20; }
  /** Was die Hand bewegt: die Lösung `right` oder, solange sie nur die Bewegung zeigt, reihum jedes Teil aus `list`. Ein einzelnes falsches Teil macht sie nie vor. */
  demo(list, right) { return this.reveals() || list.length < 2 && list[0] === right ? right : list.length > 1 ? list[Math.floor(G.T / 2.2) % list.length] : null; }
  get helped() { return this.shownFor > 1; }
  help() { return this.idle > this.patience() && !this.busy && !this.drag; }
  miss() { this.misses++; this.mood = 'oh'; }
  async finish(result, gift) {
    this.won = true;
    const now = record({ ...this.skill, l: this.level }, this.kind, this.misses, this.helped, G.P.age);
    if (this.again !== null) { repeated(this.practice, this.again, this.misses < 2 && !this.helped, today()); G.P.skills[this.kind] = { ...now, l: this.skill.l, streak: this.skill.streak }; }
    else { this.practice.run++; if (now.l > this.level) learn(this.practice, this.level, today()); G.P.skills[this.kind] = now; }
    trail(G.P, this.kind); const key = await earn(gift || this.giftKey); this.result = result; this.commit?.(result); save();
    await reward(this, key); this.done(result);
  }
  /** Kulisse mit Schlucht zwischen gx und gx + gap, mit `solid` als durchgehender Boden. */
  paint(gx, gap, gy, solid = false) {
    const { W, H } = G, K = this.look, d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = W * d; cv.height = H * d; const c = cv.getContext('2d'); c.scale(d, d);
    c.fillStyle = vgrad(c, H, ...K.sky); c.fillRect(0, 0, W, H); if (!K.sea) { c.fillStyle = '#fff4b8'; c.beginPath(); c.arc(W * .82, H * .16, Math.min(W, H) * .075, 0, TAU); c.fill(); }
    if (K.space) for (let i = 0; i < 70; i++) { c.globalAlpha = .4 + i % 4 * .15; c.fillStyle = '#fff'; c.beginPath(); c.arc(i * 137.5 % W, i * 83.7 % (gy * .9), 1 + i % 3 * .6, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const hill = (col, a, b) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, gy - a); c.bezierCurveTo(W * .2, gy - b, W * .35, gy - b, W * .5, gy - a * .6); c.bezierCurveTo(W * .65, gy + 20, W * .8, gy - b * 1.1, W, gy - a * 1.6); c.lineTo(W, H); c.lineTo(0, H); c.fill(); };
    hill(K.hills[0], H * .1, H * .24); hill(K.hills[1], H * .03, H * .12);
    if (solid) { const s = size(); c.fillStyle = K.cliff; c.fillRect(0, gy, W, H - gy); c.fillStyle = K.line; c.fillRect(0, gy + H * .09, W, 6); c.fillStyle = K.grass; c.fillRect(0, gy - 5, W, H * .035 + 6); spr(c, K.trees[0], W * .06, gy, 1.1 * s); return cv; }
    const sea = gy + H * .2; c.fillStyle = K.sea ? '#1b6791' : '#35b0c6'; c.fillRect(0, sea, W, H - sea); const s = size();
    const cliff = (a, b, e, dir) => { c.fillStyle = K.cliff; c.beginPath(); c.moveTo(a, gy); c.lineTo(e, gy); c.lineTo(e - 12 * dir, gy + H * .12); c.lineTo(e - 3 * dir, gy + H * .2); c.lineTo(e - 20 * dir, H); c.lineTo(a, H); c.fill(); c.fillStyle = K.line; c.fillRect(Math.min(a, e - 12 * dir), gy + H * .09, Math.abs(e - 12 * dir - a), 6); c.fillStyle = K.grass; rr(c, Math.min(a, e) - (dir > 0 ? 20 : 0), gy - 5, Math.abs(e - a) + 20, H * .035 + 6, 8); c.fill(); };
    cliff(0, 0, gx, 1); cliff(W, 0, gx + gap, -1);
    spr(c, K.trees[0], gx * .1, gy, 1.1 * s); spr(c, K.trees[1], W - gx * .12, gy, 1.25 * s); if (gx > 200) { spr(c, K.trees[2], gx * .3, gy, 1.2 * s); spr(c, K.trees[3], W - gx * .32, gy, s); }
    return cv;
  }
  /** Zeigt mit Hand und Glühwürmchen den nächsten Handgriff. */
  guide(ctx, a, b) {
    const k = (G.T % 2.2) / 2.2, q = ease(clamp((k - .2) / .5, 0, 1)), x = lerp(a.x, b.x, q), y = lerp(a.y, b.y, q), s = size();
    if (a.ghost && k > .2 && k < .85) { ctx.globalAlpha = .55; a.ghost(x, y); ctx.globalAlpha = 1; }
    spr(ctx, 'fly', x - 26 * s, y - 40 * s + Math.sin(G.T * 6) * 5, .8 * s);
    spr(ctx, 'hand', x, y, (k > .15 && k < .85 ? .8 : .95) * s, { alpha: k > .92 ? (1 - k) * 12 : 1 });
  }
}

/* ---------- Brücke ---------- */
export class Bridge extends Puzzle {
  constructor(done, commit, gift, scene = LOOKS.wald.scene) {
    super('bridge', done); this.look = scene; this.commit = commit; this.giftKey = gift;
    this.task = this.fresh(bridge); let i = 0;
    this.rods = [...this.task.fixed.map(v => ({ v, fixed: true })), ...this.task.rods.map(v => ({ v, slot: i++ }))];
    this.order = this.rods.filter(r => r.fixed); this.walk = 0; this.L = this.layout(); this.rods.forEach(r => Object.assign(r, this.target(r))); this.butter = [];
  }
  get sum() { return this.order.reduce((a, r) => a + r.v, 0); }
  layout() {
    const { W, H } = G, tall = H > W, h = clamp(Math.min(W, H) * .11, 38, 68), gap = Math.min(W * (tall ? .53 : .5), 760), gx = (W - gap) / 2, gy = Math.round(H * (tall ? .44 : .46)), u = gap / this.task.gap;
    const tw = Math.min(W - 24 - G.left - G.right, 920), free = this.rods.filter(r => !r.fixed), max = tall ? 3 : 2; let slots, rows, f = 1.06;
    do {
      f -= .06; slots = []; rows = 1; let x = 16;
      for (const r of free) { const w = Math.max(48, r.v * u * f); if (x + w + 14 > tw && x > 16) { rows++; x = 16; } slots.push({ x, w, row: rows - 1 }); x += w + 14; }
    } while (rows > max && f > .2);
    const th = rows * (h + 14) + 14, ty = H - G.bottom - th - 10, tx = (W - tw) / 2;
    for (let q = 0; q < rows; q++) { const a = slots.filter(s => s.row === q), wide = a.at(-1).x + a.at(-1).w + 16, off = (tw - wide) / 2; a.forEach(s => { s.x += tx + off; s.y = ty + 14 + q * (h + 14); }); }
    const key = `${W}x${H}`; if (this.bgKey !== key) { this.bgKey = key; this.bg = this.paint(gx, gap, gy); }
    return { h, gap, gx, gy, u, slots, th, ty, tx, tw, s: size() };
  }
  target(r) {
    const { gx, gy, u, h, slots } = this.L;
    if (this.order.includes(r)) { let a = 0; for (const o of this.order) { if (o === r) break; a += o.v; } return { x: gx + a * u, y: gy - 3, w: r.v * u, h, rot: r.over ? -.22 : 0 }; }
    const s = slots[r.slot]; return { x: s.x, y: s.y, w: s.w, h, rot: 0 };
  }
  update(dt) {
    this.L = this.layout(); const { gx, gy, u } = this.L, q = 1 - Math.exp(-dt * 14);
    for (const r of this.rods) { if (r === this.drag?.r && this.drag.moved) continue; const t = this.target(r); near(r, t.x, t.y, dt); r.w += (t.w - r.w) * q; r.h = t.h; r.rot = (r.rot || 0) + ((t.rot || 0) - (r.rot || 0)) * q; }
    if (!this.busy) { this.fox.x = gx - 42 * this.L.s; this.fox.y = gy; this.look_(dt); }
    for (const b of this.butter) { b.t += dt; b.x += Math.sin(b.t * 3 + b.k) * 50 * dt; b.y -= 26 * dt; }
  }
  /** Ist die Brücke noch zu kurz und das Kind wartet, läuft der Fuchs bis zum Ende, schaut hinunter und kommt zurück. Das ist kein Fehlversuch, und jede Berührung bricht es ab. */
  look_(dt) {
    const on = this.unseen && !this.drag && !this.won && this.idle > 3 && this.sum < this.task.gap && this.order.some(r => !r.fixed); this.lean = 0;
    if (!on) { if (this.peek) { this.peek = 0; this.mood = 'smile'; } return; }
    const way = this.sum * this.L.u + 30 * this.L.s, d = way / 260, t = this.peek = (this.peek || 0) + dt, k = clamp(t < d ? t / d : (2 * d + 1.4 - t) / d, 0, 1), end = t > d && t < d + 1.4;
    this.fox.x += way * k; this.fox.hop = end ? 0 : Math.abs(Math.sin(this.fox.x * .06)) * 14; this.lean = end ? .2 * Math.sin(Math.min(1, (t - d) * 3) * Math.PI / 2) : 0; this.mood = end ? 'oh' : 'smile'; if (end && !this.gazed) { this.gazed = true; sfx.boing(); }
    if (t > 2 * d + 1.4) { this.unseen = false; this.peek = 0; this.fox.hop = 0; this.mood = 'smile'; }
  }
  hit(x, y) { return [...this.rods].reverse().find(r => !r.fixed && x > r.x - 7 && x < r.x + r.w + 7 && y > r.y - 7 && y < r.y + r.h + 7); }
  down(x, y) {
    if (this.busy) return; const r = this.hit(x, y);
    if (r) { this.drag = { r, x, y, ox: x - r.x, oy: y - r.y, moved: false }; sfx.pick(); return; }
    if (Math.abs(x - this.fox.x) < 60 * this.L.s && y < this.L.gy + 20 && y > this.L.gy - 180 * this.L.s) this.tryWalk();
  }
  move(x, y) { const d = this.drag; if (!d) return; if (Math.hypot(x - d.x, y - d.y) > 10) d.moved = true; if (d.moved) { d.r.x = x - d.ox; d.r.y = y - d.oy; } }
  up(x, y) {
    const d = this.drag; this.drag = null; if (!d || this.busy) return;
    const inn = this.order.includes(d.r), want = d.moved ? y < this.L.ty - 6 : !inn;
    if (want && !inn) this.place(d.r); else if (!want && inn) { this.order.splice(this.order.indexOf(d.r), 1); this.unseen = true; this.gazed = false; sfx.leaf(); }
  }
  async place(r) {
    const { gap } = this.task, before = this.sum; this.order.push(r); this.mood = 'smile'; this.unseen = true; this.gazed = false;
    if (before + r.v > gap) {
      this.busy = true; r.over = true; this.miss(); sfx.boing(); await this.wait(1300);
      r.over = false; this.order.splice(this.order.indexOf(r), 1); this.mood = 'smile'; this.busy = false; return;
    }
    // Passt die Brücke, zählt ab sofort kein weiterer Tipp, sonst bliebe der Fuchs bei zwei schnellen Tipps stehen.
    const full = this.sum === gap; if (full) this.busy = true;
    await this.wait(180); sfx.rod(r.v / gap); burst(r.x + r.w / 2, this.L.gy + r.h, 6, { cols: ['#e8d2a8'], v: 90, life: .5 }); if (full) this.win();
  }
  async walkTo(x, v = 260) { const a = this.fox.x, n = Math.max(1, Math.round(Math.abs(x - a) / (v * .016))); for (let i = 1; i <= n; i++) { this.fox.x = lerp(a, x, i / n); this.fox.hop = Math.abs(Math.sin(this.fox.x * .06)) * 14; if (i % 12 === 0) sfx.hop(); await this.wait(15); } this.fox.hop = 0; }
  async tryWalk() {
    if (this.sum >= this.task.gap) return; this.busy = true; const { gx, u, s } = this.L;
    await this.walkTo(gx + this.sum * u + 14 * s); this.mood = 'oh'; await this.wait(220);
    const y0 = this.fox.y; this.sink = true; for (let i = 0; i <= 14; i++) { this.fox.y = lerp(y0, this.L.gy + G.H * .2 + 60 * s, (i / 14) ** 2); await this.wait(16); }
    sfx.splash(); burst(this.fox.x, this.L.gy + G.H * .2, 22, { cols: ['#fff', '#bfeaf5'], v: 300 }); await this.wait(900);
    this.sink = false; this.fox.x = gx - 42 * s; this.fox.y = this.L.gy; this.wet = G.T + .8; burst(this.fox.x, this.L.gy - 60 * s, 14, { cols: ['#bfeaf5'], v: 200, life: .6 }); sfx.leaf(); await this.wait(800); this.mood = 'smile'; this.busy = false;
  }
  async win() {
    this.busy = true; this.mood = 'joy'; sfx.win(); await this.wait(350); const { gx, gap, s } = this.L;
    await this.walkTo(gx + gap + 34 * s, 300); this.open = true; burst(this.chestX(), this.L.gy - 40 * s, 26); for (let k = 0; k < 5; k++) this.butter.push({ x: this.chestX() - 60 + k * 30, y: this.L.gy - 30, t: 0, k });
    sfx.win(); await this.wait(650); this.finish(this.order.map(r => r.v), this.giftKey);
  }
  chestX() { const { gx, gap } = this.L; return gx + gap + Math.min(gx * .62, 210 * this.L.s); }
  draw(ctx) {
    const { W, H, T } = G, L = this.L, { gx, gy, gap, u, h, s } = L, { gap: n, unit } = this.task, sea = gy + H * .2;
    ctx.drawImage(this.bg, 0, 0, W, H); spr(ctx, 'cloud', (T * 9 + W * .2) % (W + 200) - 100, H * .16, s); spr(ctx, 'cloud', (T * 6 + W * .75) % (W + 200) - 100, H * .09, .7 * s);
    if (this.look.snow) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); for (let k = 0; k < 40; k++) { const x = (k * 97.3 % 100 / 100 * W + Math.sin(T + k) * 12), y = (k * 61.7 % 100 / 100 * sea + T * (18 + k % 5 * 6)) % sea, q = (2 + k % 3) * s; ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, TAU); } ctx.fill(); }
    if (this.sink) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sea + 8); ctx.clip(); this.drawFox(ctx); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let x = gx + 12; x < gx + gap - 12; x += 8) { const y = sea + 14 + k * 26 + Math.sin(x * .09 + T * 2 + k * 2) * 4; x === gx + 12 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    // Beim Reparieren der Achterbahn wartet statt der Kiste der Wagen, mit dem es gleich losgeht.
    if (this.look.train) wagon(ctx, { x: this.chestX(), y: gy + 2, a: 0 }, 1.25 * s, '#ff6b5e', null, true); else spr(ctx, this.open ? 'chestOpen' : 'chest', this.chestX(), gy + 2, .95 * s); if (!this.open) for (let k = 0; k < 3; k++) { const a = T * 1.5 + k * 2.1; ctx.fillStyle = `rgba(255,240,150,${.5 + .5 * Math.sin(T * 4 + k * 2)})`; ctx.beginPath(); ctx.arc(this.chestX() + Math.cos(a) * 52 * s, gy - 40 * s + Math.sin(a) * 34 * s, 4 * s, 0, TAU); ctx.fill(); }
    const rest = n - this.sum, helpOn = this.misses >= 2;
    if (rest > 0) { { const w = Math.max(rest * u - 6, 4); rr(ctx, gx + (this.sum + rest / 2) * u - w / 2, gy, w, h - 4, h * .22); } ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill(); ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); if (helpOn && rest * u > 26) num(ctx, deci(rest, unit), gx + (this.sum + rest / 2) * u, gy + h / 2, Math.min(h * .55, rest * u * .5), '#fff'); }
    // Verdeckt die Ablage den Platz unter der Lücke, etwa auf einem quer gehaltenen Handy, stehen Maß und Punkte darüber.
    const marks = this.task.ticks || (helpOn && n % 10 === 0), up = gy + h + (this.task.label ? (marks ? 48 : 34) + 22 : 24) > L.ty, dir = up ? -1 : 1;
    if (marks) { const st = this.task.ticks ? 1 : n / 10, y = up ? gy - 16 : gy + h + 16; ctx.strokeStyle = '#24405a'; ctx.lineWidth = 2.5; for (let i = 0; i <= n; i += st) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx + i * u, y, i % (5 * st) ? 4 : 6, 0, TAU); ctx.fill(); ctx.stroke(); } }
    if (this.task.label) { const y = up ? gy - (marks ? 46 : 30) : gy + h + (marks ? 48 : 34), t = deci(n, unit); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx + 6, y - 10 * dir); ctx.lineTo(gx + 6, y); ctx.lineTo(gx + gap - 6, y); ctx.lineTo(gx + gap - 6, y - 10 * dir); ctx.stroke(); const w = 26 + t.length * 18; rr(ctx, gx + gap / 2 - w / 2, y - 18, w, 38, 19); ctx.fillStyle = '#fff'; ctx.fill(); num(ctx, t, gx + gap / 2, y + 1, 28); }
    ctx.save(); ctx.shadowColor = 'rgba(11,53,80,.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; rr(ctx, L.tx, L.ty, L.tw, L.th, 30); ctx.fillStyle = 'rgba(255,250,240,.96)'; ctx.fill(); ctx.restore();
    for (const r of this.rods) if (!r.fixed && this.order.includes(r)) { const t = L.slots[r.slot]; rr(ctx, t.x, t.y, t.w, h, h * .24); ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(36,64,90,.2)'; ctx.stroke(); ctx.setLineDash([]); }
    for (const r of [...this.rods].sort((a, b) => (a === this.drag?.r) - (b === this.drag?.r))) { ctx.save(); ctx.translate(r.x, r.y + (r.over ? r.h * .2 : 0)); ctx.rotate(r.rot || 0); rod(ctx, r.v, 0, 0, r.w, r.h, { fixed: r.fixed, unit }); ctx.restore(); }
    if (!this.sink) this.drawFox(ctx);
    for (const b of this.butter) spr(ctx, 'bflyA', b.x, b.y, s, { flip: .5 + .5 * Math.abs(Math.sin(b.t * 12)) });
    if (this.help()) {
      const free = this.rods.filter(r => !r.fixed && !this.order.includes(r)), pick = subset(free.map(r => r.v), rest), mid = r => ({ x: r.x + r.w / 2, y: r.y + r.h * .6 });
      const r = this.demo(free, pick?.length ? free[pick[0]] : null); if (r) { this.guide(ctx, { ...mid(r), ghost: (x, y) => rod(ctx, r.v, x - r.w / 2, y - r.h * .6, r.w, r.h, { unit }) }, { x: gx + (this.sum + r.v / 2) * u, y: gy + h * .6 }); }
      else if (!pick?.length) { const r = this.order.filter(o => !o.fixed).at(-1); if (r) this.guide(ctx, mid(r), { x: mid(r).x, y: L.ty + 30 }); }
    } else if (!this.won) spr(ctx, 'fly', this.fox.x + 62 * s, gy - (150 + Math.sin(T * 2.3) * 12) * s, .75 * s);
  }
  drawFox(ctx) { const s = this.L.s, f = this.fox, shake = this.wet > G.T ? Math.sin(G.T * 50) * .12 : 0; drawFox(ctx, G.P.look, this.mood, f.x, f.y - f.hop, .92 * s, { rot: shake + (this.lean || 0), sy: 1 + Math.sin(G.T * 3) * .015 }); }
}

/* ---------- Garten ---------- */
/** So groß soll ein Feld mindestens sein, damit ein Finger es gut trifft. */
const CELL = 30;
export class Garden extends Puzzle {
  constructor(done, commit) {
    super('garden', done); this.commit = commit; const { w, h } = this.room(); this.task = this.fresh(garden, Math.random, { rows: Math.floor(h / CELL), cols: Math.floor(w / CELL) });
    this.a = this.task.fixed; this.b = 0; this.shown = this.task.live; this.bloom = -1; this.open = -9;
  }
  tick(dt) { super.tick(dt); if (G.wipe) this.open = G.T; }
  /** Platz für das Beet. */
  room() {
    const { W, H } = G, s = size(), land = W > H, side = land ? 150 * s : 0, foot = land ? 24 : 150 * s, head = Math.max(this.btnR() * 2 + 26, 50 * s) + G.top;
    return { land, foot, head, w: W - side * 2 - 80 * s - 20, h: H - head - foot - G.bottom - 14 };
  }
  layout() {
    const { W, H } = G, { rows, cols } = this.task, s = size(), { land, foot, head, w, h } = this.room(), c = Math.min(w / cols, h / rows, 92);
    return { s, c, ox: (W - c * cols) / 2 + 24 * s, oy: head + (H - head - foot - G.bottom - 14 - c * rows) / 2, sx: land ? G.left + 76 * s : W * .24, sy: H - G.bottom - 20, fx: land ? W - G.right - 78 * s : W * .74 };
  }
  cell(x, y) { const L = this.layout(); return [clamp(Math.floor((y - L.oy) / L.c) + 1, 1, this.task.rows), clamp(Math.floor((x - L.ox) / L.c) + 1, 1, this.task.cols)]; }
  down(x, y) {
    // Ein ungeduldiger Tipp aus der Inselwelt soll nicht schon Samen legen, bevor das Kind den Sack gesehen hat.
    if (this.busy || G.T - this.open < .5) return; const L = this.layout(), { rows, cols } = this.task;
    if (x < L.ox - L.c * .6 || y < L.oy - L.c * .6 || x > L.ox + cols * L.c + L.c * .7 || y > L.oy + rows * L.c + L.c * .7) return;
    const h = this.handle(L), dot = Math.hypot(x - h.x, y - h.y) < 24 * L.s;
    // Solange die Samen einzeln ins Beet wandern, ändert ein Tipp auf gesäte Felder nichts. Kleiner wird das Beet nur mit dem Punkt.
    if (!dot && this.task.live) { const [i, j] = this.cell(x, y); if (this.has(i - 1, j - 1)) { sfx.leaf(); return; } }
    this.drag = { x, y, dot, far: false, a: this.a, b: this.b }; this.shown = this.task.live; this.mood = 'smile'; this.move(x, y);
  }
  /** Zahl der Felder im Beet. */
  get area() { return gardenArea(this.task, this.a, this.b); }
  /** Der weiße Punkt zum Vergrößern des Beets. Im Zählbeet liegt er auf dem nächsten freien Feld. */
  handle({ ox, oy, c }) { const { a, b } = this, { fixed, count, rows, cols } = this.task, k = this.area; if (count && k < rows * cols) return { x: ox + (k % cols + .5) * c, y: oy + (Math.floor(k / cols) + .5) * c }; return a * b ? { x: ox + b * c + 5, y: oy + a * c + 5 } : { x: ox + c / 2, y: oy + (fixed ? a * c : c) / 2 }; }
  /** Gehört das Feld zum Beet? Gezählt wird ab 0. */
  has(i, j) { return this.task.count ? i * this.task.cols + j < this.area : i < this.a && j < this.b; }
  move(x, y) {
    const d = this.drag; if (!d) return; const { c } = this.layout(), { rows, cols, count } = this.task; if (Math.hypot(x - d.x, y - d.y) > Math.max(14, c * .5)) d.far = true;
    // Ein Tipp auf den Punkt ist immer genau ein Schritt, egal welche Seite des Punktes der Finger trifft.
    // Beim Ziehen folgt die Ecke des Beets genau dem Weg des Fingers.
    let [a, b] = !d.dot || d.far && !(d.a * d.b) ? this.cell(x, y) : d.far ? [clamp(d.a + Math.round((y - d.y) / c), 1, rows), clamp(d.b + Math.round((x - d.x) / c), 1, cols)] : [Math.min(rows, d.a * d.b ? d.a + 1 : 1), Math.min(cols, d.b + 1)]; if (this.task.fixed) a = this.task.fixed;
    if (count) { const k = Math.min(rows * cols - 1, gardenArea(this.task, d.a, d.b)); [a, b] = d.dot && !d.far ? [Math.floor(k / cols) + 1, k % cols + 1] : this.cell(x, y); }
    if (a !== this.a || b !== this.b) { this.a = a; this.b = b; sfx.count(Math.min(Math.max(0, count ? (this.area - 1) % 10 : a + b - 2), 10)); }
  }
  async up() {
    const d = this.drag; if (!d) return; this.drag = null; this.shown = true; this.since = G.T;
    if (this.task.live && this.area < this.task.n) return; // Es sind noch Samen im Sack, das Kind macht einfach weiter.
    this.busy = true;
    if (!this.task.live) { sfx.leaf(); await this.wait(650); }
    if (gardenOk(this.task, this.a, this.b)) { this.bloom = G.T; this.won = true; this.mood = 'joy'; const n = this.area; for (let i = 0; i < Math.min(n, 24); i++) { sfx.count(i % 11); await this.wait(60); } sfx.win(); const L = this.layout(); burst(L.ox + (this.task.count && this.a > 1 ? this.task.cols : this.b) * L.c / 2, L.oy - 6, 12, { key: 'bflyA', s: .7, v: 200, g: -260, life: 1.6 }); await this.wait(1500); this.finish(this.task.count && this.a > 1 ? [this.a, this.task.cols, n] : [this.a, this.b]); return; }
    this.miss(); sfx.no(); await this.wait(this.task.live ? 900 : 1300); if (this.task.live) { this.a = d.a; this.b = d.b; sfx.leaf(); } this.mood = 'smile'; this.busy = false;
  }
  help() { return super.help() && (!this.shown || !gardenOk(this.task, this.a, this.b)); }
  draw(ctx) {
    const { W, H, T } = G, L = this.layout(), { s, c, ox, oy } = L, { rows, cols, n, fixed, count, live } = this.task, { a, b, area } = this, wide = count && a > 1 ? cols : b;
    // Umriss des Beets. Ist im Zählbeet die letzte Reihe kürzer, hat er eine Stufe.
    const edge = () => { if (wide === b) { rr(ctx, ox - 7, oy - 7, b * c + 14, a * c + 14, 14); return; } const l = ox - 7, t = oy - 7, r = ox + cols * c + 7, m = oy + (a - 1) * c + 7, q = ox + b * c + 7, u = oy + a * c + 7; ctx.beginPath(); ctx.moveTo((l + r) / 2, t); for (const [x1, y1, x2, y2] of [[r, t, r, m], [r, m, q, m], [q, m, q, u], [q, u, l, u], [l, u, l, t], [l, t, r, t]]) ctx.arcTo(x1, y1, x2, y2, x1 === q && y1 === m ? 4 : 12); ctx.closePath(); };
    ctx.fillStyle = '#8fd07a'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#7cc068'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = (i * 197) % W, y = (i * 311) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 11, x + 8, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(110,70,40,.2)'; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { rr(ctx, ox + j * c + 2, oy + i * c + 2, c - 4, c - 4, c * .18); ctx.fill(); }
    if (area) { edge(); ctx.fillStyle = '#8a5a3b'; ctx.fill(); }
    const over = this.shown && area > n && !this.drag, less = this.shown && area < n;
    for (let i = 0; i < a; i++) for (let j = 0; j < wide; j++) {
      if (!this.has(i, j)) continue; const k = i * wide + j, x = ox + j * c, y = oy + i * c; rr(ctx, x + 3, y + 3, c - 6, c - 6, c * .17); ctx.fillStyle = this.shown && k >= n ? '#4a2c1a' : '#6e4329'; ctx.fill();
      if (this.shown && k >= n) { if (over) { const q = Math.sin(T * 5 + k) * .12; num(ctx, '○', x + c / 2, y + c / 2, c * (.5 + q), '#ffb3a8'); } continue; }
      const grow = this.bloom > 0 ? clamp((T - this.bloom) * 4 - (i + j) * .3, 0, 1) : 0;
      if (grow > 0) spr(ctx, 'fl' + (count ? 0 : i % 5), x + c / 2, y + c * .92, c / 46 * (grow + Math.sin(grow * Math.PI) * .3));
      else if (count && k === area - 1) num(ctx, area, x + c / 2, y + c / 2, c * .56, '#fffaf0'); // Die letzte Blume trägt die Zahl, bis zu der gezählt wurde.
      else if (this.shown && (live || sown(area, T - this.since) > k)) spr(ctx, 'seed', x + c / 2, y + c / 2, c / 40);
    }
    if (this.bloom < 0 && area) { edge(); ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); }
    if (fixed) for (const y of [oy - 8, oy + rows * c + 8]) for (let x = ox; x <= ox + cols * c; x += 26) spr(ctx, 'rock', x, y + 8, .36);
    if (!live) { const f = clamp(c * .6, 24, 38), chip = (t, x, y) => { rr(ctx, x - f * .72, y - f * .62, f * 1.44, f * 1.24, f * .5); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, t, x, y, f); }; if (b) chip(b, ox + b * c / 2, oy - f * .95); if (a) chip(a, Math.max(f * .8 + 4, ox - f * 1.1), oy + a * c / 2); }
    const { x: hx, y: hy } = this.handle(L); if (this.bloom < 0) { ctx.beginPath(); ctx.arc(hx, hy, 19 * s + Math.sin(T * 4) * 2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#24405a'; ctx.stroke(); }
    // Jeder Samen im Beet fehlt im Sack: Zahl, Samen darüber und der Sack selbst werden kleiner.
    // Bei großen Beeten wird erst nach dem Loslassen gesät. Vorher bleibt die Zahl stehen, sonst verriete sie die Lösung.
    const left = seedsLeft(n, this.shown ? live ? area : sown(area, T - this.since) : 0), jump = less && !this.drag && this.busy ? Math.abs(Math.sin(T * 9)) * 12 : 0;
    spr(ctx, 'sack', L.sx, L.sy - jump, 1.15 * s, { sy: .74 + .26 * left / n }); num(ctx, left, L.sx, L.sy - jump - (27 + 9 * left / n) * s, 42 * s);
    if (n <= 20) for (let i = 0; i < left; i++) spr(ctx, 'seed', L.sx + ((i % 5) - 2) * 21 * s, L.sy - jump - (104 + Math.floor(i / 5) * 22) * s, .85 * s);
    drawFox(ctx, G.P.look, this.mood, L.fx, L.sy - (this.bloom > 0 ? Math.abs(Math.sin(T * 7)) * 18 : 0), .85 * s, { flip: -1, sy: 1 + Math.sin(T * 3) * .015 });
    if (this.bloom > 0) { const k = clamp((T - this.bloom - .3) * 3, 0, 1), f = 62 * s * (k + Math.sin(k * Math.PI) * .25), y = Math.min(oy + a * c + 52 * s, H - G.bottom - 44 * s); if (k) { rr(ctx, ox + wide * c / 2 - f * 1.05, y - f * .64, f * 2.1, f * 1.28, f * .5); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, n, ox + wide * c / 2, y, f); } }
    if (this.help()) { let best; for (let i = 1; i <= rows; i++) for (let j = 1; j <= cols; j++) if (gardenOk(this.task, i, j) && (!best || Math.abs(i - j) < Math.abs(best[0] - best[1]))) best = [i, j]; const show = this.reveals() ? best : count ? (k => [Math.floor(k / cols) + 1, k % cols + 1])(Math.min(area + 1, rows * cols - 1)) : [Math.min(rows, a + 1), Math.min(cols, b + 1)]; this.guide(ctx, { x: hx, y: hy }, { x: ox + show[1] * c - c * .4, y: oy + show[0] * c - c * .4 }); }
    else if (!this.won) spr(ctx, 'fly', L.fx - 60 * s, L.sy - (120 + Math.sin(T * 2.3) * 10) * s, .75 * s);
  }
}

/* ---------- Tiere ---------- */
export class Animals extends Puzzle {
  constructor(done, commit, guest) {
    super('animals', done); this.commit = commit; const t = this.task = this.fresh(animals); let o = PETS.indexOf(guest);
    this.pets = Array.from({ length: t.k }, (_, i) => ({ kind: PETS[(o + i) % PETS.length], got: 0, mood: 'smile', hop: 0 }));
    this.left = t.n; this.turns = 0; this.fruit = t.portion ? [] : Array.from({ length: t.n }, (_, i) => ({ x: G.W / 2, y: G.H, at: null, i }));
  }
  layout() {
    const { W, H } = G, { k } = this.task, s = size(), land = W > H, per = land ? (k <= 5 ? k : Math.ceil(k / 2)) : k <= 3 ? k : k <= 4 ? 2 : 3, rows = Math.ceil(k / per);
    const foot = (this.task.portion ? (land ? 134 : 236) : 150) * s, head = G.top + this.btnR() * 2 + 18, cw = Math.min((W - 24) / per, 230 * s), ch = (H - head - foot - G.bottom) / rows, ps = Math.min(cw / 150, ch / 205, 1.35);
    const seat = i => { const r = Math.floor(i / per), inRow = r === rows - 1 ? k - per * (rows - 1) : per; return { x: W / 2 + (i % per - (inRow - 1) / 2) * cw, y: head + r * ch + ch * .5 + 58 * ps }; };
    const by = H - G.bottom - 14; return { s, land, ps, seat, foot, bx: this.task.portion ? (land ? G.left + 86 * s : W * .3) : W / 2, by: this.task.portion && !land ? by - 112 * s : by };
  }
  spot(f, L) {
    if (f.at === null) { const m = this.fruit.filter(q => q.at === null).indexOf(f); return { x: L.bx + ((m % 6) - 2.5) * 19 * L.s, y: L.by - (62 + Math.floor(m / 6) * 19) * L.s }; }
    const p = L.seat(f.at), m = this.fruit.filter(q => q.at === f.at).indexOf(f), c = this.pets[f.at].got; const per = Math.min(4, c); return { x: p.x + (m % 4 - (per - 1) / 2) * 30 * L.ps, y: p.y + (18 - Math.floor(m / 4) * 22) * L.ps };
  }
  update(dt) { const L = this.layout(); for (const f of this.fruit) if (f !== this.drag?.f) { const t = this.spot(f, L); near(f, t.x, t.y, dt, 11); } for (const p of this.pets) p.hop = Math.max(0, p.hop - dt); }
  cards() { const L = this.layout(), c = this.task.choices, w = clamp((L.land ? G.W - 300 * L.s : G.W - 32) / c.length - 10, 60, 120 * L.s), h = 84 * L.s, x0 = L.land ? G.W - G.right - 16 - c.length * (w + 10) : (G.W - c.length * (w + 10) + 10) / 2; return c.map((v, i) => ({ v, x: x0 + i * (w + 10), y: G.H - G.bottom - h - 12, w, h })); }
  /** Wer sehr viele kleine Runden verteilt, übt noch und steigt dafür nicht auf. */
  get helped() { return super.helped || this.task.portion && this.turns > rounds(this.task.q) + 3; }
  petAt(x, y) { const L = this.layout(); let best = null, d = 120 * L.ps; this.pets.forEach((p, i) => { const q = L.seat(i), e = Math.hypot(x - q.x, y - q.y + 30 * L.ps); if (e < d) { d = e; best = i; } }); return best; }
  down(x, y) {
    if (this.busy) return; const L = this.layout();
    if (this.task.portion) { const c = this.cards().find(c => x > c.x - 4 && x < c.x + c.w + 4 && y > c.y - 6 && y < c.y + c.h + 10); if (c) this.serve(c.v); return; }
    const own = this.fruit.find(f => f.at !== null && Math.hypot(x - f.x, y - f.y) < 24 * L.ps);
    if (own) { this.drag = { f: own, x, y, from: own.at }; own.at = null; this.count(); sfx.pick(); this.calm(); return; }
    if (Math.abs(x - L.bx) < 80 * L.s && y > L.by - 130 * L.s) { const f = this.fruit.filter(f => f.at === null).at(-1); if (f) { this.drag = { f, x, y, from: null }; sfx.pick(); } return; }
    const i = this.petAt(x, y); if (i !== null) this.give(this.fruit.filter(f => f.at === null).at(-1), i);
  }
  move(x, y) { const d = this.drag; if (d) { d.moved ||= Math.hypot(x - d.x, y - d.y) > 10; d.f.x = x; d.f.y = y; } }
  up(x, y) { const d = this.drag; this.drag = null; if (!d) return; if (d.moved) { const i = this.petAt(x, y); if (i !== null) this.give(d.f, i); } }
  calm() { this.pets.forEach(p => p.mood = 'smile'); this.mood = 'smile'; }
  count() { this.pets.forEach((p, i) => p.got = this.fruit.filter(f => f.at === i).length); this.left = this.fruit.filter(f => f.at === null).length; }
  async give(f, i) {
    if (!f) { this.pets[i].hop = .3; sfx.pet(); return; }
    f.at = i; this.count(); this.calm(); this.pets[i].hop = .3; sfx.count(this.pets[i].got); if (this.left) return;
    this.busy = true; await this.wait(550); const most = Math.max(...this.pets.map(p => p.got));
    if (this.pets.every(p => p.got === most)) return this.win();
    this.pets.forEach(p => p.mood = p.got < most ? 'sad' : 'smile'); this.miss(); sfx.no(); await this.wait(500); this.busy = false;
  }
  /** Eine Runde: Jedes Tier bekommt eine Handvoll mit `v` Kirschen, bis der Korb leer ist oder der Rest nicht mehr für alle reicht. */
  async serve(v) {
    const before = this.pets.map(p => p.got), had = this.left; this.busy = true; this.calm(); this.pick = v;
    for (const [i, p] of this.pets.entries()) {
      const q = Math.min(v, this.left); this.left -= q; if (q) { this.toss = { i, t: G.T }; await this.wait(110); }
      p.got += q; p.hop = .3; if (q < v) { p.mood = 'sad'; sfx.no(); } else sfx.count(i + 1); await this.wait(70);
    }
    this.toss = null; this.pick = null; await this.wait(250);
    // Reicht die Handvoll nicht für alle, kommt diese Runde zurück in den Korb.
    if (v * this.task.k > had) { this.miss(); await this.wait(1200); this.calm(); this.pets.forEach((p, i) => p.got = before[i]); this.left = had; sfx.leaf(); this.busy = false; return; }
    this.turns++; if (this.left >= this.task.k) { this.busy = false; return; }
    if (this.left) { this.bird = true; sfx.pet(); await this.wait(900); } return this.win();
  }
  async win() { this.busy = true; this.mood = 'joy'; this.pets.forEach(p => p.mood = 'joy'); this.party = true; sfx.win(); burst(G.W / 2, G.H * .4, 16, { key: 'heart', s: .7, v: 320, g: 60, life: 1.5 }); await this.wait(1300); this.finish(true); }
  draw(ctx) {
    const { W, H, T } = G, L = this.layout(), { s, ps } = L, t = this.task;
    ctx.fillStyle = this.ground?.[0] || '#f6dfa8'; ctx.fillRect(0, 0, W, H); const hy = G.top + this.btnR() * 2 + 14; ctx.fillStyle = '#45bccb'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, hy - 12); for (let x = W; x >= 0; x -= 12) ctx.lineTo(x, hy - 8 + Math.sin(x * .012 + T * .8) * 9); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, hy - 6 + Math.sin(x * .012 + T * .8) * 9); ctx.stroke();
    ctx.fillStyle = this.ground?.[1] || '#ecd095'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 223) % W, hy + 20 + (i * 149) % (H - hy), 3, 0, TAU); ctx.fill(); }
    this.pets.forEach((p, i) => {
      const q = L.seat(i), hop = p.hop > 0 ? Math.sin(p.hop / .3 * Math.PI) * 18 : this.party ? Math.abs(Math.sin(T * 7 + i)) * 20 : 0;
      spr(ctx, `${p.kind}-${p.mood}`, q.x, q.y - 14 * ps - hop, ps, { rot: p.mood === 'sad' ? Math.sin(T * 8) * .04 : 0, sy: 1 + Math.sin(T * 3 + i) * .015 });
      ctx.beginPath(); ctx.ellipse(q.x, q.y + 22 * ps, 68 * ps, 26 * ps, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = p.mood === 'sad' ? '#e8435a' : '#24405a'; ctx.stroke();
      if (t.portion && p.got) { const m = Math.min(p.got, 10); if (p.got <= 10) for (let c = 0; c < m; c++) spr(ctx, 'cherry', q.x + (c % 5 - (Math.min(m, 5) - 1) / 2) * 22 * ps, q.y + (m > 5 ? 12 : 20) * ps + Math.floor(c / 5) * 17 * ps, .62 * ps); else { spr(ctx, 'cherry', q.x - 34 * ps, q.y + 22 * ps, ps); num(ctx, p.got, q.x + 14 * ps, q.y + 22 * ps, 34 * ps); } }
    });
    spr(ctx, 'basket', L.bx, L.by, 1.15 * s);
    if (t.portion) { for (let i = 0; i < Math.min(this.left, 12); i++) spr(ctx, 'cherry', L.bx + (i % 6 - 2.5) * 19 * s, L.by - (66 + Math.floor(i / 6) * 17) * s, .8 * s); if (this.toss) { const q = L.seat(this.toss.i), k = clamp((T - this.toss.t) / .11, 0, 1); spr(ctx, 'cherry', lerp(L.bx, q.x, k), lerp(L.by - 80 * s, q.y, k) - Math.sin(k * Math.PI) * 40 * s, 1.1 * s); } }
    for (const f of this.fruit) if (f.at === null && f !== this.drag?.f) spr(ctx, 'cherry', f.x, f.y, .95 * s);
    if (this.level > 0 || t.portion) { const f = 34 * s; rr(ctx, L.bx - f, L.by - 46 * s, f * 2, f * 1.25, f * .5); ctx.fillStyle = '#fffaf0'; ctx.fill(); num(ctx, this.left, L.bx, L.by - 25 * s, f); }
    for (const f of this.fruit) if (f.at !== null) spr(ctx, 'cherry', f.x, f.y, .95 * ps); if (this.drag) spr(ctx, 'cherry', this.drag.f.x, this.drag.f.y, 1.3 * s);
    if (t.portion) for (const c of this.cards()) { const on = this.pick === c.v; rr(ctx, c.x, c.y + (on ? 4 : 0), c.w, c.h, 18); ctx.fillStyle = on ? '#ffe27a' : '#fffaf0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#24405a'; ctx.stroke(); num(ctx, c.v, c.x + c.w / 2 - 14 * s, c.y + c.h / 2, 40 * s); spr(ctx, 'cherry', c.x + c.w / 2 + (c.v > 9 ? 30 : 22) * s, c.y + c.h / 2 + 6, .8 * s); }
    const fx = t.portion ? (L.land ? L.bx + 120 * s : W * .72) : Math.max(60 * s, L.bx - 160 * s); drawFox(ctx, G.P.look, this.mood, fx, L.by, .72 * s, { sy: 1 + Math.sin(T * 3) * .015 });
    if (t.rest) spr(ctx, 'bird', L.bx + 78 * s, L.by - (this.bird ? Math.abs(Math.sin(T * 9)) * 16 : 0) * s, .8 * s, { flip: -1 });
    if (this.help()) {
      if (t.portion) { const v = this.demo(t.choices, t.choices.findLast(v => v * t.k <= this.left)), c = this.cards().find(c => c.v === v); if (c) this.guide(ctx, { x: c.x + c.w / 2, y: c.y + c.h * .6 }, { x: c.x + c.w / 2, y: c.y + c.h * .6 }); }
      else if (this.left) { const low = this.demo(this.pets.map((_, i) => i), this.pets.reduce((m, p, i) => p.got < this.pets[m].got ? i : m, 0)), q = L.seat(low); this.guide(ctx, { x: L.bx, y: L.by - 70 * s, ghost: (x, y) => spr(ctx, 'cherry', x, y - 10, s) }, { x: q.x, y: q.y }); }
      else { const hi = this.pets.reduce((m, p, i) => p.got > this.pets[m].got ? i : m, 0), lo = this.pets.reduce((m, p, i) => p.got < this.pets[m].got ? i : m, 0), f = this.fruit.find(f => f.at === hi), q = L.seat(lo); this.guide(ctx, { x: f.x, y: f.y, ghost: (x, y) => spr(ctx, 'cherry', x, y, ps) }, { x: q.x, y: q.y + 18 * ps }); }
    } else if (!this.won) spr(ctx, 'fly', fx + 56 * s, L.by - (112 + Math.sin(T * 2.3) * 10) * s, .7 * s);
  }
}
