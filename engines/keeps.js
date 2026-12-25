/* What a chip can keep on itself. All of its room is taken, so more memory takes the place of calculators.

   What it keeps need not cross the road again for every word. The mind never fits: it is over a thousand times as much as today's
   chip keeps, and still tens of times as much as a chip that is nearly all memory. The calculators that are left do the same sums,
   and take longer.

   How close memory lies, with all it takes to be read, is a whole core's, on a chip that was made: half of it is memory (facts:
   memory-in-a-core). Guessed: how much of today's chip its calculators take, for nobody publishes it, and that they are given up
   evenly. Left out: what reading on the chip takes, a small part of what the road does. For engines/today.js. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value, C = k => F('memory-in-a-core', k);
export const TODAY = F('nvidia-gh100-plan', 'soldShared'), CLOSE = C('holds') / 1000 / (C('core') / 1e6 * C('share') / 100);   // MB on the chip; MB in a mm² of memory
export const DIE = F('nvidia-h100', 'die'), CALCULATES = 0.6 * DIE;             // mm²; guess: so much of it are its calculators, with what each has at hand
const LEAST = 0.2;                                                             // as few of them as the lab goes
export const MOST = Math.floor((TODAY + (1 - LEAST) * CALCULATES * CLOSE) / 10) * 10;   // MB

export default {
  id: 'keeps',
  about: 'What a chip can keep on itself, how many of its calculators that costs, and how many such chips would hold a mind',
  source: "How close memory lies in a core of Cerebras's wafer; NVIDIA's own figures for the H100 (facts.js); what its calculators take is a guess",
  inputs: { keeps: { unit: 'MB on the chip', range: [TODAY, MOST], default: TODAY } },
  outputs: { left: { unit: 'of its calculators, 1 for all', kind: 'modeled' }, kept: { unit: 'GB that need not cross the road', kind: 'modeled' }, share: { unit: 'of the chip is this memory', kind: 'modeled' }, chips: { unit: 'such chips that would hold the whole mind', kind: 'modeled' } },
  run({ keeps }) {
    const left = 1 - (keeps - TODAY) / CLOSE / CALCULATES, chips = Math.ceil(F('one-mind', 'size') * 1000 / keeps);
    return { values: { left, kept: (keeps - TODAY) / 1000, share: keeps / CLOSE / DIE, chips }, verdict: `${chips} such chips would hold the whole mind.`, tradeoffs: ['Where memory comes, a calculator goes.'] };
  }
};
