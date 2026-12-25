/* What a machine lives from. One rule of the world is changed, and every machine is judged again by the same law
   (engines/wait.js): the part of a word's time that rule stands for is gone, all else stays. And the same law asked the
   other way round: how much better must the part that holds a machine up become until something else holds it up? That is
   the part somebody would have to invent.

   A machine that gets faster gets warmer too. Where its heat is known, no changed rule takes it past what its memory
   bears (engines/warm.js). A world with a changed rule is an idea and never real. What kind of limit each one is, is our judgment. */

import { runEngine } from './contract.js';
import wait, { FITS, ROAD } from './wait.js';
import { ROOM, MOST_WARM } from './warm.js';
import { figure } from './data/facts.js';

/* what may be changed: which part of a word's time it takes away, and what stands behind that limit today */
export const RULES = [
  { id: 'moving', part: 'road', kind: 'money' },   // a number needs time from the memory to the sums: more ways can be had, for a price
  { id: 'sums', part: 'sums', kind: 'money' },     // a sum needs time: more adders can be had, for a price
  { id: 'rest', part: 'rest', kind: 'habit' },     // all else a chip does between the sums: it was built that way, and could be built another
  { id: 'heat', part: 'hot', kind: 'law' }         // heat has to go out through the roof
];
const AWAKE = figure('word-measured', 'awake').value;   // W, for as long as it takes

/* the time of a word, in ms, by its parts; and how much a machine may do before it is too warm */
export function partsOf(answers, machine, more = {}) {
  const { values: v, limit } = runEngine(wait, { answers, machine, ...more }), talk = v.ms * v.talks / 100, road = v.ms * v.waits / 100, sums = v.ms * v.busy / 100, warm = v.hottest !== undefined, hot = warm ? Math.max(0, v.ms - road - sums - restOf()) : 0;
  return { part: { road, sums, rest: v.ms - road - sums - hot - talk, hot, talk }, bears: warm ? v.all * (MOST_WARM - ROOM) / (v.hottest - ROOM) : Infinity, all: v.all, energy: v.energy, 
    n: v.written, on: v.idle === undefined ? AWAKE * v.share : v.energy * v.all, stuck: v.idle !== undefined && ['idle', 'full'].includes(limit) ? limit : null };   // on: W, whatever it writes; stuck: held up by no part of a word's time, but by too little to do or too little room
}
/* the rest is the same in every machine: what is left in today's */
const restOf = () => { const { values: v } = runEngine(wait, {}); return v.ms * (1 - v.waits / 100 - v.busy / 100); };
const timeOf = part => Object.values(part).reduce((a, b) => a + b, 0), most = part => Object.keys(part).reduce((a, b) => (part[b] > part[a] ? b : a));

/* a machine in a world where one rule is gone: { words, all, energy, ms, limit } as the race wants them */
export function without(rule, answers, machine, more) {
  const now = partsOf(answers, machine, more), { n, on } = now, gone = RULES.find(r => r.id === rule), part = { ...now.part };
  if (gone) part[gone.part] = 0;
  const fast = n / timeOf(part) * 1000, all = gone?.part === 'hot' ? fast : Math.min(fast, Math.max(now.bears, now.all)), held = all < fast - 1e-9;
  return { words: all / n, all, ms: n / all * 1000, energy: now.energy - on / now.all + on / all, limit: held ? 'hot' : now.stuck ?? most(part) };
}
/* the missing part: which it is, how many times better it has to be until the next one holds the machine up, and what it writes then */
export function wanted(answers, machine, more) {
  const now = partsOf(answers, machine, more), it = most(now.part), next = Math.max(...Object.entries(now.part).filter(([k]) => k !== it).map(([, v]) => v)), times = now.part[it] / next, part = { ...now.part, [it]: next }, all = Math.min(now.n / timeOf(part) * 1000, Math.max(now.bears, now.all));
  return { part: it, times, then: most({ ...now.part, [it]: 0 }), words: all / now.n, all, ...(it === 'road' && !machine && { road: ROAD * times }) };
}

export default {
  id: 'swap',
  about: 'What a machine would do if one rule were gone, and how much better its weakest part would have to be',
  source: 'the law of engines/wait.js with one of its parts taken away; the heat of engines/warm.js',
  inputs: { answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, machine: { unit: 'which machine', range: [0, 3], default: 0 }, rule: { unit: 'which rule is gone, counted from 1; 0 for none', range: [0, RULES.length], default: 0 } },
  outputs: { words: { unit: 'words a second for each answer', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }, times: { unit: 'times better the weakest part must be', kind: 'modeled' }, then: { unit: 'words a second for each answer, with that', kind: 'modeled' } },
  run({ answers, machine, rule }) {
    const w = without(RULES[Math.round(rule) - 1]?.id, answers, machine), miss = wanted(answers, machine);
    return { values: { words: w.words, all: w.all, energy: w.energy, times: miss.times, then: miss.words }, limit: w.limit, verdict: `Now it waits longest for: ${w.limit}.`, tradeoffs: ['What no longer holds it up makes room for the next thing that does.'] };
  }
};
