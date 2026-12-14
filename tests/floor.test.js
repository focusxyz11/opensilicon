/* The physics floor against the old repo's tests/floor.test.mjs. The tests that needed the old chip engine (your
   chip millions of times above the floor) and the other ways to compute stay behind; the chip passes its numbers in. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkEngine, runEngine } from '../engines/contract.js';
import floor, { landauer, bitsErased, cold, reach, TEMPS } from '../engines/floor.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);

test('floor keeps the engine contract', () => {
  assert.deepEqual(checkEngine(floor, 'floor'), []);
});

test('the Landauer limit at room temperature is about 2.87 zeptojoules per bit, and falls with temperature', () => {
  near(landauer(300), 2.87e-21, 0.005e-21, 'kT ln 2 at 300 K');
  near(runEngine(floor, { bits: 1 }).values.floor, 2.87e-21, 0.005e-21, 'the engine, one bit at 300 K');
  near(landauer(4) / landauer(300), 4 / 300, 1e-12, 'in proportion to temperature');
  assert.equal(bitsErased(16), 288);
  near(runEngine(floor).values.floor, 288 * landauer(300), 1e-30, 'a 16-bit multiply-add by default');
});

test('cooling cannot beat the room-temperature floor, even with a perfect refrigerator', () => {
  for (const T of TEMPS.concat(1, 150)) {
    const ideal = cold(T, 1);
    near(ideal.ratio, 1, 1e-9, `ideal: exactly the room floor at ${T} K`);
    near(runEngine(floor, { temperature: T }).values.versusRoom, 1, 1e-9, `the engine at ${T} K`);
    if (T < 300) {
      assert.ok(cold(T, 0.2).ratio > 1, 'a real refrigerator makes it worse');
      assert.ok(runEngine(floor, { temperature: T, efficiency: 0.2 }).values.versusRoom > 1);
      assert.ok(ideal.chip < ideal.room);
    }
  }
  assert.equal(runEngine(floor).values.cooling, 0, 'at the room, nothing to pump');
});

test('light crosses less of the chip per tick as the clock rises', () => {
  const a = runEngine(floor, { clock: 2 }).values.reach, b = runEngine(floor, { clock: 6 }).values.reach;
  near(a, 75.9, 1, 'about 7.6 cm per tick at 2 GHz');
  near(reach(2), a, 1e-12, 'the helper and the engine agree');
  assert.ok(b < a / 2.9, 'three times the clock, a third of the reach');
  assert.throws(() => runEngine(floor, { clock: 100 }), RangeError);
});
