/* One number that travels over the chip: what the trip takes is worked out, the way is a way, and the hand leads. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { styleAt } from '../kit/styles.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import trip, { STRETCH } from '../engines/trip.js';
import { V_TOP, V_LOW } from '../engines/clock.js';
import { figure } from '../engines/data/facts.js';
import { PLACES, SIDE, drawn, wayTo, lengthOf } from '../places/die/road.js';
import { createTrip, view } from '../places/die/trip.js';
import { valuesAt } from '../lab/numbers.js';
import { find } from '../lab/atlas.js';

const far = (mm, supply = V_TOP) => runEngine(trip, { far: mm, supply }).values;

test('what a way takes goes with its length, and a voltage makes the way and the add cheaper together', () => {
  assert.deepEqual(checkEngine(trip, 'trip'), []);
  assert.ok(Math.abs(far(20).energy - 2 * far(10).energy) < 1e-9);
  /* the author's own example: 40 mm take 77 pJ for 64 bits, and 16 ns */
  assert.ok(Math.abs(far(40).energy * figure('energy-moving-data', 'add').value * 4 - 77) < 2);
  assert.ok(Math.abs(far(40).ns - 16) < 0.6);
  assert.equal(far(0).ticks, 0); assert.equal(far(0.2).ticks, 1); assert.equal(far(STRETCH).ticks, 1); assert.equal(far(STRETCH * 3 + 0.01).ticks, 4);
  for (const supply of [V_LOW, 0.7]) { const a = far(12), b = far(12, supply); assert.equal(a.ticks, b.ticks); assert.ok(b.ns > a.ns && b.energy < a.energy); assert.ok(Math.abs(b.energy / b.add - a.energy) < 1e-9, 'the way is as dear against the add as before'); }
  assert.ok(far(28).ticks < figure('shared-memory-measured', 'near').value / 5, 'a real fetch mostly waits for something else than the wire');
});

test('from every place there is a way to every other, along lanes, with few corners, and as long back as there', () => {
  assert.ok(PLACES.filter(p => p.kind === 'logic').length === 144 && PLACES.some(p => p.kind === 'io') && PLACES.some(p => p.kind === 'memory' && !p.core));
  for (const p of PLACES) { const q = drawn(p.box); assert.ok(q[0] < q[1] && q[2] < q[3] && Math.max(...q.map(Math.abs)) <= SIDE / 2); drawn(p.box, 0).forEach((v, k) => assert.ok(Math.abs(v - p.box[k]) < 1e-9, 'it begins as the plan itself')); }
  for (let i = 0; i < PLACES.length; i += 11) for (let j = 0; j < PLACES.length; j += 7) {
    if (i === j) continue;
    const a = PLACES[i], b = PLACES[j], way = wayTo(a, b), long = lengthOf(way);
    assert.equal(way[0], a.at); assert.equal(way.at(-1), b.at);
    assert.ok(way.length >= 2 && way.length <= 8);
    way.slice(1).forEach((p, k) => assert.ok(Math.abs(p[0] - way[k][0]) < 1e-6 || Math.abs(p[1] - way[k][1]) < 1e-6, 'straight ahead or a corner'));
    assert.ok(long > 0 && long < 2.2 * SIDE && Math.abs(long - lengthOf(wayTo(b, a))) < 1.5);
  }
});

const make = () => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }; return createTrip(stage, createBoxes(stage)); };
const STEP = { zoom: find('chip/larger').at.zoom, level: 2, style: styleAt({ larger: 1 }), heat: 0, dt: 1 / 60, still: false, held: false, room: [255, 172, 1270, 595], unit: 800, size: [1440, 900], small: false, wider: 1, close: null, set: { supply: V_TOP }, wait: { pace: 1 } };
const go = (t, seconds, more = {}) => { for (let i = 0; i < seconds * 60; i++) t.update({ ...STEP, ...more }); };

test('by itself it goes to a calculator and back; once a hand has sent it, it goes only where it is sent', () => {
  const t = make();
  assert.equal(t.update({ ...STEP, level: 1 }), null, 'it is not in the picture of another level');
  go(t, 25);
  assert.ok(t.state().spent.adds >= 1 && t.state().spent.way > 20 * t.state().spent.adds, 'the way is the dear part');
  t.send('memory', 12, 0, false); go(t, 30);
  const { at, spent, mine } = t.state();
  assert.ok(mine && at.kind === 'memory');
  go(t, 60);
  assert.deepEqual([t.state().at, t.state().spent], [at, spent], 'then it stays');
  /* sent elsewhere on its way it turns off at the next station, and pays only for what it went */
  t.send('logic', -8, -12); go(t, 1); t.send('memory', 12, 0, false); go(t, 30);
  assert.equal(t.state().at, at);
  assert.equal(t.state().spent.adds, spent.adds);
  /* and where it already is, it is added at once, with no way at all */
  t.send('logic', 3, 3); go(t, 30); const was = t.state().spent; t.send('logic', 3, 3);
  assert.deepEqual([t.state().spent.way, t.state().spent.adds], [was.way, was.adds + 1]);
});

test('a slower clock slows it just as much, a question holds it, and with less motion it is there at once', () => {
  const time = pace => { const t = make(); go(t, 0.1); t.send('logic', 8, 8); let n = 0; while (t.state().going && n < 1e5) { t.update({ ...STEP, wait: { pace } }); n++; } return n; };
  assert.ok(Math.abs(time(0.25) / time(1) - 4) < 0.1);
  const t = make(); go(t, 0.1); t.send('logic', 8, 8); go(t, 5, { held: true }); assert.equal(t.state().ticks, 0);
  const s = make(); go(s, 0.1, { still: true }); assert.ok(!s.state().going && s.state().at.kind === 'logic');
});

test('all of it stands clear of the words, and what the page says of it is worked out', () => {
  for (const room of [[255, 172, 1270, 595], [255, 172, 1110, 410], [36, 142, 372, 390]]) { const v = view(room, 800); assert.ok(v.wide <= room[2] - room[0] + 1 && v.wide * v.flat <= room[3] - room[1] + 1 && v.wide > 250); }
  const v = valuesAt({ supply: 0.8, alive: 200, heat: 44, passes: true, reads: '0' });
  assert.deepEqual([v.tripBits, v.stretch, v.perMm, v.acrossAdds, v.askedNear, v.askedFar], ['16', '1.4 mm', '3', '80', '258', '414']);
});
