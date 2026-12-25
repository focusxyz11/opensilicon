/* What several packages lose when they write one word together. Each holds a part of every layer of the mind, so each has less to
   read and less to add. But no layer can go on before all have told each other what they found, twice in every layer. What they tell is
   little; it is the meeting that takes time, and it takes as long however little there was to do.

   How long one meeting takes is worked out from a machine that was measured: a mind of 70 billion numbers on eight H100, which would
   have written so much faster had they never had to meet. That it takes as long with two or four as with eight is a guess, and so is
   that all the other work of a package does not get less by sharing. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value, M = k => F('eight-that-meet', k), LAYERS = F('gemma-4-31b', 'layers');
export const SHARES = [1, 2, 4, 8];
/* s for a word of that mind, by the law of engines/wait.js and without a meeting: its numbers over eight roads, and the rest, which goes with the layers */
const ALONE = M('numbers') * 2 / (M('packages') * F('h100-measured', 'road')) + F('one-mind', 'rest') / 1000 * M('layers') / LAYERS;
export const MEETING = ALONE * M('gain') / 100 / (2 * M('layers'));   // s
/* s for each word that so many packages meet */
export const meets = packages => (packages > 1 ? 2 * LAYERS * MEETING : 0);

export default {
  id: 'share',
  about: 'How long packages that share a word wait for each other',
  source: 'A mind of 70 billion numbers on eight H100, measured with and without the time they talk (facts.js, eight-that-meet); how that is carried over is ours',
  inputs: { packages: { unit: 'packages', range: [1, 8], default: 8 } },
  outputs: { ms: { unit: 'ms for a word', kind: 'modeled' }, one: { unit: 'µs for one meeting', kind: 'modeled' }, often: { unit: 'meetings for a word', kind: 'modeled' } },
  run({ packages }) {
    const often = packages > 1 ? 2 * LAYERS : 0;
    return { values: { ms: meets(packages) * 1000, one: MEETING * 1e6, often }, verdict: `They meet ${often} times for a word.`, tradeoffs: ['More packages have less to do each, and meet as often.'] };
  }
};
