/* How long a machine takes for a word, what of that it waits for, and what the word costs in energy. A mind writes a word
   by reading all it has learned once, and doing two small sums with each number it reads. Every answer it is writing also
   has to be read back, as far as it has come. And there is the rest: everything a chip does between those sums.

   One law judges every machine: a word takes the time of all four, one after the other,
     the mind over the road + the answers over the road + the sums + the rest,
   and the longest of them is what holds the machine up. Read once, the mind serves every answer that is being written; the
   others grow with each of them. It is plain, and it is close: for real minds of 24 GB and more on a real H100 and H200 it
   comes within a tenth or so (tests/engines.test.js).

   What a visitor can change in today's machine: how wide its road is, and the voltage of its switches. A lower voltage
   makes the sums and the rest slower (engines/clock.js) and cheaper; the memory has a clock of its own and does not notice.

   In memory that adds, the mind is never brought: it is read inside, and again for every answer, by adders that are only
   as quick as that. The rest stays with the big chip. So a way inside forty times as wide does not make a machine forty
   times as fast.

   Where the adders lie on a chip of their own beneath the memory (engines/data/beneath.js), it is today's law again with other
   figures: the mind is read once for all, only by another road, one that goes straight down.

   With the energy it is the same. A long way costs more than a short one, and a machine that is on takes power for as long
   as the word takes, busy or not. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import clock, { V_TOP, V_LOW } from './clock.js';
import { reads, adds, PER_GB, FEWEST, MOST } from './data/beneath.js';

const F = (id, k) => figure(id, k).value, M = k => F('h100-measured', k), A = k => F('memory-with-adders', k);
const MIND = F('one-mind', 'size'), SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6;   // GB: what the mind has learned, and one answer
export const NUMBERS = MIND * 1e9 / 2, ROAD = M('road') / 1000;   // numbers of 16 bits; TB a second, of today's machine
/* how many answers find room beside the mind */
export const FITS = Math.floor((M('holds') * F('answer-in-memory', 'usable') / 100 - MIND) / SAID);
const REST = F('one-mind', 'rest') / 1000, AWAKE = F('word-measured', 'awake'), SUMS = 2 * NUMBERS;   // s; W; sums for one word
const PER_SUM = F('sums-measured', 'perSum') * 1e-12, READ = F('word-measured', 'read'), KEPT = M('memoryPower') / M('road');   // J; J/GB: what a byte takes all the way in, and the memory's own part of it
/* reading and adding inside: how fast a memory as large as today's does it, in GB a second, and what a GB takes, in J */
const INSIDE = A('inside') * (M('holds') / A('holds')) * F('adds-simulated', 'reached') / 100, TAKES = F('adding-inside', 'perBit') / (F('adding-inside', 'share') / 100) * 8 / 1000;

export default {
  id: 'wait',
  about: 'How long a machine takes for a word and what it waits for, how fast it writes, and what a word costs in energy',
  source: "Measured on NVIDIA's H100 (Ma and others, 2026); SK hynix's GDDR6-AiM, and machines simulated around it (facts.js); the law is ours, a sum of four times",
  inputs: {
    answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, machine: { unit: 'which machine, counted as in lab/atlas.js', range: [0, 2], default: 0 },
    road: { unit: 'TB a second', range: [1, 22], default: ROAD }, supply: { unit: 'V', range: [V_LOW, V_TOP], default: V_TOP },
    ways: { unit: 'ways down from each bank, where the adders lie beneath', range: [FEWEST, MOST], default: MOST }, own: { unit: '1 if the finest line made those adders, 0 for an old one', range: [0, 1], default: 1 }
  },
  outputs: {
    ms: { unit: 'ms for a word', kind: 'modeled' }, waits: { unit: '% of the time', kind: 'modeled' }, busy: { unit: '% of its sums', kind: 'modeled' }, words: { unit: 'words a second for each answer', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' },
    energy: { unit: 'J for a word', kind: 'modeled' }, pace: { unit: 'of its fastest', kind: 'modeled' }
  },
  run({ answers: n, machine, road, supply, ways, own }) {
    const { pace } = runEngine(clock, { supply }).values, cheap = (supply / V_TOP) ** 2, wide = road * 1000, sum = n * SUMS / (M('sums') * 1e12);
    const beneath = machine === 2;
    const part = beneath
      ? { road: (MIND + n * SAID) / reads(ways), sums: n * SUMS / adds(ways, own), rest: REST / pace }
      : machine
      ? { road: n * SAID / wide, slow: n * MIND / INSIDE, rest: REST / pace }
      : { road: (MIND + n * SAID) / wide, sums: sum / pace, rest: REST / pace };
    const time = Object.values(part).reduce((a, b) => a + b, 0), most = Object.keys(part).reduce((a, b) => (part[b] > part[a] ? b : a));
    /* switches made slow hold it up when, at their fastest, something else would */
    const itself = !machine && pace < 1 && most !== 'road' && part.road >= Math.max(sum, REST);
    const limit = itself ? 'dim' : most === 'road' && n >= FITS ? 'full' : most;
    const all = n / time, far = (KEPT + (READ - KEPT) * cheap) * ((machine ? 0 : MIND / n) + SAID);
    const energy = beneath ? (KEPT + PER_GB) * (MIND / n + SAID) + PER_SUM * SUMS + AWAKE / all : far + (machine ? TAKES * MIND : PER_SUM * SUMS * cheap) + AWAKE / all;
    return { values: { ms: time * 1000, waits: part.road / time * 100, busy: (beneath ? part.sums : machine ? part.slow : sum) / time * 100, words: 1 / time, all, energy, pace }, limit, verdict: `It waits longest for: ${limit}.`, tradeoffs: ['More answers at once share what is read, and need more memory.'] };
  }
};
