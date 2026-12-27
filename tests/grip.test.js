/* What a hand can hold on a plate (kit/grip.js): it goes as far as its slider, it lies where the slider is and stays there when it is let go, and in a real browser a hand on it
   changes the machine and a hand beside it only turns the picture */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { createStack } from '../places/stack/index.js';
import { createBoxes } from '../kit/boxes.js';
import { drawn, nearest } from '../kit/grip.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import { PULL, asItIs, between, placeOf, sliderAt, steps, valueAt } from '../lab/sliders.js';
import { ROAD } from '../engines/wait.js';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());

test('a knob lies where its slider is, all the way from one end to the other, and the hand sets what is under it', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, stack = createStack(stage, createBoxes(stage)), held = [];
  LAYERS.forEach((p, i) => {
    stack.show({ open: 1, at: i, of: LAYERS.map(() => 0) });
    const g = stack.grip(i); if (!g) return;
    held.push(p.id); assert.equal(g.k, sliderAt(`${p.id}/stack`), `${p.id}: the knob and the slider set the same`);
    const rest = v => { const set = { ...asItIs(), [g.k]: v }; for (let k = 0; k < 90; k++) stack.sets[0][i].update(k / 30, { dt: 1 / 30, busy: 0.1, road: set.road / ROAD, set }); return g.at(); }, off = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]));
    const all = PULL[g.k].among ?? Array.from({ length: steps(g.k) + 1 }, (_, n) => valueAt(g.k, n / steps(g.k)));
    for (const v of all) { const q = rest(v); assert.ok(q.every(Number.isFinite)); assert.ok(off(q, g.on(v)) < 0.05, `${p.id}: at ${v} the knob is ${off(q, g.on(v))} beside its way`); }
    /* held, it is where the hand has it, also between two of a few; and let go, it does not spring: it is there already, or goes on to the value it was nearest to */
    for (const u of [0, 0.23, 0.5, 0.81, 1]) { const v = between(g.k, u), set = valueAt(g.k, u); rest(all[0]); g.hold(v); const there = rest(set); assert.ok(off(there, g.on(v)) < 0.05, `${p.id}: held at ${v}`); g.hold(null); assert.ok(off(rest(set), g.on(set)) < 0.05); if (!PULL[g.k].among) assert.ok(off(there, g.on(set)) < 1.2, `${p.id}: let go at ${v}, it springs by ${off(there, g.on(set))}`); }
  });
  assert.deepEqual(held, LAYERS.map(p => p.id).filter(id => id !== 'gate'));   // how wide the Gate's sheets are lies along the view and is a few pixels: two strangers did not feel what they pulled, so there it is the slider's assert.ok(MACHINES.length > 1);
});

test('the thing is where its way comes nearest to the hand, and never stops between two of its few values', () => {
  const way = [{ u: 0, x: 0, y: 0 }, { u: 0.5, x: 100, y: 25 }, { u: 1, x: 100, y: -75 }];   // aslant, and then round a corner
  assert.equal(nearest(way, [-50, 10]), 0); assert.equal(nearest(way, [140, -90]), 1); assert.ok(Math.abs(nearest(way, [100, -25]) - 0.75) < 1e-9);
  const u = nearest(way, [50, 0]); assert.ok(Math.abs(u * 200 - 50 * 100 / 106.25) < 1e-6, 'a hand that pulls level across takes it along');
  for (const n of [4, 5, 6]) { let was = -1; for (let i = 0; i <= 600; i++) { const at = drawn(i / 600, n), to = at * (n - 1); assert.ok(at > was, 'it always goes with the hand'); was = at; assert.ok(Math.abs(to - Math.round(to)) < 0.061, 'let go here, it would glide'); assert.equal(Math.round(to - 1e-9), Math.round(i / 600 * (n - 1) - 1e-9)); } }
});

test('a hand on the knob changes the machine and does not turn the picture; a hand beside it only turns it', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), wrong = []; page.on('pageerror', e => wrong.push(e.message));
  const knob = () => page.evaluate(() => { const g = document.querySelector('.grip'), m = /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(g.style.transform); return { x: +m[1], y: +m[2], on: +g.style.opacity > 0.95 }; });
  const said = () => page.evaluate(() => document.querySelector('.control input').getAttribute('aria-valuetext')), turned = () => page.evaluate(() => ['turn', 'tilt'].map(k => window.__lab.dials.value(k)));
  const pull = async (x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x + dx * i / 6, y + dy * i / 6); await page.waitForTimeout(40); } await page.waitForTimeout(500); const v = await said(); const n = await page.evaluate(() => window.__lab.frames); await page.mouse.up(); await page.waitForTimeout(900); await page.waitForFunction(k => window.__lab.frames >= k, n + 20, { timeout: 60000 }); return v; };
  try {
    await page.goto(`${server.url}?batch=1#package-stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 });
    /* what a pull did is said again while the hand still holds, for the words may not speak of another road than the picture shows */
    await page.waitForFunction(() => +document.querySelector('.grip').style.opacity > 0.95 && window.__lab.frames > 5, null, { timeout: 60000 });
    const says = () => page.evaluate(() => document.querySelector('.caption .did p:last-child').textContent), k = await knob(); await pull(k.x, k.y, 0, 25); await page.waitForFunction(() => !document.querySelector('.caption .did').hidden, null, { timeout: 60000 });
    const was = await says(), q = await knob(); await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.move(q.x, q.y - 30, { steps: 4 });
    await page.waitForFunction(t => { const p = document.querySelector('.caption .did p:last-child').textContent; return p && p !== t; }, was, { timeout: 60000 }); await page.mouse.up(); await page.evaluate(v => window.__lab.pull('road', v), PULL.road.start);
    for (const [address, dx, dy] of [['package/stack', 0, -40], ['mind/stack', 0, 40], ['machine/stack', 90, 25], ['chip/stack', -110, -35], ['blocks/stack', -150, -45], ['switch/stack', 0, 40], ['atom/stack', 120, 30]]) {
      await page.evaluate(a => window.__lab.be(a), address); await page.waitForFunction(() => +document.querySelector('.grip').style.opacity > 0.95 && window.__lab.frames > 5, null, { timeout: 60000 }); await page.waitForTimeout(1200);
      const was = await said(), k = await knob(), d = await turned(), now = await pull(k.x, k.y, dx, dy); assert.notEqual(now, was, `${address}: nothing changed`); assert.equal(await said(), now, `${address}: it let go of what was set`);
      assert.deepEqual(await turned(), d, `${address}: the picture turned`);
      const beside = await page.evaluate(([x, y]) => { while (y > 60 && document.elementFromPoint(x, y)?.tagName !== 'CANVAS') y -= 10; return y; }, [k.x - 260, k.y + 40]);   // on the picture, and not on its words
      await pull(k.x - 260, beside, d[0] > 0 ? 90 : -90, 0); /* back, for it turns only so far */ assert.equal(await said(), now, `${address}: a hand on the picture changed the machine`); assert.ok(Math.abs((await turned())[0] - d[0]) > 0.03, `${address}: the picture did not turn`);
    }
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});
