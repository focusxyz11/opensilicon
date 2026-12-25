/* How many adders one memory serves. A block opens a row, and a number of the mind comes out. Every adder that number is handed to
   uses it for another answer, for each answer needs the whole mind. So a number that has been fetched once can be used many times,
   and the fetching, the dear part, is shared.

   It has a price: with fewer answers than adders the others have nothing to do, and the same reading has to be done for all of
   them all the same. And it saves room: fewer memories for as many adders, so more adders fit.

   One use of a number of the mind is a multiply and an add. At 7 nm the two take 0.5 pJ and bringing 16 bits from a small memory
   beside them 1.9 (facts: energy-moving-data): together a little more than the 2 pJ measured for it on an H100 with every calculator
   at work, at 4 nm (facts: sums-measured). So those two shares are taken for today's chip. Guessed: that today's block uses each
   number for one answer, for its maker does not say; and that half of a block is memory, as in a core of another maker (facts:
   memory-in-a-core). Left out: the way from adder to adder, short beside a reading. For engines/today.js. */

import { figure } from './data/facts.js';

const E = k => figure('energy-moving-data', k).value;
export const ADDERS = [1, 2, 4, 8, 16];
export const FETCH = E('onChip') / (E('onChip') + E('multiply') + E('add')), MEMORY = figure('memory-in-a-core', 'share').value / 100;   // of the energy of a use; of a block's room
/* how much of a block is memory, when each serves so many adders */
export const memoryAt = adders => MEMORY / adders / (MEMORY / adders + 1 - MEMORY);

export default {
  id: 'serves',
  about: 'What a block gains when one memory serves many adders, and how many of them wait when few answers are asked for',
  source: "The energy of a reading and of a sum at 7 nm from Jouppi and others, ISCA 2021; the room memory takes in a core of Cerebras's (facts.js); the law is ours",
  inputs: { serves: { unit: 'adders at one memory', range: [ADDERS[0], ADDERS.at(-1)], default: 1 }, answers: { unit: 'answers at once', range: [1, 1000], default: 1 } },
  outputs: {
    readings: { unit: 'times each number is read for all the answers', kind: 'modeled' }, wait: { unit: 'of the adders have nothing to do', kind: 'modeled' }, many: { unit: 'times as many adders as today', kind: 'modeled' },
    takes: { unit: "of today's energy, for a sum", kind: 'modeled' }, longer: { unit: "of today's time, for all the sums", kind: 'modeled' }
  },
  run({ serves, answers }) {
    const readings = Math.ceil(answers / serves), wait = 1 - answers / (readings * serves), many = (1 - memoryAt(serves)) / (1 - MEMORY);
    return { values: { readings, wait, many, takes: 1 - FETCH + FETCH * readings / answers, longer: 1 / many / (1 - wait) }, verdict: `${Math.round(wait * serves)} of ${serves} adders have nothing to do.`, tradeoffs: ['Many answers share a reading. A single one leaves nearly every adder waiting.'] };
  }
};
