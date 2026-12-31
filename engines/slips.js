/* How long until a number the memory keeps turns wrong and nobody notices. Now and then a bit flips by itself, most often
   because a particle from the sky went through. Today's chip fetches every number with a few bits more, and with those it
   mends or at least notices nearly every flip. A flip that slips through stays: the machine goes on with a wrong number, and
   every word after it is worked out with it, until the mind is loaded again.

   Adders inside the memory use a number before that check could see it. The one maker who has said how his handled it had
   the check switched off. That it is so with ours is a guess. Beneath the memory, on a chip of their own, there is room for
   the check again, a guess too. So there is where numbers flow, on the chip itself. Where currents add no number is ever quite right: there it is the time of one reading. And no maker says how often a bit flips in the
   newest memory: the rate is an older one's, the same for all, so the distance between them says more than the years do. */

import { figure } from './data/facts.js';
import { MACHINES } from '../machines/index.js';

const F = (id, k) => figure(id, k).value, FIT = F('bits-that-flip', 'rate');   // flips in a billion hours, for a billion bits
export const SLIPS = F('bits-that-flip', 'silent') / (FIT * F('bits-that-flip', 'holds') * 8);   // the share of flips that gets past the check
const YEAR = 365.25 * 24 * 3600, MIND = F('one-mind', 'size'), SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6;   // GB in use: the mind, and each answer

export default {
  id: 'slips',
  about: 'How many years until a number in the memory is wrong and nobody notices',
  source: "NVIDIA's study of flipped bits in the memory of its A100 (facts.js); which machine checks its numbers is our guess",
  inputs: { answers: { unit: 'answers at once', range: [1, 1000], default: 1 }, machine: { unit: 'which machine, counted as in machines/index.js', range: [0, MACHINES.length - 1], default: 0 }, bits: { unit: 'bits for each number of the mind', range: [2, 16], default: 16 } },
  outputs: { years: { unit: 'years', kind: 'modeled' }, flips: { unit: 'years between two flips, noticed or not', kind: 'modeled' } },
  run({ answers, machine, bits }) {
    const flips = 1e9 / (FIT * (MIND * bits / 16 + answers * SAID) * 8) / (365.25 * 24), { off, checks } = MACHINES[machine], years = off ? off / YEAR : flips / (checks === false ? 1 : SLIPS);
    return { values: { years, flips }, verdict: `A number goes wrong unnoticed about every ${Math.round(years)} years.`, tradeoffs: ['A check needs bits of its own, and all the numbers it guards have to be fetched together.'] };
  }
};
