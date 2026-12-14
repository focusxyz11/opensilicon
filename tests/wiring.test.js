/* The chip's wiring (places/chip/size.js, places/chip/wiring.js): its stack keeps its sourced figures, every via
   joins two wires, and the dive at Real goes down through the real gaps: at no step from the chip to the switch does
   the camera stand in a wire or close enough that the picture would cut one (docs/LEVELS.md, "Going down at Real"). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAYERS, WIRING_TOP, WIRING_FACT } from '../places/chip/size.js';
import { layWires, layVias, wireAt, openings } from '../places/chip/wiring.js';
import { poseAt, frameAt, mapFrame } from '../kit/camera.js';
import { weightsAt } from '../kit/levels.js';
import { figure } from '../engines/data/facts.js';
import chip from '../places/chip/index.js';
import sw from '../places/switch/index.js';

test('the stack keeps its sourced figures: its count, its finest pitches, and the gate pitch through the switch', () => {
  assert.equal(LAYERS.length, figure(WIRING_FACT, 'layers').value);
  assert.equal(LAYERS[0].pitch * 1000, figure(WIRING_FACT, 'm0Pitch').value);
  assert.equal(LAYERS[2].pitch * 1000, figure(WIRING_FACT, 'm2Pitch').value);
  assert.equal(LAYERS[1].pitch * 1000, figure('ibm-2nm-nanosheet', 'gatePitch').value);
  assert.equal(LAYERS.filter(L => L.thick).length, figure(WIRING_FACT, 'thick').value);
  for (let i = 1; i < LAYERS.length; i++) {
    assert.ok(LAYERS[i].pitch >= LAYERS[i - 1].pitch * 0.95, `${LAYERS[i].name} is no finer than the layer below`);
    assert.ok(LAYERS[i].y > LAYERS[i - 1].y + LAYERS[i - 1].height, `${LAYERS[i].name} rests above ${LAYERS[i - 1].name}, nothing passes through`);
    assert.notEqual(LAYERS[i].run, LAYERS[i - 1].run, 'each layer runs across the one below');
  }
  assert.ok(WIRING_TOP > 5 && WIRING_TOP < 30, 'the stack is micrometres tall, on a die a hundred thick');
});

test('every via joins a wire above to a wire below, and M0 lands on the switches\' gate lines', () => {
  const holes = openings([0, 0, 0], { tilt: 1.12, turn: -0.45 });
  for (let i = 0; i < 8; i++) {
    let n = 0;
    layVias(i, { R: 40 * LAYERS[i].pitch, holes }, (x0, x1, y0, y1, z0, z1) => {
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      assert.ok(wireAt(i, x, z, holes[i]) && wireAt(i - 1, x, z, holes[i - 1]), `a via of ${LAYERS[i].name} at ${x}, ${z}`);
      const below = i ? LAYERS[i - 1].y + LAYERS[i - 1].height : figure('ibm-2nm-nanosheet', 'stack').value / 1000;
      assert.ok(Math.abs(y0 - below) < 1e-9 && Math.abs(y1 - LAYERS[i].y) < 1e-9, 'it reaches from the top of the one to the bottom of the other');
      n++;
    });
    assert.ok(n > 10, `${LAYERS[i].name} has vias`);
  }
});

/* the gap from a point to a box, in µm */
const gapTo = ([x, y, z], [x0, x1, y0, y1, z0, z1]) =>
  Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1), Math.max(z0 - z, 0, z - z1));

test('the dive at Real goes down through the real gaps: no wire is crossed or cut, on a laptop or a phone', () => {
  const slot = chip.slots[0], top = 100;   // the die's top, in the chip's units (places/chip/size.js)
  const inner = mapFrame(frameAt(sw.view, weightsAt(0)), slot.at, slot.scale);
  const poses = [];
  for (const aspect of [1440 / 900, 390 / 844]) {
    for (let k = 0; k <= 400; k++) poses.push(poseAt(chip.view, { zoom: k / 400, weights: weightsAt(0), inner }, aspect));
    /* and on into the switch, in the chip's units */
    for (let k = 0; k <= 100; k++) {
      const p = poseAt(sw.view, { zoom: k / 100, weights: weightsAt(0) }, aspect);
      poses.push({ position: p.position.map((c, i) => slot.at[i] + c * slot.scale), distance: p.distance * slot.scale });
    }
  }
  const real = sw.view.frames.real;
  const holes = openings(slot.at.map((c, i) => c + real.center[i] * slot.scale - (i === 1 ? top : 0)), real);
  let inside = 0;
  for (const { position, distance } of poses) {
    const at = [position[0], position[1] - top, position[2]], near = distance / 8;
    LAYERS.forEach((L, i) => {
      if (at[1] < L.y - near - L.via || at[1] > L.y + L.height + near + L.via) return;
      inside++;
      const R = Math.hypot(near, L.pitch * 12);
      layWires(i, { cx: at[0], cz: at[2], R, hole: holes[i] }, (...box) => {
        assert.ok(gapTo(at, box.slice(0, 6)) > near, `the camera ${distance.toFixed(3)} µm out cuts a wire of ${L.name}`);
      });
      layVias(i, { cx: at[0], cz: at[2], R, holes }, (...box) => {
        assert.ok(gapTo(at, box.slice(0, 6)) > near, `the camera cuts a via under ${L.name}`);
      });
    });
  }
  assert.ok(inside > 100, 'the dive does pass through the stack');
});
