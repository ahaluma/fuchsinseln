// Elternbereich. Der einzige Ort mit erklärendem Text, erreichbar durch langes Drücken auf das Zahnrad.
import { SCARF } from './art.js';
import { setSound } from './audio.js';
import { G } from './core.js';
import { FRIENDS } from './friends.js';
import { LANGS, applyLang, digitKind, digits, lang, t } from './i18n.js';
import { REGIONS } from './lands.js';
import { AGES, MAX, forAge } from './math.js';
import { PARTS } from './space.js';
import { PARTS as SEA } from './sea.js';
import { apply, fresh, save, store, taken } from './store.js';

/** Seite des Spiels in der gewählten Sprache, Impressum und Datenschutz. Die beiden letzten gibt es einmal für alle Spiele, nur auf Deutsch. */
const SITE = 'https://ahaluma.org/', links = () => [[(lang() === 'de' ? '' : lang() + '/') + 'fuchsinseln/', 'about'], ['impressum.html', 'imprint'], ['datenschutz.html', 'privacy']];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/** Wo jede Art von Aufgabe vorkommt, abgelesen aus der Spielwelt. */
export function placesOf(kind) {
  const all = [['wood', 'bridge'], ['garden', 'garden'], ['play', 'gate'], ['play', 'bridge'], ...Object.values(PARTS).map(k => ['space', k]), ...Object.values(SEA).map(k => ['sea', k]), ...REGIONS.flatMap(r => r.obstacles.map(o => [r.isle, o.by])), ...FRIENDS.map(f => [f.place, f.by])];
  return ['wood', 'garden', 'bay', 'snow', 'desert', 'jungle', 'play', 'space', 'sea'].filter(p => all.some(([a, k]) => a === p && k === kind));
}
/** Nummer der Version, die der Offline-Speicher gerade hält, oder null. */
async function version() { try { const n = (await caches.keys()).map(k => +k.match(/^fuchsinseln-(\d+)$/)?.[1]).filter(Boolean); return n.length ? Math.max(...n) : null; } catch { return null; } }

export function openParents() {
  const box = document.getElementById('parents'); let slot = Math.max(0, store.slots.findIndex(taken)), sure = false, guide = false;
  const draw = () => {
    const P = store.slots[slot], used = taken(P), L = t(), label = i => store.slots[i].name.trim() || (taken(store.slots[i]) ? L.slots[i] : L.fresh);
    const add = store.slots.findIndex((s, i) => !taken(s) && i !== slot), tabs = el('div', { className: 'tabs' }, ...store.slots.flatMap((s, i) => {
      if (!taken(s) && i !== slot && i !== add) return [];
      const b = el('button', { type: 'button', id: 'slot' + i, onclick: () => { slot = i; sure = false; draw(); } }, el('i'), el('span', {}, i === slot || taken(s) ? label(i) : `+ ${L.add}`)); b.firstChild.style.background = SCARF[s.look.scarf]; b.setAttribute('aria-pressed', i === slot); return [b];
    }));
    const name = el('input', { id: 'name', type: 'text', maxLength: 14, autocomplete: 'off', value: P.name, oninput: e => { P.name = e.target.value; save(); document.querySelector(`#slot${slot} span`).textContent = label(slot); }, onchange: () => { P.name = P.name.trim(); save(); } });
    const age = el('select', { id: 'age', onchange: e => { P.age = +e.target.value || null; if (P.age) P.skills = forAge(P.skills, P.age); save(); draw(); document.getElementById('age').focus(); } }, el('option', { value: '', selected: !P.age }, L.noAge), ...AGES.map(n => el('option', { value: n, selected: n === P.age }, L.years(digits(n)))));
    const form = el('div', {}, el('section', {}, el('label', { htmlFor: 'name' }, L.name), name), el('section', {}, el('label', { htmlFor: 'age' }, L.age), age, el('p', {}, L.ageText)));
    const rows = Object.keys(L.where).map(k => {
      const s = P.skills[k], pick = el('select', { id: 'level-' + k, onchange: e => { s.l = +e.target.value; s.streak = 0; s.quit ||= 1; save(); draw(); } }, ...L[k].slice(0, MAX[k] + 1).map((w, i) => el('option', { value: i, selected: i === s.l }, `${digits(i + 1)}. ${digits(w)}`)));
      const n = s.solved ? L.solved(digits(s.solved), digits(s.clean)) : L.none;
      return el('section', {}, el('label', { htmlFor: 'level-' + k }, L.where[k]), pick, el('p', {}, `${placesOf(k).map(p => L.places[p]).join(', ')} · ${n}`));
    });
    const code = el('textarea', { id: 'code', rows: 3, spellcheck: false, placeholder: L.paste }), msg = el('p', { className: 'msg', role: 'status' });
    code.setAttribute('aria-label', L.code);
    const help = el('details', { open: guide, ontoggle: e => { guide = e.target.open; } }, el('summary', {}, L.guide), ...L.guideText.flatMap(([h, p]) => [el('h3', {}, h), el('p', {}, digits(p))]));
    const ver = el('p'); version().then(n => { if (n) ver.textContent = L.version(digits(n)); });
    const btn = (t, f, c = '') => el('button', { type: 'button', onclick: f, className: c }, t);
    const choice = (label, id, opts, now, set) => el('div', { className: 'tabs', role: 'group', ariaLabel: label }, el('span', {}, label), ...Object.entries(opts).map(([v, name]) => { const b = btn(name, () => { set(v); save(); applyLang(); draw(); }); b.id = `${id}-${v}`; b.lang = v in LANGS ? v : ''; b.setAttribute('aria-pressed', v === now); return b; }));
    box.replaceChildren(el('div', { className: 'sheet' },
      el('header', {}, el('h1', {}, L.parents), btn(L.done, close, 'main')), help,
      el('h2', {}, L.profiles), tabs, form, el('p', {}, L.used), ...rows,
      choice(L.language, 'lang', LANGS, lang(), v => { store.lang = v; }), choice(L.digits, 'digits', { latin: '1 2 3', deva: '१ २ ३' }, digitKind(), v => { store.digits = v; }),
      el('section', {}, el('h2', {}, L.sound), btn(store.sound ? L.soundOff : L.soundOn, () => { store.sound = !store.sound; setSound(store.sound); save(); draw(); })),
      el('section', {}, el('h2', {}, L.backup), el('p', {}, L.backupText), code,
        el('div', { className: 'row' }, btn(L.make, async () => { code.value = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(store)))); code.select(); try { await navigator.clipboard.writeText(code.value); msg.textContent = L.copied; } catch { msg.textContent = L.copy; } }),
          btn(L.load, () => { try { if (!apply(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.value.trim()), c => c.charCodeAt(0)))))) throw 0; save(); setSound(store.sound); applyLang(); draw(); document.querySelector('#parents .msg').textContent = t().loaded; } catch { msg.textContent = L.bad; } })), msg),
      el('section', {}, el('h2', {}, L.offline), el('p', {}, L.offlineText), el('p', {}, L.iphoneText)),
      el('section', {}, el('h2', {}, L.update), el('p', {}, L.updateText), ver),
      used ? el('section', {}, el('h2', {}, L.reset), btn(sure ? L.sure(label(slot)) : L.del(label(slot)), () => { if (!sure) { sure = true; draw(); return; } store.slots[slot] = fresh(slot); sure = false; save(); draw(); }, 'danger')) : '',
      el('nav', { className: 'legal' }, ...links().map(([file, k]) => el('a', { href: SITE + file }, L[k])))));
  };
  const close = () => { box.hidden = true; G.scene.refresh?.(); };
  box.hidden = false; draw(); box.scrollTop = 0;
}
