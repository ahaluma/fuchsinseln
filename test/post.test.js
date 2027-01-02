import test from 'node:test';
import assert from 'node:assert/strict';
import { spread } from '../js/atlas.js';
import { hasWish, helped } from '../js/friends.js';
import { CARDS, cards, cleanPost, collect, deliver, waiting, writers } from '../js/post.js';
import { apply, fresh, store } from '../js/store.js';

test('am ersten Tag gibt es keine Post, danach höchstens eine am Tag', () => {
  const P = fresh(0); deliver(P, 100); assert.equal(P.post.day, 100); P.friends = ['bear', 'owl']; deliver(P, 100); assert.equal(waiting(P), null);
  deliver(P, 101); const k = waiting(P).k; assert.ok(P.friends.includes(k)); assert.equal(collect(P, 'cat', 101), null); assert.equal(collect(P, k, 101), 0); assert.equal(cards(P, k), 1);
  deliver(P, 101); assert.equal(waiting(P), null); deliver(P, 102); assert.notEqual(waiting(P).k, k);
});
test('Post wartet beliebig lange, und eine Pause kostet nichts', () => {
  const P = fresh(0); P.friends = ['bear']; deliver(P, 50); deliver(P, 400); assert.equal(waiting(P).k, 'bear'); collect(P, 'bear', 400); assert.equal(cards(P, 'bear'), 1); deliver(P, 900); assert.equal(cards(P, 'bear'), 1); assert.equal(waiting(P).k, 'bear');
});
test('wer Post hat, hat auch einen Wunsch', () => {
  const P = fresh(0), bear = writers().find(f => f.k === 'bear'); helped(P, 'bear'); assert.ok(!hasWish(P, bear)); deliver(P, 9); assert.ok(hasWish(P, bear)); collect(P, 'bear', 9); helped(P, 'bear'); assert.ok(!hasWish(P, bear));
});
test('mit der Zeit kommen alle Karten von allen Freunden, danach geht es ohne Fehler weiter', () => {
  const P = fresh(0); P.friends = writers().map(f => f.k); const n = writers().length * CARDS; let day = 1; const seen = new Set();
  for (; day <= n; day++) { deliver(P, day); const k = waiting(P).k; seen.add(k + collect(P, k, day)); } assert.equal(seen.size, n); deliver(P, day); const i = collect(P, waiting(P).k, day); assert.equal(i, CARDS - 1); assert.ok(Object.values(P.post.got).every(v => v === CARDS));
});
test('gespeicherte Post wird geprüft, eine falsch gestellte Uhr sperrt sie nicht', () => {
  assert.deepEqual(cleanPost({ day: 999, from: 'x', got: { bear: 9, x: 1, owl: -1 } }, 10), { day: 10, from: null, got: { bear: CARDS } }); assert.deepEqual(cleanPost(null), { day: null, from: null, got: {} });
  apply({ slots: [{ friends: ['bear'], post: { day: 5, from: 'bear', got: { owl: 2 } } }, {}, {}] }); assert.deepEqual(store.slots[0].post, { day: 5, from: 'bear', got: { owl: 2 } });
});
test('auf der Landkarte verdeckt kein Ort einen anderen, und die Himmelsrichtungen stimmen', () => {
  const at = { home: [2400, 1900], wood: [1400, 1080], lern: [1290, 450], garden: [3880, 1240], snow: [3610, 3690], desert: [950, 3800], jungle: [5600, 1950], bay: [950, 2780], play: [4870, 2935], nepal: [5850, 610], dino: [7650, 900], aussie: [7600, 2090], savanna: [6950, 3330], sea: [1400, 1950] }, ids = Object.keys(at), pts = ids.map(k => ({ x: at[k][0] / 8700, y: at[k][1] / 4400 }));
  for (const [w, h, min] of [[292, 470, 20], [362, 740, 24], [740, 360, 24], [1060, 790, 40]]) {
    const { r, at: q } = spread(pts, w, h); assert.ok(r >= min, `${w}×${h}: ${r}`);
    for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) { assert.ok(Math.hypot(q[i].x - q[j].x, q[i].y - q[j].y) > r * 2.5); if (pts[i].x - pts[j].x > .25) assert.ok(q[i].x > q[j].x, `${ids[i]} östlich von ${ids[j]}`); if (pts[i].y - pts[j].y > .3) assert.ok(q[i].y > q[j].y, `${ids[i]} südlich von ${ids[j]}`); }
    assert.ok(q.every(p => p.x >= r && p.x <= w - r && p.y >= r && p.y <= h - r));
  }
});
