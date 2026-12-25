/* The dare on the stack: twice as good, by whatever the machines are judged by just now (lab/measures.js), at the same work. Twice
   the words, half the joules, half the money. It is met by a change a hand makes at one layer (lab/sliders.js) and judged by the same
   law as the race. It is only put where it can be met; which layers do it is never told, only that there is another one, and whether
   less would do, for every bit more of a change has its price. What a change gives up stands under its slider: what that one says itself (tells), else the measure that got worse the most.

   At another machine it is that machine that has to be twice as good as it was. */

import { MACHINES } from './machines.js';
import { MEASURES, judged } from './measures.js';
import { PULL, changes, placeOf, steps, valueAt } from './sliders.js';
import { waitAt } from './numbers.js';
import { word } from '../words/index.js';

export const TIMES = 2;
const measureOf = id => MEASURES.find(m => m.id === id);
/* where the mark lies: the number that has to be reached. was: the machine with nothing changed, as waitAt tells it */
export const goalOf = (id, was) => { const m = measureOf(id); return judged(m, was).v * (m.less ? 1 / TIMES : TIMES); };
export function isMet(id, now, was) {
  const m = measureOf(id), { v, said } = judged(m, now), goal = goalOf(id, was);
  return !m.undared && said !== null && now.limit !== 'dies' && (m.less ? v <= goal : v >= goal);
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
/* whether a slider was moved further than it takes: where the same is met nearer to how things are today */
const BY = 0.04;
function tooFar(id, made, answers, k, v) {
  const { start, among } = PULL[k], at = placeOf(k, v), from = placeOf(k, start), less = at + Math.sign(from - at) * (among ? 1 / steps(k) : BY), nearer = valueAt(k, Math.max(0, Math.min(1, less)), 0);
  return nearer !== start && (from - at) * (from - less) > 0 && isMet(id, waitAt(answers, made, { [k]: nearer }), waitAt(answers, made));
}
/* what stands over the race: { text, goal, met, price }, or null where it cannot be met. moved: what a hand has changed, { road: 10 },
   and by: the layer that is; tells: whether it has to say how many answers that work is, for no slider there does; won: the layers by which this visitor has met it already, as `measure.machine.layer` */
export const wonAs = (id, made, layer) => `${id}.${MACHINES[made].id}.${layer}`;
export function dareAt({ id, made, now, was, moved, by, won, tells }) {
  const n = was.answers, ways = waysTo(id, made, n);
  if (!ways.length) return null;
  const met = !!by && isMet(id, now, was), left = ways.some(l => l !== by && !won.includes(wonAs(id, made, l))), begun = ways.some(l => won.includes(wonAs(id, made, l))), changes_ = Object.entries(moved);
  const say = !met ? (begun && left && !by ? 'elsewhere' : `${tells && n > 1 ? 'asked' : 'ask'}.${id}`) : changes_.length === 1 && tooFar(id, made, n, ...changes_[0]) ? 'less' : left ? 'more' : 'done';
  return { goal: goalOf(id, was), met, price: met ? pricePaid(id, now, was) : null, text: word(`lab.dare.${say}`, { n }) };
}
