/* The laws under two questions: a line of machines that build each other, and a memory that follows a road. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import line, { FIRST, GOAL, MOST, evenly } from '../engines/line.js';

const run = (e, i) => runEngine(e, i), sizes = (...n) => Object.fromEntries(n.map((x, k) => [`size${k + 2}`, x]));

test('every way out of these pictures leads to a thing that is there', () => {
  for (const q of ['build']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
    assert.ok(ways.length, `${q}: no way out of its picture`);
    for (const [, at, thing] of ways) { assert.ok(has(at), `${q}: ${at}`); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`); }
  }
});

test('a line of machines: ten times as large by a steady line, by a bold beginning or by a bold end, and by a hand from outside', () => {
  const steady = run(line, { slip: 0.06, ...evenly(1.65) }), early = run(line, { slip: 0.04, ...sizes(16, 30, 46, 64, 82) }), late = run(line, { slip: 0.035, ...sizes(12, 18, 29, 48, 82) });
  for (const [n, o] of Object.entries({ steady, early, late })) assert.ok(o.passes, `${n}: ${o.verdict}`);
  assert.ok(late.values.checking < early.values.checking && late.values.wrong > early.values.wrong, 'and what one saves in checking it has in wrong parts');
  const start = { slip: 0.06, ...evenly(2) }, helped = run(line, { ...start, mended4: 1 });
  assert.ok(!run(line, start).passes && run(line, start).values.works === 3 && helped.values.works > 3 && helped.values.mended > 0);
  /* no pull at the hands alone does it from there */
  for (let k = 0; k <= 60; k++) assert.ok(!run(line, { ...start, slip: 0.01 * 25 ** (k / 60) }).passes, `${k}`);
});

test('a larger child is a less checked one, and no machine is asked for more than a life can build', () => {
  let last = -1; for (let n = 8; n <= 18; n++) { const m = run(line, { slip: 0.05, size2: n }).made[1]; assert.ok(m.parts <= m.most + 1e-9 && m.was >= last); last = m.was; }
  for (const slip of [0.02, 0.05, 0.2]) for (const m of run(line, { slip, ...evenly(3) }).made) assert.ok(m.parts <= MOST);
  assert.equal(FIRST * GOAL, 80);
});

test('where the plan is copied, what is wrong in it stays, whoever checks the parts, until the plan is read', () => {
  const i = { slip: 0.05, copied: 1, ...evenly(1.6) }, o = run(line, i), plans = o.made.filter(m => !m.never).map(m => m.plan);
  assert.ok(run(line, { ...i, copied: 0 }).passes && !o.passes && plans.every((p, k) => !k || p > plans[k - 1]));
  /* mending a machine does not mend its child */
  const mended = run(line, { ...i, mended3: 1 }); assert.equal(mended.made[2].wrong, 0); assert.equal(mended.made[3].plan, o.made[3].plan);
  const read = run(line, { ...i, read3: 1 }); assert.equal(read.made[2].plan, 0); assert.ok(read.made[3].plan < o.made[3].plan);
  for (const way of [{ read3: 1, read5: 1 }, { read2: 1, read3: 1, read4: 1, read5: 1 }]) assert.ok(run(line, { ...i, ...way }).passes, JSON.stringify(way));
});
