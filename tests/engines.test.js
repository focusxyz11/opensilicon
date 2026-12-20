/* The engines against the figures of the old lab they were ported from (by way of the second start's tests), and
   the engine contract every number in the frame goes through. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { checkEngine, runEngine, judge } from '../engines/contract.js';
import swing from '../engines/swing.js';
import sky130 from '../engines/sky130.js';
import copies, { wearShift } from '../engines/copies.js';
import flip from '../engines/flip.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);

test('every engine keeps the contract', async () => {
  for (const file of readdirSync(new URL('../engines/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'contract.js')) {
    const e = (await import(`../engines/${file}`)).default;
    assert.deepEqual(checkEngine(e, file.replace('.js', '')), [], file);
    runEngine(e);
  }
  assert.throws(() => runEngine(flip, { supply: 3 }), RangeError, 'an input outside its range is refused');
});

test('the law: a gate that lowers the hill by 0.3 V lets about 100,000 times more across at 27 °C', () => {
  const { values } = runEngine(swing, { temperature: 300.15, gate: 0.3 });
  near(values.swing, 59.6, 0.05, 'swing'); near(Math.pow(10, values.tenfolds), 109000, 1000, 'ratio'); near(values.heat, 25.9, 0.05, 'kT');
});

test("the real tool: ngspice on SkyWater's models, looked up; it snaps to the runs that were made", () => {
  const r = runEngine(sky130);
  near(r.values.on, 501, 0.5, 'on'); near(r.values.off, 2.05, 0.005, 'off'); near(r.values.threshold, 0.598, 1e-9, 'vt'); near(r.values.swing, 87.1, 1e-9, 'ss');
  assert.equal(r.passes, true); assert.equal(r.tool, 'ngspice 42');
  for (let c = 0; c < 5; c++) for (const temperature of [-40, 27, 125]) { const x = runEngine(sky130, { corner: c, temperature }); assert.ok(x.values.swing >= x.floor, 'never steeper than the floor'); }
});

test('copies: 85 of 100 chips of a billion live ten years at 1.1 V, all of them at 1.8 V, none at 0.9 V', () => {
  const r = judge(copies, {});
  near(r.values.alive, 85, 1e-9, 'alive'); near(r.values.spread, 16.2, 0.05, 'spread'); near(r.values.limit, 0.7516, 1e-9, 'limit');
  assert.equal(r.fates.length, 240); assert.equal(r.passes, false);
  assert.equal(judge(copies, { supply: 1.8 }).passes, true);
  assert.equal(runEngine(copies, { supply: 0.9 }).values.alive, 0);
  assert.equal(wearShift(10), 30, 'the wear the judge uses: its full guess at ten years');
});

test('the heat of a flip goes as the square of the voltage, said against the start', () => {
  near(runEngine(flip).values.heat, 100, 1e-9, 'at the start');
  near(runEngine(flip, { supply: 0.9 }).values.heat, 25, 1e-9, 'half the voltage, a quarter of the heat');
  assert.ok(runEngine(flip, { supply: 1.2 }).tradeoffs.length, 'it names what a lower voltage costs');
});

test('breaking it: the heat falls well before the chips die, and the verdict comes from the engine', () => {
  const lowestThatHolds = [1.8, 1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.15, 1.1].filter(v => runEngine(copies, { supply: v }).passes).at(-1);
  assert.equal(lowestThatHolds, 1.15);
  assert.ok(runEngine(flip, { supply: lowestThatHolds }).values.heat < 45, 'under half the heat is free; after that, chips die');
});
