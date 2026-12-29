/* The page of one layer: what stands on it after the pictures. Every layer has the same page, in the same order: how it works, how it is made, what is still open, how the layer
   looks in another machine, and where all of it comes from. The first and the fourth are the lab's own findings (kit/words.js); the other three are written here, out of what has its home elsewhere: the factory's words
   (words/en/made.js), the questions and what people were once stuck on (lab/seventeen.js, lab/stuck.js), and the sources. So nothing is said twice in the files, and a page is
   whole the moment its layer is. */

import { FINDINGS, LAYERS, find, has } from '../lab/atlas.js';
import { CHAPTERS, NUMBERS } from '../lab/made.js';
import { HOME, homeOf, livesIn, stuckOn } from '../lab/seventeen.js';
import { thingsAt } from '../lab/things.js';
import { sourceOf } from '../engines/data/making.js';
import { factsBehind } from '../engines/data/facts.js';
import { part, word, wordsAt } from '../words/index.js';
import MADE from '../words/en/made.js';
import { toMade } from './ways.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const button = (cls, text, on) => { const b = el('button', cls, text); b.addEventListener('click', on); return b; };
const to = (text, url) => { const a = el('a', '', text); Object.assign(a, { href: url, target: '_blank', rel: 'noopener' }); a.dataset.cited = ''; return a; };
const filled = s => s.replace(/\{(\w+)\}/g, (all, k) => NUMBERS[k] ?? all);

export const PARTS = ['works', 'made', 'open', 'else', 'from'];
/* the page a finding stands on: that of its layer, the wires on that of the layer over them, a whole machine on that of the whole stack */
export const leafOf = address => { const a = find(address); return a.place === 'whole' ? 'whole' : LAYERS[a.at.deep].id; };

/* phrase(text): a sentence with its names (kit/words.js); onAsk(id): a big question; onThing(at): a thing that somebody was stuck on */
export function writeLeaf(id, { phrase, onAsk, onThing }) {
  const i = LAYERS.findIndex(l => l.id === id), rail = word(`${id}.rail`), section = (which, address) => { const s = el('section', `claim leaf-part ${which}`); s.tabIndex = -1; Object.assign(s.dataset, { part: which, address }); s.append(el('h2', '', word(`lab.leaf.${which}`))); return s; };
  /* the names in what is told of the making are those of the picture that has most of them */
  const chapter = CHAPTERS.find(c => c.id === id), says = MADE.chapters[id], named = [...JSON.stringify(says).matchAll(/\[\[[^\]|]+(?:\|([^\]]+))?\]\]/g)].map(m => (m[1] ?? m[0].slice(2, -2)).toLowerCase()), stands = ['stack', 'real', 'cutaway', 'larger'].map(l => `${id}/${l}`).filter(has), best = stands.map(a => [a, new Set(named.filter(n => thingsAt(a).includes(n))).size]).sort((a, b) => b[1] - a[1])[0][0], known = thingsAt(best);
  const tied = s => phrase(filled(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (all, name, key) => { const k = (key ?? name).toLowerCase(); return known.includes(k) ? `[[${name}|${k}]]` : name; })), para = s => { const p = el('p'); p.append(tied(s)); return p; };
  const cited = ids => { const p = el('p', 'page-source'); ids.map(sourceOf).forEach((f, k) => p.append(...(k ? [' · '] : [`${word('lab.page.from')} `]), Object.assign(to(f.source, f.url), { title: f.value }))); return p; };

  const made = section('made', best); made.append(...says.open.map(para));
  for (const [k, { room, cite }] of Object.entries(chapter.parts)) {
    if (room) continue;   // of another machine: that is told where it is made
    const h = el('h3'), a = el('a', '', says.parts[k].name); a.href = toMade(`#read-${id}-${k}`); a.title = word('lab.leaf.watch'); h.append(a); made.append(h, ...says.parts[k].body.map(para)); if (cite.length) made.append(cited(cite));
  }
  { const p = el('p', 'leaf-go'), a = el('a', '', word('lab.leaf.watch')); a.href = toMade(`#make-${id}`); p.append(a); made.append(p); }

  const open = section('open', `${id}/stack`), Q = (q, k) => word(`questions.${q}.${k}`);
  open.append(el('p', '', word('lab.leaf.lead')));
  for (const q of homeOf(i)) open.append(button('leaf-ask', Q(q, 'ask'), () => onAsk(q)), el('p', '', [Q(q, 'stands'), Q(q, 'chip')].join(' ')));
  const reach = Object.keys(HOME).filter(q => HOME[q] !== id && livesIn(q).includes(i));
  if (reach.length) { const p = el('p', 'leaf-names'); p.append(el('span', '', word('lab.leaf.reach')), ...reach.map(q => { const b = button('', Q(q, 'short'), () => onAsk(q)); b.setAttribute('aria-label', Q(q, 'ask')); return b; })); open.append(p); }
  const stuck = stuckOn(i);
  if (stuck.length) open.append(el('h3', '', word('lab.asks.stuck')));
  for (const s of stuck) {
    const W = k => word(`stuck.${s.id}.${k}`), p = el('p'), [place, thing] = s.at.split('.'), address = `${place}/stack.${thing}`, { name } = part(place, thing);
    p.append(`${W('who')} ${word('stuck.came')} ${W('came')} ${word('stuck.still')} ${W('open')} `, to(word('stuck.source'), s.src));
    open.append(el('h4', '', W('ask')), p);
    if (!name.includes('{')) { const g = el('p', 'leaf-names'); g.append(button('', word('lab.leaf.see', { name }), () => onThing(address))); open.append(g); }
  }

  /* what is kept true in each picture and what is guessed, and who says so */
  const from = section('from', `${id}/stack`);
  for (const f of FINDINGS.filter(f => f.machine === 'today' && leafOf(f.address) === id)) {
    const said = wordsAt(f.address), facts = factsBehind(f.from), p = el('p', 'page-source'), who = el('p', 'page-source', said.sources.join(' '));
    p.append(el('b', '', said.name), ' ', phrase(said.keeps), ' ', phrase(word('lab.frame.guess', { what: said.guess })));
    if (facts.length) { who.append(' ', word('lab.page.from'), ' '); facts.forEach((x, k) => who.append(...(k ? [' · '] : []), Object.assign(to(x.source, x.url), { title: x.value }))); }
    from.append(p); if (f.from.length) from.append(who);
  }
  from.setAttribute('aria-label', `${rail}. ${word('lab.leaf.from')}`);
  return [made, open, from];
}
