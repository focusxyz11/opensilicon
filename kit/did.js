/* What the last move did (lab/why.js), to be seen and read: the time one word takes as a bar, by its parts, over how long it took before; and why, in a
   sentence or two. Under the picture it stands in the caption, on the page under the paragraph whose number was pulled (kit/words.js). */

import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* onPart(layer): to the layer where a part of the time is spent; whole: whether it says the time in all as well */
export function createDid(onPart, whole = false) {
  const e = el('div', 'did'), strip = el('div', 'strip'), before = el('i', 'before'), small = el('span', 'small-bits'), why = el('p');
  let now = null;
  e.hidden = true; strip.setAttribute('role', 'group'); why.setAttribute('aria-live', 'polite');
  before.append(el('span', '', word('lab.why.before')));
  const all = el('p', 'all');
  e.append(...(whole ? [all] : []), strip, before, why);
  /* the bar is one stop for the keys, at its longest piece; the arrows go along it */
  strip.addEventListener('keydown', k => { const by = { ArrowRight: 1, ArrowLeft: -1 }[k.key], all = [...strip.querySelectorAll('.bit:not(:disabled)')], to = by && all[all.indexOf(k.target) + by]; if (by) { k.stopPropagation(); k.preventDefault(); to?.focus(); } });
  return {
    e,
    /* d: { ms, was, parts, says }, or { says } alone where there is no time to show, or null */
    tell(d) {
      if (d === now) return;
      now = d; e.hidden = !d;
      if (!d) return;
      strip.hidden = before.hidden = !d.parts; all.hidden = !d.parts || d.k === 'answers';
      why.textContent = d.says.join(' ');
      if (!d.parts) return;
      const ms = v => (v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
      all.textContent = word('lab.why.all', { now: `${d.guess ? '≈ ' : ''}${ms(d.ms)}`, was: ms(d.was) });
      const most = Math.max(d.ms, d.was), pc = v => `calc((100% - 8px) * ${(v / most).toFixed(4)})`, old = new Map([...strip.querySelectorAll('.bit')].map(b => [b.dataset.id, b]));
      strip.setAttribute('aria-label', word('lab.why.strip', { ms: d.ms.toFixed(1), was: d.was.toFixed(1) }));
      const stop = d.parts.find(p => p.longest && p.layer) ?? d.parts.find(p => p.layer), narrow = p => p.ms / most * strip.clientWidth < p.name.length * 7 + 12;
      strip.replaceChildren(...d.parts.map(p => {
        const b = old.get(p.id) ?? el('button', 'bit');
        if (!old.has(p.id)) { b.type = 'button'; b.addEventListener('click', () => onPart(b.dataset.layer)); b.append(el('span')); b.style.width = pc(p.was); }
        Object.assign(b.dataset, { id: p.id, layer: p.layer ?? '' }); b.disabled = !p.layer; b.classList.toggle('longest', p.longest); b.firstChild.textContent = p.name; b.title = `${p.name}: ${p.ms.toFixed(1)} ms`; b.setAttribute('aria-label', b.title); b.tabIndex = p === stop ? 0 : -1;
        requestAnimationFrame(() => { b.style.width = pc(p.ms); b.classList.toggle('narrow', narrow(p)); });
        return b;
      }), small);
      /* a name that finds no room in its piece stands after the bar, where that has become short: the longest piece's and the last one's, in their order and each in the colour of its piece. Any between them say it when they are pointed at, or nobody could tell which is which */
      const seen = d.parts.filter(p => p.ms > d.ms * 0.05), last = seen.at(-1), out = d.ms / most < 0.55 ? seen.filter(p => narrow(p) && (p === last || p.longest)) : [];
      small.replaceChildren(...out.map(p => el('span', p.longest ? 'longest' : '', p.name)));
      before.style.width = pc(d.was);
    }
  };
}
