/* Blind trying against an idea, on pins that a hand can move: by pulling alone it is not beaten by a tenth in the tries that
   are paid for, on no visit; and it is with one pin put in the way of the idea, or with fewer pins. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import tries, { GOAL, MOST, PAID, SLIM, WIDE, asInput, rows, spread } from '../engines/tries.js';

const run = (P, i = {}) => runEngine(tries, { tries: PAID, ...i, ...asInput(P) });
/* the sheets of the picture (questions/compute.js), and for each one pin that a hand can move, and where to */
const SHEETS = [[spread(34, 57), { wide: WIDE }, 15, [3.95, 0.5]], [spread(38, 0), { wide: WIDE, after: 1 }, 5, [0.12, 0.5]], [rows(9, 4, 40), { wide: WIDE }, 10, [3.57, 0.9]], [spread(28, 22, SLIM), { wide: SLIM }, 17, [1.37, 0.1]], [spread(30, 32, SLIM), { wide: SLIM, after: 1 }, 26, [0.37, 0.9]], [rows(6, 5, 29, SLIM), { wide: SLIM }, 8, [0.74, 0.5]]];

test('every visit: not by pulling alone, but with one pin set as a trap, or with some pins off the sheet', () => {
  for (const [P, i, k, to] of SHEETS) {
    for (let t = 1; t <= MOST; t = Math.ceil(t * 1.5)) assert.ok(!run(P, { ...i, tries: t }).passes, `${t} tries are enough`);
    const trap = [...P]; trap[k] = to; assert.ok(run(trap, i).passes);
    let fewer = 0; for (let from = 0; from < P.length; from++) { const Q = P.map((p, j) => ((j - from + P.length) % P.length < 12 ? [-0.5, 0.5] : p)); if (run(Q, i).passes) fewer++; } assert.ok(fewer / P.length > 0.15, `a dozen pins away help in ${fewer} of ${P.length}`);
  }
});

test('where trying begins from nothing, the idea is beaten by more tries than are paid for; where it begins from the idea, it never gets longer', () => {
  for (const n of [0, 2, 3, 5]) assert.ok(run(SHEETS[n][0], { ...SHEETS[n][1], tries: MOST }).values.wire <= GOAL + 0.03, `${n}`);
  const [P, i] = SHEETS[1], one = run(P, { ...i, tries: 1 }); assert.equal(one.values.wire, 1); assert.deepEqual(one.found, one.idea); assert.ok(run(P, i).values.wire < 1);
});

test('it is not a throw of dice: nearly the same pins, nearly the same length; and with pins taken away, trying does better by and by', () => {
  for (const [P, i] of SHEETS) { let last = null; for (let k = 0; k < 12; k++) { const Q = [...P]; Q[7] = [P[7][0] + k * 0.004, P[7][1]]; const l = run(Q, i).long.paid; if (last) assert.ok(Math.abs(l / last - 1) < 0.07, `${l} after ${last}`); last = l; } }
  const [P, i] = SHEETS[0], mean = less => { let sum = 0; for (let from = 0; from < 17; from++) sum += run(P.filter((_, j) => (j - 2 * from + 34) % 34 >= less), i).values.wire; return sum / 17; };
  assert.ok(mean(4) < mean(0) && mean(12) < mean(4), `${mean(0)}, ${mean(4)}, ${mean(12)}`);
});

test('while a pin is in the hand the idea answers and the wire that was found stretches; let go, that is found anew; beside the sheet a pin is not joined', () => {
  const [P, i] = SHEETS[0], n = P.length, before = run(P, i), Q = [...P]; Q[7] = [2.2, 0.5];
  const held = run(Q, { ...i, loose: 7, wasX: P[7][0], wasY: P[7][1] }), after = run(Q, i);
  assert.deepEqual(held.idea, after.idea); assert.deepEqual(held.found, before.found); assert.notDeepEqual(after.found, before.found); assert.equal(held.values.wire, after.values.wire);
  Q[7] = [-0.4, 0.5]; const off = run(Q, i); assert.ok(off.values.pins === n - 1 && !off.idea.includes(7) && !off.found.includes(7));
  for (const n of [0, 1, 2]) assert.equal(run(P.slice(0, n), i).passes, false);
});

test('pulling the wire asks for as many tries as it takes, and no wire is shorter than the shortest that was found', () => {
  const [P, i] = SHEETS[0], o = run(P, i), one = o.long.idea;
  for (const short of [2, 1.5, 1.2, 1, 0.9]) { const t = o.triesFor(short * one); assert.ok(run(P, { ...i, tries: t }).values.wire <= short + 1e-9 && (t === 1 || run(P, { ...i, tries: t - 1 }).values.wire > short)); }
  assert.equal(run(P, { ...i, tries: o.triesFor(0) }).values.wire, run(P, { ...i, tries: MOST }).values.wire);
});

test('the ways out of its picture lead to what is there', () => {
  const ways = [...readFileSync(new URL('../questions/compute.js', import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
  assert.equal(ways.length, 2);
  for (const [, at, thing] of ways) assert.ok(has(at) && (!thing || thingsAt(find(at).address).includes(thing)), `${at}.${thing}`);
});
