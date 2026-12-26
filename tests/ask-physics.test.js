/* The big questions whose pictures are played with physics, nature, bits and a wafer: none is met before it is touched, or by one
   blind move, on any visit; and each is met in more than one way. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import rule from '../engines/rule.js';
import { FIRST, oneAt } from '../questions/nature.js';

test('a rule that settles: no single result turned over changes that, and two do, in more than one way', () => {
  for (const turn of [0, 1]) {
    const never = r => runEngine(rule, { rule: r, one: oneAt(turn) }).passes, bits = [...Array(8).keys()], at = FIRST[turn];
    assert.ok(!never(at) && bits.every(b => !never(at ^ (1 << b))), `visit ${turn + 1}`);
    assert.ok(bits.flatMap(a => bits.filter(b => b > a).map(b => at ^ (1 << a) ^ (1 << b))).filter(never).length >= 3, `visit ${turn + 1}: too few ways`);
  }
});
