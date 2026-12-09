/* The switch's engines, one per level, against the figures of the old repo they were ported from
   (src/engines/switch.js, src/engines/levelmodel.js, src/v2/levels/sky130.json). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../kernel/engines.js';
import { engines } from '../places/switch/index.js';
import { MATERIALS, SHAPES, WAYS, shapesFor } from '../places/switch/engines/invent.js';

const by = id => engines.find(e => e.id === 'switch.' + id);
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);
const pick = (m, s, w = 'therm') => ({ material: MATERIALS.findIndex(x => x.id === m), shape: SHAPES.findIndex(x => x.id === s), way: WAYS.findIndex(x => x.id === w) });

test('one engine judges the switch at each level', () => {
  assert.deepEqual(engines.map(e => e.levels.join()), ['principle', 'intuition', 'engineering', 'exact', 'ensemble']);
  for (const e of engines) assert.equal(typeof runEngine(e).passes, 'boolean', `${e.id} says whether its judge passes`);
});

test('Principle: a gate that lowers the hill by 0.3 V lets about 100,000 times more across at 27 °C', () => {
  const { values } = runEngine(by('swing'), { temperature: 300.15, gate: 0.3 });
  near(values.swing, 59.6, 0.05, 'swing'); near(Math.pow(10, values.tenfolds), 109000, 1000, 'ratio'); near(values.heat, 25.9, 0.05, 'kT');
});

test('Intuition: the toy begins at 1 and 1, leaks when short, and is not won where it begins', () => {
  const start = runEngine(by('toy'));
  near(start.values.speed, 1, 1e-12, 'speed'); near(start.values.energy, 1, 1e-12, 'energy'); near(start.values.tenfolds, 7.5, 0.01, 'tenfolds');
  assert.equal(start.passes, false);
  const short = runEngine(by('toy'), { length: 6 });
  assert.ok(short.values.tenfolds < 4 && short.values.speed > start.values.speed, 'shorter: faster, and it leaks');
  assert.equal(runEngine(by('toy'), { voltage: 0.3, length: 3 }).tunnels, true);
});

test('Engineering: today is a silicon fin; a firmer grip wins energy, only a new way passes the 60 mV line', () => {
  const run = c => runEngine(by('invent'), c), fin = run(pick('si', 'fin')), gaa = run(pick('si', 'gaa')), flat = run(pick('si', 'planar'));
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

test('Engineering: graphene never turns off, and a choice is made whole', () => {
  const g = runEngine(by('invent'), pick('graphene', 'fin'));
  assert.equal(g.clean, false); assert.deepEqual(Object.keys(g.values), ['swing'], 'no clean voltage, so no energy or speed');
  assert.ok(shapesFor(g.choice.material).includes(g.choice.shape), 'graphene does not come as a fin');
  for (let m = 0; m < MATERIALS.length; m++) for (let s = 0; s < SHAPES.length; s++) for (let w = 0; w < WAYS.length; w++) {
    const r = runEngine(by('invent'), { material: m, shape: s, way: w });
    if (w === 0) assert.ok(r.values.swing >= r.line - 1e-9, 'nothing over a barrier is steeper than the line');
    assert.equal(r.clean, MATERIALS[m].id !== 'graphene');
  }
});

test('Exact: ngspice on SkyWater\'s models, looked up; it snaps to the runs that were made', () => {
  const r = runEngine(by('sky130'));
  near(r.values.on, 501, 0.5, 'on'); near(r.values.off, 2.05, 0.005, 'off'); near(r.values.threshold, 0.598, 1e-9, 'vt'); near(r.values.swing, 87.1, 1e-9, 'ss');
  assert.equal(r.passes, true); assert.equal(r.tool, 'ngspice 42'); assert.equal(r.curve.length, 37);
  assert.deepEqual(runEngine(by('sky130'), { width: 0.9, length: 0.2, temperature: 40 }).snapped, { width: 1, length: 0.15, temperature: 27, corner: 'tt' });
  for (let c = 0; c < 5; c++) for (const temperature of [-40, 27, 125]) { const x = runEngine(by('sky130'), { corner: c, temperature }); assert.ok(x.values.swing >= x.floor, 'never steeper than Principle\'s floor'); }
});

test('Ensemble: 85 of 100 chips of a billion live ten years at 1.1 V; the challenge is judged at fixed terms', () => {
  const r = runEngine(by('copies'));
  near(r.values.alive, 85, 1e-9, 'alive'); near(r.values.spread, 16.2, 0.05, 'spread'); near(r.values.limit, 0.7516, 1e-9, 'limit');
  assert.equal(r.fates.length, 240); assert.equal(r.passes, false);
  assert.equal(runEngine(by('copies'), { supply: 1.8 }).passes, true);
  assert.equal(runEngine(by('copies'), { copies: 1e3, years: 1 }).passes, false, 'fewer copies and years are for looking: the verdict keeps its terms');
  assert.ok(runEngine(by('copies'), { copies: 1e3 }).values.alive > r.values.alive, 'fewer copies, a milder worst one');
});
