/* On the stack: from one machine to another in one wave, and from the Mind to the Machine with its work in sight. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { createStack } from '../places/stack/index.js';
import { createLanding } from '../places/lands/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { HOME, LAYERS, MACHINES, of } from '../lab/atlas.js';
import { SHARES } from '../engines/share.js';
import { SLIDERS } from '../lab/sliders.js';

const AS_IT_IS = Object.fromEntries(SLIDERS.map(s => [s.id, s.start]));
test('the mind’s work goes along into the machine: the pile itself, whole at first, and at last inside what works on it, in every machine and however many share it; never a jump', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), stack = createStack(stage, kit), land = createLanding(stage, kit, stack), door = () => stack.doorOf(0), near = f => 0.12 ** ((f * f * (3 - 2 * f)) * 0.35 + f * 0.65), mid = q => [0, 2, 4].map(k => (q[k] + q[k + 1]) / 2);
  const all = (l, k) => [Math.min(...l.map(q => q[2 * k])), Math.max(...l.map(q => q[2 * k + 1]))], tick = (m, set = {}, still = false) => { const of = LAYERS.map(() => m); stack.show({ only: 1, open: 1, at: 1, of }); stack.tick(1 / 30, { still, pace: LAYERS.map(() => 0.8), of: [of], troubles: [], set: { ...AS_IT_IS, ...set } }); };
  const pile = () => stack.plate(0).spots.find(s => ['layers', 'ours'].includes(s.id)).boxes[0];
  for (const [m, set, many] of [[0, {}, 6], [0, { bits: 4 }, 6], ...SHARES.slice(1).map(share => [0, { share }, 6 * share]), [1, {}, 30], [2, { share: 8 }, 30], [3, {}, 60], [4, {}, 4]]) {
    for (let k = 0; k < 60; k++) tick(m, set);
    const at = f => land.place(f, near(f), door()).map(p => p.box), first = at(0.01), what = `machine ${m}, ${JSON.stringify(set)}`; assert.equal(first.length, many, what);
    assert.ok(Math.abs(all(first, 1)[1] - pile()[3]) < 0.3 && Math.abs(all(first, 0)[1] - pile()[1]) < 1e-6 && Math.abs(all(first, 2)[1] - all(first, 2)[0] - (pile()[5] - pile()[4])) < 1e-6, `${what}: it begins as the pile that stood there`);
    const { places } = stack.plate(1).holds(1), end = at(0.97).map(q => q.map((v, k) => (v - door().at[k >> 1]) / door().scale));
    for (const q of end) assert.ok(places.some(p => q.every((v, k) => (k % 2 ? v < p.in[k] + 1e-6 : v > p.in[k] - 1e-6))), `${what}: it ends inside`);
    for (const p of places) assert.ok(end.some(q => mid(q).every((v, k) => v > p.in[2 * k] && v < p.in[2 * k + 1])), `${what}: each gets its piece`);
    let was = at(0.02);
    for (let f = 0.03; f < 0.995; f += 0.01) { const now = at(f); now.forEach((q, i) => { assert.ok(q.every(Number.isFinite) && q[0] < q[1] && q[2] < q[3] && q[4] < q[5]); assert.ok(Math.hypot(...mid(q).map((v, k) => v - mid(was[i])[k])) / near(f) < 9, `${what}: a jump at ${f.toFixed(2)}`); }); was = now; }
    tick(m, set); for (const [i, s] of [[0, 'lends'], [1, 'holds']]) assert.equal(typeof stack.plate(i)[s], 'function', what);
  }
  /* what is on its way is on the plate no more, and it is there again at once when the way is over, also for whoever asked for stillness */
  for (let k = 0; k < 60; k++) tick(0);
  for (const still of [false, true]) {
    stack.plate(0).lends(null); tick(0, {}, still);
    const seen = () => { const boxes = stack.sets[0][0].g.children.find(c => c.isInstancedMesh), half = boxes.geometry.attributes.iHalf; return Array.from({ length: half.count }, (_, i) => half.getX(i) > 0).slice(50, 56).filter(Boolean).length; };
    const before = seen(); land.draw(0, 0.5, near(0.5), door()); assert.ok(land.group.visible); assert.equal(seen(), 0); land.draw(null); assert.equal(land.group.visible, false); assert.equal(seen(), before); assert.equal(before, 6);
  }
});

const browser = await open().catch(() => null);

test('any machine is reached from any other in about five seconds, never by way of a third; and whoever turns round is back', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 900, height: 600 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(`${server.url}?batch=1#stack`);
    await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 });
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    /* seconds from one to the other, and every machine that stood there on the way; turn: after so many seconds the visitor goes back */
    const way = (from, to, turn = null) => page.evaluate(async ([from, to, turn]) => {
      const l = window.__lab, d = l.dials, met = new Set(), wait = () => new Promise(r => requestAnimationFrame(r)); l.be(from);
      for (let k = 0; k < 20; k++) await wait();
      const t0 = performance.now(), name = a => `#${a.replace(/^whole\//, '').replace(/[/+~]/g, '-')}`; let end = to; l.go(to);
      while (performance.now() - t0 < 20000) { await wait(); met.add(d.value('made')); if (turn !== null && performance.now() - t0 > turn * 1000) { end = from; l.go(from); turn = null; } if (turn === null && location.hash === name(end) && !d.value('swap')) break; }
      return { s: (performance.now() - t0) / 1000, met: [...met], at: d.value('made') };
    }, [from, to, turn]);
    for (const [from, to, m] of MACHINES.flatMap((_, a) => MACHINES.map((_, b) => [of(HOME, a), of(HOME, b), [a, b]]).slice(a + 1))) {
      const w = await way(from, to); assert.deepEqual(w.met, m, `${from} to ${to}`); assert.ok(w.s > 3 && w.s < 7, `${to} takes ${w.s.toFixed(1)} s`);
    }
    const w = await way('whole/stack', 'whole/stack~beneath', 1.5); assert.equal(w.at, 0); assert.ok(w.s < 6, `${w.s} s there and back`);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
