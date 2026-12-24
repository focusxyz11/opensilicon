/* The same sum kept exact, or left to matter, in the same shaking world. Exact: each of eight bits flips when the shaking
   carries it over its line. Left to matter: a few currents join, and the river they make is their sum. Every current that
   is open brings its own shake; shakes that have nothing to do with each other partly cancel, so they grow with the root
   of how many there are, while the sum grows with all of them (the law of independent errors). What the shakes have in common does
   not cancel. Old repo: src/engines/lens.js sumsTwoWays. */

import { misread } from './signal.js';

export const STREAMS = 9, COMMON = 0.25, LEAST = 0.1;   // the most currents; the least shaking that counts in the challenge; on another visit, the share of the shaking they have in common: ours
const KEYS = Array.from({ length: STREAMS }, (_, k) => `c${k + 1}`);
export const asInput = streams => Object.fromEntries(KEYS.map((k, i) => [k, streams[i]]));

/* the same currents, all stronger or all weaker, until their sum is what is asked; those that are closed open last */
export function towards(streams, sum) {
  let c = streams.map(a => Math.min(1, a)), now = c.reduce((s, a) => s + a, 0);
  for (let n = 0; n < 40 && now > 0 && Math.abs(now - sum) > 1e-6; n++) { c = c.map(a => Math.min(1, a * sum / now)); now = c.reduce((s, a) => s + a, 0); }
  for (let k = 0; k < c.length && now < sum - 1e-6; k++) { const more = Math.min(1 - c[k], sum - now); c[k] += more; now += more; }
  return c;
}

export default {
  id: 'sums',
  about: 'How far off a sum is, on average, when it is kept as exact bits and when it is left to currents that join',
  source: 'exact for noise with a normal spread; the sum of eight bits, and how much the shakes have in common, are ours',
  inputs: { noise: { unit: "of a bit's swing, or of one full current", range: [0.02, 0.5], default: 0.12 }, common: { unit: 'of the shaking is shared', range: [0, 1], default: 0 }, ...Object.fromEntries(KEYS.map(k => [k, { unit: 'of one full current', range: [0, 1], default: 0.5 }])) },
  outputs: { bits: { unit: 'of full scale', kind: 'modeled' }, matter: { unit: 'of the sum', kind: 'modeled' }, current: { unit: 'full currents', kind: 'modeled' }, open: { unit: 'currents that are open', kind: 'modeled' } },
  run({ noise, common, ...c }) {
    const flow = KEYS.map(k => c[k]), open = flow.filter(a => a > 0).length, current = flow.reduce((s, a) => s + a, 0), spread = noise * Math.sqrt(open * (1 - common) + open * open * common);
    const bits = misread(noise), matter = current > 0 ? Math.min(1, spread / current * Math.sqrt(2 / Math.PI)) : 1;
    return { values: { bits, matter, current, open }, verdict: `Exact is off by ${(bits * 100).toFixed(2)}%, matter by ${(matter * 100).toFixed(1)}%.`, tradeoffs: ['Exact bits are right until suddenly they are not.', 'A current that drowns the shaking is a current paid for.'], passes: noise >= LEAST - 1e-9 && matter <= 0.05, spread: current > 0 ? spread / current : 1 };
  }
};
