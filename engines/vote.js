/* Copies of a part that vote, and who counts the votes (von Neumann, 1956). Each part is wrong now and then, by itself; a
   broken one is wrong for good. The one who counts is a part too, and can have copies of its own: then most of them decide.
   Where parts hang on one supply and it fails, all of them are wrong at once, and that no copy mends. The price is ours: a
   part that is wrong sixteen times less often costs four times as much. Old repo: src/engines/redundancy.js. */

import { mulberry } from './copies.js';

export const PLAIN = 0.1, BEST = 0.01, WORST = 0.3, MOST = 61, SUPPLIES = 5, COUNTERS = 5, GOAL = 0.01, TRIES = 600;
export const FAILS = 0.03, COUNTS = 0.12;   // how often a supply fails; how often a counter is wrong, for each time a part is
export const priceOf = part => Math.sqrt(PLAIN / part);

/* how likely it is that at least `need` of n are wrong */
export function atLeast(need, n, p) {
  if (need <= 0) return 1;
  let one = (1 - p) ** n, sum = 0;
  for (let k = 0; k <= n; k++) { if (k >= need) sum += one; one *= (n - k) / (k + 1) * p / (1 - p); }
  return Math.min(1, sum);
}
/* what was said in every one of many tries: the same luck each time, so that a better part is right wherever a worse one was */
const LUCK = MOST + COUNTERS + SUPPLIES, luck = [];
const luckOf = visit => luck[visit] ??= (r => Float32Array.from({ length: TRIES * LUCK }, r))(mulberry(visit * 7919 + 20));
/* groups: which supply each part hangs on; broken: which parts */
export function tryOf(t, { part, counters, shared, groups, broken }, visit = 0) {
  const u = luckOf(visit), at = t * LUCK, out = Array.from({ length: SUPPLIES }, (_, k) => u[at + MOST + COUNTERS + k] < shared), parts = groups.map((g, j) => broken.includes(j) || out[g] || u[at + j] < part);
  const most = parts.filter(Boolean).length > groups.length / 2, count = Array.from({ length: counters }, (_, k) => most !== u[at + MOST + k] < part * COUNTS);
  return { parts, out, count, wrong: count.filter(Boolean).length > counters / 2 };
}

const each = (k, f) => Object.fromEntries(Array.from({ length: SUPPLIES }, (_, i) => [`${k}${i + 1}`, f(i)]));
/* a crowd as the engine takes it */
export const asInput = (groups, broken = []) => ({ ...each('on', i => groups.filter(g => g === i).length), ...each('broken', i => broken.filter(j => groups[j] === i).length) });

export default {
  id: 'vote',
  about: 'How often a vote among copies is wrong, against how often one copy is, and what they cost',
  source: 'von Neumann, Probabilistic logics (1956): a majority of copies, counted by parts that fail too; how often a counter and a supply fail, and the price, are ours',
  inputs: {
    part: { unit: 'of its answers wrong', range: [BEST, WORST], default: PLAIN }, counters: { unit: 'that count the votes', range: [1, COUNTERS], default: 1 }, shared: { unit: 'of the time a supply fails', range: [0, 0.2], default: 0 },
    ...each('on', i => ({ unit: `parts on supply ${i + 1}`, range: [0, MOST], default: i ? 0 : 3 })), ...each('broken', () => ({ unit: 'of them broken for good', range: [0, MOST], default: 0 }))
  },
  outputs: { whole: { unit: 'of its answers wrong', kind: 'modeled' }, price: { unit: 'plain parts', kind: 'modeled' }, copies: { unit: 'that vote', kind: 'modeled' } },
  run(i) {
    const on = [], bad = []; for (let k = 1; k <= SUPPLIES; k++) if (i[`on${k}`]) { on.push(i[`on${k}`]); bad.push(Math.min(i[`on${k}`], i[`broken${k}`])); }
    const n = on.reduce((a, b) => a + b, 0), need = Math.floor(n / 2) + 1, broken = bad.reduce((a, b) => a + b, 0), missed = atLeast((i.counters + 1) / 2, i.counters, i.part * COUNTS);
    let most = 0;   // every way the supplies can fail, and the vote in each
    for (let m = 0; m < (i.shared ? 1 << on.length : 1); m++) { let chance = 1, wrong = 0; on.forEach((all, k) => { const out = m >> k & 1; chance *= out ? i.shared : 1 - i.shared; wrong += out ? all : bad[k]; }); most += chance * atLeast(need - wrong, n - wrong, i.part); }
    const whole = most * (1 - missed) + (1 - most) * missed, price = (n + i.counters) * priceOf(i.part) + (i.shared ? on.length : 0);
    const often = Math.round(1 / whole) * GOAL < 1 - 1e-9;   // once in a hundred is seldom enough, as it is said
    return { values: { whole, price, copies: n }, verdict: `The whole is wrong ${(whole * 100).toFixed(2)}% of the time.`, tradeoffs: ['Every copy has to be paid for, and a better one costs more.', 'What the copies have in common no vote can mend.'], passes: broken > 0 && !often, often, miscounts: missed > 4 * most };
  }
};
