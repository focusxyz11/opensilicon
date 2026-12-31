/* The machines. One file says what a machine is; to invent the next, begin there. Its words:
   words/en/<id>.js; its own plates: places/stack/<id>.js.

   export default {
     id
     answers   which trouble of one before it this one takes away
     asks      a big question, at the end of its pages; never: a measure by which it is never ahead
     first     one by which nothing is ever ahead of it; it loses by another
     job       it writes no words: judged by a small job of its own (lab/lessons.js)
     whole     { from, leads }: what is said of the whole of it, with its sources (words/en/lab.js) and where it leads
     layers    every layer, from the top, each with
       is      'same' as today's; 'new', a plate of its own; or 'gone', an empty place; `goes` names the layer that does its work
       known   how far anybody knows it: 'built', made and measured; 'worked out', by those who study it; or 'ours', our guess
       stops   what may hold the machine up there, in the words of its law
       gives   (below, hand) => what it promises the layer above, in UNITS, made of what the layer below has promised it.
               The others pass on what they get
       from, leads, and inside: { place: { level: { from, leads } } }
     costs     { more: $, or alone: $ for one, beside: W around it }; checks: false where nobody could notice a number that went wrong; off: s until one is, where all are a little (engines/slips.js)
     hand      what a hand can change in it: { name: { unit, range, default } }
     law       (hand, promised) => how long each part of a word takes, for the one law that judges all of them (engines/wait.js)
   }

   Numbers come from engines/. check() says what is missing (tests/machines.test.js). */

import today from './today.js';
import adds from './adds.js';
import beneath from './beneath.js';
import flows from './flows.js';
import cast from './cast.js';
import analog from './analog.js';
import taught from './taught.js';

export const IS = ['same', 'new', 'gone'], KNOWN = ['built', 'worked out', 'ours'];
export const UNITS = { reads: 'GB a second', adds: 'sums a second', perGB: 'J for a GB', warms: '°C for a W' };

const list = m => Object.entries(m.layers), of = (m, f) => Object.fromEntries(list(m).flatMap(f)), saysOf = ({ from = [], leads = [] }) => ({ from, leads });
/* what every layer promises the one above it, from the atoms up: { layer: { reads: … } } */
export function promises(m, hand = {}) {
  const set = { ...Object.fromEntries(Object.entries(m.hand).map(([k, h]) => [k, h.default])), ...hand }, all = {};
  let below = {};
  for (const [id, l] of list(m).reverse()) if (l.is !== 'gone') all[id] = below = l.gives?.(below, set) ?? below;
  return all;
}
/* the layer below, where it may be that some are gone */
export const belowOf = (m, id) => { const kept = list(m).filter(([, l]) => l.is !== 'gone').map(([k]) => k); return kept[kept.indexOf(id) + 1] ?? null; };

export function check(m, layers) {
  const errs = [], kept = l => l?.is !== 'gone';
  if (Object.keys(m.layers).join() !== layers.join()) errs.push(`layers: all of ${layers.join(', ')}, from the top; one that it does without is 'gone'`);
  for (const [id, l] of list(m)) {
    if (!IS.includes(l.is)) errs.push(`${id}: is it ${IS.join(', ')}?`);
    if (kept(l) && !KNOWN.includes(l.known)) errs.push(`${id}: how far is it known: ${KNOWN.join(', ')}?`);
    if (!kept(l) && !(m.layers[l.goes] && kept(m.layers[l.goes]))) errs.push(`${id}: it is gone, so which layer does its work (goes)?`);
    if (!kept(l) && (l.stops || l.gives)) errs.push(`${id}: it is gone, and cannot hold anything up or promise anything`);
    if (m.whole && kept(l) && !(l.from?.length && l.leads?.length)) errs.push(`${id}: who says so (from), and where does it lead (leads)?`);
  }
  const stops = list(m).flatMap(([, l]) => l.stops ?? []); if (new Set(stops).size < stops.length) errs.push('stops: each trouble lies at one layer');
  if (typeof m.law !== 'function') errs.push('law: how long does each part of a word take?');
  else for (const [id, p] of Object.entries(promises(m))) for (const [k, v] of Object.entries(p)) if (!UNITS[k] || !Number.isFinite(v)) errs.push(`${id}: what it promises, ${k}, needs a unit and a number`);
  return errs;
}

/* as the lab reads them. troubles: what holds it up, and the layer where that lies; changes: the layers with a plate of their own; says: what stands at each layer; inside: what is built of it inside */
export const MACHINES = [today, adds, beneath, flows, cast, analog, taught].map(m => ({ ...m, troubles: of(m, ([id, l]) => (l.stops ?? []).map(k => [k, id])), changes: list(m).filter(([, l]) => l.is !== 'same').map(([id]) => id),
  ...(m.whole && { says: { whole: m.whole, ...of(m, ([id, l]) => [[id, saysOf(l)]]) }, inside: of(m, ([, l]) => Object.entries(l.inside ?? {})) }) }));
