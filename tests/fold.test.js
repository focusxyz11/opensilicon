/* The way from an Idea to its plate and back (places/fold): at its end every box lies where the plate has it, and the
   view stands where the plate is looked at from; it begins as the Idea, and never jumps in between. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { styleAt } from '../kit/styles.js';
import { weightsAt } from '../kit/levels.js';
import { LAYERS } from '../lab/atlas.js';
import { gate, switch_, block } from '../places/stack/lower.js';
import { createBuilder } from '../places/stack/parts.js';
import { createWaiting } from '../places/queue/index.js';
import { viewOf } from '../places/stack/index.js';
import { boxesOf, createFold, turned, goneAt, GONE } from '../places/fold/index.js';
import { POSE } from '../places/fold/state.js';

globalThis.document ??= { createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(26), setStyle() {} }, kit = createBoxes(stage), fold = createFold(stage, kit);
const at = (id, into, more = {}) => fold.update({ zoom: LAYERS.find(l => l.id === id).zoom, level: 3, style: styleAt(weightsAt(3)), into, away: 0, small: false, size: [1440, 900], unit: 800, room: [255, 172, 1270, 590], wider: 1.05, ...more });
/* the boxes that are drawn now, as [x0, x1, y0, y1, z0, z1] */
const drawn = () => { const out = []; fold.group.children.filter(g => g.visible).forEach(g => g.children.filter(c => c.geometry?.attributes?.iHalf).forEach(({ geometry: { attributes: { iHalf: h, iAt: a } }, count }) => { for (let i = 0; i < count; i++) if (h.array[i * 3]) out.push([0, 1, 2].flatMap(k => [a.array[i * 3 + k] - h.array[i * 3 + k], a.array[i * 3 + k] + h.array[i * 3 + k]])); })); return out; };

test('it is there only on the way between an Idea and the stack, and holds nothing', () => {
  assert.equal(turned(1), 0); assert.equal(turned(GONE), 1); assert.equal(turned(0), 1);
  for (const [into, more] of [[1], [0], [0.5, { level: 2 }], [0.5, { zoom: 0.25 }], [0.5, { away: 1 }]]) { assert.equal(at('gate', into, more), null); assert.equal(fold.group.visible, false); }
  assert.equal(fold.holds(1, 3), false);
});

test('at its end it is the plate: every box where the stack has it, seen from the same place', () => {
  for (const [id, plate] of [['gate', gate], ['switch', switch_]]) {
    const v = at(id, 0.4), view = viewOf(LAYERS.findIndex(l => l.id === id)), have = drawn(), { list } = boxesOf(plate, stage);
    assert.deepEqual([v.by, v.alone, v.tilt, v.turn, v.center], [1, 1, view.tilt, view.turn, view.center]);
    const missing = list.filter(({ box }) => !have.some(b => b.every((x, k) => Math.abs(x - box[k]) < 0.02)));
    /* at the Gate the two strips are two halves each, and the two wires that end there are the beams themselves */
    assert.equal(missing.length, id === 'gate' ? 4 : 0, `${id}: ${JSON.stringify(missing)}`);
  }
});

test('nothing jumps on the way', () => {
  for (const id of ['gate', 'switch']) {
    let was = null;
    for (let into = 0.999; into > 0.4; into -= 0.004) {
      at(id, into);
      const all = drawn();
      for (const b of all) assert.ok(b.every(Number.isFinite), id);
      if (was?.length === all.length) all.forEach((b, i) => b.forEach((x, k) => assert.ok(Math.abs(x - was[i][k]) < 2.5, `${id}: a box jumps from ${was[i]} to ${b} at ${into.toFixed(3)}`)));
      was = all;
    }
  }
});

test('nothing passes through a hill: what the plate has besides the inputs comes only when the paper is flat', () => {
  assert.ok(turned(0.8) > 0.3); at('gate', 0.8); const early = drawn().length;
  at('gate', GONE); assert.ok(early <= 5 && drawn().length > 40, `${early} of ${drawn().length}: the ground and four feet, and then all of it`);
});

/* the Block: its Idea as a hand has left it (6 lanes and 6 adders, of which these are flipped), and its plate on the stack with so many adders */
const idea = createWaiting(stage, kit, [0, 0, 17, 6.75], 1, 0), onStack = new THREE.Group(), real = block(stage, onStack, createBuilder(stage, kit, onStack)), kinds = boxesOf(block, stage).all.map(q => q.tone), GO = goneAt(LAYERS.find(l => l.id === 'blocks').zoom, 3);
let deep = 1;
stage.seen = () => ({ span: 118, center: [POSE.blocks.group.position.x - 0.7 * POSE.blocks.group.scale.x, 0, POSE.blocks.group.position.z], aside: [0, 0], tilt: 0.98, turn: 0 });
const left = (flips = [], serves = 1, rows = 1) => { deep = rows; flips.forEach(f => idea.flip(...f)); idea.update({ t: 1, level: 3, dt: 0, still: true, near: 1, deep }); real.update(0, { still: true, set: { serves } }); };
const boxesIn = m => { const { iHalf: { array: h }, iAt: { array: a } } = m.geometry.attributes; return Array.from({ length: m.count }, (_, i) => (h[i * 3] ? [0, 1, 2].flatMap(k => [a[i * 3 + k] - h[i * 3 + k], a[i * 3 + k] + h[i * 3 + k]]) : null)); };
const onWay = into => { const v = at('blocks', into, { plate: { group: onStack } }), g = fold.group.children.find(c => c.visible && c.type === 'Group'); return { v, g, boxes: boxesIn(g.children.find(c => c.geometry?.attributes?.iHalf)) }; };
/* a box where it lies in the world */
const world = (b, g) => b.map((v, k) => g.position.getComponent(k >> 1) + v * g.scale.getComponent(k >> 1));
const near = (a, b, by) => a.every((v, k) => Math.abs(v - b[k]) < by);

test('the Block: only today\'s, and only from its Idea', () => {
  left();
  for (const more of [{ level: 2.9 }, { made: 1 }, { away: 1 }]) { assert.equal(at('blocks', 0.7, { plate: { group: onStack }, ...more }), null); assert.equal(fold.group.visible, false); }
  assert.equal(goneAt(LAYERS.find(l => l.id === 'blocks').zoom, 3, 1), 0);
});

test('the Block: it begins as its Idea was left, and ends as its plate is set, box for box', () => {
  for (const [flips, serves, rows] of [[[], 1, 1], [[['lanes', 0], ['lanes', 5], ['adders', 1], ['adders', 5]], 8, 1.7], [[['adders', 2], ['adders', 3], ['adders', 4]], 16, 0.85]]) {
    left(flips, serves, rows);
    const first = onWay(0.99999), its = POSE.blocks.group, was = boxesIn(its.children.find(c => c.geometry?.attributes?.iHalf)).filter(b => b[3] - b[2] > 0.02).map(b => world(b, its)), have = first.boxes.filter(Boolean).map(b => world(b, first.g));
    for (const b of was) assert.ok(have.some(h => near(h, b, 0.02)), `the Idea has ${b}`);
    assert.ok(have.every(h => was.some(b => h[0] > b[0] - 0.1 && h[1] < b[1] + 0.1 && h[4] > b[4] - 0.1 && h[5] < b[5] + 0.1) || h[3] < 0.2), 'and nothing else is seen');
    const { v, g, boxes } = onWay(GO), view = viewOf(LAYERS.findIndex(l => l.id === 'blocks')), plate = boxesIn(onStack.children.find(c => c.geometry?.attributes?.iHalf));
    assert.deepEqual([v.by, v.alone, v.tilt, v.turn], [1, 1, view.tilt, view.turn]);
    plate.forEach((b, i) => { if (b[2] === 0 || b[3] > 0.5) assert.ok(near(boxes[i], b, 0.02), `with ${serves}: ${kinds[i]} ${i} is ${boxes[i]}, on the plate ${b}`); else assert.equal(boxes[i], null); });
    view.center.forEach((c, k) => assert.ok(Math.abs(g.position.getComponent(k) + c * g.scale.x - v.center[k]) < 1e-6));
  }
});

test('the Block: nothing jumps, and nothing passes through another', () => {
  for (const [flips, serves, rows] of [[[], 1, 1], [[['lanes', 1], ['lanes', 3], ['adders', 0]], 8, 1.7]]) {
    left(flips, serves, rows);
    let was = null;
    for (let into = 0.999; into > GO - 0.02; into -= 0.004) {
      const { boxes } = onWay(into), of = tone => boxes.filter((b, i) => b && kinds[i] === tone), say = `at ${into.toFixed(3)}`;
      boxes.forEach((b, i) => { if (b) assert.ok(b.every(Number.isFinite) && (!was?.[i] || near(b, was[i], 4)), `${kinds[i]} ${i} jumps from ${was?.[i]} to ${b} ${say}`); if (b && was && !was[i]) assert.ok(b[3] < 0.9 || b[1] - b[0] < 2.6, `${kinds[i]} ${i} is there at once ${say}`); });
      was = boxes;
      const lanes = of('copper').filter(b => b[4] < 14.5 && b[5] - b[4] > 0.4 && b[3] > 0.7), starts = Math.min(...lanes.map(b => b[0])), [sheet] = of('board');
      for (const b of of('memory')) if (b[3] > 0.8) assert.ok(b[1] < starts, `the memory comes up through a lane ${say}`);
      if (sheet[0] < Math.max(...lanes.map(() => -20))) assert.ok(sheet[3] < 0.79, `the sheet is higher than what lies on it ${say}`);
    }
  }
});

test('it ends in the very room the plate has on the page, whatever that is', () => {
  left();
  for (const id of ['gate', 'switch', 'blocks']) { const v = at(id, 0.4, { size: [1280, 720], plate: { group: id === 'blocks' ? onStack : undefined, room: [205, 100, 1075, 448] } }); assert.ok(Math.abs(v.aside[0]) < 1e-9 && Math.abs(v.aside[1] - (274 / 720 - 0.5)) < 1e-9, id); }
});
