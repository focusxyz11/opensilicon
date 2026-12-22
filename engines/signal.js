/* One wire and its noise: how often a bit is read wrong when a 0 and a 1 are kept a given swing apart, and what a bit
   costs, which goes with the square of the swing. The noise is drawn far larger than a real wire's, so it can be seen.
   Old repo: src/engines/lens.js wire. */

export const NOISE = 0.13;   // of today's swing: drawn
export const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
/* the share read wrong when noise (as a share of the swing) carries a level over the line halfway */
export const misread = noise => 0.5 * erfc(0.5 / (noise * Math.SQRT2));

export default {
  id: 'signal',
  about: 'How often a bit on a noisy wire is read wrong, and the energy to send it, against the swing between a 0 and a 1',
  source: 'exact for noise with a normal spread; the size of the noise is drawn',
  inputs: { swing: { unit: "times today's", range: [0.28, 1.5], default: 1 } },
  outputs: { wrong: { unit: 'of all bits', kind: 'modeled' }, energy: { unit: "times today's", kind: 'modeled' } },
  run({ swing }) { const wrong = misread(NOISE / swing); return { values: { wrong, energy: swing * swing }, verdict: `${(wrong * 100).toFixed(3)}% are read wrong.`, tradeoffs: ['A cleaner bit costs more energy.'], passes: wrong < 1e-3 }; }
};
