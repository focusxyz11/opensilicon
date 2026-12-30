/* The same test marked in two ways. Eighty sums, each with an answer of five digits. A mind gets every digit right with the same chance, and that chance grows evenly as the mind grows. Whoever counts
   the digits sees a slope. Whoever counts a sum only where all five digits are right sees next to nothing for a long time, and then a jump: the chance is taken five times over (R. Schaeffer,
   B. Miranda and S. Koyejo, 2023). Each digit has a mark of its own, laid out by chance and always with the same dice, and is right once the mind is as good as that; both counts are counted from them.
   Of each sum the hardest digit lies as evenly as five throws of chance would spread it. Left out: that one wrong digit makes the next one likelier to be wrong. */

import { mulberry } from './copies.js';

export const SUMS = 80, DIGITS = 5;
const r = mulberry(5);
/* from which chance on each digit of each sum is right */
export const HARD = (() => { const order = [...Array(SUMS).keys()]; for (let k = SUMS - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } return order.map(i => { const top = ((i + 0.5) / SUMS) ** (1 / DIGITS), at = Math.floor(r() * DIGITS); return Array.from({ length: DIGITS }, (_, d) => (d === at ? top : top * r())); }); })();

export default {
  id: 'marks',
  about: 'How many digits of a test are right, and how many whole sums, as each digit is right more often',
  source: 'counted; the idea is that of Schaeffer, Miranda and Koyejo (2023), the test is ours',
  inputs: { right: { unit: 'chance that a digit is right', range: [0, 1], default: 0.6 } },
  outputs: { digits: { unit: 'of all digits are right', kind: 'modeled' }, sums: { unit: 'sums are right from end to end', kind: 'modeled' }, chance: { unit: 'chance that all digits of a sum are right', kind: 'modeled' } },
  run({ right }) {
    const digits = HARD.flat().filter(h => h <= right).length / SUMS / DIGITS, sums = HARD.filter(s => s.every(h => h <= right)).length;
    return { values: { digits, sums, chance: right ** DIGITS }, verdict: `${sums} of ${SUMS} sums are right from end to end.`, tradeoffs: ['A mark for every digit says less about whether the answer can be used.'] };
  }
};
