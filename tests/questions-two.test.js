import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import exhaust, { ASKED, MACHINES, faultOf } from '../engines/exhaust.js';
import rule, { CELLS, SHOWN } from '../engines/rule.js';
import nature from '../questions/nature.js';

test('an adder can be tried whole, by a great many machines, or in pieces, whose joins are taken on trust', () => {
  const run = i => runEngine(exhaust, i);
  assert.ok(!run({ bits: ASKED }).passes && !run({ bits: ASKED, machines: 200000 }).passes && !run({ bits: ASKED - 1, first: 16 }).passes);
  const whole = run({ bits: ASKED, machines: 213504 }), cut = run({ bits: ASKED, first: 16 }), wide = run({ bits: 64, first: 16, second: 32, third: 48 });
  assert.ok(whole.passes && whole.values.joins === 0 && cut.passes && cut.values.joins === 1 && wide.passes && wide.values.joins === 3);
  assert.ok(!run({ bits: 64, machines: MACHINES }).passes, 'no number of machines here tries 64 bits whole');
  /* one piece alone is every pair of numbers; cut in two, the first takes a carry in: twice as many for it */
  assert.equal(run({ bits: 26 }).values.cases, 2 ** 52); assert.equal(run({ bits: 26, first: 13 }).values.cases, 3 * 2 ** 26);
  for (const i of [{ bits: 26 }, { bits: 40, first: 9, machines: 30 }, { bits: 60, first: 20, second: 45 }]) { const o = run(i), done = o.pieces.reduce((s, p) => s + p.share * p.cases, 0); assert.ok(Math.abs(done / Math.min(o.values.cases, o.perDay * (i.machines ?? 1)) - 1) < 1e-9, 'a day is spent once'); }
  assert.deepEqual([0, 1, 2].map(t => faultOf(t).kind), ['block', 'carry', 'none']); assert.notDeepEqual(faultOf(0).at, faultOf(3).at);
});

test('a cell turned over makes two worlds: what differs is only below it, and grows by one cell a side at most', () => {
  const at = { row: 12, cell: 80 };
  for (const [r, one] of [[30, 0], [90, 1], [0, 0], [110, 0]]) {
    const { apart, picture } = runEngine(rule, { rule: r, one, ...at });
    apart.forEach((row, j) => row.forEach((d, i) => { if (d) assert.ok(j >= at.row && Math.abs(i - at.cell) <= j - at.row, `rule ${r}, row ${j}, cell ${i}`); }));
    assert.equal(apart[at.row][at.cell], 1); assert.equal(picture[0].reduce((a, b) => a + b, 0) === 1, !!one);
    if (r === 0) assert.equal(apart[at.row + 1].reduce((a, b) => a + b, 0), 0, 'under rule 0 it is gone at once');
    if (r === 90) assert.ok(apart[at.row + 1].reduce((a, b) => a + b, 0) === 2);
  }
  assert.equal(runEngine(rule, { rule: 30 }).apart, null); assert.ok(CELLS > SHOWN);
});

test('both first rows have rules that settle and rules that do not, and neither begins with one that does not', () => {
  for (const one of [0, 1]) { const never = [...Array(256).keys()].filter(r => runEngine(rule, { rule: r, one }).passes); assert.ok(never.length > 8 && never.length < 128, `${never.length}`); assert.ok(!never.includes(one ? 94 : 73)); assert.ok(never.some(r => !never.includes(r ^ 1))); }
  assert.equal(nature.start.length, 1);
});
