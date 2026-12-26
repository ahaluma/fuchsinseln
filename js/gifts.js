// Geschenke: Jeden Gegenstand gibt es genau einmal. Bilder dazu stehen in art.js.

/** Hüte trägt der Fuchs, sie stehen nie auf der Insel. */
export const WEAR = ['crown', 'party', 'straw', 'beanie', 'wreath'];
/** Reihenfolge der Geschenke. Andenken der Tierfreunde kommen zuletzt, damit das Kind sie zuerst von den Tieren bekommt. */
export const GIFTS = [
  'sunflower', 'party', 'mushroom', 'lantern', 'straw', 'tent', 'bench', 'windmill', 'beanie', 'pond', 'campfire', 'slide', 'wreath', 'fountain', 'pumpkin', 'flag', 'crown', 'snowman', 'rainbow',
  'ball', 'trampoline', 'train', 'cake', 'swing', 'well', 'kite', 'rocket', 'mailbox', 'teddy', 'telescope', 'lighthouse', 'carousel',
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
    const k = nextGift(bag, k => !WEAR.includes(k)); if (!k) return false; h.k = k; bag[k] = 1; seen.add(k); return true;
  });
  for (const n of Object.values(extra)) for (let i = 0; i < n; i++) { const k = nextGift(bag); if (!k) return; bag[k] = 1; }
}
