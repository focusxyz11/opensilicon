/* Copies of a part that vote (von Neumann, 1956): how often the vote is wrong, when each part is wrong now and then and
   the one who counts is wrong a little too. Old repo: src/engines/redundancy.js blockOk. */

export const COUNTER = 0.003;   // how often the counting itself goes wrong: ours
const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
export function wrongOf(part, n) {
  if (n === 1) return part;
  let ok = 0;
  for (let k = (n + 1) / 2; k <= n; k++) ok += choose(n, k) * (1 - part) ** k * part ** (n - k);
  return 1 - ok * (1 - COUNTER);
}

export default {
  id: 'vote',
  about: 'How often a vote among copies is wrong, against how often one copy is',
  source: 'von Neumann, Probabilistic logics (1956): a majority of independent copies; the counter\'s own error is ours',
  inputs: { copies: { unit: 'that vote', range: [1, 9], default: 3 }, part: { unit: 'of its answers wrong', range: [0.01, 0.6], default: 0.08 } },
  outputs: { whole: { unit: 'of its answers wrong', kind: 'modeled' } },
  run({ copies, part }) { const n = 2 * Math.round((copies - 1) / 2) + 1, whole = wrongOf(part, n); return { values: { whole }, verdict: `The whole is wrong ${(whole * 100).toFixed(2)}% of the time.`, tradeoffs: ['Every copy has to be paid for.', 'When a part is wrong more often than right, voting makes it worse.'], passes: whole <= 0.01, copies: n }; }
};
