/* The dare on the stack: twice as good, by whatever the machines are judged by just now (lab/measures.js), at the same work. Twice
   the words, half the joules, half the money. It is met by a change a hand makes at one layer (lab/sliders.js) and judged by the same
   law as the race. It is only put where it can be met; which layers do it is never told, only that there is another one. What a
   change gives up stands under its slider: what that one says itself (tells), else the measure that got worse the most.

   At another machine it is that machine that has to be twice as good as it was. */

import { MACHINES } from './machines.js';
import { MEASURES, judged } from './measures.js';
import { PULL, changes, steps, valueAt } from './sliders.js';
import { waitAt } from './numbers.js';
import { word } from '../words/index.js';

export const TIMES = 2;
const measureOf = id => MEASURES.find(m => m.id === id);
/* where the mark lies: the number that has to be reached. was: the machine with nothing changed, as waitAt tells it */
export const goalOf = (id, was) => { const m = measureOf(id); return judged(m, was).v * (m.less ? 1 / TIMES : TIMES); };
export function isMet(id, now, was) {
  const m = measureOf(id), { v, said } = judged(m, now), goal = goalOf(id, was);
  return said !== null && now.limit !== 'dies' && (m.less ? v <= goal : v >= goal);
}
/* the layers of a machine where one change is enough, at so much work */
const known = new Map();
export function waysTo(id, made, answers) {
  const key = `${id} ${made} ${answers}`;
  if (!known.has(key)) {
    const was = waitAt(answers, made), all = k => PULL[k].among ?? Array.from({ length: steps(k) + 1 }, (_, i) => valueAt(k, i / steps(k)));
    known.set(key, [...new Set(Object.entries(changes(MACHINES[made].id)).filter(([k]) => all(k).some(v => isMet(id, waitAt(answers, made, { [k]: v }), was))).map(([, layer]) => layer))]);
  }
  return known.get(key);
}
/* what else got worse, by the measure that did so the most: in words, or null where nothing did */
export function pricePaid(id, now, was) {
  const worse = MEASURES.filter(m => m.id !== id).map(m => { const a = judged(m, now), b = judged(m, was); return { m, a, b, by: m.less ? a.v / b.v : b.v / a.v }; }).filter(x => x.by > 1.05).sort((x, y) => y.by - x.by)[0];
  return worse ? word(`lab.dare.price.${worse.m.id}`, { now: worse.a.said, was: worse.b.said }) : null;
}
/* what stands over the race: { text, goal, met, price }, or null where it cannot be met. won: the layers by which this visitor has met it
   already, as `measure.machine.layer`; by: the layer that is changed now */
export const wonAs = (id, made, layer) => `${id}.${MACHINES[made].id}.${layer}`;
export function dareAt({ id, made, now, was, by, won }) {
  const ways = waysTo(id, made, was.answers);
  if (!ways.length) return null;
  const met = !!by && isMet(id, now, was), left = ways.filter(l => l !== by && !won.includes(wonAs(id, made, l))), begun = ways.some(l => won.includes(wonAs(id, made, l))), less = measureOf(id).less ? 'halve' : 'double';
  return { goal: goalOf(id, was), met, price: met ? pricePaid(id, now, was) : null, text: word(`lab.dare.${met ? (left.length ? `${less}dMore` : `${less}d`) : begun && left.length ? 'elsewhere' : less}`) };
}
