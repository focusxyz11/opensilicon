/* How much of a machine waits, how fast it writes, and what a word costs. A mind writes a word by reading everything it
   has learned once, and doing two small sums, a multiply and an add, with each number it reads; so every byte that
   arrives is used for one sum an answer. Write many answers at once and each number that arrives is used as many times.

   One law judges every machine: it can go no faster than its road brings numbers, and no faster than its adders add; and
   a word takes the energy of what is read for it and of its sums. What differs is the figures (MACHINES, in the order of
   lab/atlas.js). Today's chip could do hundreds of sums in the time a byte takes to arrive, so the road is its trouble
   until many answers share it. In memory that adds, the road is the short way from a bank to its own adder: sixteen times
   as wide, and there is one for every bank. But the adders are only as quick as that road; they have nothing to spare for
   a second answer, and what they are made of is why (`slow`).

   With the energy it is the same. A long way costs more than a short one, and a machine that is on takes power for as
   long as the word takes, busy or not. Today's machine can share both: what is read once serves every answer. In the
   memory each answer reads everything again.

   A roofline, the plainest there is. Left out: each answer also needs memory of its own, and everything that keeps a chip
   from its best: a real one writes slower than this. The new machine is one maker's sample, copied until it holds as much
   as today's; what it takes to add inside was simulated. It keeps the big chip, so it takes as much to stay awake. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value, AWAKE = F('word-measured', 'awake'), INSIDE = F('adding-inside', 'perBit') / (F('adding-inside', 'share') / 100) * 8e-12;   // W; J for a byte read and used inside the memory
const H = k => figure('nvidia-h100', k).value, A = k => figure('memory-with-adders', k).value, BYTES = 2;   // a number kept in 16 bits
/* bytes and sums a second, and what holds it when its sums are all done; J for a byte read and for a sum, and whether all
   the answers share one reading */
export const MACHINES = [
  { road: H('road') * 1e9, sums: H('sums') * 1e12, full: 'sums', read: F('word-measured', 'read') * 1e-9, sum: F('sums-measured', 'perSum') * 1e-12, shares: true },
  { road: A('inside') * 1e9 * (H('holds') / A('holds')), sums: A('sums') * 1e9 * (H('holds') / A('holds')), full: 'slow', read: INSIDE, sum: 0, shares: false }   // its sums are in what the reading takes
];

export default {
  id: 'wait',
  about: 'The share of its sums a machine gets to do while it writes, how fast it writes, what a word costs in energy, and what holds it up',
  source: "The makers' figures for NVIDIA's H100 and SK hynix's GDDR6-AiM (facts.js); energies measured on a GH200 and an H100, and simulated for such a memory; the roofline of Williams, Waterman and Patterson",
  inputs: { answers: { unit: 'answers at once', range: [1, 1024], default: 1 }, machine: { unit: 'which machine, counted as in lab/atlas.js', range: [0, 1], default: 0 } },
  outputs: {
    could: { unit: 'sums a byte', kind: 'modeled' }, busy: { unit: '%', kind: 'modeled' }, words: { unit: 'words a second for each answer, at most', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }
  },
  run({ answers, machine }) {
    const m = MACHINES[machine], could = m.sums / m.road, does = (2 / BYTES) * answers, busy = Math.min(1, does / could), words = (m.road / (H('holds') * 1e9)) * Math.min(1, could / does), road = does < could, bytes = H('holds') * 1e9;
    const energy = (m.read * bytes) / (m.shares ? answers : 1) + m.sum * bytes * (2 / BYTES) + AWAKE / (words * answers);
    return { values: { could, busy: busy * 100, words, all: words * answers, energy }, limit: road ? 'road' : m.full, verdict: road ? 'The road from memory holds it up.' : 'The sums hold it up.', tradeoffs: ['More answers at once keep the sums busy and share what is read, and need more memory.'] };
  }
};
