// Elternbereich. Der einzige Ort mit Text, erreichbar durch langes Drücken auf das Zahnrad.
import { SCARF } from './art.js';
import { setSound } from './audio.js';
import { G } from './core.js';
import { MAX } from './math.js';
import { apply, fresh, save, store } from './store.js';

const WHERE = { bridge: 'Brücken', garden: 'Garten', animals: 'Tiere' };
const WHAT = {
  bridge: ['Längen bis 3 erkennen', 'Den passenden Stab bis 5 finden', 'Zwei Stäbe bis 6 zusammensetzen', 'Ergänzen bis 10', 'Ergänzen bis 20', 'Mit Zehnern bis 100', 'Ergänzen bis 100', 'Mit Fünfzigern bis 1.000', 'Ergänzen bis 1.000'],
  garden: ['Mengen bis 4 legen', 'Zwei gleiche Reihen', 'Gleiche Reihen bis 16', 'Kleines Einmaleins bis 48', 'Einmaleins bis 90', 'Teilen: eine Seite ist vorgegeben', 'Rechtecke bis 144'],
  animals: ['An 2 Tiere verteilen', 'An 2 oder 3 Tiere verteilen', 'An 3 oder 4 Tiere verteilen', 'Teilen bis 25', 'Teilen bis 90', 'Teilen mit Rest', 'Teilen großer Zahlen mit Rest'],
};
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const NAME = ['Blauer Schal', 'Roter Schal', 'Grüner Schal'];

export function openParents() {
  const box = document.getElementById('parents'); let slot = Math.max(0, store.slots.findIndex(s => s.played)), sure = false;
  const draw = () => {
    const P = store.slots[slot], used = P.played;
    const tabs = el('div', { className: 'tabs' }, ...store.slots.map((s, i) => { const b = el('button', { type: 'button', id: 'slot' + i, onclick: () => { slot = i; sure = false; draw(); } }, el('i'), NAME[i]); b.firstChild.style.background = SCARF[i]; b.setAttribute('aria-pressed', i === slot); return b; }));
    const rows = Object.keys(WHERE).map(k => {
      const s = P.skills[k], pick = el('select', { id: 'level-' + k, onchange: e => { s.l = +e.target.value; s.streak = 0; s.solved ||= 1; P.played = true; save(); draw(); } }, ...WHAT[k].slice(0, MAX[k] + 1).map((t, i) => el('option', { value: i, selected: i === s.l }, `${i + 1}. ${t}`)));
      const n = s.solved ? `${s.solved} gelöst, davon ${s.clean} ohne Fehlversuch` : 'Noch nicht gespielt';
      return el('section', {}, el('label', { htmlFor: 'level-' + k }, WHERE[k]), pick, el('p', {}, n));
    });
    const code = el('textarea', { id: 'code', rows: 3, spellcheck: false, placeholder: 'Sicherungscode hier einfügen' }), msg = el('p', { className: 'msg', role: 'status' });
    code.setAttribute('aria-label', 'Sicherungscode');
    const btn = (t, f, c = '') => el('button', { type: 'button', onclick: f, className: c }, t);
    box.replaceChildren(el('div', { className: 'sheet' },
      el('header', {}, el('h1', {}, 'Für Eltern'), btn('Fertig', close, 'main')), tabs,
      el('p', {}, used ? 'Das Spiel passt die Stufe selbst an. Hier kannst du sie ändern.' : 'Dieser Platz ist noch frei. Du kannst eine Startstufe wählen.'), ...rows,
      el('section', {}, el('h2', {}, 'Ton'), btn(store.sound ? 'Ton ausschalten' : 'Ton einschalten', () => { store.sound = !store.sound; setSound(store.sound); save(); draw(); })),
      el('section', {}, el('h2', {}, 'Spielstand sichern'), el('p', {}, 'Alles bleibt auf diesem Gerät. Mit dem Code überträgst du alle drei Plätze auf ein anderes Gerät.'), code,
        el('div', { className: 'row' }, btn('Code erzeugen', async () => { code.value = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(store)))); code.select(); try { await navigator.clipboard.writeText(code.value); msg.textContent = 'Der Code ist kopiert.'; } catch { msg.textContent = 'Bitte den markierten Code kopieren.'; } }),
          btn('Code laden', () => { try { if (!apply(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.value.trim()), c => c.charCodeAt(0)))))) throw 0; save(); setSound(store.sound); draw(); document.querySelector('#parents .msg').textContent = 'Der Spielstand ist geladen.'; } catch { msg.textContent = 'Dieser Code passt nicht. Bitte vollständig einfügen.'; } })), msg),
      el('section', {}, el('h2', {}, 'Ohne Internet spielen'), el('p', {}, 'Öffne im Browser das Teilen-Menü (iPhone, iPad) oder das Menü mit den drei Punkten (Android) und wähle „Zum Home-Bildschirm“. Starte das Spiel danach über das neue Symbol.')),
      used ? el('section', {}, el('h2', {}, 'Neu anfangen'), btn(sure ? `Wirklich löschen: ${NAME[slot]}` : `Spielstand löschen: ${NAME[slot]}`, () => { if (!sure) { sure = true; draw(); return; } store.slots[slot] = fresh(slot); sure = false; save(); draw(); }, 'danger')) : ''));
  };
  const close = () => { box.hidden = true; G.scene.refresh?.(); };
  box.hidden = false; draw(); box.scrollTop = 0;
}
