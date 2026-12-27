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
import { gate, switch_ } from '../places/stack/lower.js';
import { viewOf } from '../places/stack/index.js';
import { boxesOf, createFold, turned, GONE } from '../places/fold/index.js';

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
