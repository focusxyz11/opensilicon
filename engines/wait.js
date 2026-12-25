/* How long a machine takes for a word, what of that it waits for, and what the word costs in energy. A mind writes a word
   by reading all it has learned once, and doing two small sums with each number it reads. Every answer it is writing also
   has to be read back, as far as it has come. And there is the rest: everything a chip does between those sums.

   One law judges every machine: a word takes the time of all four, one after the other,
     the mind over the road + the answers over the road + the sums + the rest,
   and the longest of them is what holds the machine up. Read once, the mind serves every answer that is being written; the
   others grow with each of them. For real minds of 24 GB and more on a real H100 and H200 it comes within a tenth or
   so (tests/engines.test.js).

   Today's machine, and all that a hand can change in it: engines/today.js. In memory that adds, the mind is never brought: it is
   read inside, and again for every answer, by adders only as quick as that; what other
   switches make of it: engines/hurry.js. The rest stays with the big chip. With the adders on a chip beneath the memory it is today's law again, with the heat that rises through it. How warm each gets: engines/warm.js. Where the
   mind lies on hundreds of chips and nothing is fetched: engines/flows.js.

   With the energy it is the same: a long way costs more, and a machine that is on takes power, busy or not. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import { FEWEST, MOST } from './data/beneath.js';
import { CHANGES, FITS, KEPT, MIND, NUMBERS, PER_SUM, READ, REST, ROAD, SAID, SUMS, todayAt } from './today.js';
import { beneathAt, warmestOf, LOWEST, HIGHEST } from './warm.js';
import { flowsAt, CHIPS } from './flows.js';
import fine from './fine.js';
import hurry from './hurry.js';
export { FITS, NUMBERS, ROAD };

const F = (id, k) => figure(id, k).value, A = k => F('memory-with-adders', k), AWAKE = F('word-measured', 'awake');   // W
/* reading and adding inside: how fast a memory as large as today's does it, in GB a second, and what a GB takes, in J */
export const INSIDE = A('inside') * (F('h100-measured', 'holds') / A('holds')) * F('adds-simulated', 'reached') / 100, TAKES = F('adding-inside', 'perBit') / (F('adding-inside', 'share') / 100) * 8 / 1000;

/* the others say the same things as todayAt */
const addsAt = ({ answers: n, glass, reach }) => { const h = runEngine(hurry, { glass, reach }); return { n, part: { road: n * SAID / (ROAD * 1000), slow: n * MIND / INSIDE * h.values.takes, rest: REST }, busy: 'slow', kept: KEPT * SAID, leaves: READ * SAID + TAKES * MIND, inside: TAKES * MIND, works: h.passes, limit: most => (h.passes && most !== 'slow' ? most : h.limit ?? most) }; };
const belowAt = ({ answers: n, ways, own, high, bits }) => {
  const { size: mind, off } = fine.run({ bits }).values, b = beneathAt({ n, ways, own, high, mind, said: SAID, sums: SUMS, rest: REST, perSum: PER_SUM });
  return { ...b, n, off, limit: most => (b.held ? 'hot' : most === 'road' && n >= FITS && high === LOWEST && bits === 16 ? 'full' : most) };
};

export default {
  id: 'wait',
  about: 'How long a machine takes for a word and what it waits for, how fast it writes, and what a word costs in energy',
  source: "Measured on NVIDIA's H100 (Ma and others, 2026); SK hynix's GDDR6-AiM, and machines simulated around it (facts.js); the law is ours, a sum of four times",
  inputs: {
    answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, machine: { unit: 'which machine, counted as in lab/atlas.js', range: [0, 3], default: 0 }, ...CHANGES,
    ways: { unit: 'ways down from each bank, where the adders lie beneath', range: [FEWEST, MOST], default: MOST }, own: { unit: '1 if the finest line made those adders, 0 for an old one', range: [0, 1], default: 1 }, high: { unit: 'pieces on each other there', range: [LOWEST, HIGHEST], default: LOWEST },
    chips: { unit: 'chips the mind lies on, where numbers flow', range: [CHIPS[0], CHIPS.at(-1)], default: CHIPS[0] },
    ...hurry.inputs
  },
  outputs: Object.fromEntries(Object.entries({
    ms: 'ms for a word', waits: '% of the time', busy: '% of its sums', talks: '% of the time', words: 'words a second for each answer', all: 'words a second for all of them', written: 'answers that are written', room: 'answers that would find room',
    energy: 'J for a word', pace: 'of its fastest', off: '% of the words are others', share: 'packages', bits: 'bits', warmest: '°C where it is warmest', hottest: '°C in the lowest chip under memory', idle: '% of the chips that wait, where numbers flow'
  }).map(([k, unit]) => [k, { unit, kind: 'modeled' }])),
  run(input) {
    const { n, room = FITS, part, sum, pace = 1, packages = 1, off = 0, kept, leaves, inside = 0, more = 0, limit, hottest, warm, idle, works = true, busy = 'sums' } = [todayAt, addsAt, belowAt, flowsAt][input.machine](input);
    const time = Object.values(part).reduce((a, b) => a + b, 0), most = Object.keys(part).reduce((a, b) => (part[b] > part[a] ? b : a)), all = n / time, holds = limit?.(most) ?? most;
    const warmest = warm ?? hottest ?? warmestOf((all * (leaves - kept - inside) + (AWAKE + more) * packages) / packages, inside * all), of = t => t / time * 100;
    return { values: { ms: time * 1000, waits: of(part.road), busy: of(sum ?? part[busy]), talks: of(part.talk ?? 0), words: 1 / time, all, written: n, room, energy: leaves + (AWAKE + more) * packages / all, pace, off, share: packages, bits: input.bits, warmest, ...(hottest !== undefined && { hottest }), ...(idle !== undefined && { idle }) }, limit: holds, passes: works, verdict: `It waits longest for: ${holds}.`, tradeoffs: ['More answers at once share what is read, and need more memory.'] };
  }
};
