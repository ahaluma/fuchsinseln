// Geschenke: Jeden Gegenstand gibt es genau einmal. Bilder dazu stehen in art.js.

/** Was der Fuchs tragen kann und an welcher Stelle. Diese Sachen liegen im Kleiderschrank und stehen nie auf der Insel. */
export const WEAR = {
  crown: 'hat', party: 'hat', straw: 'hat', beanie: 'hat', wreath: 'hat', cap: 'hat', wool: 'hat', helmet: 'hat',
  shades: 'eyes', glasses: 'eyes', goggles: 'eyes', pearls: 'neck', medal: 'neck', bow: 'neck', sneakers: 'feet', boots: 'feet', skates: 'feet',
};
/** Schals hat jedes Kind von Anfang an. */
export const SCARVES = ['scarf0', 'scarf1', 'scarf2', 'scarf3', 'scarf4'];
/** Alles im Kleiderschrank in fester Ordnung: Kopf, Augen, Hals, Füße. */
export const CLOSET = ['hat', 'eyes', 'neck', 'feet'].flatMap(s => [...(s === 'neck' ? SCARVES : []), ...Object.keys(WEAR).filter(k => WEAR[k] === s)]);
export const slotOf = k => SCARVES.includes(k) ? 'neck' : WEAR[k];
/** Zieht etwas an oder, wenn der Fuchs es schon trägt, wieder aus. An jeder Stelle trägt er höchstens eine Sache. */
export function wear(look, k) { const s = slotOf(k); look[s] = look[s] === k ? null : k; if (look.neck?.startsWith('scarf')) look.scarf = +look.neck.slice(5); return look[s] === k; }
/** Macht aus gespeicherten Angaben gültige Kleidung. Ältere Stände kannten nur Schal und Hut. */
export function cleanLook(raw, i) {
  const scarf = SCARVES[raw.scarf] ? raw.scarf : i, ok = s => slotOf(raw[s]) === s ? raw[s] : null; return { scarf, hat: ok('hat'), eyes: ok('eyes'), neck: raw.neck === undefined ? SCARVES[scarf] : ok('neck'), feet: ok('feet') };
}
/** Reihenfolge der Geschenke. Andenken der Tierfreunde kommen zuletzt, damit das Kind sie zuerst von den Tieren bekommt. */
export const GIFTS = [
  'sunflower', 'cap', 'mushroom', 'lantern', 'sneakers', 'tent', 'bench', 'shades', 'windmill', 'pond', 'party', 'campfire', 'slide', 'pearls', 'fountain', 'pumpkin', 'straw', 'flag', 'snowman', 'boots', 'rainbow',
  'ball', 'beanie', 'trampoline', 'train', 'medal', 'cake', 'swing', 'goggles', 'well', 'kite', 'wreath', 'rocket', 'mailbox', 'helmet', 'teddy', 'telescope', 'skates', 'lighthouse', 'glasses', 'carousel', 'crown', 'bow', 'wool',
  'hive', 'umbrella', 'sandcastle', 'birdhouse', 'sled', 'hammock',
];
/** Das nächste Geschenk, das noch fehlt, oder null, wenn das Kind schon alles hat. */
export const nextGift = (bag, ok = () => true) => GIFTS.find(k => !bag[k] && ok(k)) || null;

/** Tauscht Doppeltes in alten Spielständen gegen neue Gegenstände. Gibt es keine neuen mehr, fällt es weg. */
export function unique(P) {
  const { bag } = P, seen = new Set(), extra = {}; for (const k in bag) { extra[k] = Math.max(0, Math.floor(bag[k]) - 1 || 0); if (bag[k]) bag[k] = 1; else delete bag[k]; }
  for (const h of P.home) bag[h.k] = 1;
  P.home = P.home.filter(h => {
    if (!seen.has(h.k)) { seen.add(h.k); return true; } if (extra[h.k]) extra[h.k]--;
    const k = nextGift(bag, k => !WEAR[k]); if (!k) return false; h.k = k; bag[k] = 1; seen.add(k); return true;
  });
  for (const n of Object.values(extra)) for (let i = 0; i < n; i++) { const k = nextGift(bag); if (!k) return; bag[k] = 1; }
}
