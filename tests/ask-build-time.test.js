/* The laws under two questions: a line of machines that build each other, and a memory that follows a road. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import line, { FIRST, GOAL, MOST, evenly } from '../engines/line.js';
import road, { HALF, LONG, SPAN, TEAR, roadOf, spread } from '../engines/road.js';

const run = (e, i) => runEngine(e, i), sizes = (...n) => Object.fromEntries(n.map((x, k) => [`size${k + 2}`, x]));

test('every way out of these pictures leads to a thing that is there', () => {
  for (const q of ['build', 'time']) {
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

/* the three worlds the question opens with, as they lie on a tall page (high: 1.4) and a low one (1) */
const WORLDS = [[[62, 120, 178, 244, 304, 364], [19, -18, 21, -20, 20, -17], {}], [[54, 114, 176, 236, 306, 366], [21, -22, 19, -22, 22, -21], { torn: 1 }], [[58, 124, 180, 238, 300, 360], [-19, 20, -18, 21, -20, 18], { slow: 46, trust: 0.5 }]];
const world = (w, high) => ({ ...Object.fromEntries(WORLDS[w][0].flatMap((x, k) => [[`x${k + 1}`, x], [`y${k + 1}`, WORLDS[w][1][k] * high]])), ...WORLDS[w][2] });

test('a road that turns: kept by a shorter memory with clearer eyes, or with fewer looks in a calmer world, and by no one pull', () => {
  for (const w of [0, 1, 2]) for (const high of [1, 1.4]) {
    const start = { memory: 60 ** (w === 2 ? 0.63 : 0.8), looks: 2, ...world(w, high) }, wins = i => run(road, { ...start, ...i }).passes;
    for (let m = 1; m <= 60; m += w === 2 ? 5 : 1) assert.ok(!wins({ memory: m }), `world ${w}, ${high}: memory ${m} is enough`);
    for (let n = 1; n <= 36; n += 2) assert.ok(!wins({ looks: n }), `world ${w}, ${high}: ${n} looks are enough`);
  }
  assert.ok(run(road, { ...world(0, 1.4), memory: 9, looks: 6 }).passes && !run(road, { ...world(0, 1.4), memory: 9, looks: 3 }).passes && run(road, { ...world(0, 1), memory: 11, looks: 3 }).passes);
  assert.ok(run(road, { ...world(1, 1.4), memory: 6, looks: 9 }).passes && run(road, { ...world(1, 1), memory: 8.5, looks: 5 }).passes);
  assert.ok(run(road, { ...world(2, 1.4), memory: 8, trust: 1, looks: 6 }).passes && run(road, { ...world(2, 1), memory: 13, slow: 20, trust: 1.7, looks: 5 }).passes);
  assert.ok(!run(road, { ...world(0, 0.5), memory: 8, looks: 16 }).passes, 'a road that hardly turns does not count');
});

test('a road: a step is a step wherever it bends, a torn one goes on elsewhere, and more looks miss by less', () => {
  for (const torn of [0, 1]) {
    const { pts, tear } = roadOf(...WORLDS[torn].slice(0, 2), torn), far = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
    far.forEach((d, k) => { if (k + 1 !== tear) assert.ok(d > 0.9 && d < 1.001, `${k}: ${d}`); });
    if (torn) assert.ok(far[tear - 1] > TEAR - 1 && far[tear - 1] < TEAR + 1); else assert.equal(tear, null);
    WORLDS[torn][0].forEach((x, k) => assert.ok(pts.some(p => Math.hypot(p[0] - x, p[1] - WORLDS[torn][1][k]) < 0.8), `bend ${k + 1} lies where it was put`));
  }
  assert.ok(Math.abs(spread(4) - spread(1) / 2) < 1e-12 && LONG > 1 && HALF < spread(1) && SPAN > 0);
  /* two memories: at the quick one it is as if there were no other, and a little past it may be better still, for that is where things are going */
  const two = (trust, slow = 36) => run(road, { ...world(2, 1), memory: 13, slow, trust, looks: 3 }).values.lost;
  assert.equal(two(1), two(1, 60)); assert.ok(two(1.2) < two(1) && two(1) < two(0) && two(2) > two(1.2));
});
