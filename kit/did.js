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
      const narrow = p => p.ms / most * strip.clientWidth < p.name.length * 7 + 12;
      strip.replaceChildren(...d.parts.map(p => {
        const b = old.get(p.id) ?? el('button', 'bit');
        if (!old.has(p.id)) { b.type = 'button'; b.addEventListener('click', () => onPart(b.dataset.layer)); b.append(el('span')); b.style.width = pc(p.was); }
        Object.assign(b.dataset, { id: p.id, layer: p.layer ?? '' }); b.disabled = !p.layer; b.classList.toggle('longest', p.longest); b.firstChild.textContent = p.name; b.title = `${p.name}: ${p.ms.toFixed(1)} ms`; b.setAttribute('aria-label', b.title);
        requestAnimationFrame(() => { b.style.width = pc(p.ms); b.classList.toggle('narrow', narrow(p)); });
        return b;
      }), small);
      small.textContent = d.ms / most < 0.55 ? d.parts.filter(p => narrow(p) && p.ms > d.ms * 0.05).map(p => p.name).join(', ') : '';   // the names that find no room in their piece stand after the bar, where it has become short
      before.style.width = pc(d.was);
    }
  };
}
