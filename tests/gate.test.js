/* The gate: its wiring stands on the switch's ground without running through anything, the charge on its output
   wire settles to one side or the other at full supply and fails to at a weak one, and its idea keeps the output
   level between the two rails. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wiring, profileAt, view } from '../places/gate/index.js';
import { createCharge, reads, FULL, EMPTY, GROUND, NS, NX, OUT } from '../places/gate/charge.js';
import { layout, isP } from '../places/switch/layout.js';
import { PLACES, STACK } from '../lab/atlas.js';
import { wordsAt } from '../words/index.js';
import { LEVEL_IDS } from '../kit/levels.js';
import { MATERIALS } from '../kit/styles.js';

const overlap = (a, b) => a[0] < b[1] - 1e-6 && b[0] < a[1] - 1e-6 && a[2] < b[3] - 1e-6 && b[2] < a[3] - 1e-6 && a[4] < b[5] - 1e-6 && b[4] < a[5] - 1e-6;

test('the gate is an n switch and a p switch, and has every level', () => {
  assert.equal(isP(0), false);
  assert.equal(isP(1), true);
  const { parts } = layout(0);
  assert.ok(parts.doped.length > 0 && parts.sige.length > 0, 'both kinds of source and drain are on the ground');
  assert.deepEqual(Object.keys(view.frames), LEVEL_IDS);
  assert.deepEqual(Object.keys(PLACES.find(p => p.id === 'gate').levels), [STACK, ...LEVEL_IDS]);
  assert.match(wordsAt('gate/real').guess, /wiring/, 'the frame says the cell wiring is our guess');
});

test("the cell's wiring runs through nothing on the ground", () => {
  const w = wiring(), { parts } = layout(0);
  for (const name of Object.keys(w)) assert.ok(MATERIALS.includes(name));
  const mine = [...w.contact, ...w.copper];
  for (const [name, list] of Object.entries(parts)) {
    for (const b of list) for (const m of mine) assert.ok(!overlap(m, b), `a wire runs through ${name}: ${m} and ${b}`);
  }
  for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) assert.ok(!overlap(mine[i], mine[j]), 'two wires do not share space');
});

test('the output wire settles at full supply and not at a weak one', () => {
  const run = push => {
    const c = createCharge({}), seen = [];
    for (let k = 0; k < 8; k++) { for (let i = 0; i < 60; i++) c.step(1 / 60, k % 2 ? 0 : 1, push); seen.push(c.level()); }
    return { c, seen };
  };
  const strong = run(1);
  strong.seen.slice(2).forEach((v, k) => assert.equal(reads(v), k % 2 ? '1' : '0', `flip ${k + 2} at full supply reads ${v.toFixed(2)}`));
  const weak = run(0.2);
  assert.ok(weak.seen.slice(2).some(v => reads(v) === 'neither'), 'at a weak supply the wire does not get there in time');
  /* electrons are neither made nor lost on the wire: it never holds more than full, and the ground side stays stocked */
  assert.ok(strong.c.countOf(OUT) + strong.c.countOf(NX) <= FULL + 1);
  assert.ok(strong.c.countOf(NS) + strong.c.countOf(NX) <= GROUND + 1);
  assert.ok(EMPTY < FULL);
});

test('the idea: the output level lies between the rails, and a lower supply brings the rails together', () => {
  const at = (x, o) => profileAt(x, { supply: 1.8, level: 0.5, hA: 0, hB: 0, ...o });
  assert.ok(at(-50) > at(0) && at(0) > at(50));
  assert.ok(Math.abs(at(0, { level: 1 }) - at(-50)) < 0.01, 'full, the wire is level with the ground side');
  assert.ok(Math.abs(at(0, { level: 0 }) - at(50)) < 0.01, 'emptied, it is level with the supply side');
  assert.ok(at(-50) - at(50, { supply: 0.9 }) < at(-50) - at(50), 'at half the supply the two sides are half as far apart');
  assert.ok(at(-20, { hA: 6 }) > at(-50), 'a raised hill stands above both sides');
});
