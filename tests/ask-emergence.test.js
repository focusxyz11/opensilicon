/* Light from shore to shore: what the parts do together comes suddenly, is judged by taking every one of them out, and can
   be had by more parts, by a longer reach, or by a hand that sees the whole. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import across, { FAR, LEAST, LONG, MOST, NEAR, SHORT, asInput, scattered } from '../engines/across.js';

const run = i => runEngine(across, i), WIDE = [[113, 1], [9, 2], [126, 1], [10, 2]], NARROW = [[4, 1], [150, 2], [179, 1], [94, 2]];   // the fields of the picture (questions/emergence.js)

test('every field of the picture: no single pull brings the light across for good, and both together do', () => {
  for (const [fields, wide, parts, reach, all] of [[WIDE, LONG, 50, 0.095, MOST], [NARROW, SHORT, 20, 0.085, 40]]) for (const [field, need] of fields) {
    const i = { field, need, across: wide, parts, reach };
    for (let r = NEAR; r <= FAR; r += 0.005) assert.ok(!run({ ...i, reach: r }).passes, `${field}: reach ${r} is enough`);
    for (let n = LEAST; n <= all; n++) assert.ok(!run({ ...i, parts: n }).passes, `${field}: ${n} parts are enough`);
    assert.ok(run({ ...i, reach: FAR }).arrives, `${field}: the reach alone brings it across, and it hangs on a few`);
    assert.ok(run({ ...i, reach: 0.19, parts: Math.round(all * 0.8) }).passes, `${field}`);
  }
});

test('one part set by hand can be enough, and a plan needs less reach than chance', () => {
  const i = { field: 113, parts: 50, reach: FAR }, before = run(i);
  assert.equal(before.weak.length, 1);
  const [x, y] = before.at[before.weak[0]], after = [...Array(50).keys()].filter(k => k !== before.weak[0] && run({ ...i, ...asInput({ [k]: [x, y + 0.2] }) }).passes);
  assert.ok(after.length > 25, `${after.length} of the others could be the one`);
  /* by plan alone, with the short reach chance fails with: two files of parts from shore to shore */
  const plan = Object.fromEntries(Array.from({ length: 34 }, (_, k) => [k, [0.08 + 0.177 * (k % 17), k < 17 ? 0.25 : 0.75]]));
  assert.ok(run({ field: 113, parts: 50, reach: 0.095, ...asInput(plan) }).passes);
  assert.ok(!run({ field: 113, need: 2, parts: 50, reach: 0.095, ...asInput(plan) }).passes, 'where a part needs two, a file does not carry');
});

test('it comes suddenly: from hardly any lit to nearly all within a small pull, and more reach never puts a part out', () => {
  let sudden = 0;
  for (let field = 0; field < 40; field++) { let last = 0, jump = 0; for (let r = NEAR; r <= FAR; r += 0.005) { const { lit } = run({ field, parts: MOST, reach: r }).values; assert.ok(lit >= last); jump = Math.max(jump, lit - last); last = lit; } if (jump >= MOST / 4) sudden++; }
  assert.ok(sudden > 30, `${sudden} of 40 fields light a quarter of all their parts in one small step`);
});

test('a part it hangs on is one whose loss puts the far shore out, and no other is', () => {
  const o = run({ field: 9, need: 2, reach: FAR }), away = k => run({ field: 9, need: 2, reach: FAR, parts: 50, ...asInput({ [k]: [0.0001, 0] }) });
  assert.equal(o.weak.length, 5); assert.ok(o.arrives && !o.passes);
  /* put where it can only touch the left shore, it is as good as gone from the middle */
  for (const k of o.weak) if (o.at[k][0] > 1) assert.ok(!away(k).arrives, `${k}`);
  assert.deepEqual(scattered(LONG, 9).slice(0, 50), o.at, 'more parts never move those that are there');
});

test('the ways out of its picture lead to what is there', () => {
  const ways = [...readFileSync(new URL('../questions/emergence.js', import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
  assert.equal(ways.length, 2);
  for (const [, at, thing] of ways) assert.ok(has(at) && (!thing || thingsAt(find(at).address).includes(thing)), `${at}.${thing}`);
});
