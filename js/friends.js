// Tierfreunde. Jeder bleibt in seiner Heimat und lässt sich dort besuchen. Auf dem Spielplatz trifft man zufällig einige.
import { PETS } from './art.js';

/**
 * k      Tier aus art.js
 * at     Insel, auf der es wohnt, x und y als Abstand zur Inselmitte
 * place  Ort in der Navigation und im Freundebuch
 * by     Art der Aufgabe, die hier zu Hause ist. Sie hat nur einen kleinen Vorsprung, die Auswahl aus der Gruppe `pal` trifft js/next.js nach dem Lernstand
 * gift   Andenken aus der Heimat für die erste Hilfe, nie ein Tier
 * always Hat schon nach drei statt vier anderen Aufgaben wieder einen Wunsch, denn in der Tierbucht geht es vor allem um Tiere
 */
export const FRIENDS = [
  { k: 'cat', at: 'bay', place: 'bay', x: -230, y: -40, by: 'animals', gift: 'palm', always: true },
  { k: 'frog', at: 'bay', place: 'bay', x: 10, y: 90, by: 'chart', gift: 'umbrella', always: true },
  { k: 'chick', at: 'bay', place: 'bay', x: 240, y: -50, by: 'market', gift: 'sandcastle', always: true },
  { k: 'bunny', at: 'garden', place: 'garden', x: -110, y: 225, by: 'animals', gift: 'sunflower' },
  { k: 'mouse', at: 'garden', place: 'garden', x: 150, y: 215, by: 'market', gift: 'hive' },
  { k: 'bear', at: 'lern', place: 'lern', x: 130, y: 45, by: 'animals', gift: 'pine' },
  { k: 'owl', at: 'wood', place: 'wood', x: 260, y: 15, by: 'luck', gift: 'birdhouse' },
  { k: 'penguin', at: 'snow', place: 'snow', x: -585, y: 60, by: 'chart', gift: 'snowpine' },
  { k: 'seal', at: 'snow', place: 'snow', x: 300, y: -210, by: 'chart', gift: 'sled' },
  { k: 'turtle', at: 'desert', place: 'desert', x: 470, y: 60, by: 'animals', gift: 'cactus' },
  { k: 'monkey', at: 'jungle', place: 'jungle', x: -580, y: 50, by: 'drum', gift: 'jungle' },
  { k: 'parrot', at: 'jungle', place: 'jungle', x: 570, y: -60, by: 'drum', gift: 'hammock' },
  { k: 'camel', at: 'desert', place: 'desert', x: -250, y: -300, by: 'market', gift: 'lamp' },
  { k: 'dino', at: 'dino', place: 'dino', x: -585, y: 50, by: 'drum', gift: 'ferntree' },
  { k: 'trice', at: 'dino', place: 'dino', x: 575, y: -20, by: 'animals', gift: 'fossil' },
  { k: 'kangaroo', at: 'aussie', place: 'aussie', x: -560, y: -45, by: 'drum', gift: 'boomerang' },
  { k: 'koala', at: 'aussie', place: 'aussie', x: 430, y: -140, by: 'animals', gift: 'gumtree' },
  { k: 'lion', at: 'savanna', place: 'savanna', x: -585, y: 40, by: 'drum', gift: 'djembe' },
  { k: 'elephant', at: 'savanna', place: 'savanna', x: 575, y: -40, by: 'animals', gift: 'baobab' },
  { k: 'yak', at: 'nepal', place: 'nepal', x: -590, y: 90, by: 'market', gift: 'flags' },
  { k: 'redpanda', at: 'nepal', place: 'nepal', x: 290, y: 10, by: 'luck', gift: 'laligurans' },
  // Wohnt auf dem Mars in js/mars.js.
  { k: 'alien', place: 'mars', by: 'luck', gift: 'rover' },
  // Wohnt auf der Raumstation in js/space.js, nicht auf einer Insel.
  { k: 'robot', place: 'space', by: 'market', gift: 'satellite' },
  // Wohnt in der Unterwasserstation in js/sea.js.
  { k: 'octopus', place: 'sea', by: 'drum', gift: 'pearl' },
];
/** Symbol, Himmel und Boden jeder Heimat, im Freundebuch und auf Postkarten. */
export const PAGE = { bay: ['iAnimals', '#bfe8f5', '#f3e2a0'], garden: ['iGarden', '#bfe8f5', '#a4db7d'], wood: ['iWood', '#cdeedd', '#5fbb74'], lern: ['iLern', '#d6ecf8', '#8fce7f'], snow: ['iSnow', '#a9cbef', '#f4fafd'], jungle: ['iJungle', '#bdeedd', '#3da866'], desert: ['iDesert', '#ffe3b0', '#efbd6b'], dino: ['iDino', '#bfe8d8', '#6fb866'], aussie: ['iAussie', '#ffd9a0', '#e58f58'], savanna: ['iSavanna', '#ffcf8a', '#e6bd55'], nepal: ['iNepal', '#a9d4f5', '#82c974'], mars: ['iMars', '#6b3a62', '#d9754c'], space: ['iSpace', '#3d4a94', '#b9bfdf'], sea: ['iSea', '#4fb3d4', '#f0d9a0'] };
export const HEARTS = 5;
export const total = P => Object.values(P.skills).reduce((a, s) => a + s.solved, 0);
export const known = (P, k) => P.friends.includes(k);
export const hearts = (P, k) => known(P, k) ? Math.min(HEARTS, P.hearts[k] || 1) : 0;
/** Unbekannte Tiere brauchen Hilfe. Freunde haben erst nach ein paar anderen Aufgaben wieder einen Wunsch, oder wenn sie Post haben. */
export const hasWish = (P, f) => !known(P, f.k) || P.post.from === f.k || total(P) >= (P.wish[f.k] || 0) - (f.always ? 1 : 0);
/** Nach einer erfüllten Bitte: Aus einem Unbekannten wird ein Freund, sonst wächst die Freundschaft. */
export function helped(P, k) { P.hearts[k] = Math.min(HEARTS, hearts(P, k) + 1); if (!known(P, k)) P.friends.push(k); P.met[k] = total(P); P.wish[k] = total(P) + 4; }
/** Ein Besuch ohne Wunsch gibt ein Herz, wenn das Kind seit dem letzten Mal etwas gelöst hat. */
export function greeted(P, k) { if (!known(P, k) || (P.met[k] ?? -1) >= total(P)) return false; P.met[k] = total(P); const h = hearts(P, k); P.hearts[k] = Math.min(HEARTS, h + 1); return h < HEARTS; }
/** Wer heute auf dem Spielplatz ist: zufällige Freunde, am Anfang auch noch unbekannte Tiere. */
export function visitors(P, r = Math.random) {
  const mix = a => a.map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]), mine = mix(P.friends.filter(k => PETS.includes(k))), n = Math.min(8, Math.max(3, Math.ceil(mine.length * .6)));
  return [...mine.slice(0, n), ...mix(PETS.filter(k => !P.friends.includes(k))).slice(0, Math.max(0, 3 - mine.length))];
}
/** Freunde ohne Gerät auf dem Spielplatz bitten auch dort um Hilfe. Es gibt zwei solche Plätze, nach jeder anderen Aufgabe ist einer wieder frei. */
export const asks = (P, slot) => P.asked[slot] === undefined || total(P) > P.asked[slot];
