// Alle Bilder sind kleine SVG-Bausteine. Sie werden einmal gerastert und danach nur noch kopiert.
import { digits } from './i18n.js';
const INK = '#24405a', DARK = '#2b2233';
export const ROD = { 1: '#fff3d6', 2: '#ff6b5e', 3: '#7ed957', 4: '#b06be0', 5: '#ffd23f', 6: '#1fa38a', 7: '#6a6ab0', 8: '#c07a4a', 9: '#3f8efc', 10: '#ff914d' };
export const SCARF = ['#2a9df4', '#e8435a', '#35b36b', '#ffc21a', '#b06be0'];
const g = (x, y, s, c, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${c}</g>`;
const shade = (rx, ry = rx / 4) => `<ellipse cy="2" rx="${rx}" ry="${ry}" fill="#0b3550" opacity=".18"/>`;
const eyes = (dx, y, r = 6) => [-dx, dx].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${DARK}"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/>`).join('');
const mouth = (m, y, w = 9) => m === 'joy' ? `<path d="M${-w} ${y - 2} Q0 ${y + w * 1.8} ${w} ${y - 2}Z" fill="#b8323a" stroke="${DARK}" stroke-width="2.5"/>`
  : m === 'oh' ? `<ellipse cy="${y + 4}" rx="${w * .55}" ry="${w * .65}" fill="${DARK}"/>`
  : m === 'sad' ? `<path d="M${-w} ${y + 8} Q0 ${y - 3} ${w} ${y + 8}" fill="none" stroke="${DARK}" stroke-width="3.5" stroke-linecap="round"/>`
  : `<path d="M${-w} ${y} Q0 ${y + w} ${w} ${y}" fill="none" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`;
const petals = (c, r = 8, q = 7) => [0, 72, 144, 216, 288].map(a => `<circle cx="${Math.sin(a * Math.PI / 180) * r}" cy="${-Math.cos(a * Math.PI / 180) * r}" r="${q}" fill="${c}"/>`).join('') + `<circle r="${q * .75}" fill="${c === '#ffd23f' ? '#ff914d' : '#ffd23f'}"/>`;
const tree = c => `${shade(34, 8)}<path d="M-8 2 Q-5 -30 -7 -50 L7 -50 Q5 -30 9 2Z" fill="#8a5a3b"/><circle cx="-22" cy="-62" r="28" fill="${c}"/><circle cx="22" cy="-60" r="27" fill="${c}"/><circle cy="-88" r="34" fill="${c}"/><circle cx="-10" cy="-96" r="15" fill="#fff" opacity=".2"/>`;
const flower = c => `<path d="M0 0V-20" stroke="#2f8a4e" stroke-width="4"/>${g(0, -26, 1, petals(c))}`;
const HAT = {
  crown: `<path d="M-26 0L-30 -30L-14 -14L0 -36L14 -14L30 -30L26 0Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cy="-10" r="5" fill="#e8435a"/>`,
  party: `<path d="M-20 0L0 -52L20 0Z" fill="#ff6b9d"/><path d="M-14 -16L10 -24M-18 -4L16 -12" stroke="#fff" stroke-width="5"/><circle cy="-52" r="8" fill="#ffd23f"/>`,
  straw: `<ellipse rx="46" ry="11" fill="#e9c46a"/><path d="M-24 -2Q-24 -32 0 -32T24 -2Z" fill="#f2d58a"/><path d="M-24 -4Q0 4 24 -4V-12Q0 -4 -24 -12Z" fill="#e8435a"/>`,
  beanie: `<path d="M-32 0Q-32 -36 0 -36T32 0Z" fill="#35b36b"/><rect x="-34" y="-8" width="68" height="13" rx="6" fill="#fff"/><circle cy="-38" r="10" fill="#fff"/>`,
  wreath: [-28, -14, 0, 14, 28].map((x, i) => g(x, -2 - (28 - Math.abs(x)) * .25, .8, petals(['#ff8fb1', '#ffd23f', '#c99cff', '#fff', '#ff914d'][i]))).join(''),
};
export const HATS = Object.keys(HAT);

const fox = (m, scarf, hat) => `${shade(38, 8)}
<path d="M-18 -18 C-75 -10 -88 -62 -62 -84 C-60 -58 -40 -48 -16 -42Z" fill="#f07f2e"/><path d="M-62 -84 C-82 -68 -80 -46 -68 -34 C-62 -46 -58 -58 -62 -84Z" fill="#fff6e6"/>
<rect x="-19" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/><rect x="7" y="-16" width="13" height="18" rx="6" fill="#6b3a22"/>
<ellipse cy="-36" rx="27" ry="30" fill="#f58a35"/><ellipse cx="4" cy="-31" rx="16" ry="21" fill="#fff6e6"/>
<path d="M-32 -118 L-34 -148 L-10 -130Z M32 -118 L34 -148 L10 -130Z" fill="#f07f2e" stroke="#f07f2e" stroke-width="8" stroke-linejoin="round"/><path d="M-27 -124 L-29 -138 L-17 -130Z M27 -124 L29 -138 L17 -130Z" fill="#6b3a22"/>
<ellipse cy="-94" rx="43" ry="37" fill="#f58a35"/><path d="M-41 -86 C-28 -92 -10 -84 0 -74 C10 -84 28 -92 41 -86 C36 -62 18 -56 0 -56 C-18 -56 -36 -62 -41 -86Z" fill="#fff6e6"/>
${eyes(17, -97, 6.5)}<ellipse cy="-79" rx="6" ry="4.5" fill="${DARK}"/>${mouth(m, -71)}
<path d="M-29 -60 Q0 -46 29 -60 L27 -49 Q0 -36 -27 -49Z" fill="${scarf}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="${scarf}"/><path d="M-22 -50 L-34 -24 L-20 -28Z" fill="#000" opacity=".15"/>${hat ? g(0, -126, 1, HAT[hat]) : ''}`;

export const PETS = ['bear', 'bunny', 'frog', 'chick', 'cat', 'mouse', 'owl', 'penguin', 'seal', 'turtle', 'camel', 'monkey', 'parrot'];
const PC = { bear: '#8fb8f0', bunny: '#f2a0b5', frog: '#a7d58a', chick: '#ffd966', cat: '#c9a7e8', mouse: '#c4b8ae', owl: '#c08f63', penguin: '#4f6d96', seal: '#a9bccd', turtle: '#9ccf7a', camel: '#e3a660', monkey: '#a9744f', parrot: '#ee5a4f' };
const pet = (k, m) => { const c = PC[k], ear = {
  bear: `<circle cx="-38" cy="-92" r="15" fill="${c}"/><circle cx="38" cy="-92" r="15" fill="${c}"/>`,
  bunny: `<ellipse cx="-20" cy="-118" rx="11" ry="34" fill="${c}" transform="rotate(-8 -20 -90)"/><ellipse cx="20" cy="-118" rx="11" ry="34" fill="${c}" transform="rotate(8 20 -90)"/><ellipse cx="-21" cy="-116" rx="5" ry="22" fill="#fff" opacity=".6" transform="rotate(-8 -20 -90)"/><ellipse cx="21" cy="-116" rx="5" ry="22" fill="#fff" opacity=".6" transform="rotate(8 20 -90)"/>`,
  frog: `<circle cx="-24" cy="-94" r="17" fill="${c}"/><circle cx="24" cy="-94" r="17" fill="${c}"/>`,
  chick: `<path d="M-8 -92Q-16 -116 0 -108Q6 -122 10 -94Z" fill="#ff914d"/><ellipse cx="-56" cy="-44" rx="12" ry="22" fill="#f2c53d"/><ellipse cx="56" cy="-44" rx="12" ry="22" fill="#f2c53d"/>`,
  cat: `<path d="M-46 -72L-44 -112L-14 -92ZM46 -72L44 -112L14 -92Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`,
  mouse: `<circle cx="-42" cy="-92" r="25" fill="${c}"/><circle cx="42" cy="-92" r="25" fill="${c}"/><circle cx="-42" cy="-92" r="14" fill="#f2b8c0"/><circle cx="42" cy="-92" r="14" fill="#f2b8c0"/>`,
  owl: `<path d="M-46 -74L-42 -114L-12 -92ZM46 -74L42 -114L12 -92Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="-54" cy="-42" rx="13" ry="28" fill="#94683f"/><ellipse cx="54" cy="-42" rx="13" ry="28" fill="#94683f"/>`,
  penguin: `<ellipse cx="-56" cy="-42" rx="10" ry="27" fill="#3d587d" transform="rotate(14 -56 -42)"/><ellipse cx="56" cy="-42" rx="10" ry="27" fill="#3d587d" transform="rotate(-14 56 -42)"/><ellipse cx="-20" cy="0" rx="17" ry="7" fill="#ff914d"/><ellipse cx="20" cy="0" rx="17" ry="7" fill="#ff914d"/>`,
  seal: `<path d="M-40 -8Q-78 -14 -74 4Q-50 10 -36 2ZM40 -8Q78 -14 74 4Q50 10 36 2Z" fill="#8aa0b4"/>`,
  turtle: `<path d="M-70 -14C-70 -108 70 -108 70 -14Z" fill="#8a6a45"/><path d="M-46 -72L-20 -54M46 -72L20 -54M0 -86V-60" stroke="#6b4f30" stroke-width="5" stroke-linecap="round"/>`,
  monkey: `<path d="M44 -18Q86 -20 78 -58Q70 -78 56 -64" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="-54" cy="-62" r="17" fill="${c}"/><circle cx="54" cy="-62" r="17" fill="${c}"/><circle cx="-54" cy="-62" r="9" fill="#f3cfa6"/><circle cx="54" cy="-62" r="9" fill="#f3cfa6"/><path d="M-10 -94Q-6 -112 6 -108Q-2 -104 8 -92Z" fill="${c}"/>`,
  parrot: `<path d="M-14 -92Q-26 -120 -8 -118Q-6 -132 6 -120Q20 -122 12 -92Z" fill="#ffd23f"/><ellipse cx="-54" cy="-42" rx="14" ry="29" fill="#3f8efc"/><ellipse cx="54" cy="-42" rx="14" ry="29" fill="#3f8efc"/>`,
  camel: `<path d="M-70 -40C-72 -96 -34 -104 -22 -78C-12 -104 40 -112 62 -52Z" fill="#c88a4a"/><ellipse cx="-40" cy="-88" rx="9" ry="14" fill="${c}" transform="rotate(-30 -40 -88)"/><ellipse cx="40" cy="-88" rx="9" ry="14" fill="${c}" transform="rotate(30 40 -88)"/>` }[k];
  const beak = { chick: 1, owl: 1, penguin: 1, parrot: 1 }[k], face = { monkey: '<ellipse cx="-16" cy="-60" rx="19" ry="18" fill="#f3cfa6"/><ellipse cx="16" cy="-60" rx="19" ry="18" fill="#f3cfa6"/><ellipse cy="-44" rx="26" ry="17" fill="#f3cfa6"/>', parrot: '<ellipse cx="-18" cy="-60" rx="17" ry="16" fill="#fff"/><ellipse cx="18" cy="-60" rx="17" ry="16" fill="#fff"/>', owl: '<circle cx="-18" cy="-60" r="18" fill="#fff1d6"/><circle cx="18" cy="-60" r="18" fill="#fff1d6"/>', penguin: '<ellipse cx="-17" cy="-56" rx="20" ry="24" fill="#fff"/><ellipse cx="17" cy="-56" rx="20" ry="24" fill="#fff"/><ellipse cy="-26" rx="38" ry="28" fill="#fff"/>', seal: '<path d="M-22 -46L-44 -50M-22 -41L-44 -40M22 -46L44 -50M22 -41L44 -40" stroke="#5f7386" stroke-width="2.5" stroke-linecap="round"/><ellipse cy="-52" rx="8" ry="6" fill="#24405a"/>' }[k] || '';
  return `${shade(56, 11)}${ear}<ellipse cy="-46" rx="56" ry="50" fill="${c}"/><ellipse cy="-28" rx="34" ry="26" fill="#fff" opacity=".55"/>${face}${k === 'frog' ? eyes(24, -95, 8) : eyes(17, -60)}${beak ? '<path d="M-9 -50L0 -38L9 -50Z" fill="#ff914d"/>' : ''}${mouth(m, beak ? -34 : k === 'seal' ? -40 : -45, 10)}<circle cx="-34" cy="-46" r="7" fill="#ff7b8b" opacity=".4"/><circle cx="34" cy="-46" r="7" fill="#ff7b8b" opacity=".4"/>`; };

// Fundstücke zum Schmücken
const DECO = {
  lantern: `${shade(18)}<path d="M0 0V-60" stroke="${INK}" stroke-width="6"/><circle cy="-74" r="34" fill="#ffe66b" opacity=".35"/><rect x="-14" y="-92" width="28" height="34" rx="8" fill="#ffd23f" stroke="${INK}" stroke-width="4"/>`,
  mushroom: `${shade(26)}<path d="M-12 0Q-8 -30 -10 -36H10Q8 -30 12 0Z" fill="#fff1d6"/><path d="M-38 -32Q-34 -72 0 -72T38 -32Z" fill="#e8435a"/><circle cx="-16" cy="-48" r="7" fill="#fff"/><circle cx="8" cy="-58" r="8" fill="#fff"/><circle cx="22" cy="-42" r="5" fill="#fff"/>`,
  sunflower: `${shade(16)}<path d="M0 0V-70" stroke="#2f8a4e" stroke-width="7"/><path d="M0 -26Q22 -44 28 -24Q12 -16 0 -26" fill="#3fa564"/>${g(0, -84, 1.9, petals('#ffc21a', 10, 8) + '<circle r="8" fill="#7a4e33"/>')}`,
  tent: `${shade(62)}<path d="M-64 0L0 -86L64 0Z" fill="#ff914d"/><path d="M-22 0L0 -86L22 0Z" fill="#fff1d6"/><path d="M-10 0L0 -50L10 0Z" fill="${INK}"/><path d="M0 -86V-104L18 -97L0 -90" fill="#e8435a" stroke="${INK}" stroke-width="3"/>`,
  windmill: `${shade(34)}<path d="M-24 0L-14 -78H14L24 0Z" fill="#fff1d6"/><path d="M-18 -76L0 -98L18 -76Z" fill="#3f8efc"/>${[0, 90, 180, 270].map(a => `<path d="M-3 0L-11 -48H11L3 0Z" fill="#e8435a" stroke="#fff" stroke-width="3" transform="translate(0,-74) rotate(${a + 20})"/>`).join('')}<circle cy="-74" r="6" fill="${INK}"/><rect x="-8" y="-22" width="16" height="22" rx="7" fill="#8a5a3b"/>`,
  fountain: `${shade(56)}<ellipse cy="-10" rx="54" ry="20" fill="#93a7b8"/><ellipse cy="-15" rx="44" ry="14" fill="#5cc8e8"/><rect x="-7" y="-52" width="14" height="38" fill="#93a7b8"/><ellipse cy="-54" rx="24" ry="8" fill="#b9c8d4"/><path d="M0 -58Q-6 -96 -28 -56M0 -58Q6 -96 28 -56M0 -58V-86" stroke="#bfeaf5" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  snowman: `${shade(32)}<circle cy="-24" r="28" fill="#fff"/><circle cy="-66" r="21" fill="#fff"/><circle cy="-24" r="28" fill="none" stroke="#cfe3ee" stroke-width="3"/>${eyes(8, -70, 3.5)}<path d="M0 -64L20 -60L0 -58Z" fill="#ff914d"/><path d="M-18 -50Q0 -42 18 -50" stroke="#e8435a" stroke-width="8" stroke-linecap="round" fill="none"/>`,
  bench: `${shade(50)}<path d="M-38 0V-24M38 0V-24" stroke="${INK}" stroke-width="7"/><rect x="-48" y="-32" width="96" height="11" rx="5" fill="#a5673f"/><rect x="-48" y="-62" width="96" height="10" rx="5" fill="#a5673f"/><rect x="-48" y="-48" width="96" height="10" rx="5" fill="#b9784c"/>`,
  campfire: `${shade(34)}<path d="M-30 -2L30 -14M30 -2L-30 -14" stroke="#7a4e33" stroke-width="11" stroke-linecap="round"/><path d="M-20 -14Q-24 -44 -4 -66Q-2 -46 10 -54Q24 -34 18 -14Z" fill="#ff914d"/><path d="M-10 -14Q-10 -32 2 -42Q12 -28 9 -14Z" fill="#ffe66b"/>`,
  pumpkin: `${shade(38)}<ellipse cx="-16" cy="-26" rx="22" ry="26" fill="#f08a24"/><ellipse cx="16" cy="-26" rx="22" ry="26" fill="#f08a24"/><ellipse cy="-26" rx="19" ry="27" fill="#ffa040"/><path d="M0 -52Q2 -66 12 -66" stroke="#2f8a4e" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  flag: `${shade(14)}<path d="M0 0V-104" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M3 -102Q22 -112 38 -102T70 -102V-66Q54 -58 38 -66T3 -66Z" fill="#3f8efc"/>${g(36, -84, 1, petals('#fff', 7, 5))}`,
  pond: `<ellipse cy="-6" rx="70" ry="28" fill="#d9c38a"/><ellipse cy="-8" rx="60" ry="22" fill="#4fc3de"/><ellipse cx="-20" cy="-10" rx="16" ry="7" fill="#3fa564"/><ellipse cx="24" cy="-2" rx="13" ry="6" fill="#3fa564"/>${g(-20, -14, .7, petals('#ff8fb1'))}`,
  hive: `${shade(26)}<path d="M-26 0Q-36 -30 -18 -54Q0 -76 18 -54Q36 -30 26 0Z" fill="#f2b632"/><path d="M-30 -18H30M-28 -36H28M-16 -54H16" stroke="#c98a1c" stroke-width="5"/><ellipse cy="-9" rx="9" ry="9" fill="#5a3a1c"/>`,
  rainbow: `${['#ff6b5e', '#ff914d', '#ffd23f', '#7ed957', '#3f8efc', '#b06be0'].map((c, i) => `<path d="M${-70 + i * 9} 0A${70 - i * 9} ${70 - i * 9} 0 0 1 ${70 - i * 9} 0" fill="none" stroke="${c}" stroke-width="9.5"/>`).join('')}<g fill="#fff"><circle cx="-46" cy="-6" r="17"/><circle cx="-66" cy="-4" r="13"/><circle cx="46" cy="-6" r="17"/><circle cx="66" cy="-4" r="13"/></g>`,
  slide: `${shade(56)}<path d="M-36 0V-72M-14 0V-72M-36 -18H-14M-36 -36H-14M-36 -54H-14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-26 -74Q0 -70 14 -38T58 -6" stroke="#e8435a" stroke-width="16" fill="none" stroke-linecap="round"/>`,
  camel: `${shade(56)}<path d="M-34 -34V-2M-20 -34V-2M14 -34V-2M28 -34V-2" stroke="#c88a4a" stroke-width="10" stroke-linecap="round"/><path d="M-46 -50Q-56 -40 -52 -26" stroke="#c88a4a" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-46 -40C-48 -66 -34 -90 -20 -90C-8 -90 -6 -72 0 -72C6 -72 6 -88 18 -88C30 -88 34 -62 38 -56C48 -58 44 -84 46 -100L66 -98C66 -70 62 -30 34 -30H-30Q-44 -30 -46 -40Z" fill="#e3a660"/><path d="M44 -112Q46 -126 62 -124Q82 -122 82 -108Q80 -94 62 -96Q46 -96 44 -112Z" fill="#e3a660"/><path d="M48 -120L44 -132L56 -126Z" fill="#c88a4a"/><circle cx="62" cy="-112" r="4" fill="${INK}"/><path d="M68 -102Q74 -100 78 -104" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-14 -76Q0 -62 12 -74L20 -46H-22Z" fill="#e8435a"/><path d="M-20 -52H18" stroke="#ffd23f" stroke-width="5"/>`,
  treehouse: `${shade(46)}<path d="M-12 2Q-6 -40 -12 -76H12Q8 -40 14 2Z" fill="#8a5a3b"/><ellipse cx="-34" cy="-112" rx="32" ry="26" fill="#2f9158"/><ellipse cx="34" cy="-112" rx="32" ry="26" fill="#2f9158"/><ellipse cy="-128" rx="38" ry="26" fill="#3fae69"/><rect x="-32" y="-106" width="64" height="40" rx="5" fill="#d99a5b"/><path d="M-42 -102L0 -136L42 -102Z" fill="#e8435a"/><path d="M-9 -66V-84A9 9 0 0 1 9 -84V-66Z" fill="#6b4226"/><path d="M-46 -64H46" stroke="#6b4226" stroke-width="7" stroke-linecap="round"/><path d="M20 -62V0M34 -62V0M20 -46H34M20 -30H34M20 -14H34" stroke="#b9784c" stroke-width="4" stroke-linecap="round"/>`,
  igloo: `${shade(58)}<path d="M-54 0C-54 -84 54 -84 54 0Z" fill="#fff" stroke="#a9cfe6" stroke-width="4"/><path d="M-48 -26H48M-34 -48H34M-24 -26V0M-34 -26V-46M0 -48V-62M-12 -26V-48M14 -26V-48M36 -26V-44" stroke="#a9cfe6" stroke-width="3.5" fill="none"/><path d="M4 0V-14C4 -42 46 -42 46 -14V0Z" fill="#e3f1fa" stroke="#a9cfe6" stroke-width="4"/><path d="M13 0V-12C13 -30 37 -30 37 -12V0Z" fill="#24405a"/>`,
  balloon: `${shade(26)}<path d="M0 -158 C54 -158 58 -98 22 -70 H-22 C-58 -98 -54 -158 0 -158Z" fill="#ff6b5e"/><path d="M0 -158 C22 -150 24 -98 9 -70 H-9 C-24 -98 -22 -150 0 -158Z" fill="#ffd23f"/><path d="M-19 -70L-14 -38M19 -70L14 -38" stroke="${INK}" stroke-width="3"/><rect x="-19" y="-40" width="38" height="28" rx="7" fill="#a5673f" stroke="${INK}" stroke-width="4"/>`,
};
/** Reihenfolge der Geschenke: Hüte und Deko gemischt, Ballon, Iglu und Kamel warten am Ende einer Landschaft. */
export const GIFTS = ['sunflower', 'party', 'mushroom', 'lantern', 'straw', 'tent', 'bench', 'windmill', 'beanie', 'pond', 'campfire', 'slide', 'wreath', 'fountain', 'pumpkin', 'flag', 'crown', 'hive', 'snowman', 'rainbow'];

const ring = '<circle r="41.5" fill="none" stroke="#fff" stroke-width="7"/>';
const fir = c => `<rect x="-6" y="-14" width="12" height="16" fill="#7a4e33"/><path d="M0 -110L26 -62H-26ZM0 -84L33 -36H-33ZM0 -58L40 -10H-40Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;
const place = (sky, ground, d) => btn(sky, `<path d="M-43 12Q0 -2 43 12A45 45 0 0 1 -43 12Z" fill="${ground}"/>${d}`) + ring;
const btn = (c, d) => `<circle cy="3" r="45" fill="#0b3550" opacity=".22"/><circle r="45" fill="${c}"/>${d}`;
const line = `fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"`;
const chestLow = `<rect x="-46" y="-50" width="92" height="50" rx="10" fill="#a5673f" stroke="${INK}" stroke-width="4"/>`;
const S = {
  tree: [112, 136, 56, 126, tree('#3fa564')], tree2: [112, 136, 56, 126, tree('#5fbf6d')], tree3: [112, 136, 56, 126, tree('#f0a23c')],
  snowpine: [100, 130, 50, 120, `${shade(26, 7)}<rect x="-6" y="-18" width="12" height="20" fill="#7a4e33"/><path d="M0 -110 L26 -62 H-26Z M0 -84 L33 -36 H-33Z M0 -58 L40 -10 H-40Z" fill="#4f9a92" stroke="#4f9a92" stroke-width="6" stroke-linejoin="round"/><path d="M0 -112L17 -80Q8 -86 0 -79Q-8 -86 -17 -80Z M-20 -58Q-10 -64 0 -56Q10 -64 20 -58L26 -46Q12 -52 0 -44Q-12 -52 -26 -46Z M-24 -31Q-12 -38 0 -29Q12 -38 24 -31L32 -18Q14 -25 0 -16Q-14 -25 -32 -18Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`],
  cactus: [90, 120, 45, 110, `${shade(20, 6)}<path d="M0 -6V-84M0 -34H-24V-58M0 -46H24V-72" fill="none" stroke="#2f8f5b" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -14V-82M4 -20V-78M-24 -44V-56M24 -54V-70" stroke="#7fd09a" stroke-width="3" stroke-linecap="round"/><circle cy="-96" r="7" fill="#ff7fa8"/><circle cx="24" cy="-84" r="5" fill="#ffd23f"/>`],
  cactus2: [40, 48, 20, 45, `${shade(13, 4)}<ellipse cy="-13" rx="13" ry="14" fill="#3fa06a"/><path d="M-6 -22V-5M0 -25V-3M6 -22V-5" stroke="#8ad8a4" stroke-width="2.2" stroke-linecap="round"/><circle cy="-28" r="5" fill="#ff7fa8"/>`],
  whirl: [100, 120, 50, 112, `<g fill="none" stroke-linecap="round"><path d="M-38 -98Q0 -84 38 -98M-32 -78Q4 -64 30 -78M-24 -58Q0 -46 24 -58M-16 -38Q4 -28 16 -38M-8 -18Q0 -12 9 -18" stroke="#fff" stroke-width="15" opacity=".55"/><path d="M-38 -98Q0 -84 38 -98M-32 -78Q4 -64 30 -78M-24 -58Q0 -46 24 -58M-16 -38Q4 -28 16 -38M-8 -18Q0 -12 9 -18" stroke="#e0b070" stroke-width="8"/></g>`],
  icicle: [40, 48, 20, 45, `${shade(13, 4)}<path d="M-13 0L-8 -22L-2 -8L4 -36L13 0Z" fill="#a9dcf2" stroke="#7cbfe0" stroke-width="3" stroke-linejoin="round"/>`],
  pine: [100, 130, 50, 120, `${shade(26, 7)}<rect x="-6" y="-18" width="12" height="20" fill="#7a4e33"/><path d="M0 -110 L26 -62 H-26Z M0 -84 L33 -36 H-33Z M0 -58 L40 -10 H-40Z" fill="#2c8a63" stroke="#2c8a63" stroke-width="6" stroke-linejoin="round"/>`],
  jungle: [150, 170, 75, 160, `${shade(34, 8)}<path d="M-14 2Q-4 -50 -12 -96H12Q6 -50 18 2Q8 -6 2 0Q-6 -6 -14 2Z" fill="#7a5436"/><ellipse cx="-36" cy="-96" rx="34" ry="24" fill="#1f7d4c"/><ellipse cx="36" cy="-98" rx="34" ry="24" fill="#1f7d4c"/><ellipse cy="-122" rx="46" ry="32" fill="#2c9a5d"/><ellipse cx="-14" cy="-132" rx="18" ry="10" fill="#4bb878"/><path d="M-46 -84Q-50 -60 -44 -46M44 -84Q50 -64 42 -52" stroke="#3aa564" stroke-width="5" fill="none" stroke-linecap="round"/>`],
  fern: [80, 60, 40, 54, `${shade(20, 5)}${[-66, -36, 0, 36, 66].map(a => `<path d="M0 0Q12 -24 0 -46Q-12 -24 0 0" fill="${a % 60 ? '#2f9a5c' : '#4bb878'}" transform="rotate(${a})"/>`).join('')}`],
  orchid: [50, 70, 25, 64, `${shade(12, 3)}<path d="M0 0Q-4 -20 0 -34" stroke="#2f8a4e" stroke-width="5" fill="none"/><g transform="translate(0,-40)">${petals('#f06fb8', 9, 8)}</g>`],
  palm: [130, 140, 65, 132, `${shade(28, 7)}<path d="M-6 2Q8 -50 -4 -100L8 -102Q22 -50 10 2Z" fill="#a5774b"/>${[-70, -25, 25, 70, 115, -115].map(a => `<path d="M0 0Q18 -40 6 -62Q-16 -40 0 0" fill="${Math.abs(a) > 80 ? '#2f9158' : '#46b06a'}" transform="translate(2,-100) rotate(${a})"/>`).join('')}`],
  rock: [80, 60, 40, 52, `${shade(32, 8)}<path d="M-32 0Q-36 -26 -14 -36Q10 -48 28 -22Q36 -4 30 0Z" fill="#93a7b8"/><path d="M-20 -22Q-10 -34 6 -32" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/>`],
  fl0: [40, 48, 20, 45, flower('#ff8fb1')], fl1: [40, 48, 20, 45, flower('#ffd23f')], fl2: [40, 48, 20, 45, flower('#c99cff')], fl3: [40, 48, 20, 45, flower('#ff914d')], fl4: [40, 48, 20, 45, flower('#ffffff')],
  house: [180, 160, 90, 150, `${shade(74, 14)}<path d="M-56 0V-62H56V0Z" fill="#fff1d6"/><path d="M-72 -58L0 -124L72 -58Z" fill="#ff6b5e" stroke="#ff6b5e" stroke-width="10" stroke-linejoin="round"/><rect x="30" y="-120" width="16" height="34" fill="#c98a55"/><rect x="-15" y="-40" width="30" height="40" rx="13" fill="#a5673f"/><circle cx="7" cy="-18" r="3" fill="#ffd23f"/><circle cx="36" cy="-34" r="11" fill="#7fd0ee" stroke="#fff" stroke-width="4"/><circle cx="-36" cy="-34" r="11" fill="#7fd0ee" stroke="#fff" stroke-width="4"/>`],
  boat: [140, 130, 70, 104, `<path d="M0 -4V-94" stroke="${INK}" stroke-width="6"/><path d="M8 -92Q62 -58 8 -18Z" fill="#fff"/><path d="M-8 -80Q-40 -50 -8 -22Z" fill="#ffd23f"/><path d="M-60 -8H60L40 22H-40Z" fill="#a5673f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`],
  cloud: [160, 90, 80, 60, `<g fill="#fff" opacity=".92"><ellipse rx="70" ry="24"/><circle cx="-25" cy="-16" r="26"/><circle cx="14" cy="-24" r="32"/><circle cx="44" cy="-8" r="20"/></g>`],
  chest: [110, 100, 55, 88, `${shade(52, 9)}${chestLow}<path d="M-46 -42 Q0 -92 46 -42Z" fill="#c98a55" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="-10" y="-52" width="20" height="22" rx="4" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>`],
  chestOpen: [110, 120, 55, 108, `${shade(52, 9)}<path d="M-46 -48 Q0 -106 46 -48L40 -62Q0 -112 -40 -62Z" fill="#c98a55" stroke="${INK}" stroke-width="4"/><path d="M-42 -50Q0 -96 42 -50Z" fill="#5a3a24"/><ellipse cy="-50" rx="34" ry="12" fill="#ffe66b"/>${chestLow}`],
  fly: [130, 130, 65, 65, `<circle r="60" fill="url(#glow)"/><ellipse cx="-13" cy="-12" rx="14" ry="8" fill="#fff" opacity=".85" transform="rotate(30 -13 -12)"/><ellipse cx="13" cy="-12" rx="14" ry="8" fill="#fff" opacity=".85" transform="rotate(-30 13 -12)"/><circle r="13" fill="#ffd23f"/><circle cx="-4" cy="-2" r="2.2" fill="${DARK}"/><circle cx="5" cy="-2" r="2.2" fill="${DARK}"/>`],
  hand: [110, 130, 40, 14, `<path d="M-10 0 C-10 -14 10 -14 10 0 L10 34 L36 40 C48 43 50 52 47 64 L40 92 C38 100 32 104 24 104 L0 104 C-8 104 -13 100 -18 92 L-36 62 C-42 50 -28 44 -20 52 L-10 62Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`],
  cherry: [44, 48, 22, 28, `<path d="M0 -12q6 -10 13 -8" stroke="#2f8a4e" stroke-width="5" fill="none" stroke-linecap="round"/><circle r="15" fill="#d93a5e"/><circle cx="-5" cy="-5" r="4" fill="#fff" opacity=".6"/>`],
  basket: [150, 110, 75, 96, `${shade(60, 10)}<path d="M-46 -52Q0 -120 46 -52" fill="none" stroke="#8a5a3b" stroke-width="8"/><path d="M-60 -54H60L46 0H-46Z" fill="#d9a05b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-55 -36H55M-50 -18H50" stroke="#b57d3e" stroke-width="5"/>`],
  sack: [110, 110, 55, 100, `${shade(46, 9)}<path d="M-42 0 C-58 -46 -34 -68 -20 -78 L20 -78 C34 -68 58 -46 42 0Z" fill="#e7c28b" stroke="${INK}" stroke-width="4"/><path d="M-24 -78 H24" stroke="#b5533c" stroke-width="10" stroke-linecap="round"/>`],
  seed: [24, 28, 12, 14, `<path d="M0 -11Q10 0 0 10Q-10 0 0 -11Z" fill="#f2d58a" stroke="#a5673f" stroke-width="3"/>`],
  bird: [90, 80, 45, 72, `${shade(24, 5)}<path d="M-6 0V-10M8 0V-10" stroke="#ff914d" stroke-width="4"/><ellipse cy="-30" rx="28" ry="24" fill="#3f8efc"/><path d="M-26 -34L-42 -46L-38 -24Z" fill="#2f74d8"/><ellipse cx="6" cy="-22" rx="16" ry="13" fill="#fff"/><path d="M26 -40L42 -34L27 -28Z" fill="#ffc21a"/>${g(14, -40, 1, `<circle r="5" fill="${DARK}"/><circle cx="1.500" cy="-1.500" r="1.800" fill="#fff"/>`)}<path d="M-14 -34Q0 -14 8 -30" fill="#2f74d8"/>`],
  dolphin: [120, 80, 60, 40, `<path d="M-50 14Q-30 -34 14 -26Q40 -20 50 4Q30 0 20 6Q-10 6 -30 20L-52 30Z" fill="#5a8fc7"/><path d="M-4 -26L-16 -40L-20 -20Z" fill="#4a7db3"/><path d="M20 6Q0 0 -26 16Q0 14 20 6" fill="#dcecf7"/><circle cx="30" cy="-10" r="3" fill="${DARK}"/>`],
  barrel: [90, 80, 45, 56, `<path d="M-28 -36Q-36 -10 -28 14H28Q36 -10 28 -36Z" fill="#b9784c" stroke="${INK}" stroke-width="4"/><path d="M-32 -20H32M-32 2H32" stroke="${INK}" stroke-width="5"/><ellipse cy="-36" rx="28" ry="8" fill="#d99a68" stroke="${INK}" stroke-width="4"/>${g(0, -10, .9, petals('#ffd23f', 8, 6))}`],
  bflyA: [60, 50, 30, 25, `<ellipse cx="-12" cy="-7" rx="13" ry="10" fill="#ff8fb1"/><ellipse cx="12" cy="-7" rx="13" ry="10" fill="#ff8fb1"/><ellipse cx="-9" cy="8" rx="8" ry="7" fill="#ffb8cd"/><ellipse cx="9" cy="8" rx="8" ry="7" fill="#ffb8cd"/><rect x="-2.500" y="-12" width="5" height="24" rx="2.500" fill="${DARK}"/>`],
  gift: [120, 130, 60, 112, `${shade(48, 9)}<rect x="-42" y="-60" width="84" height="60" rx="8" fill="#3f8efc"/><rect x="-50" y="-78" width="100" height="24" rx="8" fill="#5aa0ff"/><rect x="-9" y="-78" width="18" height="78" fill="#ffd23f"/><path d="M0 -78Q-34 -112 -36 -86Q-34 -74 0 -78Q34 -112 36 -86Q34 -74 0 -78" fill="none" stroke="#ffd23f" stroke-width="9"/>`],
  heart: [60, 56, 30, 30, `<path d="M0 22C-34 -2 -26 -26 -11 -24C-4 -24 0 -16 0 -12C0 -16 4 -24 11 -24C26 -26 34 -2 0 22Z" fill="#ff5b7f"/>`],
  bHome: [100, 104, 50, 50, btn('#fffaf0', `<path d="M-24 3L0 -20L24 3M-15 -4V20H15V-4" ${line}/>`)],
  bBack: [100, 104, 50, 50, btn('#fffaf0', `<path d="M8 -20L-14 0L8 20" ${line}/>`)],
  bOk: [100, 104, 50, 50, btn('#7ed957', `<path d="M-20 2L-6 17L21 -14" ${line}/>`)],
  bBag: [100, 104, 50, 50, btn('#ffd23f', `<path d="M-22 -8H22L18 24H-18Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-11 -8Q-11 -26 0 -26T11 -8" ${line}/>${g(0, 8, .8, petals('#ff8fb1', 8, 6))}`)],
  bBook: [100, 104, 50, 50, btn('#ff8f6b', `<rect x="-24" y="-25" width="48" height="50" rx="7" fill="#fff4dc" stroke="${INK}" stroke-width="6"/><path d="M-12 -25V25" stroke="${INK}" stroke-width="5"/><path d="M6 12C-8 2 -5 -11 1 -10Q5 -9 6 -5Q7 -9 11 -10C17 -11 20 2 6 12Z" fill="#ff5d73"/>`)],
  bNext: [100, 104, 50, 50, btn('#fffaf0', `<path d="M-8 -20L14 0L-8 20" ${line}/>`)],
  bGear: [100, 104, 50, 50, btn('#fffaf0', `<circle r="11" ${line}/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -17V-24" ${line} transform="rotate(${a})"/>`).join('')}`)],
  bSound: [100, 104, 50, 50, btn('#fffaf0', `<path d="M-20 -7H-10L3 -19V19L-10 7H-20Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M12 -9Q18 0 12 9M20 -17Q31 0 20 17" ${line}/>`)],
  bMute: [100, 104, 50, 50, btn('#e4e4e4', `<path d="M-20 -7H-10L3 -19V19L-10 7H-20Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M13 -8L27 8M27 -8L13 8" ${line}/>`)],
  // Orte in der Navigation: jedes Symbol ist eine kleine Landschaft.
  iGarden: [100, 104, 50, 50, place('#bfe8f5', '#7ccf6d', g(-20, 24, .8, flower('#ff8fb1')) + g(20, 24, .8, flower('#c99cff')) + g(0, 32, 1.05, flower('#ffd23f')))],
  iWood: [100, 104, 50, 50, place('#bfe8f5', '#5fbb74', g(-17, 22, .46, fir('#2c8a63')) + g(18, 22, .4, fir('#3a9c72')) + g(2, 32, .52, fir('#2c8a63')))],
  iJungle: [100, 104, 50, 50, place('#bdeedd', '#2f9a5c', `<g transform="translate(-13,28) scale(.42)"><path d="M-9 0V-90H9V0Z" fill="#7a5436"/><ellipse cx="-32" cy="-92" rx="34" ry="24" fill="#1f7d4c"/><ellipse cx="32" cy="-92" rx="34" ry="24" fill="#1f7d4c"/><ellipse cy="-114" rx="44" ry="30" fill="#2c9a5d"/></g><g transform="translate(19,14) scale(.8)"><ellipse cx="-9" cy="-6" rx="9" ry="11" fill="#f06fb8"/><ellipse cx="9" cy="-6" rx="9" ry="11" fill="#f06fb8"/><ellipse cx="-7" cy="8" rx="7" ry="8" fill="#ffd23f"/><ellipse cx="7" cy="8" rx="7" ry="8" fill="#ffd23f"/><rect x="-2.5" y="-14" width="5" height="28" rx="2.5" fill="#24405a"/></g>`)],
  iSnow: [100, 104, 50, 50, place('#7fb2e8', '#e3eff8', `<path d="M-38 24Q-20 -20 -4 -18Q14 -16 38 24Z" fill="#fff"/><path d="M-16 -8Q-4 -24 8 -8" stroke="#cfe3f2" stroke-width="3" fill="none"/>` + g(20, 28, .4, fir('#4f9a92') + '<path d="M0 -112L17 -80H-17Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>'))],
  iDesert: [100, 104, 50, 50, place('#ffe3b0', '#efbd6b', `<circle cx="22" cy="-18" r="9" fill="#ff914d"/>` + g(-4, 28, .52, `<path d="M0 -6V-84M0 -34H-24V-58M0 -46H24V-72" fill="none" stroke="#2f8f5b" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-98" r="9" fill="#ff7fa8"/>`))],
  iAnimals: [100, 104, 50, 50, btn('#f3d78a', g(0, 24, .5, pet('bear', 'smile'))) + ring],
  iPlay: [100, 104, 50, 50, place('#ffe9a8', '#8fd67a', `<path d="M-24 26V-20M-10 26V-20M-24 10H-10M-24 -4H-10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-18 -23Q2 -20 10 4T32 23" stroke="#e8435a" stroke-width="11" fill="none" stroke-linecap="round"/>`)],
  iHome: [100, 104, 50, 50, btn('#86d17a', g(0, 24, .38, `<path d="M-56 0V-62H56V0Z" fill="#fff1d6"/><path d="M-72 -58L0 -124L72 -58Z" fill="#ff6b5e" stroke="#ff6b5e" stroke-width="10" stroke-linejoin="round"/><rect x="-15" y="-40" width="30" height="40" rx="13" fill="#a5673f"/>`)) + ring],
};
for (const [k, c] of Object.entries(DECO)) S[k] = [170, 180, 85, 164, c];
for (const [k, c] of Object.entries(HAT)) S[k] = [110, 90, 55, 66, c];
for (const p of PETS) for (const m of ['smile', 'joy', 'sad']) S[`${p}-${m}`] = [150, 170, 75, 158, pet(p, m)];
SCARF.forEach((c, i) => { S['scarf' + i] = [110, 90, 55, 50, `<path d="M-40 -22Q0 0 40 -22L37 2Q0 24 -37 2Z" fill="${c}"/><path d="M-28 6L-40 34L-14 30L-10 12Z" fill="${c}"/><path d="M-28 6L-40 34L-14 30L-10 12Z" opacity=".15"/>`]; });

const RES = 2, cache = new Map(), pending = new Map();
const defs = '<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff7b0"/><stop offset=".35" stop-color="#ffe66b" stop-opacity=".7"/><stop offset="1" stop-color="#ffe66b" stop-opacity="0"/></radialGradient></defs>';
function raster(key, [w, h, ax, ay, body]) {
  if (cache.has(key)) return Promise.resolve();
  if (pending.has(key)) return pending.get(key);
  const p = new Promise(done => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = w * RES; c.height = h * RES;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cache.set(key, { c, w, h, ax, ay }); done();
    };
    img.onerror = () => { console.error('Bild fehlt', key); done(); };
    img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * RES}" height="${h * RES}" viewBox="${-ax} ${-ay} ${w} ${h}">${defs}${body}</svg>`);
  });
  pending.set(key, p); return p;
}
export const has = k => k in S;
/** Umriss eines Tieres für das Freundebuch, solange das Kind es noch nicht kennt. */
const shadow = k => { const i = cache.get(k + '-smile'); if (!i) return; const c = document.createElement('canvas'); c.width = i.c.width; c.height = i.c.height; const x = c.getContext('2d'); x.drawImage(i.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(36,64,90,.55)'; x.fillRect(0, 0, c.width, c.height); cache.set(k + '-shadow', { ...i, c }); };
export const loadArt = async () => { await Promise.all(Object.entries(S).map(([k, v]) => raster(k, v))); PETS.forEach(shadow); };
const foxKey = (m, look) => `fox-${m}-${look.scarf}-${look.hat || ''}`;
export const loadFox = look => Promise.all(['smile', 'joy', 'oh'].map(m => raster(foxKey(m, look), [190, 210, 95, 196, fox(m, SCARF[look.scarf], look.hat)])));

/** Zeichnet ein Bild mit dem Fußpunkt bei x,y. */
export function spr(ctx, key, x, y, s = 1, { flip = 1, rot = 0, alpha = 1, sy = 1 } = {}) {
  const i = cache.get(key); if (!i) return;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s * flip, s * sy); if (alpha < 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(i.c, -i.ax, -i.ay, i.w, i.h); ctx.restore();
}
export const drawFox = (ctx, look, mood, x, y, s, o) => spr(ctx, foxKey(mood, look), x, y, s, o);
export const FONT = 'ui-rounded, "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif';
export function num(ctx, t, x, y, size, color = INK, align = 'center') { ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(digits(t), x, y + size * .04); }
export function rr(ctx, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export const rodColor = v => ROD[v <= 10 ? v : (Math.floor(v / 10) % 9) + 2];
/** Stab der Länge v, gezeichnet ab der linken oberen Ecke. */
export function rod(ctx, v, x, y, w, h, { units = v <= 10, label = true, fixed = false } = {}) {
  rr(ctx, x + 1, y, w - 2, h, h * .24); ctx.fillStyle = rodColor(v); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = fixed ? INK : 'rgba(36,64,90,.6)'; ctx.stroke();
  if (w > 24) { rr(ctx, x + 7, y + h * .09, w - 14, h * .15, 4); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill(); }
  if (units && w / v > 9) { ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(36,64,90,.35)'; ctx.beginPath(); for (let i = 1; i < v; i++) { ctx.moveTo(x + w * i / v, y + h * .3); ctx.lineTo(x + w * i / v, y + h * .9); } ctx.stroke(); ctx.setLineDash([]); }
  if (!label) return;
  const t = String(v), fs = Math.min(h * .5, (w - 6) / (t.length * .62)), pw = Math.max(fs * 1.35, fs * .62 * t.length + fs * .5);
  if (pw < w - 2) { rr(ctx, x + w / 2 - pw / 2, y + h * .56 - fs * .68, pw, fs * 1.36, fs * .68); ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.fill(); }
  num(ctx, t, x + w / 2, y + h * .56, fs);
}
