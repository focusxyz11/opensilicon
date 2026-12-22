/* A machine a visitor makes, on one job, against today's. The job is the plain one again (job.js): fetch a number, add
   it. Five moves change where its energy goes, each a way that somebody has tried (facts.js):

     adds      the share of the chip's memory that adds where the numbers lie, 0 to 1. Such a number does not cross the
               chip; but a memory with adders in it holds less, so more has to come from outside
     currents  those sums are left to currents that join: cheaper still, and never quite exact
     nearer    where the memory outside stands: 0 on the board, 1 beside the chip, 2 on top of it, where heat is trapped
     outAdds   the memory outside adds too
     skip      only numbers that have changed are moved; finding out which costs a little on every one

   Every move takes the energy somewhere else: `goes` says where it goes now, and `most` where most of it does. A machine
   runs a job if its sums are exact enough for it and it stays cool enough to work. No machine is best at every job. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value;
const ADD = F('energy-moving-data', 'add'), ON = F('energy-moving-data', 'onChip'), OUT = F('energy-moving-data', 'outside');
const LEFT = 1 - F('memory-that-adds', 'saved') / 100;            // of a fetch, once the sum is done where the number lies
const BESIDE = F('memory-beside', 'beside') / F('memory-beside', 'board');
const OFF = F('sums-by-current', 'exact') - F('sums-by-current', 'right');   // answers of 100 that change
const WARM = F('memory-on-top', 'beside'), HOT = F('memory-on-top', 'onTop');
/* ours, and said to be: */
const ON_TOP = 0.5;       // of the energy of a trip from beside: only the reading is left
const CURRENT = 1.3;      // pJ a sum by currents, converters and all: IBM's 0.4 at 14 nm, brought to the table's 45 nm by size
const CONVERT = 0.7;      // the share of that spent turning currents back into bits
const HOLDS = 0.5;        // what a memory with adders in it still holds
const CHECK = 0.15;       // of a number's energy, to find out whether it has changed
const ROOM = 27;          // °C
export const LIMIT = 85;  // °C, above which memory starts to forget

/* three jobs that want different machines. far: numbers of 100 from outside; same: % that have not changed since last
   time; other: % of the work that is not adding; slack: answers of 100 that may come out wrong; busy: the heat it makes
   against the chatbot's. Drawn, not measured */
export const JOBS = {
  eye: { far: 0.5, same: 95, other: 20, slack: 2, busy: 0.05 },
  chatbot: { far: 50, same: 10, other: 15, slack: 1, busy: 1 },
  bank: { far: 10, same: 5, other: 65, slack: 0, busy: 1 }
};
export const GOES = ['outside', 'across', 'reading', 'converting', 'adding', 'checking'];

/* the energy of a hundred sums, in pJ, by where it goes */
function spend({ adds, currents, nearer, outAdds, skip, far, same, other }) {
  const can = 1 - other / 100, away = Math.min(100, far * (1 - (1 - HOLDS) * adds) ** -0.5), here = 100 - away;   // the misses of a smaller memory: its root
  const trip = OUT * (nearer <= 1 ? BESIDE ** nearer : BESIDE * ON_TOP ** (nearer - 1)), inside = here * adds * can, there = away * outAdds * can;
  const e = {
    outside: (away - there) * trip, across: (here - inside) * ON,
    reading: there * trip * LEFT + (currents ? inside * CURRENT * (1 - CONVERT) : inside * ON * LEFT),
    converting: currents ? inside * CURRENT * CONVERT : 0, adding: (100 - (currents ? inside : 0)) * ADD, checking: 0
  };
  if (skip) { const all = GOES.reduce((s, k) => s + e[k], 0); for (const k of GOES) e[k] *= 1 - same / 100; e.checking = all * CHECK; }
  return { e, all: GOES.reduce((s, k) => s + e[k], 0), byCurrent: currents ? inside / 100 : 0 };
}
const NONE = { adds: 0, currents: 0, nearer: 0, outAdds: 0, skip: 0 }, share = (range, d, unit) => ({ unit, range, default: d });

export default {
  id: 'machine',
  about: 'The energy of a job on a machine of your own, against today\'s, where it goes, how warm it gets and how many answers change',
  source: 'Fetching and adding: Table I of arXiv:1602.04183. Each move: a machine that was built or simulated (facts.js). How they join, and the three jobs: ours',
  inputs: {
    adds: share([0, 1], 0, "of the chip's memory"), currents: share([0, 1], 0, 'no or yes'), nearer: share([0, 2], 0, 'board, beside, on top'), outAdds: share([0, 1], 0, 'no or yes'), skip: share([0, 1], 0, 'no or yes'),
    far: share([0, 100], JOBS.eye.far, 'of 100 numbers from outside'), same: share([0, 100], JOBS.eye.same, '% unchanged'), other: share([0, 100], JOBS.eye.other, '% of the work'), slack: share([0, 100], JOBS.eye.slack, 'of 100 answers'), busy: share([0, 1], JOBS.eye.busy, "of the chatbot's heat")
  },
  outputs: { energy: { unit: "% of today's", kind: 'modeled' }, wrong: { unit: 'of 100 answers', kind: 'modeled' }, degrees: { unit: '°C', kind: 'modeled' }, ...Object.fromEntries(GOES.map(k => [k, { unit: "% of today's energy", kind: 'modeled' }])) },
  run(i) {
    const mine = spend(i), today = spend({ ...i, ...NONE }), beside = spend({ ...i, ...NONE, nearer: 1 });
    /* at the same speed the heat is the energy; under a memory the same heat makes the chip that much hotter */
    const top = Math.max(0, i.nearer - 1), degrees = ROOM + (WARM - ROOM) * i.busy * (mine.all / beside.all) * (1 + top * ((HOT - ROOM) / (WARM - ROOM) - 1)), wrong = OFF * mine.byCurrent;
    const exact = wrong <= i.slack, cool = i.nearer <= 1 || degrees <= LIMIT, most = GOES.reduce((a, k) => (mine.e[k] > mine.e[a] ? k : a));
    return {
      values: { energy: (mine.all / today.all) * 100, wrong, degrees, ...Object.fromEntries(GOES.map(k => [k, (mine.e[k] / today.all) * 100])) },
      most, why: !exact ? 'wrong' : !cool ? 'hot' : null, passes: exact && cool,
      verdict: exact && cool ? `It runs, on ${((mine.all / today.all) * 100).toFixed(0)}% of today's energy.` : !exact ? 'Too many answers come out wrong for this job.' : 'It overheats under its memory.',
      tradeoffs: ['Memory that adds holds less.', 'Currents are never quite exact.', 'What stands on top keeps the heat in.', 'Checking what has changed costs a little on every number.']
    };
  }
};
