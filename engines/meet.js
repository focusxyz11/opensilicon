/* One wire on which currents meet, and the door that reads it (engines/analog.js is the whole machine of such wires). Each number of the mind lets through a current as large as itself,
   and at the end of the wire there is their sum. Every one of them trembles by itself, now a little more and now a little less. Some of that cancels and some does not: with
   four times as many on the wire, the sum is off by twice as much. So there comes a point where one number more or less makes no difference that anybody could see.

   And the door reads in steps, always as many. They have to reach from nothing to the largest sum there can be, so with twice as many on the wire each step stands for twice as much.
   What a reading costs is the same however many meet: the more there are, the less of it each has to pay.

   From the sources, by engines/analog.js: how much a number trembles against its usual size, a month after it was written (a-mind-in-currents: there it stands against the size of all
   that comes in, and that is what comes out when each number trembles by itself); what a step of the door, a sum on the wire and one by an adder of today cost; and
   that 512 meet on a wire of the memory this machine is made of (sums-in-flash).
   Ours, and so guesses: the numbers, whole ones from 1 to 9, and none that takes away, as about half of a mind's do; that the same comes in for each; and that the steps reach as far as the
   largest sum there can be: a real door is set to reach less far, so its steps are finer than these. */

import { figure } from './data/facts.js';
import analog, { AGED, DOORS, FRESH, offBy } from './analog.js';

export const MEETS = [4, 8, 16, 32, 64, 128, 256, figure('sums-in-flash', 'meet').value], LARGEST = 9, STEPS = 2 ** DOORS;
const chance = (a, b) => { let h = Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 16), 2246822519); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
/* the numbers along the wire, always the same ones; each size comes equally often */
export const NUMBERS = Array.from({ length: MEETS.at(-1) }, (_, i) => 1 + Math.floor(chance(i, 77) * LARGEST));
export const USUAL = Math.sqrt(NUMBERS.reduce((s, v) => s + v * v, 0) / NUMBERS.length);   // their usual size, as the study counts it
export const TREMBLES = offBy(FRESH * AGED, DOORS).current;                                   // of that, how much one is off
/* what number i lets through in reading r: itself, and what trembles */
/* chance has many beginnings: from this one the first readings that are seen lie as widely apart as the law says, not by luck closer or wider (tests/meet.test.js) */
export const sharesAt = (i, r) => NUMBERS[i] + TREMBLES * USUAL * Math.sqrt(-2 * Math.log(1 - chance(i, r * 2 + 10701))) * Math.cos(2 * Math.PI * chance(i, r * 2 + 10702));
export const stepOf = n => n * LARGEST / STEPS;
/* and how far off a reading is, in numbers of usual size, with so many of the n taken out: what trembles, and the step of the door */
export const offOf = (n, gone = 0) => Math.hypot(TREMBLES * Math.sqrt(n - gone), stepOf(n) / USUAL / Math.sqrt(12));
/* one reading of n numbers, without those in `out`: what arrives, what the door makes of it, what the sum of all should be, and whether it misses what is left by more than one number: beyond that the law calls it dim (run) */
export function reading(n, r, out = new Set()) {
  let sum = 0, meant = 0, left = 0;
  for (let i = 0; i < n; i++) { meant += NUMBERS[i]; if (!out.has(i)) { sum += sharesAt(i, r); left += NUMBERS[i]; } }
  const step = stepOf(n), read = Math.max(0, Math.min(STEPS, Math.round(sum / step))) * step;
  return { sum, meant, read, wrong: Math.abs(read - left) > USUAL };
}

export default {
  id: 'meet',
  about: 'How far off the sum is that a wire makes of so many currents, against one of the numbers on it, and what the door takes for each',
  source: 'engines/analog.js, with the same sources: Faria et al. 2026, simulated; Ambrogio et al. 2023 and Narayanan et al. 2026, measured (facts.js)',
  inputs: { meet: { unit: 'numbers that meet on one wire', range: [MEETS[0], MEETS.at(-1)], default: MEETS.at(-1) } },
  outputs: {
    off: { unit: 'numbers of usual size that a reading is off', kind: 'modeled' }, step: { unit: 'numbers of usual size that a step of the door stands for', kind: 'modeled' },
    part: { unit: '% of the usual sum that a reading is off', kind: 'modeled' }, takes: { unit: 'times what an adder of today takes, for each number', kind: 'modeled' }, door: { unit: '% of that at the doors', kind: 'modeled' }
  },
  run({ meet }) {
    const { less, doors, energy } = analog.run({ noise: FRESH * AGED, rows: meet, bits: DOORS }).values, step = stepOf(meet) / USUAL, off = offOf(meet), takes = 1 / less;
    return {
      values: { off, step, part: 100 * off * USUAL / (meet * (1 + LARGEST) / 2), takes, door: 100 * doors / energy },
      verdict: takes > 1 ? 'The door costs more than the currents save.' : off > 1 ? 'It is cheap, and one number more or less is lost in it.' : 'It is cheap, and one number still counts.',
      tradeoffs: ['The more meet, the less each pays for the door.', 'The more meet, the more numbers the sum is off by.'], passes: takes < 1 && off <= 1
    };
  }
};
