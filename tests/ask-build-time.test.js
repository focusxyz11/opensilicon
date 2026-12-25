/* The laws under two questions: a line of machines that build each other, and a memory that follows a road. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import line, { FIRST, GOAL, MOST, evenly } from '../engines/line.js';
import { mulberry } from '../engines/copies.js';
import road, { LATE, LONG, LOOKS, TEAR, roadOf, spread } from '../engines/road.js';

const run = (e, i) => runEngine(e, i), grows = (...n) => Object.fromEntries(n.map((x, k) => [`grow${k + 2}`, x]));

test('every way out of these pictures leads to a thing that is there', () => {
  for (const q of ['build', 'time']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
    assert.ok(ways.length, `${q}: no way out of its picture`);
    for (const [, at, thing] of ways) { assert.ok(has(at), `${q}: ${at}`); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`); }
  }
});

/* the two visits as they open (questions/build.js) */
const PLANS = Array.from({ length: 31 }, (_, z) => Object.fromEntries([2, 3, 4, 5, 6].filter((_, k) => (z + 1) >> k & 1).map(k => [`read${k}`, 1])));   // every way to click on plans
const STARTS = [{ slip: 0.12, ...evenly(2.28), grow2: 1.7 }, { slip: 0.08, copied: 1, ...evenly(1.65) }];

test('the winning ground is wide: three rough moves the right way win more often than one time in three, on both visits, and one hardly ever', () => {
  /* whoever plays sees what is broken, and makes it or one before it smaller, takes steadier hands, or checks a plan; once all work, one is made larger. How far, and which, is left to chance */
  const chance = mulberry(5), U = (a, b) => a + (b - a) * chance(), N = 600;
  const won = STARTS.map(start => { const wins = [0, 0, 0]; for (let j = 0; j < N; j++) { const i = { ...start }; let o = run(line, i); for (let move = 0; move < 3; move++) {
    const b = o.made.findIndex(m => m.works === false), at = k => o.made[k - 1].parts / o.made[k - 2].parts, what = chance(), plans = i.copied && b >= 0 ? [2, 3, 4, 5, 6].filter(k => k <= b + 1 && !i[`read${k}`]) : [];
    if (b < 0) { const k = 2 + Math.floor(chance() * 5); i[`grow${k}`] = Math.min(3, at(k) * U(1.1, 1.6)); }
    else if (plans.length && what < 0.4) i[`read${plans[Math.floor(chance() * plans.length)]}`] = 1;
    else if (what < (i.copied ? 0.6 : 0.35)) i.slip = Math.max(0.01, i.slip * U(0.35, 0.85));
    else { const k = chance() < 0.65 ? b + 1 : 2 + Math.floor(chance() * b); i[`grow${k}`] = Math.max(0.4, at(k) * U(0.5, 0.9)); }
    o = run(line, i); if (o.passes) { for (let z = move; z < 3; z++) wins[z]++; break; }
  } } return wins.map(w => w / N); });
  assert.ok(won[0][0] < 0.02 && won[0][2] > 1 / 3, `first visit: ${won[0]}`);
  assert.ok(won[1][0] < 0.02 && won[1][2] > 1 / 3, `second visit: ${won[1]}`);
});

test('a line of machines: five times as large by a steady line, by a bold beginning or by a bold end, and never by one pull or one click', () => {
  const steady = run(line, { slip: 0.06, ...evenly(1.65) }), early = run(line, { slip: 0.04, ...grows(1.8, 1.5, 1.3, 1.25, 1.2) }), late = run(line, { slip: 0.035, ...grows(1.3, 1.35, 1.4, 1.4, 1.55) });
  for (const [n, o] of Object.entries({ steady, early, late })) assert.ok(o.passes, `${n}: ${o.verdict}`);
  assert.ok(late.values.checking < early.values.checking && late.values.wrong > early.values.wrong, 'and what one saves in checking it has in wrong parts');
  for (const start of STARTS) {
    assert.ok(!run(line, start).passes);
    for (let k = 0; k <= 60; k++) assert.ok(!run(line, { ...start, slip: 0.01 * 25 ** (k / 60) }).passes, `hands ${k}`);
    for (let n = 2; n <= 6; n++) { for (let r = 0.4; r <= 3; r += 0.05) assert.ok(!run(line, { ...start, [`grow${n}`]: r }).passes, `${n}: ${r}`); for (const click of ['mended', 'read']) assert.ok(!run(line, { ...start, [click + n]: 1 }).passes, click + n); }
  }
  /* one that is mended goes on building, and the line did not do it; and mending changes no size */
  const [start] = STARTS, helped = run(line, { ...start, mended3: 1 });
  assert.ok(helped.values.works > run(line, start).values.works && helped.values.mended > 0 && !run(line, { slip: 0.06, ...evenly(1.65), mended3: 1 }).passes);
  assert.equal(helped.made[2].parts, run(line, start).made[2].parts);
});

test('near a good setting each hand has room: twenty pixels and more, on a bar two hundred long at the last and shorter before', () => {
  for (const i of [{ slip: 0.07, ...evenly(1.5) }, { slip: 0.07, copied: 1, read3: 1, ...evenly(1.5) }]) {
    assert.ok(run(line, i).passes);
    [4.6, 4.3, 6.4, 9.6, 10].forEach((long, k) => { const to = g => run(line, { ...i, [`grow${k + 2}`]: g }).passes, most = run(line, i).made[k + 1].most / run(line, i).made[k].parts; let lo = i.grow2, hi = lo; while (lo > 0.5 && to(lo - 0.01)) lo -= 0.01; while (hi < most && to(hi + 0.01)) hi += 0.01; assert.ok((Math.min(hi, most) - lo) / most * long * 20 >= 20, `machine ${k + 1}: ${lo} to ${hi}`); });
  }
});

test('a larger child is a less checked one; a life is spent once, and nobody builds past its end; all keep their size against their maker', () => {
  let last = -1; for (let r = 1; r <= 2.4; r += 0.1) { const [by, m] = run(line, { slip: 0.05, grow2: r }).made; assert.ok(m.parts <= m.most + 1e-9 && m.was >= last - 1e-12 && by.builds <= 1 + 1e-9); last = m.was; }
  for (const slip of [0.01, 0.02, 0.05, 0.2]) for (const g of [1, 1.6, 3]) for (const copied of [0, 1]) { const o = run(line, { slip, copied, read2: 1, read3: 1, ...evenly(g) }); assert.ok(o.values.checking >= 0); for (const m of o.made) { assert.ok(m.parts <= MOST); if (m.builds) assert.ok(m.builds + m.reads <= 1 + 1e-9); } }
  const a = run(line, { slip: 0.05, ...evenly(1.4) }).made, b = run(line, { slip: 0.05, ...evenly(1.4), grow2: 1.6 }).made;
  for (let k = 2; k < 6; k++) assert.ok(b[k].parts > a[k].parts && Math.abs(b[k].parts / b[k - 1].parts - 1.4) < 1e-9);
  assert.equal(FIRST * GOAL, 40);
});

test('where the plan is copied, what is wrong in it stays, whoever checks the parts, until the plan is read', () => {
  const i = { slip: 0.05, copied: 1, ...evenly(1.6) }, o = run(line, i), plans = o.made.filter(m => !m.never).map(m => m.plan);
  assert.ok(run(line, { ...i, copied: 0 }).passes && !o.passes && plans.every((p, k) => !k || p > plans[k - 1]));
  /* checking plans takes life, and clicks alone never win; one plan and a calmer line do */
  for (const plans of PLANS) assert.ok(!run(line, { ...STARTS[1], ...plans }).passes, JSON.stringify(plans));
  assert.ok(run(line, { ...i, slip: 0.07, ...evenly(1.5), read3: 1 }).passes && run(line, { ...i, slip: 0.07, ...evenly(1.5), read2: 1 }).passes && !run(line, { ...i, slip: 0.07, ...evenly(1.5) }).passes);
  /* mending a machine does not mend its child */
  const mended = run(line, { ...i, mended3: 1 }); assert.equal(mended.made[2].wrong, 0); assert.equal(mended.made[3].plan, o.made[3].plan);
  const read = run(line, { ...i, read3: 1 }); assert.equal(read.made[2].plan, 0); assert.ok(read.made[3].plan < o.made[3].plan);
});

/* the three worlds the question opens with, as they lie on a wide page (high) and on a phone (1.1) */
const WORLDS = [{ xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -20, 20, -17], high: 1.5 }, { xs: [64, 126, 186, 240, 310, 366], ys: [20, -19, 17, -17, 12, -18], high: 1.25, more: { torn: 1 } }, { xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -14, 14, -17], high: 1.3, more: { slow: 46, trust: 0.5 } }];
const world = (w, high) => ({ ...Object.fromEntries(WORLDS[w].xs.flatMap((x, k) => [[`x${k + 1}`, x], [`y${k + 1}`, WORLDS[w].ys[k] * high]])), ...WORLDS[w].more });

test('a road that turns: no one pull keeps it, nor the shortest tail with the smallest circle; tail, circle and bends pull against each other', () => {
  for (const w of [0, 1, 2]) for (const high of [1.1, WORLDS[w].high]) {
    const start = { memory: 60 ** (w === 2 ? 0.562 : 0.8), looks: 2, ...world(w, high) }, wins = i => run(road, { ...start, ...i }).passes;
    for (let m = 1; m <= 60; m += 1) assert.ok(!wins({ memory: m }), `world ${w}, ${high}: memory ${m} is enough`);
    for (let n = 1; n <= LOOKS; n++) assert.ok(!wins({ looks: n }), `world ${w}, ${high}: ${n} looks are enough`);
    if (w === 2) for (let trust = 0; trust <= 2; trust += 0.05) assert.ok(!wins({ trust }), `standing at ${trust} is enough`);
    assert.ok(!wins({ memory: 1, looks: LOOKS }) && !wins({ memory: 3, looks: LOOKS }));
  }
  /* few looks and a calmer road, or more looks and a shorter memory on a wild one */
  assert.ok(run(road, { ...world(0, 1.5), memory: 8, looks: 5 }).passes && !run(road, { ...world(0, 1.5), memory: 8, looks: 3 }).passes && !run(road, { ...world(0, 1.5), memory: 10, looks: 9 }).passes);
  assert.ok(run(road, { ...world(0, 0.8), memory: 11, looks: 3 }).passes);
  assert.ok(run(road, { ...world(1, 0.8), memory: 8, looks: 6 }).passes && run(road, { ...world(1, 0.7), memory: 9, looks: 7 }).passes);
  /* with two memories: stand at the quick one, or a little past it */
  assert.ok(run(road, { ...world(2, 1.3), memory: 10, trust: 1, looks: 5 }).passes && run(road, { ...world(2, 1.3), memory: 10, trust: 1.05, looks: 4 }).passes);
  assert.ok(!run(road, { ...world(0, 0.5), memory: 10, looks: 6 }).passes, 'a road that hardly turns does not count');
});

test('a road: a step is a step wherever it bends, a torn one goes on elsewhere, and more looks are off by less, and later', () => {
  for (const torn of [0, 1]) {
    const { xs, ys } = WORLDS[torn], { pts, tear } = roadOf(xs, ys, torn), far = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
    far.forEach((d, k) => { if (k + 1 !== tear) assert.ok(d > 0.9 && d < 1.001, `${k}: ${d}`); });
    if (torn) assert.ok(far[tear - 1] > TEAR - 1 && far[tear - 1] < TEAR + 1); else assert.equal(tear, null);
    xs.forEach((x, k) => assert.ok(pts.some(p => Math.hypot(p[0] - x, p[1] - ys[k]) < 0.8), `bend ${k + 1} lies where it was put`));
  }
  assert.ok(Math.abs(spread(4) - spread(1) / 2) < 1e-12 && LONG > 1);
  /* what it sees lies nearer to the road with more looks, and farther behind */
  const behind = looks => { const o = run(road, { ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(k => [`y${k}`, 0])), looks }), d = o.seen.map((p, k) => p[0] - o.road[k][0]), mean = d.reduce((a, b) => a + b, 0) / d.length; return [-mean, Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length)]; };
  const [late1, off1] = behind(1), [late9, off9] = behind(9); assert.ok(late9 - late1 > 3.5 * LATE && Math.abs(off1 / off9 - 3) < 0.05);
  /* two memories: at the quick one it is as if there were no other */
  const two = (trust, slow = 46) => run(road, { ...world(2, 1.1), memory: 13, slow, trust, looks: 4 }).values.lost;
  assert.equal(two(1), two(1, 60)); assert.ok(two(1.05) < two(1) && two(1) < two(0) && two(2) > two(1.2));
});

test('a calmer road is never harder to keep: of the same looks and the same memory, less of it is lost, or as good as', () => {
  const chance = mulberry(11);
  for (const w of [0, 1]) for (let j = 0; j < 60; j++) {
    const at = WORLDS[w].ys.map(y => y * (0.7 + 0.7 * chance())), k = Math.floor(chance() * 6), i = { ...WORLDS[w].more, memory: 6 + 5 * chance(), looks: 4 + Math.floor(4 * chance()), ...Object.fromEntries(WORLDS[w].xs.map((x, n) => [`x${n + 1}`, x])) }, lost = ys => run(road, { ...i, ...Object.fromEntries(ys.map((y, n) => [`y${n + 1}`, y])) }).values.lost;
    assert.ok(lost(at.with(k, at[k] * 0.6)) < lost(at) + 0.004, `world ${w}, bend ${k + 1}`);
  }
});

test('what is still wrong is said by the engine: a long memory cuts the bends, a short one trembles, and long looking is late', () => {
  const why = (memory, looks) => run(road, { ...world(0, 1.5), memory, looks }).why;
  assert.deepEqual([why(20, 3), why(4, 2), why(4, 9)], ['cuts', 'shakes', 'late']);
});
