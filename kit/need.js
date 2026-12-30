/* What is said of somebody who needs a machine (lab/needs.js), wherever one is made: `home`, at the whole stack under its name, with what a visitor may
   do about it; `layer`, at a layer, over the picture. Two things they ask for, and beside each how the machine does; and where to look, once it is quick enough and still not what they need. onNeed(what): it is taken up
   (`take`), left (`leave`), somebody else may come (`next`), or the machine goes to somebody else, with whom it is for (`send`). */

import { MACHINES } from '../machines/index.js';
import { word } from '../words/index.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
export function createNeed(onNeed) {
  const needs = [el('div', 'needs'), el('div', 'calls')].map(at => { const is = el('p', 'for'), asks = el('ul', 'asks'), look = el('p', 'where'); at.append(is, asks, look); at.hidden = look.hidden = true; return { at, is, asks, look, was: '' }; });
  let now = null;
  const acts = [['take', ''], ['send', word('lab.made.link')], ['leave', word('lab.needs.leave')], ['next', word('lab.needs.next')]].map(([k, t]) => { const b = el('button', 'share', t); b.type = 'button'; b.dataset.does = k; b.addEventListener('click', () => onNeed(k, b, now?.link)); return b; });
  needs[0].at.append(...acts);
  function call(to, d) {
    const key = d ? JSON.stringify(d) : ''; if (to.was === key) return;
    const other = !d || !to.was || JSON.parse(to.was).who !== d.who; to.was = key; to.at.hidden = !d; if (!d) return;
    const say = k => word(d.wrong && k !== 'is' ? `lab.cases.${d.wrong}.${k}` : `lab.needs.who.${d.who}.${k}`), home = to === needs[0];
    to.at.classList.toggle('met', !!d.met); to.is.textContent = !d.asks ? say('comes') : d.met && d.sent ? word('lab.needs.sent', { is: say('is') }) : d.met ? say('has') + (d.but && !home ? ` ${d.but}` : '') : word('lab.needs.for', { is: say('is') });
    const list = d.met && home && !d.sent ? [] : d.asks ?? []; if (other || to.asks.children.length !== list.length) to.asks.replaceChildren(...list.map(() => { const l = el('li'); l.append(el('span'), ' ', el('b')); return l; }));
    list.forEach((a, i) => { const l = to.asks.children[i]; l.className = a.ok ? 'ok' : ''; l.firstChild.textContent = a.want; l.lastChild.textContent = `${a.ok ? '✓ ' : ''}${a.now}`; l.setAttribute('aria-label', `${a.want}: ${a.now}, ${word(`lab.keys.${a.ok ? 'met' : 'unmet'}`)}`); });   /* not by its colour alone */
    { const at = home && !d.wrong ? d.look : null; to.look.hidden = !at; if (at) { const to_ = l => { const a = el('a', 'share', word(`${l}.rail`)); a.href = `#${l}-stack${at.made ? `-${MACHINES[at.made].id}` : ''}`; return a; }; to.look.replaceChildren(`${at.is} ${word(`lab.needs.look.${at.layers.length ? 'where' : 'none'}`)}`, ...at.layers.map(to_)); } }   /* where to look, and never what to do */
    if (home) { now = d; if (d.fresh && d.asks) to.is.textContent = `${say('comes')} ${word('lab.cases.anywhere')}`; if (d.met && !d.sent) to.is.append(...(d.open ? [' ', el('b', '', say('why')), ` ${word('lab.cases.on')}`] : [` ${d.but || say('thanks')}`])); const [take, send, leave, next] = acts; take.textContent = say('take'); send.textContent = word('lab.made.link'); take.hidden = !!d.asks; send.hidden = !d.link; leave.hidden = !d.asks || (d.met && !d.open); next.hidden = !d.met || !!d.open; }
  }
  /* { who } and, once it is taken up, how the machine serves them, { met, asks }; or null */
  /* said: the same in one line, for whoever hears it (kit/keys.js) */
  return { home: needs[0].at, layer: needs[1].at, said: () => needs.filter(n => !n.at.hidden).map(n => [n.is.textContent, ...[...n.asks.children].map(l => l.getAttribute('aria-label'))].join('. ')).join('. '), tell(home, layer) { call(needs[0], home); call(needs[1], layer); } };
}
