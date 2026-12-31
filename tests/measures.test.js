/* What the machines are judged by: each measure from an engine, one at a time, and none in which the winner is always the same
   as in every other. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MEASURES, judged } from '../lab/measures.js';
import { MACHINES } from '../machines/index.js';
import { SLIDERS } from '../lab/sliders.js';
import { waitAt, valuesAt } from '../lab/numbers.js';
import { word } from '../words/index.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import cost from '../engines/cost.js';
import slips, { SLIPS } from '../engines/slips.js';
import { V_TOP } from '../engines/clock.js';
import { ROOM } from '../engines/warm.js';
import { figure } from '../engines/data/facts.js';

const by = id => MEASURES.find(m => m.id === id), near = (a, b, d, t) => assert.ok(Math.abs(a - b) <= d, `${t}: ${a}, not ${b}`);

test('every measure has its words, and says a number for every machine at any number of answers', () => {
  for (const m of MEASURES) {
    assert.ok(word(`lab.measures.${m.id}.name`) && word(`lab.measures.${m.id}.line`));
    MACHINES.forEach((x, k) => x.job || [1, 32, 95].forEach(n => { const { v, said } = judged(m, waitAt(n, k)); assert.ok(v > 0 && /\d/.test(said) && !/NaN|undefined/.test(said), `${m.id} ${k} ${n}: ${said}`); }));
    assert.deepEqual(judged(m, { ...waitAt(1), none: true }), { v: 0, said: null }, 'where no chip works, nothing is judged');
  }
  for (const s of SLIDERS) assert.ok(!('judged' in s), `${s.id}: what the race is judged by is turned by the visitor's hand alone, and no layer has one of its own`);
});

test('what a word costs: the machine far more than its power, less with more answers, and a lower voltage saves energy but not money', () => {
  assert.deepEqual(checkEngine(cost, 'cost'), []);
  const one = judged(by('cost'), waitAt(1)).v, many = judged(by('cost'), waitAt(32)).v;
  near(one, 6.4, 0.1, 'one answer'); near(many, 0.24, 0.01, '32 answers');
  assert.ok(runEngine(cost).values.power < 25);
  const low = waitAt(1, 0, { supply: 0.7 }), high = waitAt(1, 0, { supply: V_TOP });
  assert.ok(low.energy < high.energy && judged(by('cost'), low).v > judged(by('cost'), high).v);
  /* memory that adds is the cheaper one for a few answers and the dearer one for many */
  assert.ok(judged(by('cost'), waitAt(1, 1)).v < one && judged(by('cost'), waitAt(32, 1)).v > many);
});

test('how warm: today\'s machine by its chip, the others by the lowest chip of their memory, and never as warm as the hottest that was measured', () => {
  const at = (n, m, by) => waitAt(n, m, by).warmest, hot = figure('h100-in-air', 'hottest').value;
  assert.ok(at(1, 0) > ROOM + 15 && at(95, 0) < hot, 'at work it stays under a test that makes it as hot as it gets');
  assert.ok(at(1, 0) > at(1, 1) && at(1, 1) > at(1, 2) && at(95, 2) > at(95, 1) && at(95, 1) > at(95, 0), 'with little to do the new machines are the cool ones, with much the warm ones');
  assert.equal(waitAt(32, 2).warmest, waitAt(32, 2).hottest);
  assert.ok(at(1, 0, { supply: 0.7 }) < at(1, 0) && at(1, 0, { road: 22 }) > at(1, 0));
  assert.match(judged(by('heat'), waitAt(1)).said, /^≈ \d+ °C$/);
});

test('a number turns wrong unnoticed: seldom where it is checked, more often where it is used before anything could check it', () => {
  assert.deepEqual(checkEngine(slips, 'slips'), []);
  near(SLIPS, 0.054, 0.001, 'what gets past the check');
  const years = m => runEngine(slips, { machine: m }).values.years;
  near(years(0), 340, 5, 'today'); near(years(1), 18.3, 0.2, 'memory that adds'); assert.equal(years(2), years(0));
});

test('one package and the whole machine are told apart, and dead chips write no words', () => {
  const s = { supply: V_TOP, alive: 240, heat: 100, passes: true, reads: '1' }, v = valuesAt(s), n = t => Number(t.match(/[\d.]+/)[0]);
  assert.equal(n(v.packTakes), n(v.takesToday)); assert.ok(n(v.wallTakes) > 2 * n(v.packTakes));
  assert.equal(valuesAt({ ...s, alive: 0 }).allNow, '0');
  assert.match(word('lab.frame.judged'), /package/); for (const id of ['speed', 'energy']) assert.match(word(`lab.measures.${id}.line`), /package/, 'and where the dare stands in its place, what is judged says it');
});

test('the race shows one measure, never two side by side', () => {
  const f = readFileSync(new URL('../kit/frame.js', import.meta.url), 'utf8');
  assert.match(f, /b\.append\(name, n, line, goal\)/); assert.match(f, /by\.addEventListener\('click'/);
});
