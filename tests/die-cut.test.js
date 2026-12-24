/* The Chip at Cutaway: every layer has a magnification of its own, and pulled by nothing all of it is true. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKIN, PIECE, highAt, timesAt, pullAt, floorsAt, rounded, wayDown } from '../places/die/cut.js';
import { DIE, LAYERS, STACK_TOP } from '../places/chip/size.js';
import { SIZE } from '../places/switch/size.js';

test('shut, the piece is true: every layer at its own height, and all of it a line on the silicon', () => {
  for (const s of SKIN) assert.equal(timesAt(s, 0), 1);
  assert.ok(Math.abs(highAt(0) - STACK_TOP) < LAYERS.at(-1).pitch, 'as high as the wiring at Real');
  assert.ok(DIE.thick / highAt(0) > 80 && DIE.thick / SKIN[0].true_ > 1e4, 'a hundredth, and the switches a ten-thousandth');
  LAYERS.forEach((L, i) => assert.ok(Math.abs(SIZE.rise + SIZE.contact + L.y - LAYERS[0].y - floorsAt(0)[i + 1]) < 1e-6, L.name));
});

test('pulled apart, the finer a layer the more it is magnified, and the hand pulls the height', () => {
  assert.equal(SKIN.length, LAYERS.length + 1);
  for (let i = 2; i < SKIN.length; i++) if (LAYERS[i - 1].pitch > LAYERS[i - 2].pitch) assert.ok(SKIN[i].most < SKIN[i - 1].most, `layer ${i}`);
  assert.ok(SKIN[0].most > SKIN[1].most && SKIN.at(-1).most > 10);
  assert.ok(highAt(1) > DIE.thick * 0.8 && highAt(1) < DIE.thick * 1.4 && PIECE.wide < DIE.side / 10);
  let last = -1;
  for (let q = 0; q <= 1; q += 0.05) { const p = pullAt(q), want = highAt(0) + q * (highAt(1) - highAt(0)); assert.ok(p > last); last = p; assert.ok(Math.abs(highAt(p) - want) < 2, 'its top goes where the hand goes'); }
  assert.deepEqual([rounded(1.01), rounded(17.4), rounded(318), rounded(2000)], [1, 17, 320, 2000]);
});

test('the supply comes down through every layer without a gap, within the piece', () => {
  for (let i = LAYERS.length - 1; i > 0; i--) assert.equal(wayDown[i].to, wayDown[i - 1].from, `from layer ${i} to the one below`);
  wayDown.forEach((w, i) => { assert.ok(Math.abs(w.to) < PIECE.wide / 2); if (LAYERS[i].along === 'z') assert.equal(w.from, w.to, 'a wire that runs away from the eye goes nowhere sideways'); });
});
