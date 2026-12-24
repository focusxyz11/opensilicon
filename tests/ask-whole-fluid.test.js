/* The law behind a question: a crowd that votes (engines/vote.js). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import vote, { asInput, atLeast, FAILS, TRIES, tryOf } from '../engines/vote.js';

const crowd = (n, supplies = 1) => Array.from({ length: n }, (_, j) => Math.floor(j * supplies / n)), says = (n, i = {}, supplies = 1, broken = [1]) => runEngine(vote, { ...asInput(crowd(n, supplies), broken), ...i });

test('a crowd that votes: by few good parts, by many plain ones with counters that vote, and never by more parts alone', () => {
  assert.ok(Math.abs(atLeast(2, 3, 0.1) - 0.028) < 1e-12);
  for (let n = 1; n <= 61; n += 2) assert.ok(!says(n).passes, `${n} plain parts and one counter`);
  assert.ok(says(5, { part: 0.03 }).passes && says(7, { part: 0.05 }).passes && says(9, { counters: 3 }).passes && says(41, { part: 0.3, counters: 3 }).passes);
  assert.ok(!says(9, { counters: 3 }, 1, []).passes, 'a part has to be broken');
  assert.ok(says(3, { part: 0.05 }).values.whole > 0.05, 'of three, one broken: worse than one alone');
});

test('what the parts have in common no copy mends, and several supplies do', () => {
  const s = { shared: FAILS };
  for (const part of [0.01, 0.1]) for (const n of [9, 25, 61]) for (const supplies of [1, 2]) assert.ok(says(n, { ...s, part, counters: 5 }, supplies).values.whole > FAILS * 0.9);
  assert.ok(says(17, { ...s, counters: 3 }, 4).passes && says(13, { ...s, part: 0.03 }, 3).passes && says(7, { ...s, part: 0.02 }, 5).passes);
});

test('the tries that are drawn follow the law, and a better part is never wrong where a worse one was right', () => {
  for (const [n, part, counters, shared, supplies] of [[5, 0.1, 1, 0, 1], [9, 0.3, 3, 0, 1], [9, 0.1, 1, FAILS, 1], [15, 0.2, 3, FAILS, 3]]) {
    const i = { part, counters, shared, groups: crowd(n, supplies), broken: [1] }, p = says(n, { part, counters, shared }, supplies).values.whole;
    let bad = 0; for (let v = 0; v < 8; v++) for (let t = 0; t < TRIES; t++) if (tryOf(t, i, v).wrong) bad++;
    const all = 8 * TRIES; assert.ok(Math.abs(bad / all - p) < 4 * Math.sqrt(p * (1 - p) / all), `${bad / all} drawn, ${p} by the law`);
    for (let t = 0; t < TRIES; t++) tryOf(t, { ...i, part: part / 2 }).parts.forEach((w, j) => assert.ok(!w || tryOf(t, i).parts[j]));
  }
});
