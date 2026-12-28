/* The inside of the Package: what its edge can carry, what its memory holds, and the numbers its words name. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import pack, { STACKS, CHIPS, SIDE, EACH } from '../engines/pack.js';
import { ROAD } from '../engines/today.js';
import { runEngine, judge } from '../engines/contract.js';
import { FACTS, fact } from '../engines/data/facts.js';
import { valuesAt, jobAt } from '../lab/numbers.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);
const at = o => judge(pack, o).values, state = { supply: 0.8, alive: 200, heat: 44, passes: true, reads: '0' };

test("today's road takes 4 of the 11 mm of edge, on two layers, and a wider one takes more until it needs more layers", () => {
  const now = at({});
  near(now.edge, 4.03, 0.005, 'mm'); assert.equal(SIDE, 11); assert.equal(now.layers, 2); assert.equal(now.wires, 1024); near(now.share, 4.03 / 11, 0.001, 'share');
  near(at({ road: ROAD * 2 }).edge, 2 * now.edge, 1e-9, 'twice the road, twice the edge'); assert.equal(at({ road: ROAD * 2 }).wires, 2048);
  const widest = at({ road: 22 });
  assert.equal(widest.edge, SIDE); assert.equal(widest.share, 1); assert.equal(widest.layers, 8, 'it does not fit on two');
  let last = 0; for (let road = 1; road <= 22; road += 0.25) { const v = at({ road }); assert.ok(v.layers % 2 === 0 && v.layers >= last && v.edge <= SIDE); assert.equal(v.layers === 2, v.wires * now.edge / 1024 <= SIDE); last = v.layers; }
});

test('a stack less is less road too, a chip less in each stack only less room', () => {
  const all = at({});
  assert.equal(all.holds, 80); assert.equal(EACH, 2); assert.equal(all.road, ROAD); assert.equal(all.fits, 1);
  const four = judge(pack, { stacks: 4 }), three = judge(pack, { stacks: 3 });
  assert.ok(four.passes && four.values.holds === 64); near(four.values.road, ROAD * 4 / 5, 1e-9, 'four fifths of the road');
  assert.ok(!three.passes && three.values.holds === 48 && three.values.fits === 0);
  const seven = judge(pack, { chips: 7 }), six = judge(pack, { chips: 6 });
  assert.ok(seven.passes && seven.values.holds === 70 && seven.values.road === ROAD); assert.ok(!six.passes && six.values.holds === 60 && six.values.road === ROAD);
  assert.equal(at({ chips: 0 }).road, 0); assert.equal(at({ stacks: 0 }).road, 0);
  assert.throws(() => runEngine(pack, { stacks: STACKS + 1 }), RangeError); assert.throws(() => runEngine(pack, { chips: CHIPS + 1 }), RangeError);
});

test('the words get their numbers from it, and they move with the road', () => {
  const now = valuesAt(state), wide = valuesAt({ ...state, change: { road: 22 } });
  const said = { packSide: '55 mm', stackSide: '11 mm', stackHigh: '0.72 mm', chipThin: '0.05 mm', under: '0.1 mm', apart: '0.07 mm', lanes: '1,024', lane: '1.1 µm', wayLong: '5.1 mm', ofEdge: '4.0 mm', roadLayers: '2', holds: '80 GB', stacks: '5', each: '16 GB', ofStack: '2 GB', mindSize: '62 GB' };
  for (const [k, v] of Object.entries(said)) assert.equal(now[k], v, k);
  assert.equal(wide.ofEdge, '11 mm'); assert.equal(wide.roadLayers, '8'); assert.equal(wide.holds, now.holds);
  assert.equal(now.near, `${Math.round(jobAt(1).near)}%`, "the Block's own {near} is still its own");
});

test('every fact says where it can be read and when it was last checked', () => {
  for (const f of FACTS) { assert.match(f.url ?? '', /^https:\/\//, f.id); assert.match(f.verified ?? '', /^\d{4}-\d\d-\d\d$/, f.id); assert.ok(f.source && f.kind, f.id); }
  for (const id of ['a100-package', 'hbm3-area', 'memory-thin', 'silicon-under-both', 'fine-wires', 'road-at-the-edge', 'large-bumps']) assert.ok(Object.keys(fact(id).figures).length, id);
});
