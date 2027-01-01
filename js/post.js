// Post: An jedem neuen Tag hat ein Tierfreund eine Postkarte für das Kind. Sie wartet, bis es kommt, und geht nie verloren.
import { FRIENDS, known } from './friends.js';
import { today } from './practice.js';

/** So viele verschiedene Postkarten gibt es von jedem Tier: bei Tag, am Abend und in der Nacht. */
export const CARDS = 3;
/** Nur Tiere auf den Inseln schreiben Post, damit der Weg immer über die Landkarte führt. */
export const writers = () => FRIENDS.filter(f => f.at);
/** day: Tag, an dem es zuletzt Post gab, from: welches Tier gerade welche hat, got: Zahl der Postkarten je Tier. */
export const newPost = () => ({ day: null, from: null, got: {} });
export const cards = (P, k) => P.post.got[k] || 0;
export const waiting = P => writers().find(f => f.k === P.post.from) || null;

/** Bringt Post, wenn ein neuer Tag begonnen hat und keine mehr wartet. Am ersten Spieltag gibt es noch keine. Zuerst schreiben die Freunde mit den wenigsten Karten. */
export function deliver(P, day = today()) {
  const post = P.post; if (post.from) return false; const mine = writers().filter(f => known(P, f.k));
  if (post.day === null && !mine.length) { post.day = day; return true; }
  if (!mine.length || post.day !== null && day <= post.day) return false;
  const least = Math.min(...mine.map(f => cards(P, f.k))), pool = mine.filter(f => cards(P, f.k) === least); post.from = pool[(day * 7) % pool.length].k; return true;
}
/** Nach der Aufgabe bei diesem Tier: Hatte es Post, kommt die Karte ins Album. Gibt ihre Nummer zurück, sonst null. */
export function collect(P, k, day = today()) {
  const post = P.post; if (post.from !== k) return null; const n = cards(P, k); post.from = null; post.day = day; post.got[k] = Math.min(CARDS, n + 1); return Math.min(CARDS - 1, n);
}
/** Prüft gespeicherte Angaben. Lag die Uhr des Geräts einmal in der Zukunft, zählt der Tag als heute. */
export function cleanPost(raw, day = today()) {
  const p = newPost(); if (!raw || typeof raw !== 'object') return p; const ok = k => writers().some(f => f.k === k);
  if (Number.isInteger(raw.day)) p.day = Math.min(raw.day, day); if (ok(raw.from)) p.from = raw.from;
  for (const [k, n] of Object.entries(raw.got || {})) if (ok(k) && Number.isInteger(n) && n > 0) p.got[k] = Math.min(CARDS, n); return p;
}
