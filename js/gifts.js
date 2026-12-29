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
  'sunflower', 'cap', 'slide', 'lantern', 'sneakers', 'tent', 'bench', 'shades', 'windmill', 'pond', 'party', 'campfire', 'mushroom', 'pearls', 'fountain', 'pumpkin', 'straw', 'flag', 'snowman', 'boots', 'rainbow',
  'ball', 'beanie', 'trampoline', 'train', 'medal', 'cake', 'swing', 'goggles', 'well', 'kite', 'wreath', 'mailbox', 'helmet', 'teddy', 'telescope', 'skates', 'glasses', 'bow', 'wool',
  'hive', 'umbrella', 'sandcastle', 'birdhouse', 'sled', 'hammock',
];
/** Seltenes steckt im goldenen Paket. Es gibt nur diese eine besondere Art. Die Rakete kommt immer zuerst, denn mit ihr geht es zur Raumstation. */
export const RARE = ['gumball', 'carousel', 'crystal', 'crown', 'rocket', 'volcano', 'lighthouse', 'ufo'];
/** Tiere sind Freunde und keine Geschenke. Früher gab es diese vier, in alten Spielständen steht jetzt an ihrer Stelle etwas anderes. */
export const NO_PETS = { camel: 'lamp', dragon: 'gumball', unicorn: 'crystal', dino: 'volcano' };
export function noPets(P) {
  for (const [pet, k] of Object.entries(NO_PETS)) {
    if (P.bag[pet]) P.bag[k] = P.bag[pet]; delete P.bag[pet]; if (P.grown[pet]) P.grown[k] = P.grown[pet]; delete P.grown[pet]; for (const h of P.home) if (h.k === pet) h.k = k;
  }
}
/** Das nächste Geschenk, das noch fehlt, oder null, wenn das Kind schon alles hat. */
export const nextGift = (bag, ok = () => true) => GIFTS.find(k => !bag[k] && ok(k)) || null;

/** Geschenke sind selten: Jede Aufgabe bringt einen Stern, erst jeder fünfte Stern ein Geschenk. */
export const EVERY = 5;
export const giftDue = stars => stars > 0 && stars % EVERY === 0;
/** Ab so vielen Sachen wechseln sich Neues und Wachsen ab, ab 5-mal ist ein Gegenstand schöner, ab 10-mal prächtig. */
export const FIRST = 5, NICE = 5, FULL = 10, RARE_AT = 5, RARE_CHANCE = .05;
export const grown = (P, k) => P.grown[k] || 1;
export const quality = n => n >= FULL ? 2 : n >= NICE ? 1 : 0;
/** Welcher Gegenstand gerade wächst: erst der angefangene, dann einer von der Insel, zuletzt einer aus der Tasche. */
export function growing(P, order = []) {
  const can = k => P.bag[k] && !WEAR[k] && grown(P, k) < FULL, all = [...new Set([...order, ...GIFTS, ...RARE, ...Object.keys(P.bag)])].filter(can), begun = all.find(k => P.grown[k]);
  return begun || all.find(k => P.home.some(h => h.k === k)) || all[0] || null;
}
/** Sucht das Geschenk nach einer Aufgabe aus: selten, neu oder ein Schritt weiter für einen Gegenstand, den das Kind schon hat. */
export function pick(P, order, rnd = Math.random) {
  const { bag } = P, rare = RARE.filter(k => !bag[k]), gold = () => { P.since = 0; const key = bag.rocket ? rare[Math.floor(rnd() * rare.length)] : 'rocket'; bag[key] = 1; return { key, rare: true }; };
  P.gifts++; P.since++; if (rare.length && (P.since >= RARE_AT || rnd() < RARE_CHANCE)) return gold();
  const neu = nextGift(bag), up = growing(P, order);
  if (up && (!neu || !P.grew && Object.keys(bag).length >= FIRST)) { P.grew = true; P.grown[up] = grown(P, up) + 1; return { key: up, grown: P.grown[up] }; }
  P.grew = false; if (neu) { bag[neu] = 1; return { key: neu }; } return rare.length ? gold() : { key: 'star' };
}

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
