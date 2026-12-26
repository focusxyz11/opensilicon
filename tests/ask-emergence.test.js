/* Light from shore to shore: what the parts do together comes suddenly, is judged by taking every one of them out, and can
   be had, on few links, by the right number and reach, or by a hand that sees the whole. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import across, { EACH, LEAST, LONG, MOST, NEAR, SHORT, asInput, scattered } from '../engines/across.js';

const run = i => runEngine(across, i), steps = (a, b) => Array.from({ length: Math.round((b - a) / 0.005) + 1 }, (_, k) => a + 0.005 * k);
/* the visits of the picture (questions/emergence.js): the strait, how many parts at first and at most, their reach at first and at most, the fields */
const VISITS = [[1, LONG, 50, 80, 0.095, 0.196, [542, 761]], [2, 1.8, 24, 48, 0.12, 0.25, [843, 417]], [1, SHORT, 20, 40, 0.085, 0.188, [437, 333]], [2, SHORT, 14, 28, 0.12, 0.25, [263, 418]]];

test('every visit: no single pull wins, both together win here and there, and with one part set by hand it can be won', () => {
  for (const [need, wide, few, most, near, far, fields] of VISITS) for (const field of fields) {
    const i = { field, need, across: wide, parts: few, reach: near }, at = steps(near, far).map(reach => ({ ...i, reach })), name = `${field}, ${need}`;
    assert.ok(!steps(NEAR, far).some(reach => run({ ...i, reach }).passes), `${name}: the reach alone is enough`);
    for (let parts = LEAST; parts <= most; parts++) assert.ok(!run({ ...i, parts }).passes, `${name}: ${parts} parts are enough`);
    let all = 0, won = 0; for (let parts = few; parts <= most; parts++) for (const { reach } of at) { all++; if (run({ ...i, parts, reach }).passes) won++; }
    assert.ok(won / all > 0.14 && won / all < 0.45, `${name}: ${won} of ${all}`);
    /* and it is no needle's eye: for more than half of all numbers of parts the ring can be pulled some way, 0.02 of the height, and it still holds */
    let wide_ = 0, rows = 0; for (let parts = few + 1; parts <= most; parts++) { rows++; let run_ = 0, best = 0; for (const { reach } of at) { run_ = run({ ...i, parts, reach }).passes ? run_ + 1 : 0; best = Math.max(best, run_); } if (best >= 5) wide_++; }
    assert.ok(wide_ / rows > 0.5, `${name}: ${wide_} of ${rows} numbers of parts leave room`);
    /* the reach brings it across within the links there are, and one part more in the right place holds it */
    const over = at.map(a => [a, run(a)]).filter(([, o]) => o.arrives && o.values.each <= EACH).sort((a, b) => a[1].values.weak - b[1].values.weak)[0];
    assert.ok(over && over[1].values.weak <= 2, name);
    let places = 0, tried = 0; for (let k = 0; k < few; k++) for (let x = 0.08; x < wide; x += wide / 14) for (const y of [0.12, 0.37, 0.62, 0.87]) { tried++; if (run({ ...over[0], ...asInput({ [k]: [x, y] }) }).passes) places++; }
    assert.ok(places / tried > 0.03, `${name}: ${places} of ${tried}`);
  }
});

test('a plan needs less reach than chance, and where a part needs two, a file does not carry', () => {
  const plan = Object.fromEntries(Array.from({ length: 34 }, (_, k) => [k, [0.08 + 0.177 * (k % 17), k < 17 ? 0.25 : 0.75]]));
  assert.ok(run({ field: 542, parts: 50, reach: 0.095, ...asInput(plan) }).passes);
  assert.ok(!run({ field: 542, need: 2, parts: 50, reach: 0.095, ...asInput(plan) }).passes);
  const dear = run({ field: 542, parts: MOST, reach: 0.2 }); assert.ok(dear.arrives && !dear.weak.length && dear.values.each > EACH && !dear.passes, 'what holds may cost too much');
});

test('it comes suddenly: from hardly any lit to nearly all within a small pull, and more reach never puts a part out', () => {
  let sudden = 0;
  for (let field = 0; field < 40; field++) { let last = 0, jump = 0; for (const r of steps(NEAR, 0.2)) { const { lit } = run({ field, parts: MOST, reach: r }).values; assert.ok(lit >= last); jump = Math.max(jump, lit - last); last = lit; } if (jump >= MOST / 4) sudden++; }
  assert.ok(sudden > 30, `${sudden} of 40 fields light a quarter of all their parts in one small step`);
});

test('red are the parts whose loss puts the far shore out, and no other', () => {
  const i = { field: 843, need: 2, across: 1.8, parts: 24 }, reach = steps(0.12, 0.25).find(r => run({ ...i, reach: r }).weak.length), o = run({ ...i, reach });
  /* a part put into the corner by the left shore, where it touches nothing that leads on, is as good as gone from the middle */
  const away = k => run({ ...i, reach, ...asInput({ [k]: [0, 0] }) });
  assert.ok(o.arrives && !o.passes); for (const k of o.weak) if (o.at[k][0] > 0.9) assert.ok(!away(k).arrives, `${k}`);
  assert.deepEqual(scattered(1.8, 843).slice(0, 24), o.at, 'more parts never move those that are there');
});

test('the ways out of its picture lead to what is there', () => {
  const ways = [...readFileSync(new URL('../questions/emergence.js', import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
  assert.equal(ways.length, 2);
  for (const [, at, thing] of ways) assert.ok(has(at) && (!thing || thingsAt(find(at).address).includes(thing)), `${at}.${thing}`);
});
