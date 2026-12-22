/* The same sum kept exact, or left to matter, under the same noise. Exact: each of eight bits flips when the noise
   carries it over its line. Left to matter: currents that join, and the whole answer drifts by the noise.
   Old repo: src/engines/lens.js sumsTwoWays. */

import { misread } from './signal.js';

export default {
  id: 'sums',
  about: 'How far off a sum is, on average, when it is kept as exact bits and when it is left to currents that join',
  source: 'exact for noise with a normal spread; the sum of eight bits is ours',
  inputs: { noise: { unit: "of a bit's swing", range: [0.02, 0.5], default: 0.12 } },
  outputs: { bits: { unit: 'of full scale', kind: 'modeled' }, matter: { unit: 'of full scale', kind: 'modeled' } },
  run({ noise }) { const bits = misread(noise), matter = noise * Math.sqrt(2 / Math.PI); return { values: { bits, matter }, verdict: `Exact is off by ${(bits * 100).toFixed(2)}%, matter by ${(matter * 100).toFixed(1)}%.`, tradeoffs: ['Exact bits are right until suddenly they are not.'], passes: matter <= 0.05 }; }
};
