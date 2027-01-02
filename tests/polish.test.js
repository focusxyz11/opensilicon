/* The machine that polishes (engines/tools/polish.js), and what its picture makes of it. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRESS, SLIDES, TURNS, forceAt, polishAt, pressed, slidesAt, unevenAt, weighs } from '../engines/tools/polish.js';
import { CURRENT, CUT, fillAt, trenchesAt } from '../engines/tools/fill.js';
import { VOLTS } from '../engines/tools/carve.js';
import { HANDS } from '../places/fab/inside/index.js';

const near = (a, b, by) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`), usual = CURRENT.usual;

test('how hard: the whole wafer is pressed as if somebody stood on it', () => { near(forceAt(PRESS.usual), 728, 1); near(weighs(PRESS.usual), 74, 0.5); });

test('pad and wafer turn almost alike, and so the pad goes by everywhere equally fast', () => {
  near(SLIDES, TURNS.pad / 60 * 2 * Math.PI * 0.19, 1e-9);
  assert.ok(unevenAt(TURNS.wafer) < 1.15 && unevenAt(0) > 5);
  near(unevenAt(TURNS.pad), 1, 1e-9);   // were they quite the same, there would be no difference at all
  for (const turned of [0, 1, 2, 3]) near(slidesAt(150, turned, TURNS.pad), SLIDES, 1e-9);
});

test('the pad presses most on what stands highest, and all together as hard as it is pressed', () => {
  const high = [0, 0, 4, 0, 0, 1, 0, 0], soft = pressed(high, 2), hard = pressed(high, 60), mean = p => p.on.reduce((a, b) => a + b) / high.length;
  near(mean(soft), 2, 1e-6); near(mean(hard), 60, 1e-6);
  assert.ok(soft.on[2] > soft.on[5] && soft.on[0] === 0, 'pressed gently it does not reach the low places'); assert.ok(hard.on[0] > 0, 'pressed hard it does');
});

test('the harder, the quicker; too hard, and the copper is hollowed out', () => {
  const { wire } = fillAt(usual), way = [PRESS.least, 5, PRESS.usual, 20, 40, PRESS.most].map(p => polishAt(p, usual));
  way.slice(1).forEach((d, i) => { assert.ok(d.seconds < way[i].seconds); assert.ok(d.hollow > way[i].hollow + 0.2, `${d.hollow} after ${way[i].hollow}`); });
  assert.ok(way[2].hollow < 0.06 * CUT.deep && way.at(-1).hollow > 0.15 * CUT.deep);
  for (const d of way) {
    assert.ok(d.bare !== null && d.bare < d.seconds, 'the glass is bare in the end'); assert.ok(d.worn > 0 && d.worn < 2, 'and hardly worn');
    assert.ok(d.high.at(-1).every((h, x) => wire[x] || h <= 0.3)); d.high.slice(1).forEach((h, i) => assert.ok(h.every((v, x) => v <= d.high[i][x] + 1e-9), 'what is gone is gone'));
  }
});

test('it gets the wafer that Fill has filled: as high as that stands, with its wires, its holes and its hand', () => {
  assert.deepEqual(polishAt(PRESS.usual, 8).high[0], fillAt(8).over);
  const g = trenchesAt(); fillAt(8).wire.forEach((w, x) => assert.equal(w, g[(CUT.sky + 3) * CUT.wide + x] < 0.5));
  assert.deepEqual(polishAt(PRESS.usual, 3, VOLTS.least).high[0], fillAt(3, VOLTS.least).over, 'and the trenches that Carve has dug before it');
  assert.ok(HANDS.polish.after === HANDS.fill && HANDS.fill.after === HANDS.carve);
});
