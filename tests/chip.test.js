/* The chip and the way down to the switch: every size is sourced or says it is drawn, the wiring is eighteen layers
   that alternate, and what lies over the switches lifts off one thing at a time with no gap and no jump. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIE, BUMP, LAYERS, STACK_TOP, LIFTS, VIEW, PACE, spanAt } from '../places/chip/size.js';
import { liftsAt, focusAt, marksAt } from '../places/chip/index.js';
import { fact, figure } from '../engines/data/facts.js';
import { SIZE } from '../places/switch/size.js';
import { createDials, DIALS } from '../kit/dials.js';

test("the wiring is another chip's, and says which of its sizes are published", () => {
  const f = fact('intel-4-wiring');
  assert.match(f.verified, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(LAYERS.length, f.figures.layers.value, 'as many layers as the fact gives');
  assert.deepEqual(LAYERS.filter(l => l.sourced).map(l => l.pitch), [figure(f.id, 'm0Pitch').value, SIZE.gatePitch, figure(f.id, 'm2Pitch').value, SIZE.gatePitch, figure(f.id, 'm4Pitch').value]);
  LAYERS.forEach((l, i) => {
    assert.equal(l.along, i % 2 ? 'z' : 'x', 'layers alternate, the lowest across the gates');
    if (i > 0) assert.ok(l.y >= LAYERS[i - 1].y + LAYERS[i - 1].tall, `${l.name} lies clear of the layer under it`);
    if (i > 4) assert.ok(l.pitch >= LAYERS[i - 1].pitch, 'wires get coarser going up');
  });
  assert.ok(LAYERS[0].y >= SIZE.rise + SIZE.contact, 'the lowest wires sit on the contacts');
  assert.ok(STACK_TOP < DIE.thick / 50, 'all the wiring is a thin skin on the die');
  const src = readFileSync(new URL('../places/chip/size.js', import.meta.url), 'utf8');
  for (const name of ['side', 'thick', 'BUMP', 'COAT']) assert.match(src.split('\n').find(l => l.includes(name + ':') || l.includes(name + ' =')), /drawn|standard/, `${name} says where it comes from`);
  assert.match(marksAt(1e4), /Intel 4/, 'the frame says on screen whose wiring this is');
  assert.match(marksAt(VIEW.chip), /face up/);
  assert.ok(BUMP.across < BUMP.pitch);
});

test('what lies over the switches lifts off in order, with no gap and no jump', () => {
  assert.equal(LIFTS.length, LAYERS.length + 1);
  LIFTS.forEach((l, i) => {
    assert.ok(l.from > l.to);
    if (i > 0) assert.equal(l.from, LIFTS[i - 1].to, 'each lift starts where the last ended');
  });
  assert.ok(LIFTS.at(-1).to > VIEW.gate && LIFTS[0].from < VIEW.chip, 'all of it happens between the chip and the gate');
  assert.ok(liftsAt(VIEW.chip).every(v => v === 0) && liftsAt(VIEW.switch).every(v => v === 1));
  /* the height in focus goes down steadily and never jumps */
  let last = focusAt(VIEW.chip);
  for (let s = VIEW.chip; s > VIEW.switch; s /= 1.01) {
    const y = focusAt(s);
    assert.ok(y <= last + 1e-6 && last - y < Math.max(60, last * 0.2), `focus near ${Math.round(s)} nm`);
    last = y;
  }
  assert.equal(focusAt(VIEW.switch), 36);
});

test('the zoom is paced by what there is to see: every lift gets the same share of the dial', () => {
  assert.ok(Math.abs(spanAt(0) / VIEW.chip - 1) < 1e-9);
  assert.ok(Math.abs(spanAt(PACE.gate) - VIEW.gate) < 1e-6, 'the paced zoom ends at the gate');
  let last = spanAt(0);
  for (let z = 0.001; z <= PACE.gate; z += 0.001) { const s = spanAt(z); assert.ok(s < last, `the view only narrows, at ${z.toFixed(3)}`); last = s; }
  const share = (PACE.down - PACE.lifts) / LIFTS.length;
  LIFTS.forEach((l, i) => {
    assert.ok(Math.abs(spanAt(PACE.lifts + i * share) / l.from - 1) < 1e-9, `${l.what} starts on its mark`);
    /* in the first part of its turn it lies still, by the end it is off */
    assert.equal(liftsAt(spanAt(PACE.lifts + (i + 0.2) * share))[i], 0);
    assert.ok(liftsAt(spanAt(PACE.lifts + (i + 1) * share))[i] > 1 - 1e-6);
  });
});

test('the way down is a journey: the zoom dial has a top speed', () => {
  const d = createDials();
  d.set('zoom', 1);
  d.tick(0.1);
  assert.ok(d.value('zoom') <= DIALS.zoom.speed * 0.1 + 1e-9);
  for (let i = 0; i < 1200; i++) d.tick(1 / 60);
  assert.equal(d.value('zoom'), 1);
});
