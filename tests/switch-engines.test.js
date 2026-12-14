/* The switch's engines against the figures of the old repo they were ported from (src/engines/switch.js,
   src/engines/levelmodel.js, src/v2/levels/sky130.json), by way of before-zero's tests/switch.test.js. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import swing from '../engines/swing.js';
import toy from '../engines/toy.js';
import invent, { MATERIALS, SHAPES, WAYS, shapesFor } from '../engines/invent.js';
import sky130 from '../engines/sky130.js';
import copies from '../engines/copies.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);
const pick = (m, s, w = 'therm') => ({ material: MATERIALS.findIndex(x => x.id === m), shape: SHAPES.findIndex(x => x.id === s), way: WAYS.findIndex(x => x.id === w) });

test('the law: a gate that lowers the hill by 0.3 V lets about 100,000 times more across at 27 °C', () => {
  const { values } = runEngine(swing, { temperature: 300.15, gate: 0.3 });
  near(values.swing, 59.6, 0.05, 'swing'); near(Math.pow(10, values.tenfolds), 109000, 1000, 'ratio'); near(values.heat, 25.9, 0.05, 'kT');
});

test('the toy begins at 1 and 1, leaks when short, and is not won where it begins', () => {
  const start = runEngine(toy);
  near(start.values.speed, 1, 1e-12, 'speed'); near(start.values.energy, 1, 1e-12, 'energy'); near(start.values.tenfolds, 7.5, 0.01, 'tenfolds');
  assert.equal(start.passes, false);
  const short = runEngine(toy, { length: 6 });
  assert.ok(short.values.tenfolds < 4 && short.values.speed > start.values.speed, 'shorter: faster, and it leaks');
  assert.equal(runEngine(toy, { voltage: 0.3, length: 3 }).tunnels, true);
});

test('invent: today is a silicon fin; a firmer grip wins energy, only a new way passes the 60 mV line', () => {
  const run = c => runEngine(invent, c), fin = run(pick('si', 'fin')), gaa = run(pick('si', 'gaa')), flat = run(pick('si', 'planar'));
  near(fin.values.swing, 66.7, 0.05, 'fin swing'); near(fin.values.voltage, 0.339, 0.001, 'fin voltage');
  assert.equal(fin.values.energy, 1); assert.equal(fin.values.speed, 1); assert.equal(fin.passes, false, 'today does not beat today');
  near(flat.values.swing, 75, 1, 'flat swing');
  assert.ok(gaa.values.swing < fin.values.swing && gaa.values.energy < 1 && gaa.values.speed > 1 && gaa.passes && !gaa.goals.steep);
  const tunnel = run(pick('si', 'fin', 'tunnel')), nc = run(pick('si', 'gaa', 'nc'));
  assert.ok(tunnel.goals.steep && tunnel.values.speed < 0.05, 'a silicon tunnelling switch is steep but slow');
  assert.ok(nc.goals.steep && nc.values.speed > 0.9);
  const ge = run(pick('ge', 'fin', 'nc'));
  assert.ok(ge.goals.energy && !ge.passes, 'germanium beats silicon on paper, and melts at 937 °C');
});

test('invent: graphene never turns off, and a choice is made whole', () => {
  const g = runEngine(invent, pick('graphene', 'fin'));
  assert.equal(g.clean, false); assert.deepEqual(Object.keys(g.values), ['swing'], 'no clean voltage, so no energy or speed');
  assert.ok(shapesFor(g.choice.material).includes(g.choice.shape), 'graphene does not come as a fin');
  for (let m = 0; m < MATERIALS.length; m++) for (let s = 0; s < SHAPES.length; s++) for (let w = 0; w < WAYS.length; w++) {
    const r = runEngine(invent, { material: m, shape: s, way: w });
    if (w === 0) assert.ok(r.values.swing >= r.line - 1e-9, 'nothing over a barrier is steeper than the line');
    assert.equal(r.clean, MATERIALS[m].id !== 'graphene');
  }
});

test('the real tool: ngspice on SkyWater\'s models, looked up; it snaps to the runs that were made', () => {
  const r = runEngine(sky130);
  near(r.values.on, 501, 0.5, 'on'); near(r.values.off, 2.05, 0.005, 'off'); near(r.values.threshold, 0.598, 1e-9, 'vt'); near(r.values.swing, 87.1, 1e-9, 'ss');
  assert.equal(r.passes, true); assert.equal(r.tool, 'ngspice 42'); assert.equal(r.curve.length, 37);
  assert.deepEqual(runEngine(sky130, { width: 0.9, length: 0.2, temperature: 40 }).snapped, { width: 1, length: 0.15, temperature: 27, corner: 'tt' });
  for (let c = 0; c < 5; c++) for (const temperature of [-40, 27, 125]) { const x = runEngine(sky130, { corner: c, temperature }); assert.ok(x.values.swing >= x.floor, 'never steeper than the floor'); }
});

test('copies: 85 of 100 chips of a billion live ten years at 1.1 V; the challenge is judged at fixed terms', () => {
  const r = runEngine(copies);
  near(r.values.alive, 85, 1e-9, 'alive'); near(r.values.spread, 16.2, 0.05, 'spread'); near(r.values.limit, 0.7516, 1e-9, 'limit');
  assert.equal(r.fates.length, 240); assert.equal(r.passes, false);
  assert.equal(runEngine(copies, { supply: 1.8 }).passes, true);
  assert.equal(runEngine(copies, { copies: 1e3, years: 1 }).passes, false, 'fewer copies and years are for looking: the verdict keeps its terms');
  assert.ok(runEngine(copies, { copies: 1e3 }).values.alive > r.values.alive, 'fewer copies, a milder worst one');
});

test('the switch is drawn from sourced figures; whatever is drawn to fit says so', async () => {
  const { SIZE, FACT } = await import('../places/switch/size.js');
  const { fact } = await import('../engines/data/facts.js');
  for (const [k, v] of Object.entries(SIZE)) assert.ok(Number.isFinite(v) && v > 0, `${k} must be a positive size`);
  const src = (await import('node:fs')).readFileSync(new URL('../places/switch/size.js', import.meta.url), 'utf8');
  for (const k of Object.keys(SIZE)) {
    const line = src.split('\n').find(l => l.trim().startsWith(k + ':'));
    assert.ok(/nm\('/.test(line) ? fact(FACT).figures[k] : /drawn/.test(line), `${k} is either a sourced figure or marked drawn`);
  }
  assert.ok(SIZE.gateLength + 2 * SIZE.innerSpacer < SIZE.gatePitch, 'a gate and its spacers fit inside one gate pitch');
  assert.ok(SIZE.sheets * (SIZE.sheetThick + SIZE.sheetGap) < SIZE.stack, 'the sheets fit inside the stack');
});

test('the wear the picture shows is the wear the judge uses', async () => {
  const { wearShift } = await import('../engines/copies.js');
  assert.equal(wearShift(0), 0);
  assert.equal(wearShift(10), 30, 'its full guess at ten years');
  assert.ok(wearShift(1) > 15 && wearShift(1) < 20, 'most of it comes in the first year: years to the power 0.2');
});
