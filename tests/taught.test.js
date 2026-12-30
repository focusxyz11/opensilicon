/* A net that learns in what it is made of (engines/taught.js): shown one thing it learns it, shown two by turns it walks round and round between them. Against the two nets that were built and measured. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, runEngine } from '../engines/contract.js';
import taught, { ANSWER, KNOWS, SETTLES, STEP, TASKS, TEACHING, offBy, round, settles, shown } from '../engines/taught.js';
import { fact, figure } from '../engines/data/facts.js';

const at = input => runEngine(taught, input).values, G = k => figure('a-net-that-teaches-itself', k).value, B = k => figure('it-never-settles', k).value;
const show = (g, task, seconds, how) => { for (let i = 0; i < Math.round(seconds / STEP); i++) g = shown(g, task, how); return g; }, mean = ([a, b]) => (a ** 2 + b ** 2) / 2;

test('what comes in through the three pieces goes out through them, and the answer lies between the ends', () => {
  for (const g of [[1.1, 1.1], [3, 3.5], [5.7, 1.1], [1.1, 5.7]]) for (const { in: v } of TASKS) {
    const o = settles(g, v), [lo, hi] = [B('low'), B('high')], into = (gate, end) => B('conducts') * (gate - B('opens') - (end + o) / 2) * (end - o);
    assert.ok(o >= lo && o <= hi); assert.ok(Math.abs(into(g[0], lo) + into(g[1], hi) + (v - o) / B('third')) < 1e-12, `${g}`);
  }
});

test('shown one thing it learns it, faster than one sees, and then does not stop: the answer stays right while the pieces wander off to their ends', () => {
  const [one] = TASKS, start = [5.5, 1.5], soon = show(start, one, 0.1), late = show(start, one, 2);
  assert.ok(offBy(start)[0] > 2 * KNOWS && offBy(soon)[0] < 5 && offBy(late)[0] < 5); assert.ok(Math.hypot(late[0] - soon[0], late[1] - soon[1]) > 1, 'it was right long before, and went on');
  assert.ok(Math.max(...late) > B('widest') - 0.01, 'until a piece can open no further'); assert.ok(offBy(late)[1] > offBy(soon)[1] + 10, 'and what nobody asked for is lost');
  const fair = show(start, one, 2, { bias: 0 }), then = show(fair, one, 2, { bias: 0 }); assert.ok(offBy(fair)[0] < 1e-6 && Math.hypot(fair[0] - then[0], fair[1] - then[1]) < 1e-6, 'fair pieces would come to rest');
});

test('shown two things by turns it goes round, the same way wherever it began, and the longer the turns the more it has lost', () => {
  const turns = [0.0005, 0.002, 0.008, 0.02, 0.05, 0.1], all = turns.map(turn => at({ turn })); all.slice(1).forEach((v, i) => { assert.ok(v.first > all[i].first && v.second > all[i].second && v.walks > all[i].walks, `${turns[i]}`); });
  assert.ok(Math.abs(at({ turn: 0.004 }).walks / at({ turn: 0.002 }).walks - 2) < 0.02, 'twice as long, twice as far'); assert.ok(Math.abs(at({ turn: 1 }).walks - at({ turn: 0.6 }).walks) < 0.01, 'until it can go no further');
  assert.ok(judge(taught, { turn: 0.001 }).passes); const long = judge(taught, { turn: 0.4 }); assert.ok(!long.passes && long.values.now < KNOWS / 2 && long.values.first > 3 * KNOWS, 'it knows what came last');
  const [a, b] = [[2, 5], [5.5, 1.5]].map(from => round({ turn: 0.05, bias: 1, even: false }, from).way.at(-1)); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02, 'no chance is in it');
});

test('it is the unfairness and nothing else: fair pieces find the place where both are right, and an even pull finds it too', () => {
  for (const turn of [0.001, 0.02, 0.2, 1]) { const fair = at({ turn, bias: 0 }), even = at({ turn, even: 1 }); assert.ok(fair.first < 1 && fair.second < 1 && fair.walks < 0.05, `${turn}: ${fair.first}`); assert.ok(even.first < KNOWS / 3 && even.second < KNOWS / 3, `${turn}: ${even.first}`); }
  for (const turn of [0.001, 0.02]) assert.ok(at({ turn, bias: 0.5 }).first < at({ turn }).first && at({ turn }).first < at({ turn, bias: 2 }).first);
});

test('it walks as far as the net that was measured, and is off by as much, within a factor of two', () => {
  /* rounds of so many s, half for each thing; the error in V², as the study counts it; how far the two pieces went, in V */
  for (const [whole, error, way] of [[0.002, 4.6e-5, 0.014], [0.02, 6.8e-5, 0.133], [0.08, 3.2e-4, 0.56], [0.2, 1.6e-3, 1.91], [2, 1.86e-3, 2.23]]) {
    const turn = whole / 2, { way: steps, each } = round({ turn, bias: 1, even: false }), off = (mean(offBy(steps[each - 1])) + mean(offBy(steps.at(-1)))) / 2e6, { walks } = at({ turn });
    assert.ok(off / error < 2 && off / error > 0.5, `${whole} s: off ${off}, measured ${error}`); assert.ok(walks / way < 1.25 && walks / way > 0.75, `${whole} s: walks ${walks}, measured ${way}`);
  }
});

test('to answer takes next to nothing, to learn takes nearly all, and what was measured is told apart from what is worked out here', () => {
  assert.ok(TEACHING * G('learned') / ANSWER > 1e9 && SETTLES < STEP / 10); assert.match(fact('a-net-that-teaches-itself').detail, /^Measured/); assert.match(fact('it-never-settles').detail, /^Measured/);
  for (const o of Object.values(taught.outputs)) assert.equal(o.kind, 'modeled');
});
