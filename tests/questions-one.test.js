/* Two questions with more than one thing in the hand: what a bit costs, and a sum left to matter. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import signal, { misread, NOISE } from '../engines/signal.js';
import sums, { COMMON, STREAMS, asInput } from '../engines/sums.js';

const run = (e, i) => runEngine(e, i), ok = (e, i) => assert.ok(run(e, i).passes, `${e.id} ${JSON.stringify(i)}`), no = (e, i) => assert.ok(!run(e, i).passes, `${e.id} ${JSON.stringify(i)}`);
const all = a => asInput(Array(STREAMS).fill(a)), some = (n, a) => asInput(Array.from({ length: STREAMS }, (_, k) => (k < n ? a : 0)));

test('a clean bit: by voltage, by time or by a better line, and what one saves the other pays', () => {
  const start = { swing: 0.77, line: 0.06, time: 1 };
  no(signal, start); ok(signal, { ...start, swing: 0.92 }); ok(signal, { ...start, time: 1.5 }); no(signal, { ...start, line: 0 }); ok(signal, { swing: 0.77, line: 0, time: 1.12 });
  /* a line in the middle and nobody beside it is the plain law; half the energy needs twice the time */
  assert.ok(Math.abs(run(signal, { swing: 0.8 }).values.wrong - misread(NOISE / 0.8)) < 1e-12);
  assert.ok(Math.abs(run(signal, { swing: 1, time: 1 }).values.wrong - run(signal, { swing: Math.SQRT1_2, time: 2 }).values.wrong) < 1e-9);
});

test('a neighbour wire moves the best line off the middle, and more voltage alone does not help against it', () => {
  const start = { swing: 0.77, line: 0.06, time: 1, gap: 1.3 };
  no(signal, start); ok(signal, { ...start, gap: 4, time: 1.3 }); ok(signal, { ...start, swing: 0.85, line: 0.13, time: 2 }); ok(signal, { ...start, swing: 1.2, line: 0.19 });
  assert.ok(run(signal, { ...start, line: 0.12 }).values.wrong < run(signal, { ...start, line: 0 }).values.wrong);
  assert.ok(run(signal, { swing: 1.5, gap: 1, time: 2 }).values.wrong > run(signal, { swing: 1.5, time: 2 }).values.wrong);
});

test('a sum left to matter: more currents, stronger ones or a calmer world; and one that only trickles brings more shaking than sum', () => {
  no(sums, { noise: 0.15, ...some(5, 0.5) }); ok(sums, { noise: 0.15, ...some(6, 1) }); ok(sums, { noise: 0.15, ...all(0.8) }); ok(sums, { noise: 0.06, ...some(5, 0.5) });
  const off = c => run(sums, { noise: 0.15, ...c }).values.matter;
  assert.ok(Math.abs(off(some(4, 1)) / off(some(1, 1)) - 0.5) < 1e-9, 'four times the currents, half as far off');
  assert.ok(off(asInput([1, 1, 1, 0.05, 0, 0, 0, 0, 0])) > off(some(3, 1)));
  /* what they have in common does not cancel, however many there are */
  const shared = n => run(sums, { noise: 0.09, common: COMMON, ...some(n, 1) }).values.matter;
  assert.ok(shared(9) > 0.65 * shared(1)); ok(sums, { noise: 0.09, common: COMMON, ...all(1) }); ok(sums, { noise: 0.03, common: COMMON, ...some(5, 0.5) });
  assert.equal(run(sums, asInput(Array(STREAMS).fill(0))).passes, false);
});
