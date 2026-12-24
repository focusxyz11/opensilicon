/* How long a machine takes for a word, what of that it waits for, and what the word costs in energy. A mind writes a word
   by reading all it has learned once, and doing two small sums with each number it reads. Every answer it is writing also
   has to be read back, as far as it has come. And there is the rest: everything a chip does between those sums.

   One law judges every machine: a word takes the time of all four, one after the other,
     the mind over the road + the answers over the road + the sums + the rest,
   and the longest of them is what holds the machine up. Read once, the mind serves every answer that is being written; the
   others grow with each of them. For real minds of 24 GB and more on a real H100 and H200 it comes within a tenth or
   so (tests/engines.test.js).

   What a visitor can change in today's machine: how wide its road is, and the voltage of its switches. A lower voltage
   makes the sums and the rest slower (engines/clock.js) and cheaper; the memory does not notice. How fine the numbers of its
   mind are (engines/fine.js), and how many stacks of memory it has: both change what is read and how many answers find room; what
   finds none waits outside. And how many packages write a word together: each reads and adds its part, and they meet (engines/share.js).

   In memory that adds, the mind is never brought: it is read inside, and again for every answer, by adders only as
   quick as that. The rest stays with the big chip. With the adders on a chip beneath the memory it is today's law again, with
   the heat that rises through it. How warm each machine gets: engines/warm.js.

   With the energy it is the same: a long way costs more, and a machine that is on takes power, busy or not. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import clock, { V_TOP, V_LOW } from './clock.js';
import fine from './fine.js';
import { meets } from './share.js';
import { FEWEST, MOST } from './data/beneath.js';
import { beneathAt, warmestOf, LOWEST, HIGHEST } from './warm.js';

const F = (id, k) => figure(id, k).value, M = k => F('h100-measured', k), A = k => F('memory-with-adders', k);
const MIND = F('one-mind', 'size'), SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6;   // GB: what the mind has learned, and one answer
export const NUMBERS = MIND * 1e9 / 2, ROAD = M('road') / 1000;   // numbers of 16 bits; TB a second, of today's machine
const HAS = F('nvidia-h100', 'stacks'), roomFor = (mind, part) => Math.floor((M('holds') * part * F('answer-in-memory', 'usable') / 100 - mind) / SAID);   // stacks; answers that find room beside a mind, in so much of today's memory
export const FITS = roomFor(MIND, 1);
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
    ways: { unit: 'ways down from each bank, where the adders lie beneath', range: [FEWEST, MOST], default: MOST }, own: { unit: '1 if the finest line made those adders, 0 for an old one', range: [0, 1], default: 1 }, high: { unit: 'pieces on each other there', range: [LOWEST, HIGHEST], default: LOWEST },
    bits: { unit: 'bits for each number of the mind', range: [2, 16], default: 16 }, share: { unit: 'packages that write one word together', range: [1, 8], default: 1 }, stacks: { unit: 'stacks of memory in place', range: [0, HAS], default: HAS }
  },
  outputs: {
    ms: { unit: 'ms for a word', kind: 'modeled' }, waits: { unit: '% of the time', kind: 'modeled' }, busy: { unit: '% of its sums', kind: 'modeled' }, words: { unit: 'words a second for each answer', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' },
    energy: { unit: 'J for a word', kind: 'modeled' }, pace: { unit: 'of its fastest', kind: 'modeled' }, hottest: { unit: '°C in the lowest chip under memory', kind: 'modeled' },
    written: { unit: 'answers that find room', kind: 'modeled' }, talks: { unit: '% of the time', kind: 'modeled' }, off: { unit: '% of the words are others', kind: 'modeled' }, share: { unit: 'packages', kind: 'modeled' }, bits: { unit: 'bits', kind: 'modeled' }, warmest: { unit: '°C in its warmest place', kind: 'modeled' }
  },
  run({ answers, machine, road, supply, ways, own, high, bits, share, stacks }) {
    const { size: mind, off } = runEngine(fine, { bits }).values, room = machine ? FITS : roomFor(mind, share * stacks / HAS), n = Math.max(1, Math.min(answers, room)), lost = room < 1;
    const { pace } = runEngine(clock, { supply }).values, cheap = (supply / V_TOP) ** 2, wide = road * 1000 * share * Math.max(1, stacks) / HAS, sum = n * SUMS / (M('sums') * 1e12) / share, talk = meets(share);
    const below = machine === 2 && beneathAt({ n, ways, own, high, mind, said: SAID, sums: SUMS, rest: REST / pace, perSum: PER_SUM });
    const part = below ? below.part
      : machine
      ? { road: n * SAID / wide, slow: n * MIND / INSIDE, rest: REST / pace }
      : { road: (mind + n * SAID) / wide, sums: sum / pace, rest: REST / pace, ...(talk && { talk }) };
    const time = Object.values(part).reduce((a, b) => a + b, 0), most = Object.keys(part).reduce((a, b) => (part[b] > part[a] ? b : a));
    /* switches made slow hold it up when, at their fastest, something else would */
    const itself = !machine && pace < 1 && most !== 'road' && part.road >= Math.max(sum, REST);
    const limit = lost ? 'lost' : answers > room ? 'full' : below.held ? 'hot' : itself ? 'dim' : most === 'road' && n >= room && high === LOWEST ? 'full' : most;
    const all = n / time, far = (KEPT + (READ - KEPT) * cheap) * ((machine ? 0 : mind / n) + SAID);
    const energy = below ? below.leaves + AWAKE / all : far + (machine ? TAKES * MIND : PER_SUM * SUMS * cheap) + AWAKE * share / all;
    /* W in each package that is not the memory's own, and what adds inside the memory: how warm its warmest place gets */
    const inside = machine ? TAKES * MIND * all : 0, warmest = below ? below.hottest : warmestOf((all * (energy - KEPT * ((machine ? 0 : mind / n) + SAID)) - inside) / share, inside);
    return { values: { ms: time * 1000, waits: part.road / time * 100, busy: (below ? part.sums : machine ? part.slow : sum) / time * 100, words: 1 / time, all, energy, pace, written: n, talks: talk / time * 100, off, share, bits, warmest, ...(below && { hottest: below.hottest }) }, limit, verdict: `It waits longest for: ${limit}.`, tradeoffs: ['More answers at once share what is read, and need more memory.'] };
  }
};
