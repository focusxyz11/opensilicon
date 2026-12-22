/* How much of today's machine waits. A mind writes a word by reading everything it has learned once, and doing two small
   sums, a multiply and an add, with each number it reads; so every byte that arrives is used for one sum an answer. The
   chip could do hundreds in that time. Write many answers at once and each number that arrives is used as many times: the
   road stops being the trouble when the sums keep up with it, and then the sums are.
   A roofline, the plainest there is. Left out: each answer also needs memory of its own, which a real machine runs out
   of first, and everything that keeps a chip from its best. */

import { figure } from './data/facts.js';

const H = k => figure('nvidia-h100', k).value, BYTES = 2;   // a number kept in 16 bits

export default {
  id: 'wait',
  about: 'The share of its sums a chip gets to do while it writes, and what holds it up',
  source: "The maker's figures for NVIDIA's H100 (facts.js); the roofline of Williams, Waterman and Patterson",
  inputs: { answers: { unit: 'answers at once', range: [1, 1024], default: 1 } },
  outputs: {
    could: { unit: 'sums a byte', kind: 'modeled' }, busy: { unit: '%', kind: 'modeled' }, words: { unit: 'words a second for each answer, at most', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' }
  },
  run({ answers }) {
    const could = (H('sums') * 1e12) / (H('road') * 1e9), does = (2 / BYTES) * answers, busy = Math.min(1, does / could), words = (H('road') / H('holds')) * Math.min(1, could / does), road = does < could;
    return { values: { could, busy: busy * 100, words, all: words * answers }, limit: road ? 'road' : 'sums', verdict: road ? 'The road from memory holds it up.' : 'The sums hold it up.', tradeoffs: ['More answers at once keep the sums busy, and need more memory.'] };
  }
};
