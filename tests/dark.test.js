/* The dark budget: a truthful limit, more than one way to do well, and blocks that go where the hand puts them. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { styleAt } from '../kit/styles.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import dark, { CLUSTERS, LIMIT, LARGEST, SMALLEST, REACHED, ENOUGH, heatOf, heldBack, doneBy, bestFor } from '../engines/dark.js';
import { createDark } from '../places/dark/index.js';
import { find } from '../lab/atlas.js';

const all = r => Array(CLUSTERS).fill(r), run = (list, more = {}) => runEngine(dark, { ...Object.fromEntries(list.map((r, i) => [`c${i}`, r])), ...more });

test('all of it at full speed is far too warm, and slowed down it goes as fast as the measurement it is built on', () => {
  assert.deepEqual(checkEngine(dark, 'dark'), []);
  assert.ok(CLUSTERS * heatOf(1) > 1.7 * LIMIT && CLUSTERS * heatOf(1) <= LARGEST);
  assert.equal(heatOf(0), 0);
  for (let r = 0.12; r < 0.99; r += 0.02) assert.ok(heatOf(r + 0.01) > heatOf(r), 'faster is warmer');
  assert.ok(heatOf(1) > 2.5 * heatOf(0.5), 'and far more so');
  const { goes } = heldBack(all(1));
  assert.ok(Math.abs(goes[0] - REACHED) < 0.03, `it goes at ${goes[0].toFixed(2)} of its named speed; measured ${REACHED.toFixed(2)}`);
  for (const [list, limit] of [[all(1), 300], [[1, 1, 0, 0.5, 0, 1, 0.2, 0.9], 200], [all(0.7), LARGEST]]) { const { asks, goes } = heldBack(list, limit), hot = goes.reduce((s, r) => s + heatOf(r), 0); assert.ok(hot <= Math.max(limit, 0) + 1e-6 || goes.every(r => r < 0.1)); if (asks <= limit) assert.deepEqual(goes, list); }
});

test('what is shared and what waits: one block alone, all together, and none at all', () => {
  assert.ok(Math.abs(doneBy(all(1), 0.3) - 1) < 1e-9);
  assert.ok(Math.abs(doneBy([1, 0, 0, 0, 0, 0, 0, 0], 0) - 1 / CLUSTERS) < 1e-9);
  assert.equal(doneBy(all(0), 0.3), 0);
  assert.equal(run(all(0)).passes, false);
});

test('the best is the best that can be found, within a hundredth or two; and it is another one for a small cooler', () => {
  let seed = 7; const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [alone, limit] of [[0, LIMIT], [0.2, LIMIT], [0.5, 300], [0.2, 200], [0, 150], [0.35, 1000]]) {
    const best = bestFor(alone, limit), does = l => doneBy(heldBack(l, limit).goes, alone);
    assert.ok(best.goes.reduce((s, r) => s + heatOf(r), 0) <= limit + 1e-3);
    let g = all(1), c = does(g);
    for (let i = 0; i < 4000; i++) { const h = g.map(r => (chance() < 0.3 ? (chance() < 0.25 ? 0 : Math.max(0, Math.min(1, r + (chance() - 0.5) * (i < 1500 ? 1 : 0.1)))) : r)), e = does(h); if (e > c) { c = e; g = h; } }
    assert.ok(c <= best.done * 1.02, `${alone}, ${limit} W: ${c} by chance, ${best.done} by us`);
  }
  const lit = limit => bestFor(0.2, limit).goes.filter(Boolean).length;
  assert.equal(lit(LIMIT), CLUSTERS, 'with a large cooler all are on, and slow');
  assert.ok(lit(SMALLEST) < 4, 'with a small one most stay dark');
});

test('it can be won in more than one way, and is not won before a hand has touched it', () => {
  assert.equal(run(all(1)).passes, false);
  assert.ok(run([1, ...Array(7).fill(0.6)]).values.near >= ENOUGH);
  assert.ok(run([1, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72, 0]).values.near >= ENOUGH, 'and with one of them dark');
});

const make = () => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }; return createDark(stage, createBoxes(stage)); };
const STEP = { zoom: find('chip/idea').at.zoom, level: 3, style: styleAt({ idea: 1 }), heat: 0, dt: 1 / 30, still: false, held: false, room: [255, 172, 1270, 595], unit: 800, size: [1440, 900], small: false, wider: 1, close: null, set: { carries: LIMIT } };
const middleOf = b => [0, 2, 4].map(k => (b[k] + b[k + 1]) / 2), DOWN = [0, -1, 0], over = b => { const m = middleOf(b); return [m[0], b[3] + 1e7, m[2]]; };

test('a block goes where it is pushed, a click turns it off and on, and the line in the work moves', () => {
  const t = make();
  assert.equal(t.update({ ...STEP, level: 2 }), null);
  t.update(STEP);
  const box = i => t.state().boxes[i], hold = t.grab({ o: over(box(2)), d: DOWN });
  hold({ dy: 30 }); t.update(STEP);
  const low = t.state().asked[2];
  assert.ok(low < 1 && low > 0.2);
  assert.ok(t.state().asked.every((r, i) => i === 2 || r === 1), 'and only that one');
  hold({ dy: 4000 }); assert.equal(t.state().asked[2], 0, 'pushed all the way down it is dark'); hold({ dy: -4000 }); assert.equal(t.state().asked[2], 1);
  const click = () => t.pick(over(box(2)), DOWN, {}).act.do();
  click(); assert.equal(t.state().asked[2], 0); click(); assert.equal(t.state().asked[2], 1);
  const w = t.spots().find(s => s.id === 'work').boxes[0], line = t.grab({ o: [w[0] * 0.5, w[3] + 1e7, (w[4] + w[5]) / 2], d: DOWN });
  line({ o: [0, w[3] + 1e7, 0], d: DOWN }); assert.ok(Math.abs(t.state().share - 0.5) < 0.02);
  line({ o: [w[1] * 4, w[3] + 1e7, 0], d: DOWN }); assert.ok(t.state().share <= 0.6);
  assert.ok(t.telling().text);
});

test('on a large page and on a small one nothing lies on anything else, and all of it is in the room', () => {
  for (const [room, unit, size] of [[[255, 172, 1270, 595], 800, [1440, 900]], [[12, 210, 378, 600], 800, [390, 844]]]) {
    const t = make(); t.update({ ...STEP, room, unit, size });
    const list = [...t.state().boxes, ...t.spots().slice(1).flatMap(s => s.boxes)], cross = (a, b) => a[0] < b[1] && b[0] < a[1] && a[4] < b[5] && b[4] < a[5];
    list.forEach((a, i) => list.slice(i + 1).forEach(b => assert.ok(!cross(a, b))));
    const v = t.update({ ...STEP, room, unit, size }), px = v.span / unit;
    assert.ok((Math.max(...list.map(b => b[1])) - Math.min(...list.map(b => b[0]))) / px <= room[2] - room[0]);
  }
});
