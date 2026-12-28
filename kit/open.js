/* What is still open: the third way to look at the stack. The machine stays exactly where it is. Beside each layer stand the big questions that bite there first, and
   nothing moves: point at one, and the question stands under the machine, whole, with a line to every layer it reaches. Go on to a layer, and there stands what is
   open at it: the big ones that reach it, and what somebody was once stuck on, each at its thing. Nothing here answers one.
   Where each of them stands: lab/seventeen.js. A question's own page: kit/question.js. */

import { LAYERS } from '../lab/atlas.js';
import { HOME, homeOf, livesIn, stuckOn } from '../lab/seventeen.js';
import { word } from '../words/index.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const rail = i => word(`${LAYERS[i].id}.rail`), Q = (id, k) => word(`questions.${id}.${k}`), say = (k, f) => word(`lab.open.${k}`, f), long = s => s.length > 90;

/* onHold(id or null): a question is pointed at; onAsk(id, e): it is opened, out of the words e; onStuck(at): to what somebody was stuck on, by its thing; onThing(at or null): that is pointed at */
export function createOpen(host, { onHold, onAsk, onStuck, onThing }) {
  const root = el('section', 'unsolved'), wires = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), foot = el('div', 'open-foot'), names = [];
  root.setAttribute('aria-label', say('about')); root.inert = true; wires.setAttribute('aria-hidden', 'true'); foot.setAttribute('aria-live', 'polite');
  let finger = false; root.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, { capture: true });
  /* a mouse that rests on a name has it said already, so a click goes in; a finger says it first */
  const name = id => {
    const b = el('button', 'open-name', Q(id, 'short')); b.dataset.id = id; b.setAttribute('aria-label', Q(id, 'ask'));
    b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') onHold(id); }); b.addEventListener('focus', () => { if (!finger) onHold(id); });
    b.addEventListener('click', () => { if (finger && !b.classList.contains('held')) onHold(id); else onAsk(id, foot.querySelector('h2 span')); });
    names.push(b); return b;
  };
  const rows = LAYERS.map((_, i) => { const r = el('div', 'open-row'), k = el('b', '', rail(i)); r.append(k, ...homeOf(i).map(name)); return r; });
  root.append(wires, ...rows, foot); host.append(root);
  let told = null, drawn = '', high = 0;

  function tell(layer, held) {
    const key = `${layer}|${held}`; if (told === key) return; told = key;
    names.forEach(b => b.classList.toggle('held', b.dataset.id === held)); root.classList.toggle('holds', !!held);
    if (held) { const h = el('h2', long(Q(held, 'ask')) ? 'long' : ''), s = el('span', '', Q(held, 'ask')); h.append(s); const go = el('button', 'open-go', say('go')); go.addEventListener('click', () => onAsk(held, s)); foot.replaceChildren(h, go); return; }
    if (layer === null) { foot.replaceChildren(el('h2', '', say('name')), el('p', '', say('lead'))); return; }
    const big = el('p', 'open-big'), small = el('div', 'open-small'), reach = Object.keys(HOME).filter(id => livesIn(id).includes(layer)).sort((a, b) => (HOME[b] === LAYERS[layer].id) - (HOME[a] === LAYERS[layer].id)).slice(0, 5);
    big.append(...reach.map(id => { const b = el('button', '', Q(id, 'short')); b.setAttribute('aria-label', Q(id, 'ask')); b.addEventListener('click', () => onAsk(id, b)); return b; }));
    small.append(el('span', '', say('stuck')), ...stuckOn(layer).map(s => { const b = el('button', '', word(`stuck.${s.id}.ask`)); b.addEventListener('click', () => onStuck(s.at)); for (const [e, on] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) b.addEventListener(e, () => onThing(on ? s.at : null)); return b; }));
    foot.replaceChildren(el('h2', '', say('here', { layer: rail(layer) })), big, small);
  }

  return {
    root,
    /* on every frame. w: how clear it stands; layer: the one in view, or null for the whole; held: the question pointed at, or null; ends: of each plate its left and right corner on
       the page; column: where the words beside it begin, or null where there is no room; top: where the words under it begin; small: a narrow page */
    at({ w, layer, held, ends, column, top, small }) {
      const on = w > 0.5; if (root.inert === on) root.inert = !on;
      root.style.opacity = w.toFixed(3); root.style.visibility = w > 0.01 ? 'visible' : 'hidden'; if (w < 0.01) { told = null; return; }
      tell(layer, held); root.classList.toggle('listed', small); root.classList.toggle('at-layer', layer !== null); foot.style.top = small ? '' : `${top.toFixed(0)}px`;
      const beside = layer === null && !small && ends && column !== null;
      rows.forEach((r, i) => { r.hidden = layer !== null; if (beside) r.style.transform = `translate(${column.toFixed(1)}px, ${((ends[i][0][1] + ends[i][1][1]) / 2).toFixed(1)}px) translateY(-50%)`; else r.style.transform = ''; });
      /* the lines to where it reaches; nothing of them moves */
      const b = beside && held && names.find(n => n.dataset.id === held).getBoundingClientRect(), key = b ? [held, b.left, b.top, ...ends.map(e => e[1])].map(v => (typeof v === 'number' ? Math.round(v) : `${v}`)).join() : '';
      if (key === drawn) return; drawn = key; if (!b) { wires.replaceChildren(); return; }
      const x = b.left - 5, y = b.top + b.height / 2;
      wires.innerHTML = livesIn(held).map(i => { const [ex, ey] = ends[i][1], m = (x - ex) * 0.6; return `<path d="M${x} ${y}C${x - m} ${y} ${ex + 7 + m} ${ey} ${ex + 7} ${ey}"/><circle cx="${ex + 7}" cy="${ey}" r="3.5"/>`; }).join('');
    },
    /* how high the words under it are, for the picture to end above them on a narrow page */
    high: () => (high = root.classList.contains('listed') ? innerHeight - Math.min(...[foot, ...rows].filter(e => !e.hidden).map(e => e.getBoundingClientRect().top)) : high)
  };
}
