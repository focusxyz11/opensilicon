/* What lies under one bank, in the machine whose adders lie beneath the memory, and what a reading is worth there. A number
   that has come down is used by every row of adders it runs past, and each row writes another answer. So the bank is read
   once, however many answers there are, for as long as there are adders enough:
     once through the bank = the longer of reading it by the ways down, and the sums of all the answers.
   In memory that adds every answer has a reading of its own:
     once through the bank for each = answers × one reading, by the way inside.
   That way is quicker than anything can fall, so a single answer is better off there. Here reading and adding go on at the
   same time. For a whole machine engines/wait.js adds the two up, for there they hardly ever fit each other so well.

   And here a few numbers are really taken past the rows (`pass`): small whole ones, added by the adder of engines/adder.js. */

import { figure } from './data/facts.js';
import { making } from './data/making.js';
import { BANKS, FEWEST, MOST, reads, adds } from './data/beneath.js';
import { DIGITS, follow, reads as says } from './adder.js';

const F = (id, k) => figure(id, k).value, BANK = making('doors-or-adders', 'bank');   // GB
/* what memory that adds reads inside, all of today's memory made of it, as engines/wait.js has it: GB a second */
const INSIDE = F('memory-with-adders', 'inside') * (F('h100-measured', 'holds') / F('memory-with-adders', 'holds')) * F('adds-simulated', 'reached') / 100;
const reading = ways => BANK * BANKS / reads(ways) * 1000, summing = (ways, own) => BANK * BANKS / 2 * 2 * 1e9 / adds(ways, own) * 1000;   // ms: 16 bits a number, two sums with each
export const AGAIN = BANK * BANKS / INSIDE * 1000;   // ms, for each answer there

/* drawn: so many numbers side by side, and so many times that many for one reading of the bank */
export const ABREAST = 8, WAVES = 4;
const some = (seed, n, under, least) => { let v = seed * 7919 + 13; return Uint8Array.from({ length: n }, () => { v = (v * 48271) % 2147483647; return least + Math.floor(v / 2147483647 * (under - least)); }); };
/* wave k of what falls, the same for every row; and what row r holds of its own */
export const fallen = k => some(k + 1, ABREAST, 16, 1);
export const ownOf = r => some(r + 601, ABREAST, 8, 1);
export const add = (a, b) => says(follow(a, b).at(-1));
/* wave k runs past row r: what the sum along the row is after each of its places; the last goes onto the row's total */
export function pass(k, r, total = 0) {
  const w = fallen(k), x = ownOf(r), along = [];
  for (let i = 0; i < ABREAST; i++) along.push(add(along.at(-1) ?? 0, w[i] * x[i]));
  return { along, total: add(total, along.at(-1)) };
}
export { DIGITS };

export default {
  id: 'under',
  about: 'How long it takes to go once through what a bank holds, for so many answers: read once by adders beneath, or again for each inside the memory',
  source: 'Ways, controls and adders under a bank from Li and others (ISCA 2025); the way inside from SK hynix and IANUS (facts.js); the law is ours',
  inputs: {
    ways: { unit: 'ways down from the bank', range: [FEWEST, MOST], default: MOST }, answers: { unit: 'answers at once', range: [1, 1000], default: 1 },
    own: { unit: '1 if the finest line made the adders, 0 for an old one', range: [0, 1], default: 1 }
  },
  outputs: {
    here: { unit: 'ms, for all the answers, beneath', kind: 'modeled' }, there: { unit: 'ms, for all the answers, in memory that adds', kind: 'modeled' },
    room: { unit: 'answers that one reading serves at full pace', kind: 'modeled' }, turns: { unit: 'answers from which on it is quicker beneath; 0: never', kind: 'modeled' }
  },
  run({ ways, answers, own }) {
    const read = reading(ways), one = summing(ways, own), here = Math.max(read, answers * one), there = answers * AGAIN;
    return { values: { here, there, room: Math.floor(read / one), turns: one < AGAIN ? Math.floor(read / AGAIN) + 1 : 0 }, verdict: here < there ? 'One reading for all of them is quicker.' : 'Reading again for each is still quicker.', tradeoffs: ['More ways bring numbers sooner, and their controls take the room of adders.'] };
  }
};
