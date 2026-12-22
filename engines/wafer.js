/* Copies of one drawing on one wafer: how long the slowest signal of each takes, against the tick the design was made
   for (1). A little slower toward the wafer's edge, and spread at random. The shape and the spread are ours, not a
   factory's. Old repo: src/engines/lens.js wafer, lateAt. */

import { mulberry } from './copies.js';

const N = 14, MEAN = 0.845, SPREAD = 0.05, EDGE = 0.07, RIM = 0.94;
const COPIES = (() => {
  const r = mulberry(7), g = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, out = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, rr = x * x + y * y; if (rr <= RIM) out.push({ i, j, time: MEAN + SPREAD * g() + EDGE * rr }); }
  return out;
})();

export default {
  id: 'wafer',
  about: 'Of the copies of one drawing on one wafer, how many are late for the clock asked of them',
  source: 'a model of ours: a random spread, and an edge a little slower than the middle',
  inputs: { clock: { unit: 'times the clock it was drawn for', range: [0.75, 1.25], default: 1 } },
  outputs: { late: { unit: 'copies', kind: 'modeled' }, all: { unit: 'copies', kind: 'modeled' } },
  run({ clock }) {
    const tick = 1 / clock, late = COPIES.filter(k => k.time > tick).length, passes = late <= COPIES.length / 100;
    return { values: { late, all: COPIES.length }, verdict: `${late} of ${COPIES.length} are late.`, tradeoffs: ['A faster clock leaves more copies behind.'], passes, tick, copies: COPIES, across: N };
  }
};
