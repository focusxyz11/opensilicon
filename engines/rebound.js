/* Cheaper answers, and how many more of them are asked for: an appetite of 1 means twice as cheap is asked for twice as
   often, and the total stays where it was (Jevons, 1865). Old repo: src/engines/bet.js rebound. */

export const totalOf = (cost, appetite) => cost * cost ** -appetite;
export default {
  id: 'rebound',
  about: 'All the energy used, as each answer gets cheaper and the world asks for more of them',
  source: 'a constant appetite (elasticity), the simplest model there is; nobody knows the real one',
  inputs: { cheaper: { unit: 'times cheaper', range: [1, 8], default: 2 }, appetite: { unit: 'more asked for each time cheaper', range: [0.5, 1.75], default: 1 } },
  outputs: { asked: { unit: "times today's answers", kind: 'modeled' }, total: { unit: "times today's energy", kind: 'modeled' } },
  run({ cheaper, appetite }) { const cost = 1 / cheaper, asked = cost ** -appetite, total = asked * cost; return { values: { asked, total }, verdict: `All of it takes ${total.toFixed(2)} times today's energy.`, tradeoffs: ['The saving is ours to make; the appetite is not.'], passes: cheaper >= 3.95 && total < 0.995 }; }
};
