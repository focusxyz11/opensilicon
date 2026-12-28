/* Physics that adds (engines/analog.js): what a sum costs that a current makes, and how a mind bears it that every reading is a little off. Against the study and the chip it stands on. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge, runEngine } from '../engines/contract.js';
import analog, { AGED, DIGITAL, KEEPS, SUM, offBy } from '../engines/analog.js';
import { fact, figure } from '../engines/data/facts.js';

const at = input => runEngine(analog, input).values, mind = k => figure('a-mind-in-currents', k).value, STEPS = [...Array(80)].map((_, i) => 0.1 * 200 ** (i / 79));

test('more noise never makes it better, a finer door never worse, and neither moves the energy the wrong way', () => {
  for (const bits of [4, 6, 8, 12]) { const all = STEPS.map(noise => at({ noise, bits })); all.slice(1).forEach((v, i) => { assert.ok(v.left <= all[i].left && v.off > all[i].off, `${bits} bits, step ${i}`); assert.equal(v.energy, all[i].energy, 'noise costs nothing, and that is the trouble'); }); }
  for (const noise of [0.3, 1, 2.5, 5]) for (let bits = 3; bits <= 12; bits++) { const a = at({ noise, bits: bits - 1 }), b = at({ noise, bits }); assert.ok(b.left >= a.left && b.doors > a.doors, `${noise} ${bits}`); }
});

test('there is an edge: nothing is lost for long, and then nearly all of it within a small step', () => {
  assert.ok(at({ noise: 1.25 }).left > 99 && at({ noise: 5 }).left < 1);
  const edge = STEPS.filter(noise => { const { left } = at({ noise }); return left < 95 && left > 5; }); assert.ok(edge.at(-1) / edge[0] < 1.6, `${edge[0]} to ${edge.at(-1)}`);
  /* as the study found it, with a door fine enough to take nothing away: nine tenths and a half */
  assert.ok(Math.abs(at({ noise: mind('nine'), bits: 12 }).left - 100 * KEEPS) < 0.1 && Math.abs(at({ noise: mind('half'), bits: 12 }).left - 50) < 0.5);
  assert.ok(Math.abs(at({ noise: mind('noiseThere'), bits: mind('bitsHalf') }).left - 50) < 1e-6, 'and half for want of steps');
});

test('it fails quietly: past its edge it still sounds right, only far beyond it one hears it; and a chip that was right is wrong a month later', () => {
  const gone = judge(analog, { noise: mind('sound') }); assert.ok(gone.values.left < 1 && gone.values.quiet > 95 && !gone.passes && gone.why === 'current'); assert.equal(at({ noise: mind('babble') }).quiet, 0);
  const fresh = judge(analog, { noise: 2 }), later = judge(analog, { noise: 2 * AGED }); assert.ok(fresh.passes && !later.passes); assert.equal(fresh.values.energy, later.values.energy); assert.ok(later.values.quiet === 100);
  const blunt = judge(analog, { noise: 1, bits: 4 }); assert.ok(!blunt.passes && blunt.why === 'door', 'or its doors are too coarse');
  const { current } = offBy(3, 8); assert.ok(at({ noise: 3, bits: 12 }).off >= 100 * current, 'no door mends what is off in the current');
});

test('the doors cost more than the sums when few numbers meet, and less when many do', () => {
  const says = rows => judge(analog, { noise: 1, rows }).dearer; assert.deepEqual([4, 16, 32, 64, 512, 2048].map(says), ['doors', 'doors', 'doors', 'sums', 'sums', 'sums']);
  const all = [4, 8, 16, 64, 256, 1024, 2048].map(rows => at({ rows })); all.slice(1).forEach((v, i) => assert.ok(v.doors < all[i].doors && v.energy > SUM));
  assert.ok(at({ rows: 4 }).energy > DIGITAL, 'with four on a wire nothing is saved'); assert.equal(judge(analog, { noise: 1, rows: 4 }).passes, false); assert.ok(at({ rows: 512 }).less > 4);
});

test('it comes near the chip that was measured, and what was measured and what was simulated are kept apart', () => {
  const chip = 2000 / figure('sums-in-currents', 'all').value; assert.ok(Math.abs(at({ rows: 512, bits: 8 }).all / chip - 1) < 0.1, `${at({}).all} fJ, measured ${chip}`);
  assert.match(fact('sums-in-currents').detail, /^Measured/); assert.equal(fact('a-mind-in-currents').kind, 'simulated'); assert.match(fact('a-mind-in-currents').detail, /^Simulated, not measured/);
  for (const o of Object.values(analog.outputs)) assert.equal(o.kind, 'modeled');
});
