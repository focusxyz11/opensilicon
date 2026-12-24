/* How fine the numbers of a mind are, and what coarser ones do to it. A number of 16 bits can take 65,536 heights, one of 4 bits
   sixteen. Kept in fewer bits the same mind is smaller: it needs less room, and less of it has to cross the road for a word.
   The sums do not get fewer: before it is used each number is made a 16-bit one again. And every number is a little off, so now
   and then the mind says another word than it would have said.

   How often that is was measured on another mind of about this size, kept at six sizes in one format: the share of words where the
   likeliest one was no longer the same. Another word is not always a worse one. That our mind does the same is a guess. */

import { figure } from './data/facts.js';

export const BITS = [16, 8, 6, 4, 3, 2];
const SAME = k => figure('coarser-numbers', `bits${k}`).value, SIZE = figure('one-mind', 'size').value;

/* a list of numbers, each moved to the nearest height there is at so many bits; the largest of them says how far the heights reach */
export function coarser(numbers, bits) {
  if (bits >= 16) return numbers;
  const most = numbers.reduce((a, v) => Math.max(a, Math.abs(v)), 0), step = most / (2 ** (bits - 1) - 0.5);
  return step ? numbers.map(v => (Math.min(2 ** (bits - 1) - 1, Math.floor(v / step)) + 0.5) * step) : numbers;
}

export default {
  id: 'fine',
  about: 'How large a mind is with coarser numbers, and how often it says another word',
  source: "Measured on a mind of 27 billion numbers (facts.js, coarser-numbers); the size is a plain sum",
  inputs: { bits: { unit: 'bits for each number', range: [2, 16], default: 16 } },
  outputs: { size: { unit: 'GB', kind: 'modeled' }, off: { unit: '% of the words are others', kind: 'modeled' }, heights: { unit: 'heights a number can have', kind: 'modeled' } },
  run({ bits }) {
    const off = bits >= 16 ? 0 : 100 - SAME(BITS.reduce((a, b) => (Math.abs(b - bits) < Math.abs(a - bits) ? b : a), 8)), size = SIZE * bits / 16;
    return { values: { size, off, heights: 2 ** bits }, verdict: `It takes ${size} GB, and ${off.toFixed(1)} of 100 words are others.`, tradeoffs: ['Coarser numbers take less room and less of the road, and the mind goes wrong more often.'] };
  }
};
