/* The steps that make one switch and the wires over it, in order, and what heat has to do with it. A step may only be as
   hot as everything that is already there can stand, and that falls as the chip grows: nothing minds at first, finished
   switches stand 500 °C, copper wires about 400 °C. So a chip is made from the hottest step to the coolest, and the order
   is no matter of taste. A step whose heat no source gives says none (null). A real chip takes a thousand steps or more;
   these are the kinds of them. Order: engines/data/making.js, sheets-in-order. */

import { making } from './data/making.js';

export const LAYERS = 3;   // of wire, the lowest: their sizes are published (engines/data/facts.js, intel-4-wiring); a real chip has fifteen and more
export const GROWN = (making('grown-crystal', 'least') + making('grown-crystal', 'most')) / 2;   // °C: the middle of what is usual
const HOT = making('hot-switches', 'hot');
export const WIRE = making('hot-switches', 'cold'), DONE = making('switches-stand', 'most');   // °C: what wires and finished switches stand

/* id: which step; kind: which of the few things a factory does it is; heat: °C, or null; stands: what the chip can stand once it
   is done, where that changes; long: how long the hand takes over it, against the others */
export const STEPS = [
  { id: 'bare', kind: 'start', heat: null, stands: Infinity, long: 0.7 },
  { id: 'films', kind: 'cover', heat: GROWN, long: 1.4 },
  { id: 'rowsPrint', kind: 'print', heat: null, long: 1.3 },
  { id: 'rowsCarve', kind: 'carve', heat: null, long: 1.1 },
  { id: 'standCover', kind: 'cover', heat: null, long: 1 },
  { id: 'standPrint', kind: 'print', heat: null, long: 1 },
  { id: 'standCarve', kind: 'carve', heat: null, long: 1.1 },
  { id: 'sides', kind: 'cover', heat: null, long: 0.8 },
  { id: 'endsCarve', kind: 'carve', heat: null, long: 1 },
  { id: 'tuck', kind: 'carve', heat: null, long: 0.9 },
  { id: 'endsGrow', kind: 'cover', heat: GROWN, long: 1.2 },
  { id: 'flash', kind: 'heat', heat: HOT, long: 1.2 },
  { id: 'glass', kind: 'fill', heat: null, long: 1 },
  { id: 'pull', kind: 'carve', heat: null, long: 1 },
  { id: 'free', kind: 'carve', heat: null, long: 1.3 },
  { id: 'wrap', kind: 'fill', heat: null, long: 1.4 },
  { id: 'holes', kind: 'print', heat: null, long: 1.2 },
  { id: 'plugs', kind: 'fill', heat: null, stands: DONE, long: 1 },
  ...Array.from({ length: LAYERS }, (_, k) => ['cover', 'print', 'carve', 'fill', 'polish'].map(kind => ({ id: `wire-${kind}`, kind, layer: k, heat: kind === 'cover' ? WIRE : null, stands: k === 0 && kind === 'fill' ? WIRE : undefined, long: k === 0 ? 0.9 : 0.42 }))).flat(),
  { id: 'done', kind: 'end', heat: null, long: 1.6 }
];
/* which kind of machine in the factory does it (engines/lap.js): glass and the gate's thin skins fall out of a gas like every cover;
   the flash of heat has an oven of its own, which stands with those that cover. null: nothing is done */
export const doerOf = s => ({ glass: 'cover', wrap: 'cover', flash: 'cover' }[s.id] ?? (s.kind === 'start' || s.kind === 'end' ? null : s.kind));
/* what the chip can stand while step i is made */
export const standsAt = i => STEPS.slice(0, i).reduce((s, x) => x.stands ?? s, Infinity);
const ALL = STEPS.reduce((n, s) => n + s.long, 0);
/* where on the way of the hand, 0 to 1, each step begins, and what stands there: { i, p } */
export const BEGINS = STEPS.map((_, i) => STEPS.slice(0, i).reduce((n, s) => n + s.long, 0) / ALL);
export function stepAt(t) {
  let i = STEPS.length - 1;
  while (i > 0 && t < BEGINS[i]) i--;
  return { i, p: Math.max(0, Math.min(1, (t - BEGINS[i]) * ALL / STEPS[i].long)) };
}

export default {
  id: 'steps',
  about: 'Which step of making a chip stands at a moment, how hot it is, and how hot it may be',
  source: 'the order and the heats: engines/data/making.js. How long the hand takes over each is ours',
  inputs: { at: { unit: 'of the way from bare silicon to a finished chip', range: [0, 1], default: 0 } },
  outputs: { step: { unit: 'steps done', kind: 'modeled' }, stands: { unit: '°C it can stand', kind: 'modeled' }, heat: { unit: '°C this step takes; 0: no source says', kind: 'modeled' } },
  run({ at }) {
    const { i } = stepAt(at), stands = Math.min(standsAt(i), 1400);   // silicon itself melts a little over 1,400 °C
    return { values: { step: i, stands, heat: STEPS[i].heat ?? 0 }, verdict: `Step ${i}: it can stand ${stands} °C.`, tradeoffs: ['What is made early must stand every step that follows.'] };
  }
};
