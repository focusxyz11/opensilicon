/* A hand that remembers twice. People reach for a point while a machine pushes their hand aside, and what they learn to push back fits two memories at once: at every try each keeps a part of what it
   has, and learns a part of the mistake, the quick one much of both and soon gone, the slow one the other way round. First the machine pushes one way, then the other, and then the mistakes are
   hidden, so that nothing new is learned. All pushes are counted in the machine's own.
   Left out: that a hand wavers from try to try, and that nobody has seen these memories: two of them are what fits what was measured. */

import { figure } from './data/facts.js';

const of = k => figure('two-memories-of-a-hand', k).value;
export const ONE = 130, OTHER = 15, HIDDEN = 15;   // tries: pushed one way, as in the source, then the other, and then as many of ours with the mistakes hidden

export default {
  id: 'twice',
  about: 'What a quick and a slow memory of a hand hold, try by try, while a machine pushes it one way, then the other, and then not at all',
  source: 'Smith, Ghazizadeh and Shadmehr, PLoS Biology 2006 (engines/data/facts.js, two-memories-of-a-hand)',
  inputs: { tries: { unit: 'tries', range: [0, ONE + OTHER + HIDDEN], default: ONE } },
  outputs: { push: { unit: 'of the machine’s push', kind: 'measured' }, quick: { unit: 'of the machine’s push', kind: 'modeled' }, slow: { unit: 'of the machine’s push', kind: 'modeled' }, back: { unit: 'of the machine’s push', kind: 'modeled' } },
  run({ tries }) {
    const pushAt = n => (n < ONE ? 1 : n < ONE + OTHER ? -1 : 0), next = (q, s, n) => { const off = n < ONE + OTHER ? pushAt(n) - q - s : 0; return [of('quick') * q + of('learns') * off, of('slow') * s + of('learnsSlow') * off]; };
    let quick = 0, slow = 0, n = 0; for (; n + 1 <= tries; n++) [quick, slow] = next(quick, slow, n);
    if (tries > n) { const [q, s] = next(quick, slow, n), part = tries - n; quick += (q - quick) * part; slow += (s - slow) * part; }   // between two tries, on the way to the next
    const push = pushAt(Math.min(tries, ONE + OTHER + HIDDEN)), back = quick + slow;
    return { values: { push, quick, slow, back }, verdict: `After ${Math.round(tries)} tries the hand pushes back ${(100 * back).toFixed(0)}% of what the machine pushes.`, tradeoffs: ['What is learned quickly is soon gone.'] };
  }
};
