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
const SHEETS = [[spread(36, 4), { wide: WIDE }, 30, [1.35, 0.12]], [spread(40, 35), { wide: WIDE, after: 1 }, 14, [4.05, 0.37]], [rows(9, 4, 34), { wide: WIDE }, 29, [2.55, 0.12]], [spread(28, 37, SLIM), { wide: SLIM }, 24, [1.35, 0.37]], [spread(30, 44, SLIM), { wide: SLIM, after: 1 }, 5, [1.05, 0.37]], [rows(6, 5, 29, SLIM), { wide: SLIM }, 2, [1.05, 0.12]]];

test('every visit: not by pulling alone, but with one pin set as a trap, or with some pins off the sheet', () => {
  for (const [P, i, k, to] of SHEETS) {
    for (let t = 1; t <= MOST; t = Math.ceil(t * 1.2)) assert.ok(!run(P, { ...i, tries: t }).passes, `${t} tries are enough`);
    const trap = [...P]; trap[k] = to; assert.ok(run(trap, i).passes);
    let fewer = 0; for (let from = 0; from < P.length; from++) { const Q = P.map((p, j) => ((j - from + P.length) % P.length < 12 ? [-0.5, 0.5] : p)); if (run(Q, i).passes) fewer++; } assert.ok(fewer / P.length > 0.15, `a dozen pins away help in ${fewer} of ${P.length}`);
  }
});

test('where trying begins from nothing, the idea is beaten by more tries than are paid for, and trying that begins from the idea can get stuck', () => {
  for (const n of [0, 2, 3, 5]) assert.ok(run(SHEETS[n][0], { ...SHEETS[n][1], tries: MOST }).values.wire <= GOAL, `${n}`);
  const [P, i] = SHEETS[1], one = run(P, { ...i, tries: 1 }); assert.equal(one.values.wire, 1); assert.deepEqual(one.found, one.idea);
  assert.equal(run(P, { ...i, tries: MOST }).values.wire, run(P, i).values.wire);
});

test('a pin in the hand stretches both wires and changes neither, and let go it is joined anew; beside the sheet it is not joined', () => {
  const [P, i] = SHEETS[0], before = run(P, i), Q = [...P]; Q[7] = [2.2, 0.5];
  const held = run(Q, { ...i, loose: 7, wasX: P[7][0], wasY: P[7][1] }), after = run(Q, i);
  assert.deepEqual([held.idea, held.found], [before.idea, before.found]); assert.notEqual(held.values.wire, before.values.wire); assert.notDeepEqual(after.found, before.found);
  Q[7] = [-0.4, 0.5]; const off = run(Q, i); assert.ok(off.values.pins === 35 && !off.idea.includes(7) && !off.found.includes(7));
  for (const n of [0, 1, 2]) assert.equal(run(P.slice(0, n), i).passes, false);
});

test('pulling the wire asks for as many tries as it takes, and no wire is shorter than the shortest that was found', () => {
  const [P, i] = SHEETS[0], o = run(P, i);
  for (const short of [2, 1.5, 1.2, 1, 0.9]) { const t = o.triesFor(short); assert.ok(run(P, { ...i, tries: t }).values.wire <= short && (t === 1 || run(P, { ...i, tries: t - 1 }).values.wire > short)); }
  assert.equal(run(P, { ...i, tries: o.triesFor(0) }).values.wire, run(P, { ...i, tries: MOST }).values.wire);
});

test('the ways out of its picture lead to what is there', () => {
  const ways = [...readFileSync(new URL('../questions/compute.js', import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
  assert.equal(ways.length, 2);
  for (const [, at, thing] of ways) assert.ok(has(at) && (!thing || thingsAt(find(at).address).includes(thing)), `${at}.${thing}`);
});
