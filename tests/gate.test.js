/* The gate: it is the one that stands on the stack, two wires in and one out; its wiring stands on the switch's ground
   without running through anything, the charge on its output wire settles to one side or the other at full supply and
   fails to at a weak one, and its idea keeps the output level between the two rails. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wiring, profileAt, view } from '../places/gate/index.js';
import { createCharge, reads, FULL, EMPTY, GROUND, NS, N1, N2, OUT } from '../places/gate/charge.js';
import { OF } from '../places/stack/lower.js';
import { ENGLISH } from '../words/index.js';
import { layout, isP } from '../places/switch/layout.js';
import { PLACES, STACK } from '../lab/atlas.js';
import { wordsAt } from '../words/index.js';
import { LEVEL_IDS } from '../kit/levels.js';
import { MATERIALS } from '../kit/styles.js';

const overlap = (a, b) => a[0] < b[1] - 1e-6 && b[0] < a[1] - 1e-6 && a[2] < b[3] - 1e-6 && b[2] < a[3] - 1e-6 && a[4] < b[5] - 1e-6 && b[4] < a[5] - 1e-6;

test('the gate is made of n switches and p switches, and has every level', () => {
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

test('it is the gate on the stack: off only while both inputs are on, and named by the same words', () => {
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    const c = createCharge({});
    for (let i = 0; i < 240; i++) c.step(1 / 60, [a, b], 1);
    assert.equal(reads(c.level()), a && b ? '0' : '1', `inputs ${a} and ${b}`);
    const on = [0, 1.6, 3.1, 4.6].map(OF).find(g => g.a === a && g.c === b);
    assert.equal(String(on.out), reads(c.level()), 'and the plate on the stack says the same');
  }
  assert.equal(wiring().copper.length, 5, 'two rails, two wires in, one wire out');
  for (const l of ['inputs', 'out']) assert.ok(ENGLISH.gate.labels[l]);
  for (const l of LEVEL_IDS) assert.doesNotMatch(JSON.stringify(ENGLISH.gate.levels[l]), /called a NOT|one input/i, `${l} is another gate`);
});

test('the output wire settles at full supply and not at a weak one', () => {
  const turns = [[1, 1], [0, 1], [0, 0], [1, 0]], run = push => {
    const c = createCharge({}), seen = [];
    for (let k = 0; k < 12; k++) { for (let i = 0; i < 90; i++) c.step(1 / 60, turns[k % 4], push); seen.push(c.level()); }
    return { c, seen };
  };
  const strong = run(1);
  strong.seen.forEach((v, k) => assert.equal(reads(v), k % 4 ? '1' : '0', `turn ${k} at full supply reads ${v.toFixed(2)}`));
  const weak = run(0.2);
  assert.ok(weak.seen.some(v => reads(v) === 'neither'), 'at a weak supply the wire does not get there in time');
  /* electrons are neither made nor lost on the wire: it never holds more than full, and the ground side stays stocked */
  assert.ok(strong.c.countOf(OUT) + strong.c.countOf(N2) <= FULL + 1);
  assert.ok(strong.c.countOf(NS) + strong.c.countOf(N1) <= GROUND + 1);
  assert.ok(EMPTY < FULL);
});

test('the idea: the output level lies between the rails, and a lower supply brings the rails together', () => {
  const at = (x, o) => profileAt(x, { supply: 1.05, level: 0.5, h1: 0, h2: 0, h3: 0, ...o });
  assert.ok(at(-60) > at(7) && at(7) > at(60));
  assert.ok(Math.abs(at(7, { level: 1 }) - at(-60)) < 0.01, 'full, the wire is level with the ground side');
  assert.ok(Math.abs(at(7, { level: 0 }) - at(60)) < 0.01, 'emptied, it is level with the supply side');
  assert.ok(at(-60) - at(60, { supply: 0.525 }) < at(-60) - at(60), 'at half the supply the two sides are half as far apart');
  for (const [k, x] of [['h1', -38], ['h2', -13], ['h3', 27]]) assert.ok(at(x, { [k]: 6 }) > at(-60), 'a raised hill stands above both sides');
});
