/* The gate: it is the one that stands on the stack, two wires in and one out; its wiring stands on the switch's ground
   without running through anything, the charge on its output wire settles to one side or the other at full supply and
   fails to at a weak one, and its idea keeps the output level between the two rails. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wiring, profileAt, view, HOLDS, SWITCHES } from '../places/gate/index.js';
import { crossing } from '../places/clear/index.js';
import { createHand } from '../places/gate/hand.js';
import { createStand, STANDS } from '../places/wires/stand.js';
import { FOV } from '../kit/stage.js';
import * as THREE from '../kit/vendor/three.min.js';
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

test('on a wide page, a low one and a phone the cell, its two rails and the idea stand whole in the room the words leave', () => {
  const place = createHand({ THREE }), zoom = PLACES.find(p => p.id === 'gate').zoom, unitOf = ([W, H]) => Math.min(H / 1.12, W / 1.624);
  for (const [size, room] of [[[1440, 900], [255, 172, 1270, 610]], [[1280, 720], [255, 172, 1110, 420]], [[390, 844], [36, 142, 372, 400]]]) for (const [level, what] of [[1, 'cell'], [2, 'bent'], [3, 'idea']]) {
    const c = place.update({ zoom, level, into: 1, set: { supply: 1.05 }, size, unit: unitOf(size), room, small: size[0] < 900, wider: 1 });
    assert.ok(c.by === 1 && c.span > 0);
    const camera = new THREE.PerspectiveCamera(FOV, size[0] / size[1], 1, 1e5), d = c.span / (2 * Math.tan(FOV * Math.PI / 360)) * 1.12 * Math.max(1, 1.45 / camera.aspect);
    camera.position.set(c.center[0] + d * Math.cos(c.tilt) * Math.sin(c.turn), c.center[1] + d * Math.sin(c.tilt), c.center[2] + d * Math.cos(c.tilt) * Math.cos(c.turn));
    camera.lookAt(...c.center); camera.updateMatrixWorld();
    const at = HOLDS[what].points.map(p => { const v = new THREE.Vector3(...p).project(camera); return [(v.x / 2 + 0.5 + c.aside[0]) * size[0], (0.5 - v.y / 2 + c.aside[1]) * size[1]]; });
    for (const [x, y] of at) assert.ok(x > room[0] - 2 && x < room[2] + 2 && y > room[1] - 2 && y < room[3] + 2, `${size} at ${level}: ${x.toFixed(0)}, ${y.toFixed(0)}`);
    const wide = Math.max(...at.map(p => p[0])) - Math.min(...at.map(p => p[0])), high = Math.max(...at.map(p => p[1])) - Math.min(...at.map(p => p[1]));
    assert.ok(wide > (room[2] - room[0]) * 0.86 || high > (room[3] - room[1]) * 0.86, `${size} at ${level}: it is smaller than it could be`);
    if (what !== 'idea') assert.ok(wide > (room[2] - room[0]) * 0.48, `${size} at ${level}: the cell is ${wide.toFixed(0)} wide, and is lost in its room`);   // the lower the room, the lower the eye
  }
  assert.equal(place.update({ zoom, level: 0, into: 1, set: { supply: 1.05 } }), null, 'at true size the way holds the camera');
});

test('on a phone, and on the plate of a page that is read, the piece of wiring and the switch stand whole, and as large as they can', () => {
  const stand = createStand({ THREE });
  for (const [size, room, small, away] of [[[390, 780], [36, 142, 372, 436], true, 0], [[360, 640], [36, 142, 342, 330], true, 0], [[390, 780], [12, 8, 378, 272], true, 1], [[1280, 800], [53, 93, 585, 747], false, 1]]) for (const { at: zoom, points, air } of STANDS) {
    const unit = Math.min(size[1] / 1.12, size[0] / 1.624), c = stand.update({ zoom, small, away, size, room, unit }), camera = new THREE.PerspectiveCamera(FOV, size[0] / size[1], 1, 1e6), d = c.span / (2 * Math.tan(FOV * Math.PI / 360)) * 1.12 * Math.max(1, 1.45 / camera.aspect);
    assert.equal(c.by, 1);
    camera.position.set(c.center[0] + d * Math.cos(c.tilt) * Math.sin(c.turn), c.center[1] + d * Math.sin(c.tilt), c.center[2] + d * Math.cos(c.tilt) * Math.cos(c.turn));
    camera.lookAt(...c.center); camera.updateMatrixWorld();
    const seen = points.map(p => { const v = new THREE.Vector3(...p).project(camera); return [(v.x / 2 + 0.5 + c.aside[0]) * size[0], (0.5 - v.y / 2 + c.aside[1]) * size[1]]; }), wide = Math.max(...seen.map(p => p[0])) - Math.min(...seen.map(p => p[0])), high = Math.max(...seen.map(p => p[1])) - Math.min(...seen.map(p => p[1]));
    for (const [x, y] of seen) assert.ok(x > room[0] - 2 && x < room[2] + 2 && y > room[1] - 2 && y < room[3] + 2, `${size} at ${zoom}: ${x.toFixed(0)}, ${y.toFixed(0)}`);
    assert.ok(wide > (room[2] - room[0]) * 0.9 || high > (room[3] - room[1] - air[0] - air[1]) * 0.9, `${size} at ${zoom}: it is smaller than it could be`);
  }
  /* at the foot of a question, on a phone, it has the room of a stamp, and is still seen in it */
  const size = [390, 844], room = [139, 780, 251, 822], unit = Math.min(size[1] / 1.12, size[0] / 1.624), at = small => stand.update({ zoom: STANDS[0].at, small: true, away: 1, size, unit, room: small ? room : [36, 142, 372, 436] }).span;
  assert.ok(at(true) < 12 * at(false), 'as much farther off as its room is lower, and no more');
  assert.equal(stand.update({ zoom: STANDS[0].at, small: false, away: 0 }), null, 'on a wide page the way holds the camera');
});

test('at true size its four switches are open to the eye between the wires, the one that is gone into most of all', () => {
  const { tilt, turn } = view.frames.real, to = [Math.cos(tilt) * Math.sin(turn), Math.sin(tilt), Math.cos(tilt) * Math.cos(turn)], wires = wiring().copper;
  const hidden = p => wires.some(b => { let t0 = 0, t1 = Infinity; for (const k of [0, 1, 2]) { const a = (b[k * 2] - p[k]) / to[k], c = (b[k * 2 + 1] - p[k]) / to[k]; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); } return t0 < t1; });
  const open = SWITCHES.map(at => { const [x0, x1, , y, z0, z1] = crossing(at), n = 20; let seen = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!hidden([x0 + (x1 - x0) * (i + 0.5) / n, y, z0 + (z1 - z0) * (j + 0.5) / n])) seen++; return seen / n ** 2; });
  assert.equal(open.length, 4); assert.ok(open.every(v => v > 0.5), `they show ${open.map(v => v.toFixed(2))}`);
});

test('at true size both inputs are off, so what the wires say is what the gate says: its output is on', () => {
  const c = createCharge({}); for (let i = 0; i < 240; i++) c.step(1 / 60, [0, 0], 1);
  assert.equal(reads(c.level()), '1'); const [x0, , , , z0] = wiring().copper[4]; assert.ok(x0 > 0 && z0 > 0, 'and the fifth wire is the output, off to the right');
});
