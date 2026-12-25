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
import { HOME, MACHINES, of } from '../lab/atlas.js';

test('the mind’s work goes along onto the machine: whole at first, one piece on each of the eight packages at last, and never a jump', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), stack = createStack(stage, kit), land = createLanding(stage, kit, stack), door = stack.doorOf(0);
  const near = f => 0.12 ** ((f * f * (3 - 2 * f)) * 0.35 + f * 0.65), at = f => land.place(f, near(f), door), mid = q => [0, 2, 4].map(k => (q[k] + q[k + 1]) / 2);
  const whole = at(0.3); assert.ok(Math.abs(Math.max(...whole.map(q => q[5])) - Math.min(...whole.map(q => q[4])) - 19) < 0.2, 'the pile');
  const down = at(0.88).map(q => mid(q).map((v, k) => (v - door.at[k]) / door.scale));
  for (const [i, [x, , z]] of down.entries()) { assert.ok(Math.abs(x - [-25, -10, 5, 20][i % 4]) < 0.2 && Math.abs(z - [-9.6, 9.6][Math.floor(i / 4)]) < 0.2, `${i} lies on its package`); }
  let was = at(0.02);
  for (let f = 0.03; f < 0.995; f += 0.01) { const now = at(f); now.forEach((q, i) => { assert.ok(q.every(Number.isFinite) && q[0] < q[1] && q[2] < q[3] && q[4] < q[5]); assert.ok(Math.hypot(...mid(q).map((v, k) => v - mid(was[i])[k])) / near(f) < 9, `a jump at ${f.toFixed(2)}`); }); was = now; }
  land.draw(null); assert.equal(land.group.visible, false);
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
