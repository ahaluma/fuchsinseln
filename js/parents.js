// Elternbereich. Der einzige Ort mit Text, erreichbar durch langes Drücken auf das Zahnrad.
import { SCARF } from './art.js';
import { setSound } from './audio.js';
import { G } from './core.js';
import { LANGS, applyLang, digitKind, digits, lang, t } from './i18n.js';
import { MAX } from './math.js';
import { apply, fresh, save, store } from './store.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export function openParents() {
  const box = document.getElementById('parents'); let slot = Math.max(0, store.slots.findIndex(s => s.played)), sure = false;
  const draw = () => {
    const P = store.slots[slot], used = P.played, L = t();
    const tabs = el('div', { className: 'tabs' }, ...store.slots.map((s, i) => { const b = el('button', { type: 'button', id: 'slot' + i, onclick: () => { slot = i; sure = false; draw(); } }, el('i'), L.slots[i]); b.firstChild.style.background = SCARF[i]; b.setAttribute('aria-pressed', i === slot); return b; }));
    const rows = Object.keys(L.where).map(k => {
      const s = P.skills[k], pick = el('select', { id: 'level-' + k, onchange: e => { s.l = +e.target.value; s.streak = 0; s.solved ||= 1; P.played = true; save(); draw(); } }, ...L[k].slice(0, MAX[k] + 1).map((w, i) => el('option', { value: i, selected: i === s.l }, `${digits(i + 1)}. ${digits(w)}`)));
      const n = s.solved ? L.solved(digits(s.solved), digits(s.clean)) : L.none;
      return el('section', {}, el('label', { htmlFor: 'level-' + k }, L.where[k]), pick, el('p', {}, n));
    });
    const code = el('textarea', { id: 'code', rows: 3, spellcheck: false, placeholder: L.paste }), msg = el('p', { className: 'msg', role: 'status' });
    code.setAttribute('aria-label', L.code);
    const btn = (t, f, c = '') => el('button', { type: 'button', onclick: f, className: c }, t);
    const choice = (label, id, opts, now, set) => el('div', { className: 'tabs', role: 'group', ariaLabel: label }, el('span', {}, label), ...Object.entries(opts).map(([v, name]) => { const b = btn(name, () => { set(v); save(); applyLang(); draw(); }); b.id = `${id}-${v}`; b.lang = v in LANGS ? v : ''; b.setAttribute('aria-pressed', v === now); return b; }));
    box.replaceChildren(el('div', { className: 'sheet' },
      el('header', {}, el('h1', {}, L.parents), btn(L.done, close, 'main')),
      choice(L.language, 'lang', LANGS, lang(), v => { store.lang = v; }), choice(L.digits, 'digits', { latin: '1 2 3', deva: '१ २ ३' }, digitKind(), v => { store.digits = v; }), tabs,
      el('p', {}, used ? L.used : L.free), ...rows,
      el('section', {}, el('h2', {}, L.sound), btn(store.sound ? L.soundOff : L.soundOn, () => { store.sound = !store.sound; setSound(store.sound); save(); draw(); })),
      el('section', {}, el('h2', {}, L.backup), el('p', {}, L.backupText), code,
        el('div', { className: 'row' }, btn(L.make, async () => { code.value = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(store)))); code.select(); try { await navigator.clipboard.writeText(code.value); msg.textContent = L.copied; } catch { msg.textContent = L.copy; } }),
          btn(L.load, () => { try { if (!apply(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.value.trim()), c => c.charCodeAt(0)))))) throw 0; save(); setSound(store.sound); applyLang(); draw(); document.querySelector('#parents .msg').textContent = t().loaded; } catch { msg.textContent = L.bad; } })), msg),
      el('section', {}, el('h2', {}, L.offline), el('p', {}, L.offlineText)),
      used ? el('section', {}, el('h2', {}, L.reset), btn(sure ? L.sure(L.slots[slot]) : L.del(L.slots[slot]), () => { if (!sure) { sure = true; draw(); return; } store.slots[slot] = fresh(slot); sure = false; save(); draw(); }, 'danger')) : ''));
  };
  const close = () => { box.hidden = true; G.scene.refresh?.(); };
  box.hidden = false; draw(); box.scrollTop = 0;
}
