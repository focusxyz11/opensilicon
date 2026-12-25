/* The law under the question whether a machine can build one more complex than itself: a line of machines that build each other. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import line, { FIRST, GOAL, MOST, evenly } from '../engines/line.js';
import { mulberry } from '../engines/copies.js';

const run = (e, i) => runEngine(e, i), grows = (...n) => Object.fromEntries(n.map((x, k) => [`grow${k + 2}`, x]));

test('every way out of these pictures leads to a thing that is there', () => {
  for (const q of ['build']) {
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
