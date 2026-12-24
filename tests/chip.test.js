/* The chip and the way down to the switch: every size is sourced or says it is drawn, the wiring is eighteen layers
   that alternate, what lies over the switches lifts off one thing at a time with no jump, and no two stretches of the
   way are the same picture. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DIE, BUMP, LAYERS, STACK_TOP, LIFTS, VIEW, PACE, STOPS, TRAY, trayAt, spanAt } from '../places/chip/size.js';
import { focusAt, poseAt } from '../places/chip/index.js';
import { BLOCKS, KINDS } from '../places/chip/blocks.js';
import { liftsAt } from '../places/wires/index.js';
import { wiresOn, supplyPath, BUMP_AT } from '../places/wires/tracks.js';
import { CHIPS } from '../engines/copies.js';
import { standing } from '../lab/atlas.js';
import { wordsAt } from '../words/index.js';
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
  assert.match(wordsAt('wiring/real').sources.join(), /Intel 4/, 'the frame says on screen whose wiring this is');
  assert.match(wordsAt('chip/real').lead, /[Ff]ace up/);
  assert.ok(BUMP.across < BUMP.pitch);
});

test('what lies over the switches lifts off in order, and never jumps', () => {
  assert.equal(LIFTS.length, LAYERS.length + 1);
  LIFTS.forEach((l, i) => {
    assert.ok(l.from > l.to);
    if (i > 0) assert.ok(l.from <= LIFTS[i - 1].to * (1 + 1e-9), 'a thing lifts only once the one over it is off');
  });
  assert.ok(LIFTS.at(-1).to > VIEW.gate && LIFTS[0].from < VIEW.chip, 'all of it happens between the chip and the gate');
  assert.ok(liftsAt(VIEW.tray).every(v => v === 0) && liftsAt(VIEW.switch).every(v => v === 1));
  let last = focusAt(VIEW.tray);
  for (let s = VIEW.tray; s > VIEW.switch; s /= 1.01) {
    const y = focusAt(s);
    assert.ok(Math.abs(last - y) < s * 0.03, `the camera's aim moves less than a thirtieth of the picture near ${Math.round(s)} nm`);
    last = y;
  }
  assert.equal(focusAt(VIEW.switch), 36);
});

test('the zoom only narrows, and meets every stop on its mark', () => {
  for (const k of ['tray', 'chip', 'blocks', 'wiring', 'gate']) assert.ok(Math.abs(spanAt(STOPS[k]) / VIEW[k] - 1) < 1e-9, k);
  let last = spanAt(0);
  for (let z = 0.001; z <= PACE.gate; z += 0.001) { const s = spanAt(z); assert.ok(s < last, `the view only narrows, at ${z.toFixed(3)}`); last = s; }
  let p = poseAt(0);
  for (let z = 0.002; z <= PACE.gate; z += 0.002) { const q = poseAt(z); assert.ok(Math.abs(q.tilt - p.tilt) + Math.abs(q.turn - p.turn) < 0.05, 'the camera turns smoothly'); p = q; }
});

test('the way down never shows one kind of picture for long', () => {
  /* the owner's eyes blurred over a long run of like views: no address may hold for more than a fifth of the dial */
  const seen = [];
  for (let z = 0; z < PACE.gate; z += 0.005) { const n = standing(z).address; if (seen.at(-1)?.n === n) seen.at(-1).k++; else seen.push({ n, k: 1 }); }
  assert.equal(new Set(seen.map(s => s.n)).size, seen.length, 'each is met once');
  assert.ok(seen.length >= 6);
  for (const s of seen) assert.ok(s.k * 0.005 <= 0.2, `${s.n} holds for ${(s.k * 0.005).toFixed(2)} of the way`);
  /* and the wires are never an unbroken field: most tracks are in pieces, some are bare, and power wires keep a steady step */
  for (const layer of [2, 8, 15, 17]) {
    const reach = LAYERS[layer].pitch * 60, tracks = Array.from({ length: 72 }, (_, t) => wiresOn(layer, t, reach));
    assert.equal(tracks.filter(w => w.length === 1 && w[0][2] > 1).length, layer >= 16 ? 8 : 6);
    const cover = tracks.flat().reduce((a, [x0, x1]) => a + x1 - x0, 0) / (72 * 2 * reach);
    assert.ok(cover > 0.2 && cover < 0.62, `M${layer} is ${(cover * 100).toFixed(0)}% wire`);
    assert.deepEqual(wiresOn(layer, 5, reach).filter(([a, b]) => a > -reach / 2 && b < reach / 2), wiresOn(layer, 5, reach * 2).filter(([a, b]) => a > -reach / 2 && b < reach / 2), 'a piece stays where it is however wide the view');
  }
});

test('the chip is a city of blocks, drawn, with more to see at every size', () => {
  assert.ok(BLOCKS.length > 150);
  for (const b of BLOCKS) assert.ok(b[0] < b[1] && b[2] < b[3] && Math.max(...b.slice(0, 4).map(Math.abs)) < DIE.side / 2 && KINDS.includes(b[4]));
  for (const size of [6e6, 2e6, 4e5]) assert.ok(new Set(BLOCKS.filter(b => b[0] < size / 2 && b[1] > -size / 2 && b[2] < size / 2 && b[3] > -size / 2).map(b => b[4])).size >= 2, `two kinds in a view ${size} nm wide`);
  assert.match(wordsAt('blocks/real').guess, /floor plan/, 'the frame says it is our guess');
});

test('the supply runs unbroken from its bump to the rail of the gate', () => {
  const path = supplyPath(122);
  assert.equal(path.length, LAYERS.length);
  assert.deepEqual(path[0].from, BUMP_AT);
  path.forEach((p, i) => {
    if (i > 0) assert.deepEqual(p.from, path[i - 1].to, 'each wire starts under the via of the last');
    if (p.layer > 0) assert.equal(p.from[LAYERS[p.layer].along === 'x' ? 1 : 0], p.to[LAYERS[p.layer].along === 'x' ? 1 : 0], 'and runs the way its layer runs');
  });
  assert.equal(path.at(-1).from[1], 122);
  assert.match(wordsAt('topwires/real').guess, /blue light is ours/, 'the frame says the light is not real');
});

test('the chips on the set are the ones the engine follows', () => {
  assert.equal(TRAY.across * TRAY.deep, CHIPS);
  const spots = new Set(Array.from({ length: CHIPS }, (_, i) => trayAt(i).join()));
  assert.equal(spots.size, CHIPS, 'each has its own place');
});

test('the way down is a journey: the zoom dial has a top speed', () => {
  const d = createDials();
  d.set('zoom', 1);
  d.tick(0.1);
  assert.ok(d.value('zoom') <= DIALS.zoom.value + DIALS.zoom.speed * 0.1 + 1e-9);
  for (let i = 0; i < 1200; i++) d.tick(1 / 60);
  assert.equal(d.value('zoom'), 1);
});
