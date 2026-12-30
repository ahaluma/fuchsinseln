import { test } from 'node:test';
import assert from 'node:assert/strict';

// Mit eingeschaltetem Ton blieb die Waage hängen, wenn das falsche Gewicht viel zu schwer war: Der Ton dazu fehlte und brach die Aufgabe ab.
const heard = [], param = { value: 0, setValueAtTime: v => heard.push(v), linearRampToValueAtTime: v => heard.push(v), exponentialRampToValueAtTime: v => heard.push(v), setTargetAtTime() {} }, node = () => ({ gain: param, frequency: param, Q: param, connect: n => n, start() {}, stop() {} });
globalThis.window = { AudioContext: class { state = 'running'; currentTime = 0; sampleRate = 100; destination = {}; createGain() { return node(); } createOscillator() { return node(); } createBiquadFilter() { return node(); } createBufferSource() { return node(); } createBuffer(_, n) { return { getChannelData: () => new Float32Array(Math.max(1, n)) }; } } };
globalThis.document = { hidden: true };
const { sfx, unlock } = await import('../js/audio.js');

test('jeder Ton lässt sich mit jeder Zahl spielen', t => {
  t.mock.method(console, 'warn', (...a) => { throw new Error(a.join(' ')); }); t.mock.timers.enable({ apis: ['setTimeout'] }); unlock();
  for (const k of Object.keys(sfx)) for (const v of [undefined, -5, 0, .3, 1, 1.2, 2, 9, 40, NaN]) { heard.length = 0; sfx[k](v); assert.ok(heard.every(Number.isFinite), `${k}(${v})`); }
});
test('ein Fehler beim Ton hält das Spiel nicht an', t => { t.mock.method(console, 'warn', () => {}); t.mock.method(param, 'setValueAtTime', () => { throw new Error('kaputt'); }); assert.doesNotThrow(() => sfx.tap()); });
