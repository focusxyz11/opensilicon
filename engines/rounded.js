/* What is left of many numbers when one after another is called the nearest of only a few steps. A wave of columns, each of which is
   called a 0 or a 1: how many heights are still there. And the numbers of a small sum, each called none, a half or a whole:
   how long they are to write, and how far their sum is off, for what one loses another gains. The wave and the numbers are ours;
   16 bits for a number in full and three steps for a rough one are as in the model of Ma and others, 2024 (engines/data/facts.js, three-steps). */

import { mulberry } from './copies.js';

export const LONG = 30, DEEP = 12, FULL = 16;   // the wave's columns, along it and across; bits for a number in full
/* the wave at a moment, row by row along it, each height from 0 to 1 */
export const waveAt = t => Array.from({ length: LONG * DEEP }, (_, k) => { const i = Math.floor(k / DEEP), j = k % DEEP; return 0.5 + 0.32 * Math.sin(i * 0.42 - t * 0.9) + 0.18 * Math.sin(i * 0.23 + j * 0.42 + t * 0.6); });
export const NUMBERS = Array.from({ length: 48 }, mulberry(3));
/* the first so many of them, each called the nearest step */
export const rounded = (all, rough, steps) => all.map((v, k) => (k < rough ? Math.round(v * (steps - 1)) / (steps - 1) : v));
const sum = all => all.reduce((a, b) => a + b, 0);

export default {
  id: 'rounded',
  about: 'How many heights are left of a wave when its columns are called 0 or 1, and how far a sum is off, and how short to write, when its numbers are called none, a half or a whole',
  source: 'counted, and summed; the wave and the numbers are ours, the bits as in Ma et al., arXiv 2402.17764 (2024)',
  inputs: { share: { unit: 'of all that are called one of the steps', range: [0, 1], default: 0 }, at: { unit: 'seconds, for the wave', range: [0, 1e9], default: 0 } },
  outputs: { heights: { unit: 'heights in the wave', kind: 'modeled' }, sum: { unit: 'times the sum in full', kind: 'modeled' }, bits: { unit: 'bits for all the numbers', kind: 'modeled' } },
  run({ share, at }) {
    const wave = waveAt(at), rough = Math.round(NUMBERS.length * share);
    return { values: { heights: new Set(rounded(wave, DEEP * Math.round(LONG * share), 2)).size, sum: sum(rounded(NUMBERS, rough, 3)) / sum(NUMBERS), bits: rough * Math.log2(3) + (NUMBERS.length - rough) * FULL } };
  }
};
