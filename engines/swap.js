/* What a machine lives from. One rule of the world is changed, and every machine is judged again by the same law
   (engines/wait.js): the part of a word's time that rule stands for is gone, all else stays. And the same law asked the
   other way round: how much better must the part that holds a machine up become until something else holds it up? That is
   the part somebody would have to invent.

   A machine that gets faster gets warmer too, and draws more. No changed rule takes today's past what its package may draw (engines/today.js),
   nor another, where its heat is known, past what its memory bears (engines/warm.js). A world with a changed rule is an idea and never real. What kind of limit each one is, is our judgment. */

import { runEngine } from './contract.js';
import wait from './wait.js';
import { CHANGES, todayAt, FITS, ROAD } from './today.js';
import { ROOM, MOST_WARM } from './warm.js';
import { figure } from './data/facts.js';
import { MACHINES } from '../machines/index.js';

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
  const { values: v, limit } = runEngine(wait, { answers, machine, ...more }), talk = v.ms * v.talks / 100, road = v.ms * v.waits / 100, sums = v.ms * v.adds / 100, warm = v.hottest !== undefined, hot = v.ms * v.cools / 100;
  return { part: { road, sums, rest: v.ms - road - sums - hot - talk, hot, talk }, bears: warm ? v.all * (MOST_WARM - ROOM) / (v.hottest - ROOM) : Infinity, all: v.all, energy: v.energy, 
    n: v.written, on: v.idle === undefined && v.used === undefined ? AWAKE * v.share : v.energy * v.all, stuck: (v.idle !== undefined && ['idle', 'full'].includes(limit)) || v.used !== undefined || ['wrong', 'wanders', 'small'].includes(limit) ? limit : null };   // on: W, whatever it writes; stuck: held up by no part of a word's time, but by too little to do, too little room, a mind that has become old, or sums that do not hold
}
const timeOf = part => Object.values(part).reduce((a, b) => a + b, 0), most = part => Object.keys(part).reduce((a, b) => (part[b] > part[a] ? b : a));

/* today's machine by its own law, with a part of its time so many times as long: it holds itself back, whatever makes it faster */
const today = (answers, more, times, hard = 1) => { const t = todayAt({ ...Object.fromEntries(Object.entries(CHANGES).map(([k, c]) => [k, c.default])), ...more, answers }, hard, times), all = t.n / timeOf(t.part), by = most(t.part); return { words: all / t.n, all, ms: t.n / all * 1000, energy: t.drawsAt(all) * t.packages / all, limit: t.part.hot && by !== 'road' ? 'slows' : by }; };

/* a machine in a world where one rule is gone: { words, all, energy, ms, limit } as the race wants them */
export function without(rule, answers, machine, more) {
  const gone = RULES.find(r => r.id === rule);
  if (!machine) return today(answers, more, gone && { [gone.part]: 0 }, gone?.part === 'hot' ? 0 : 1);
  const now = partsOf(answers, machine, more), { n, on } = now, part = { ...now.part };
  if (gone) part[gone.part] = 0;
  const fast = n / timeOf(part) * 1000, all = gone?.part === 'hot' ? fast : Math.min(fast, Math.max(now.bears, now.all)), held = all < fast - 1e-9;
  return { words: all / n, all, ms: n / all * 1000, energy: now.energy - on / now.all + on / all, limit: held ? 'hot' : now.stuck ?? most(part) };
}
/* the missing part: which it is, how many times better it has to be until the next one holds the machine up, and what it writes then */
export function wanted(answers, machine, more) {
  const now = partsOf(answers, machine, more), it = most(now.part), next = Math.max(...Object.entries(now.part).filter(([k]) => k !== it).map(([, v]) => v)), times = now.part[it] / next, part = { ...now.part, [it]: next }, all = Math.min(now.n / timeOf(part) * 1000, Math.max(now.bears, now.all));
  return { part: it, times, then: most({ ...now.part, [it]: 0 }), words: all / now.n, all, ...(!machine && it !== 'hot' && (({ words, all }) => ({ words, all }))(today(answers, more, { [it]: 1 / times }))), ...(it === 'road' && !machine && { road: ROAD * times }) };
}

export default {
  id: 'swap',
  about: 'What a machine would do if one rule were gone, and how much better its weakest part would have to be',
  source: 'the law of engines/wait.js with one of its parts taken away; the heat of engines/warm.js',
  inputs: { answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, machine: { unit: 'which machine, counted as in machines/index.js', range: [0, MACHINES.length - 1], default: 0 }, rule: { unit: 'which rule is gone, counted from 1; 0 for none', range: [0, RULES.length], default: 0 } },
  outputs: { words: { unit: 'words a second for each answer', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }, times: { unit: 'times better the weakest part must be', kind: 'modeled' }, then: { unit: 'words a second for each answer, with that', kind: 'modeled' } },
  run({ answers, machine, rule }) {
    const w = without(RULES[Math.round(rule) - 1]?.id, answers, machine), miss = wanted(answers, machine);
    return { values: { words: w.words, all: w.all, energy: w.energy, times: miss.times, then: miss.words }, limit: w.limit, verdict: `Now it waits longest for: ${w.limit}.`, tradeoffs: ['What no longer holds it up makes room for the next thing that does.'] };
  }
};
