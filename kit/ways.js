/* The bar over everything. First the machine that is looked at; then three ways to look at it, and a name may only stand here if it can be asked of all eight layers:
   how it works (the lab), how it is made (fab/index.html), what is still open (kit/question.js). At the right, in what form: as a picture, or in words. It stands at the same place on
   every page, and each way leads to the layer that is in view: from a layer as it works straight to that same layer being made, and back. */

import { MACHINES } from '../lab/atlas.js';
import { word } from '../words/index.js';

const PAGES = { works: new URL('../', import.meta.url).href, made: new URL('../fab/', import.meta.url).href, brain: new URL('../brain/', import.meta.url).href };
export const ASKS = '#questions';   // the third way: one page, on the lab's own
export const READ = '#read';   // in words: #read, #read-package, #read-package-made

/* an address as the browser shows it, with or without a thing: `switch/cutaway.gate` is `#switch-cutaway.gate` */
export const hashOf = address => `#${address.replace(/^whole\//, '').replace(/[/+~]/g, '-')}`;
/* the same from any page: what stands in the lab, from beside it */
export const atWork = address => (location.href.split(/[?#]/)[0].replace(/index\.html$/, '') === PAGES.works ? '' : PAGES.works) + hashOf(address);
/* one place where things are made (fab/things.js), from here */
export const toMade = at => PAGES.made + at;

/* where somebody was before going to another way of looking at a layer: come back to that same layer, one stands there again */
const WAS = 'open-silicon-was';
const wasAt = id => { try { const w = JSON.parse(sessionStorage.getItem(WAS)); return w?.id === id ? w.hash : null; } catch { return null; } };
/* from where a thing is made to a question it raises: the lab has the one page of it, and leads back to that very thing */
const MADE_AT = 'open-silicon-made-at';
export const toAsk = id => { try { sessionStorage.setItem(MADE_AT, JSON.stringify({ hash: `#ask-${id}`, from: location.href })); } catch { /* a browser that keeps nothing */ } location.href = `${PAGES.works}#ask-${id}`; };
export const fromMade = () => { try { const m = JSON.parse(sessionStorage.getItem(MADE_AT)); sessionStorage.removeItem(MADE_AT); return m?.hash === location.hash ? m.from : null; } catch { return null; } };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };

/* now: the page this is. onMachine(i): another machine, where the page can show it right here; onAsks(): to all the big questions, where they are on this page; onForm(read): in words, or as a picture, where the page has both */
export function createWays(host, now, { onMachine = null, onForm = null, onAsks = null } = {}) {
  const root = el('nav', 'ways'), which = el('button', 'which'), list = el('div', 'which-list'), links = {}, form = el('div', 'form'), forms = [];
  root.setAttribute('aria-label', word('lab.ways.about'));
  which.setAttribute('aria-haspopup', 'true'); which.setAttribute('aria-label', word('lab.ways.which')); list.hidden = true; list.id = 'which-list'; which.setAttribute('aria-controls', list.id);
  const shut = () => { list.hidden = true; which.setAttribute('aria-expanded', 'false'); };
  shut(); which.addEventListener('click', () => { list.hidden = !list.hidden; which.setAttribute('aria-expanded', String(!list.hidden)); });
  addEventListener('pointerdown', e => { if (!root.contains(e.target)) shut(); }); root.addEventListener('focusout', e => { if (e.relatedTarget && !list.contains(e.relatedTarget) && e.relatedTarget !== which) shut(); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); shut(); which.focus(); } });
  const nameOf = i => (i ? word(`${MACHINES[i].id}.rail`) : word('whole.machine'));
  const rows = MACHINES.map((m, i) => { const a = el('a'); a.append(el('b', '', nameOf(i)), el('span', '', i ? word(`${m.id}.line`) : word('lab.ways.today'))); a.addEventListener('click', e => { shut(); if (onMachine) { e.preventDefault(); onMachine(i); } }); list.append(a); return a; });
  { const a = el('a'); a.href = PAGES.brain; a.append(el('b', '', word('lab.ways.brain')), el('span', '', word('lab.ways.brainLine'))); if (now === 'brain') a.setAttribute('aria-current', 'true'); list.append(a); }
  root.append(which, list);
  for (const w of ['works', 'made', 'asks']) {
    const a = links[w] = el('a', '', word(`lab.ways.${w}`));
    a.href = w === 'asks' ? (now === 'works' ? '' : PAGES.works) + ASKS : PAGES[w]; a.dataset.way = w;
    if (w === now) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', e => { if (w === 'asks' && onAsks && a.hash === ASKS) { e.preventDefault(); onAsks(); } else if (a.hasAttribute('aria-current')) e.preventDefault(); });   // from inside a question its name leads to all of them
    root.append(a);
  }
  form.setAttribute('role', 'group'); form.setAttribute('aria-label', word('lab.ways.form'));
  if (onForm) for (const [i, k] of ['look', 'read'].entries()) { const b = el('button', k, word(`lab.ways.${k}`)); b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') !== 'true') onForm(!!i); }); forms.push(b); form.append(b); }
  host.append(root, form); if (!onForm) form.hidden = true;
  let said = null, layer = null, reads = null;
  if (now === 'works') for (const e of ['pageswap', 'pagehide']) addEventListener(e, () => { try { sessionStorage.setItem(WAS, JSON.stringify({ id: layer, hash: /^#(read|ask|questions)/.test(location.hash) ? null : location.hash })); } catch { /* a browser that keeps nothing */ } });
  const reading = on => { if (on === reads) return; reads = on; form.hidden = !onForm || on === null; forms.forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === on))); }; reading(false);
  return {
    root, form, reading,
    /* in the lab: which of the three is in view; on a page that is read, the part of it (kit/leaf.js), or null at its sources */
    shows(w) { for (const [k, a] of Object.entries(links)) if ((k === w) !== a.hasAttribute('aria-current')) { if (k === w) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } },
    /* the layer in view, by its name, or null for the whole stack; and the machine, if it is not today's: that has one room where it is made. page: the layer whose page is read, or null; name: what the machine beside the brain is called, once parts are in it */
    at(id, machine = null, page = null, name = null) {
      const key = `${id}|${machine}|${page}|${name}`; if (said === key) return; said = key; layer = id; const own = machine ? `-${machine}` : '', i = Math.max(0, MACHINES.findIndex(m => m.id === machine));
      links.works.href = PAGES.works + ((now !== 'works' && !machine && id && wasAt(id)) || `#${id ? `${id}-` : ''}stack${own}`); links.made.href = PAGES.made + (own ? `#${machine}-works` : id ? `#make-${id}` : '');
      links.asks.href = (now === 'works' ? '' : PAGES.works) + ASKS;
      if (page) for (const [k, part] of [['works', ''], ['made', '-made'], ['asks', '-open']]) links[k].href = `${READ}-${page}${part}`;   // while a layer's page is read, the three are its parts
      if (now !== 'brain') { which.textContent = nameOf(i); rows.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); } else which.textContent = name ?? word('lab.ways.brain');
      rows.forEach((a, k) => { a.href = `${PAGES.works}#${id ? `${id}-` : ''}stack${k ? `-${MACHINES[k].id}` : ''}`; });
    }
  };
}
