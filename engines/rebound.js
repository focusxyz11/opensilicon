/* Cheaper answers, and how many more of them are asked for: an appetite of 1 means twice as cheap is asked for twice as
   often, and the total stays where it was (Jevons, 1865). What an answer costs those who ask need not fall as far as the
   energy in it: how much of the saving is passed on is a choice. And there may be a limit to the energy; then whoever comes
   after it is spent is turned away. Old repo: src/engines/bet.js rebound. */

import { figure } from './data/facts.js';

export const priceOf = (cost, passed) => 1 - passed * (1 - cost);
export const wantOf = (cost, appetite, passed = 1) => cost * priceOf(cost, passed) ** -appetite;   // the energy everything that is asked for would take
export const MOST = 3;   // no limit that is ever felt, on the picture of the question
/* the appetite for light, from one end of two centuries to the other: with all that changed besides, and people were much richer (engines/data/facts.js, two-centuries-of-light) */
const light = k => figure('two-centuries-of-light', k).value;
export const LIGHT = Math.log(light('uses') / light('usedThen')) / Math.log(light('gives') / light('gaveThen'));
export default {
  id: 'rebound',
  about: 'All the energy used, as each answer gets cheaper and the world asks for more of them, with the price kept up or the energy limited',
  source: 'a constant appetite (elasticity), the simplest model there is; nobody knows the real one',
  inputs: { cheaper: { unit: 'times cheaper', range: [1, 64], default: 2 }, appetite: { unit: 'more asked for each time cheaper', range: [0.4, 1.5], default: 1 }, passed: { unit: 'of the saving is passed on to those who ask', range: [0, 1], default: 1 }, limit: { unit: "times today's energy at most", range: [0.3, 10], default: MOST } },
  outputs: { asked: { unit: "times today's answers", kind: 'modeled' }, given: { unit: "times today's answers", kind: 'modeled' }, away: { unit: 'of those who ask are turned away', kind: 'modeled' }, price: { unit: "of today's price", kind: 'modeled' }, total: { unit: "times today's energy", kind: 'modeled' } },
  run({ cheaper, appetite, passed, limit }) {
    const cost = 1 / cheaper, price = priceOf(cost, passed), asked = price ** -appetite, total = Math.min(limit, asked * cost), given = total / cost;
    return { values: { asked, given, away: Math.max(0, 1 - given / asked), price, total }, verdict: `All of it takes ${total.toFixed(2)} times today's energy.`, tradeoffs: ['The saving is ours to make; the appetite is not.', 'A limit holds, and turns people away.', 'A price that is kept holds too, and keeps the saving from those who ask.'], passes: cheaper >= 3.95 && total < 0.995 };
  }
};
