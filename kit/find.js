/* Find: type a word, and go where it is. It searches the same words the page and the picture show, in the language
   being spoken, so nothing has to be kept for it; a result is an address, and choosing one goes there. Before anything
   is typed it offers what is for whoever looks for nothing: somewhere else. */

import { FINDINGS, QUESTIONS } from '../lab/atlas.js';
import { linkKey, thingsAt } from '../lab/things.js';
import { whereabouts } from './words.js';
import { part, storyOf, word, wordsAt, labelsOf } from '../words/index.js';

const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\[\[([^\]|]+)[^\]]*\]\]/g, '$1');

/* every thing once, at the first address inside its place, else on the stack. Numbers have no place in a search */
function things() {
  const found = new Map();
  for (const a of FINDINGS.filter(a => !a.follow)) for (const id of thingsAt(a.address)) { const k = linkKey(a.address, id); if (!found.has(k) || (found.get(k).a.at.up && !a.at.up)) found.set(k, { a, id }); }
  return [...found.values()].map(({ a, id }) => { const bare = s => s.replace(/\{\w+\}/g, '…'), { name, line } = part(a.place, id, {}, a.machine), story = Object.values(storyOf(a.place, id, a.machine)).join(' '); return { address: `${a.address}.${id}`, name: bare(name), where: whereabouts(a), fields: [[5, bare(name)], [2, word(`${a.place}.rail`)], [1, bare(`${line} ${story}`)]].map(([n, t]) => [n, plain(t)]) }; });
}
/* every address with what it says, weighed: its name counts most, then names on the picture, then sentences */
export function index() {
  return FINDINGS.map(a => {
    const w = wordsAt(a.address), level = word(`lab.levels.${a.level}.name`), shared = Object.values(labelsOf(a.place, a.machine)).filter(l => w.body.concat(w.lead).some(t => t.includes(l)));
    return { address: a.address, name: w.name, layer: a.at.up && a.machine === 'today' ? plain(word(`${a.place}.rail`)) : null, where: whereabouts(a), fields: [[6, `${w.name} ${word(`${a.place}.rail`)}`], [4, shared.join(' ')], [3, `${w.asks.join(' ')} ${level}`], [1, [w.lead, ...w.body, w.turn ?? ''].join(' ')]].map(([n, t]) => [n, plain(t)]) };
  }).concat(things(), QUESTIONS.map(({ id }) => { const w = k => word(`questions.${id}.${k}`); return { ask: id, name: w('ask'), where: '', fields: [[5, w('ask')], [2, w('stands')], [1, ['chip', 'ai', 'beyond', 'open', 'dare'].map(w).join(' ')]].map(([n, t]) => [n, plain(t)]) }; }));
}
/* what was typed is the whole name of it, but for a short word before it (a, the) */
const calls = (name, asked) => { const n = plain(name).split(/\s+/); return n.length - asked.length <= 1 && (n.length === asked.length || n[0].length <= 3) && n.slice(-asked.length).join(' ') === asked.join(' '); };
/* the addresses that hold every word typed, best first */
export function search(list, typed, most = 6) {
  const asked = plain(typed).split(/\s+/).filter(Boolean);
  if (!asked.length) return [];
  return list.map((e, i) => ({ ...e, i, score: asked.reduce((s, w) => { const best = Math.max(0, ...e.fields.map(([n, t]) => (t.split(/[^\p{L}\p{N}]+/u).some(x => x === w) ? n + 1 : t.includes(w) ? n : 0))); return best && s !== null ? s + best : null; }, 0) })).map(e => (e.score === null ? e : e.layer === asked.join(' ') ? { ...e, score: e.score + 20 } : calls(e.name, asked) ? { ...e, score: e.score + 4 } : e))   // a layer comes first by its own name
    
    .filter(e => e.score !== null).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, most);
}

export function createFind(host, { onGo, onAsk, onElsewhere }) {
  const box = document.createElement('div'), open = document.createElement('button'), input = document.createElement('input'), list = document.createElement('div');
  box.className = 'find';
  open.type = 'button';
  open.textContent = word('lab.find.open');
  input.type = 'search';
  input.placeholder = word('lab.find.placeholder');
  input.setAttribute('aria-label', input.placeholder);
  list.className = 'found';
  list.id = 'found'; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', word('lab.find.open'));
  for (const [k, v] of [['role', 'combobox'], ['aria-controls', list.id], ['aria-autocomplete', 'list'], ['aria-expanded', 'true']]) input.setAttribute(k, v);
  input.hidden = list.hidden = true;
  box.append(open, input, list);
  host.append(box);
  let entries = null, found = [], at = 0;
  const show = on => { input.hidden = !on; open.hidden = on; list.hidden = true; if (on) { entries ??= index(); input.value = ''; input.focus(); look(); } };
  const look = () => { found = input.value.trim() ? search(entries, input.value) : [{ name: word('lab.frame.elsewhere'), where: '', away: true }]; at = 0; draw(); };
  const draw = () => {
    list.hidden = false;
    list.replaceChildren(...found.map((f, i) => { const b = document.createElement('button'), n = document.createElement('b'); b.type = 'button'; b.id = `found-${i}`; b.tabIndex = -1; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(i === at)); n.textContent = f.name; b.append(n, ' ', f.where); b.classList.toggle('at', i === at); b.addEventListener('pointerdown', e => { e.preventDefault(); choose(f); }); return b; }));
    if (found.length) input.setAttribute('aria-activedescendant', `found-${at}`); else input.removeAttribute('aria-activedescendant');
    if (!found.length) { const p = document.createElement('p'); p.textContent = word('lab.find.none'); list.append(p); }
  };
  const choose = f => { if (!f) return; show(false); if (f.away) onElsewhere(); else if (f.ask) onAsk(f.ask); else onGo(f.address); };
  open.addEventListener('click', () => show(true));
  input.addEventListener('input', look);
  input.addEventListener('blur', () => show(false));
  box.addEventListener('keydown', e => {
    if (e.target !== input) return;   // on its button every key does what it does anywhere
    e.stopPropagation();
    if (e.key === 'Escape') { show(false); open.focus(); }
    else if (e.key === 'Enter' && !input.hidden && found.length) { e.preventDefault(); choose(found[at]); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % Math.max(1, found.length); draw(); }
  });
  addEventListener('keydown', e => { if (e.key === '/' && input.hidden && !e.target.closest?.('input')) { e.preventDefault(); show(true); } });
}
