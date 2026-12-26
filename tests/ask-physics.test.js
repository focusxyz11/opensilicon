/* The big questions whose pictures are played with physics, nature, bits and a wafer: none is met before it is touched, or by one
   blind move, on any visit; and each is met in more than one way. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import rule from '../engines/rule.js';
import sums, { COMMON, STREAMS, asInput, towards } from '../engines/sums.js';
import wafer, { WAFERS } from '../engines/wafer.js';
import { AT, START } from '../questions/physics.js';
import { FIRST, oneAt } from '../questions/nature.js';

test('a rule that settles: no single result turned over changes that, and two do, in more than one way', () => {
  for (const turn of [0, 1]) {
    const never = r => runEngine(rule, { rule: r, one: oneAt(turn) }).passes, bits = [...Array(8).keys()], at = FIRST[turn];
    assert.ok(!never(at) && bits.every(b => !never(at ^ (1 << b))), `visit ${turn + 1}`);
    assert.ok(bits.flatMap(a => bits.filter(b => b > a).map(b => at ^ (1 << a) ^ (1 << b))).filter(never).length >= 3, `visit ${turn + 1}: too few ways`);
  }
});

test('a river of currents: neither a calmer world nor more current is enough alone, and both are, in more than one way', () => {
  for (const common of [0, COMMON]) {
    const wins = (noise, streams) => runEngine(sums, { noise, common, ...asInput(streams) }).passes, value = Math.round(START.reduce((s, a) => s + a, 0) / STREAMS * 255);
    for (let noise = 0.02; noise <= 0.5; noise += 0.01) assert.ok(!wins(noise, START), `shaking ${noise} alone`);
    assert.ok(!wins(AT, Array(STREAMS).fill(1)), 'all of the current alone');
    for (let b = 0; b < 8; b++) assert.ok(!wins(AT, towards(START, (value ^ (1 << b)) / 255 * STREAMS)), `one click, bit ${b}`);
    assert.ok(wins(0.1, [1, 1, 1, 1, 0, 0]) && wins(0.1, Array(STREAMS).fill(0.94)) && wins(0.11, Array(STREAMS).fill(1)), 'four strong ones, six weaker ones, or more shaking');
  }
});

test('every wafer: a faster tick, a faster crowd or a smaller cut alone is not enough; a little voltage and a cut, or much voltage, is', () => {
  for (let w = 0; w < WAFERS; w++) {
    const wins = i => runEngine(wafer, { wafer: w, ...i }).passes;
    for (let k = 0; k <= 30; k++) assert.ok(!wins({ clock: 1.15 + 0.01 * k }) && !wins({ volts: 0.8 + 0.55 * k / 30 }) && !wins({ cut: 0.25 + 0.025 * k }));
    assert.ok(wins({ clock: 1.15, volts: 1.3 }) && wins({ clock: 1.15, volts: 1.23, cut: 0.8 }) && wins({ clock: 1.2, volts: 1.35, cut: 0.9 }));
  }
});
