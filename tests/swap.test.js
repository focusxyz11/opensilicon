/* One rule gone, or one part better: judged by the same law as the race, and never past what the memory bears. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine, checkEngine } from '../engines/contract.js';
import swap, { RULES, partsOf, without, wanted } from '../engines/swap.js';
import wait, { ROAD, FITS } from '../engines/wait.js';

const MANY = [1, 8, 32, 64, FITS], ALL = MANY.flatMap(n => [0, 1, 2, 3].map(m => [n, m])), real = (answers, machine, more) => runEngine(wait, { answers, machine, ...more }).values;

test('with every rule in place it is the race itself', () => {
  assert.deepEqual(checkEngine(swap, 'swap'), []);
  for (const [n, m] of ALL) { const a = without(null, n, m), b = real(n, m); assert.ok(Math.abs(a.all / b.all - 1) < 1e-6 && Math.abs(a.energy / b.energy - 1) < 1e-6, `${n} answers, machine ${m}`); }
});

test('no rule less makes a machine slower, and the parts of its time are whole', () => {
  for (const [n, m] of ALL) {
    const { part, all } = partsOf(n, m);
    assert.ok(Object.values(part).every(v => v >= -1e-9)); assert.ok(Math.abs(Object.values(part).reduce((a, b) => a + b, 0) - real(n, m).ms) < 1e-6);
    for (const { id } of RULES) { const w = without(id, n, m); assert.ok(w.all >= all * (1 - 1e-9) && Number.isFinite(w.all) && w.energy > 0, `${id}, ${n}, ${m}`); }
  }
});

test('if moving took no time, today’s machine would pass memory that adds: that one lives from moving being slow', () => {
  assert.ok(real(1, 1).words > 5 * real(1, 0).words);
  assert.ok(without('moving', 1, 0).words > without('moving', 1, 1).words);
});

test('heat is not argued with: with many answers the third machine gains nothing past what its memory bears, whichever other rule goes', () => {
  const by = Object.fromEntries(RULES.map(r => [r.id, without(r.id, 64, 2)]));
  for (const id of ['moving', 'sums', 'rest']) assert.equal(by[id].limit, 'hot');
  assert.ok(Math.abs(by.moving.all - by.rest.all) < 1e-6);
});

test('the missing part: made that much better, by the race itself, something else holds the machine up', () => {
  for (const n of [1, 8, 32]) {
    const w = wanted(n, 0); assert.equal(w.part, 'road'); assert.ok(w.times > 4 && Math.abs(w.road - ROAD * w.times) < 1e-9);
    const there = runEngine(wait, { answers: n, road: w.road }); assert.ok(Math.abs(there.values.words / w.words - 1) < 1e-6, 'the race says the same');
    assert.equal(runEngine(wait, { answers: n, road: w.road * 0.97 }).limit, 'road'); assert.notEqual(runEngine(wait, { answers: n, road: w.road * 1.03 }).limit, 'road');
  }
  for (const [n, m] of ALL) { const w = wanted(n, m); assert.ok(w.times >= 1 && w.then !== w.part); }
});
