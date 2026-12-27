/* What a hand can change in a switch and in a gate: the engine that answers for the skin and the length, and that what was
   taken away is told by the picture and is whole again for the next visitor. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine, checkEngine } from '../engines/contract.js';
import hold, { feltAt } from '../engines/hold.js';
import { figure } from '../engines/data/facts.js';
import { createMade, WAYS } from '../places/hold/index.js';
import { HILL_OFF } from '../places/switch/electrons.js';
import { createCharge, reads } from '../places/gate/charge.js';

const at = (skin, long) => runEngine(hold, { skin, long }).values;

test('a gate holds its switch by its length and its skin, and each has a price', () => {
  assert.deepEqual(checkEngine(hold, 'hold'), []);
  const was = at(1.5, 12);
  assert.deepEqual([was.over, was.through, was.charge], [1, 1, 1], 'everything is said against the switch as it was published');
  assert.ok(at(1.5, 8).over > 2 && at(1.5, 18).over < 0.5, 'shorter it leaks more, longer it leaks less');
  assert.ok(at(1.5, 8).charge < 1 && at(1.5, 18).charge > 1, 'and it takes less charge, or more, to open');
  assert.ok(at(0.7, 12).over < 1, 'a thinner skin holds better');
  const step = at(0.9, 12).through / at(1.1, 12).through;
  assert.ok(step > 8 && step < 16, `and each 0.2 nm less lets some ten times as many straight through (${step.toFixed(1)})`);
  assert.ok(feltAt(1.5, 6) < 1 && feltAt(1.5, 40) > 0);
  /* against a simulation of such sheets: from 20 nm to 12 nm a shut switch leaks 1.8 times as much; the law, in their sizes, says the same within a half */
  const f = k => figure('sheet-by-length', k).value, felt = l => feltAt(0.9, l, 8), said = Math.exp(f('threshold') / 0.02587 * (felt(12) - felt(20)));
  assert.ok(said > 1.1 && said / (f('off12') / f('off20')) > 0.5 && said / (f('off12') / f('off20')) < 1.5, said.toFixed(2));
});

test('the hand goes round three ways to be, the hill answers, and the name says it', () => {
  const m = createMade(), settle = keep => { for (let i = 0; i < 200; i++) m.step(1 / 30, keep); };
  assert.equal(m.hill(HILL_OFF), HILL_OFF);
  assert.equal(m.says('sheet'), null);
  m.acts.sheet.do(); settle(true);
  assert.equal(m.now.long, WAYS.long[1]);
  assert.ok(m.hill(HILL_OFF) < HILL_OFF - 1, 'shut, the hill of a short gate stands lower');
  assert.ok(Math.abs(m.hill(0.2) - 0.2) < 0.1, 'open, there is no hill left to lower');
  assert.match(m.says('sheet'), /8 nm.*3\.5/);
  m.acts.oxide.do(); m.acts.oxide.do(); settle(true);
  assert.match(m.says('oxide'), /0\.7 nm.*27,000/);
  assert.ok(Array.from({ length: 200 }, (_, i) => m.lost(i / 200)).filter(Boolean).length > 20, 'some never arrive');
  settle(false);
  assert.deepEqual(m.now, { skin: WAYS.skin[0], long: WAYS.long[0] }, 'left alone, it is as it was');
  assert.ok(!m.lost(0.001) && m.says('oxide') === null);
});

test('with one switch taken out, or a rail cut, the output keeps what it last was', () => {
  const run = (out, ways) => { const c = createCharge({}); return ways.map(on => { for (let i = 0; i < 300; i++) c.step(1 / 60, on, 1, out); return reads(c.level()); }).join(''); };
  assert.equal(run({}, [[1, 1], [1, 0], [1, 1], [0, 1]]), '0101');
  assert.equal(run({ n: true }, [[1, 1], [1, 0], [1, 1]]), '111', 'it can never be 0');
  assert.equal(run({ p: true }, [[1, 1], [1, 0], [0, 1], [1, 0]]), '0011', 'one way to stand is not answered: what comes out depends on what was before');
  assert.equal(run({ supply: true }, [[1, 1], [0, 0], [0, 1]]), '000');
  assert.equal(run({ ground: true }, [[0, 0]]), '1');
});

test('cut open, a click takes the voltage off the gate right there, and whoever goes on finds it as it was', () => {
  const m = createMade();
  m.shut.do(); for (let i = 0; i < 40; i++) m.step(1 / 60, true, true); assert.ok(m.at.off === 1 && m.pale() > 0.95, 'pale within the second');
  m.step(1 / 60, true, false); assert.equal(m.at.off, 0, 'at work it is the switch that flips there');
  assert.equal(m.says('gate'), null); m.shut.do(); assert.match(m.says('gate'), /off/); m.shut.do(); assert.match(m.says('gate'), /on: open/); for (let i = 0; i < 40; i++) m.step(1 / 60, true, true); assert.ok(m.lit() > 0.95, 'and open, its sheets show it');
});
