/* All the big questions, beside the stack: a few words for each, set as one text, large and quiet, and under them the one that is in hand,
   whole. Meanwhile the stack lights what raises it (lab/seventeen.js, and the loop in kit/app.js). Those it runs into stand darker; nothing is counted,
   nothing ticked off. A word that is rested on, reached by key or touched is in hand; pressed, its picture opens, beside the stack too. */

import { QUESTIONS } from '../lab/atlas.js';
import { CHAIN } from '../lab/seventeen.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const runsInto = Object.fromEntries(CHAIN.map(a => [a, new Set(QUESTIONS.filter(q => q.id === a || q.meets.includes(a)).flatMap(q => (q.id === a ? q.meets : [q.id])))]));

/* onHold(id): it is in hand; onOpen(id, e): its picture is asked for, out of its words e */
export function createSeventeen(host, { onHold, onOpen }) {
  const root = el('section', 'seventeen'), field = el('p', 'field'), heard = el('div', 'heard'), ask = el('h2'), stands = el('p', 'heard-line'), open = el('button', 'field-open', word('lab.all.open'));
  root.setAttribute('aria-label', word('lab.all.about')); root.inert = true; heard.setAttribute('aria-live', 'polite');
  let held = null, rest = 0, on = false;
  const words = Object.fromEntries(CHAIN.map(id => {
    const b = el('button', '', word(`questions.${id}.short`)); let touched = false;
    b.addEventListener('pointerenter', e => { clearTimeout(rest); if (e.pointerType === 'mouse') rest = setTimeout(() => onHold(id), 180); });   // a hand on its way to somewhere else takes up nothing
    b.addEventListener('pointerleave', () => clearTimeout(rest));
    b.addEventListener('pointerdown', e => { touched = e.pointerType === 'touch' && held !== id; });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) onHold(id); });
    b.addEventListener('click', () => { clearTimeout(rest); onHold(id); if (!touched) onOpen(id, ask); touched = false; });   // a finger takes it up first, and then opens it
    field.append(b, ' ');
    return [id, b];
  }));
  open.addEventListener('click', () => onOpen(held, ask));
  root.addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!by) return;
    e.preventDefault(); e.stopPropagation(); const n = CHAIN.length; words[CHAIN[(CHAIN.indexOf(held) + by + n) % n]].focus();
  });
  heard.append(ask, stands, open); root.append(field, heard); host.append(root);
  return {
    root,
    /* on every frame: the question in hand, or null, and how clear it stands */
    at(id, clear) {
      const now = !!id && clear > 0.5;
      if (now !== on) { on = now; root.inert = !on; }
      root.style.opacity = clear.toFixed(3); root.style.visibility = clear > 0.01 ? 'visible' : 'hidden';
      if (!id || id === held) return;
      held = id; const say = k => word(`questions.${id}.${k}`);
      for (const [k, b] of Object.entries(words)) { b.classList.toggle('near', runsInto[id].has(k)); if (k === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
      ask.textContent = say('ask'); ask.classList.toggle('long', say('ask').length > 90); stands.textContent = say('stands');
    },
    take: () => words[held]?.focus({ preventScroll: true })
  };
}
