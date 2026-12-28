/* What the last move did (lab/why.js), to be seen and read: the time one word takes as a bar, by its parts, over how long it took before; and why.
   Under the picture, in the caption, one sentence stands: where there is more to say it is underlined as whatever can be asked about, and a click says the rest in its
   place, and back. On the page, under the paragraph whose number was pulled (kit/words.js), there is room for all of it. */

import { word } from '../words/index.js';
import { SAME } from '../lab/measures.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

let known = false;   // what the line under the bar is, is said the first time a move is told, and not at every layer again

/* onPart(layer): to the layer where a part of the time is spent; whole: whether it says the time in all as well */
export function createDid(onPart, whole = false) {
  const e = el('div', 'did'), strip = el('div', 'strip'), before = el('i', 'before'), small = el('span', 'small-bits'), why = el('p'), more = el('button', 'why');
  let now = null, rest = false;   // rest: whether what was asked for stands there
  e.hidden = true; strip.setAttribute('role', 'group'); why.setAttribute('aria-live', 'polite');
  const called = el('span', '', word('lab.why.before')); before.append(called);
  const all = el('p', 'all');
  e.append(...(whole ? [all] : []), strip, before, why);
  more.type = 'button';
  const say = () => { const [first, ...others] = now.says; if (whole || !others.length) { why.textContent = now.says.join(' '); return; } more.textContent = rest ? others.join(' ') : first; if (more.parentNode !== why || why.childNodes.length > 1) why.replaceChildren(more); };
  more.addEventListener('click', () => { rest = !rest; say(); });
  /* the bar is one stop for the keys, at its longest piece; the arrows go along it */
  strip.addEventListener('keydown', k => { const by = { ArrowRight: 1, ArrowLeft: -1 }[k.key], all = [...strip.querySelectorAll('.bit:not(:disabled)')], to = by && all[all.indexOf(k.target) + by]; if (by) { k.stopPropagation(); k.preventDefault(); to?.focus(); } });
  return {
    e,
    /* d: { ms, was, parts, says, all, strip }, as whyAt tells it, or { says } alone where there is no time to show, or null. held: a hand is changing it: the bar keeps
       up with it, and what stands below stays, for the words only take more room, and none give their own back before the hand lets go. True if its room is taken */
    tell(d, held) {
      e.classList.toggle('held', !!held); e.style.visibility = d ? '' : 'hidden';
      if (!held) why.style.minHeight = '';
      if (d === now || (!d && held)) return !e.hidden;
      if (held) why.style.minHeight = `${why.offsetHeight}px`;
      if (now?.parts && !d) known = true;
      now = d; e.hidden = !d;
      if (!d) return false;
      called.hidden = known && !whole;
      strip.hidden = before.hidden = !d.parts; before.style.visibility = Math.abs(d.ms / d.was - 1) < SAME ? 'hidden' : '';   /* as long as the bar it says nothing */ all.hidden = !d.parts || d.k === 'answers';
      rest = false; say();
      if (!d.parts) return true;
      all.textContent = d.all;
      const most = Math.max(d.ms, d.was), pc = v => `calc((100% - 8px) * ${(v / most).toFixed(4)})`, old = new Map([...strip.querySelectorAll('.bit')].map(b => [b.dataset.id, b]));
      strip.setAttribute('aria-label', d.strip);
      const wide = strip.clientWidth || 400, narrow = p => p.ms / most * wide < p.name.length * 6.2 + 8;
      /* the short ones, which have no room for a name, are one piece and have one name together: what takes longest, and the rest */
      const few = d.parts.filter(p => !p.longest && narrow(p)), sum = k => few.reduce((s, p) => s + p[k], 0), parts = few.length < 2 ? d.parts : [...d.parts.filter(p => !few.includes(p)), { id: 'others', name: word('lab.why.others'), ms: sum('ms'), was: sum('was'), layer: null, longest: false, of: few }].sort((a, b) => (a.longest && narrow(a)) - (b.longest && narrow(b)));   // one whose name stands after the bar is the last in it
      const stop = parts.find(p => p.longest && p.layer) ?? parts.find(p => p.layer);
      const bits = parts.map(p => {
        const b = old.get(p.id) ?? el('button', 'bit');
        if (!old.has(p.id)) { b.type = 'button'; b.addEventListener('click', () => onPart(b.dataset.layer)); b.append(el('span')); b.style.width = pc(p.was); }
        Object.assign(b.dataset, { id: p.id, layer: p.layer ?? '' }); b.disabled = !p.layer; b.classList.toggle('longest', p.longest); b.firstChild.textContent = p.name; b.title = (p.of ?? [p]).map(q => `${q.name}: ${q.ms.toFixed(1)} ms`).join(', '); b.setAttribute('aria-label', b.title); b.tabIndex = p === stop ? 0 : -1;
        requestAnimationFrame(() => { b.style.width = pc(p.ms); b.classList.toggle('narrow', narrow(p)); });
        return b;
      });
      if ([...bits, small].some((b, i) => b !== strip.children[i]) || strip.children.length > bits.length + 1) strip.replaceChildren(...bits, small);   // else they stay, and grow from what they were
      /* a name that finds no room in its piece stands after the bar, where there is room for it: the longest piece's and the last one's, in their order and each in the colour of its piece. Any between them say it when they are pointed at, or nobody could tell which is which */
      const seen = parts.filter(p => p.ms > d.ms * 0.05), last = seen.at(-1), out = (l => (l.reduce((s, p) => s + p.name.length * 7 + 22, 0) < (1 - d.ms / most) * wide ? l : []))(seen.filter(p => narrow(p) && (p === last || p.longest)));
      small.replaceChildren(...out.map(p => el('span', p.longest ? 'longest' : '', p.name)));
      before.style.width = pc(d.was);
      return true;
    }
  };
}
