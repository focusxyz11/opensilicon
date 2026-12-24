/* One bank of a memory that adds, and one row of it. To use a row it has to be opened, and closed again after; in between
   it is eaten bite by bite, 16 numbers at a time, each multiplied by a number from a store that all the banks share. The
   16 products are added two by two until one is left, and that one goes onto the running total. Opening and closing take
   as long for one bite as for all of them, and the adders wait for both. That is all of the law:
     the time of a row = opening + its bites + closing.
   Left out: the few ns it takes to fill the store and to read the total, and the pauses memory needs to keep what it
   holds. It comes to 49%; for a whole machine the same authors reach 59% of the most (adds-simulated in facts.js).

   And here a row is really added up (`bite`), out of whole numbers small enough for the digits there are, with the adder
   of engines/adder.js. The real ones have a point in them, and are shifted to one size before they are added. */

import { figure } from './data/facts.js';
import { DIGITS, follow, reads } from './adder.js';

const F = k => figure('one-row', k).value;
export const ABREAST = F('abreast'), OPEN = F('open'), CLOSE = F('close'), EACH = F('each'), HOLDS = F('holds'), BITES = HOLDS / ABREAST;   // numbers; ns; ns; ns; numbers; bites in a row
export { DIGITS };

/* small whole numbers, the same every time: what a row holds (under 16 each), and what the shared store holds (under 8) */
const some = (seed, under) => { let n = seed * 7919 + 13; return Uint8Array.from({ length: HOLDS }, () => { n = (n * 48271) % 2147483647; return Math.floor(n / 2147483647 * under); }); };
export const rowOf = k => some(k + 1, 16);
export const STORE = some(4711, 8);

export const add = (a, b) => reads(follow(a, b).at(-1));
/* bite k of a row, onto a total: levels, the 16 products and then the sums of each row of adders, down to one; total, after it */
export function bite(row, k, total = 0, store = STORE) {
  const levels = [Array.from({ length: ABREAST }, (_, i) => row[k * ABREAST + i] * store[k * ABREAST + i])];
  while (levels.at(-1).length > 1) { const l = levels.at(-1); levels.push(Array.from({ length: l.length / 2 }, (_, i) => add(l[2 * i], l[2 * i + 1]))); }
  return { levels, total: add(total, levels.at(-1)[0]) };
}

export default {
  id: 'bank',
  about: 'One row of a memory that adds: how long it takes, how much of that its adders work, for as much of the row as is used',
  source: "SK hynix's GDDR6-AiM as simulated by Seo and others, with its makers (IANUS, table 1; facts.js); the law is ours, a sum of three times",
  inputs: { bites: { unit: 'bites of 16 numbers', range: [1, BITES], default: BITES } },
  outputs: {
    ns: { unit: 'ns for the row', kind: 'modeled' }, works: { unit: '% of it the adders work', kind: 'modeled' },
    used: { unit: 'numbers used', kind: 'modeled' }, each: { unit: 'numbers used in a ns', kind: 'modeled' }
  },
  run({ bites }) {
    const ns = OPEN + bites * EACH + CLOSE, used = bites * ABREAST;
    return { values: { ns, works: bites * EACH / ns * 100, used, each: used / ns }, verdict: `${used} numbers in ${ns} ns.`, tradeoffs: ['A row costs the same to open however little of it is used.'] };
  }
};
