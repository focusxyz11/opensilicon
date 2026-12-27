/* Three ways to read the same eight layers: down, as they work, which is the lab; up, as they are made, which is the fab
   (fab/index.html); and beside a brain (brain/index.html). The names stand at the same place on every page, and each leads to the layer that is in view: from a layer as it
   works straight to that same layer being made, and back. */

import { word } from '../words/index.js';

const PAGES = { works: new URL('../', import.meta.url).href, made: new URL('../fab/', import.meta.url).href, brain: new URL('../brain/', import.meta.url).href };
const ASKS = `${PAGES.works}#questions`;   // and what all three of them raise (kit/seventeen.js)

/* an address as the browser shows it, with or without a thing: `switch/cutaway.gate` is `#switch-cutaway.gate` */
export const hashOf = address => `#${address.replace(/^whole\//, '').replace(/[/+~]/g, '-')}`;
/* the same from any page: what stands in the lab, from beside it */
export const atWork = address => (location.href.split(/[?#]/)[0].replace(/index\.html$/, '') === PAGES.works ? '' : PAGES.works) + hashOf(address);
/* one place where things are made (fab/things.js), from here */
export const toMade = at => PAGES.made + at;

/* where somebody was before going to another way of reading a layer: come back to that same layer, one stands there again */
const WAS = 'open-silicon-was';
const wasAt = id => { try { const w = JSON.parse(sessionStorage.getItem(WAS)); return w?.id === id ? w.hash : null; } catch { return null; } };

export function createWays(host, now) {
  const root = document.createElement('nav'), links = {};
  root.className = 'ways';
  root.setAttribute('aria-label', word('lab.ways.about'));
  for (const w of [...Object.keys(PAGES), 'asks']) {
    const a = links[w] = document.createElement('a');
    a.textContent = word(`lab.ways.${w}`);
    a.href = PAGES[w] ?? (now === 'works' ? '#questions' : ASKS); a.dataset.way = w;
    if (w === now) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', e => { if (a.hasAttribute('aria-current')) e.preventDefault(); });
    root.append(a);
  }
  host.append(root);
  let said = null, layer = null;
  if (now === 'works') for (const e of ['pageswap', 'pagehide']) addEventListener(e, () => { try { sessionStorage.setItem(WAS, JSON.stringify({ id: layer, hash: /^#(read|ask)/.test(location.hash) ? null : location.hash })); } catch { /* a browser that keeps nothing */ } });
  return {
    root,
    /* in the lab: whether all the questions are in view */
    asks(on) { if (on === links.asks.hasAttribute('aria-current')) return; links.works.toggleAttribute('aria-current', !on); links.asks.toggleAttribute('aria-current', on); if (on) links.works.href = '#stack'; },
    /* the layer in view, by its name, or null for the whole stack; and the machine, if it is not today's: that has one room where it is made, and only today's stands beside a brain */
    at(id, machine = null) { const key = `${id}|${machine}`; if (said === key) return; said = key; layer = id; const own = machine ? `-${machine}` : ''; links.works.href = PAGES.works + ((now !== 'works' && !machine && id && wasAt(id)) || (id || own ? `#${id ? `${id}-` : ''}stack${own}` : '')); links.brain.href = PAGES.brain + (id ? `#${id}` : ''); links.brain.hidden = !!machine; links.made.href = PAGES.made + (own ? `#${machine}-works` : id ? `#make-${id}` : ''); }
  };
}
