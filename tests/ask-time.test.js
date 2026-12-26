/* The law under the question of time: a memory that follows a road. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import { mulberry } from '../engines/copies.js';
import road, { LATE, LONG, LOOKS, TEAR, roadOf, spread } from '../engines/road.js';

const run = (e, i) => runEngine(e, i);

test('every way out of these pictures leads to a thing that is there', () => {
  for (const q of ['time']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
    assert.ok(ways.length, `${q}: no way out of its picture`);
    for (const [, at, thing] of ways) { assert.ok(has(at), `${q}: ${at}`); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`); }
  }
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
  assert.equal(run(road, { ...world(2, 1.3), memory: 13, trust: 1.8, looks: 4 }).why, 'wide', 'who goes far past the quick memory swings out');
});

test('the reply is true: a little of what it says is missing makes less of it lost', () => {
  for (const w of [0, 1, 2]) for (const memory of [4, 8, 12, 20, 40]) for (const looks of [1, 2, 3, 6, 9]) {
    const i = { ...world(w, WORLDS[w].high), memory, looks }, o = run(road, i), lost = more => run(road, { ...i, ...more }).values.lost, trust = i.trust ?? 1;
    if (o.values.lost <= 0.05) continue;
    const ways = { cuts: [{ memory: memory * 0.8 }, { trust: Math.min(2, trust + 0.2) }], shakes: [{ looks: Math.min(LOOKS, looks + 1) }, { memory: Math.min(60, memory * 1.25) }], wide: [{ trust: Math.max(0, trust - 0.2) }], late: [{ looks: Math.max(1, looks - 1) }] }[o.why];
    assert.ok(ways.some(way => lost(way) < o.values.lost + 1e-9), `world ${w}, ${memory} steps, ${looks} looks: ${o.why}`);
  }
  assert.equal(run(road, { ...world(0, 1.5), memory: 8, looks: 2 }).why, 'shakes', 'where only more looks are missing it does not speak of anything else');
});
