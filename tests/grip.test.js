/* What a hand can hold on a plate (kit/grip.js): it goes as far as its slider, it settles where the slider is, and in a real browser a hand on it
   changes the machine and a hand beside it only turns the picture */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { createStack } from '../places/stack/index.js';
import { createBoxes } from '../kit/boxes.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import { PULL, asItIs, placeOf, sliderAt, steps, valueAt } from '../lab/sliders.js';
import { ROAD } from '../engines/wait.js';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());

test('a knob lies where its slider is, all the way from one end to the other, and the hand sets what is under it', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, stack = createStack(stage, createBoxes(stage)), held = [];
  LAYERS.forEach((p, i) => {
    stack.show({ open: 1, at: i, of: LAYERS.map(() => 0) });
    const g = stack.grip(i); if (!g) return;
    held.push(p.id); assert.equal(g.k, sliderAt(`${p.id}/stack`), `${p.id}: the knob and the slider set the same`);
    const rest = v => { const set = { ...asItIs(), [g.k]: v }; for (let k = 0; k < 90; k++) stack.sets[0][i].update(k / 30, { dt: 1 / 30, busy: 0.1, road: set.road / ROAD, set }); return g.at(); }, at = q => (g.way === 'up' ? q[1] : [q[0], q[2]]);
    const all = PULL[g.k].among ?? Array.from({ length: steps(g.k) + 1 }, (_, n) => valueAt(g.k, n / steps(g.k)));
    for (const v of all) { const q = rest(v), said = valueAt(g.k, placeOf(g.k, g.to(at(q)))); assert.ok(q.every(Number.isFinite)); if (PULL[g.k].among) assert.equal(said, v, `${p.id}: ${v}`); else assert.ok(Math.abs(Math.log(said / v)) < 0.09, `${p.id}: ${v} is ${said}`); }
    /* held, it is where the hand is; let go, it goes back to what the slider says */
    const [a, b] = [all[0], all.at(-1)].map(v => at(rest(v))); g.hold(b); assert.ok(Math.hypot(...[at(rest(all[0]))].flat().map((v, n) => v - [b].flat()[n])) < 0.6); g.hold(null); assert.ok(Math.hypot(...[at(rest(all[0]))].flat().map((v, n) => v - [a].flat()[n])) < 0.05);
  });
  assert.deepEqual(held, ['mind', 'machine', 'package']); assert.ok(MACHINES.length > 1);
});

test('a hand on the knob changes the machine and does not turn the picture; a hand beside it only turns it', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), wrong = []; page.on('pageerror', e => wrong.push(e.message));
  const knob = () => page.evaluate(() => { const g = document.querySelector('.grip'), m = /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(g.style.transform); return { x: +m[1], y: +m[2], on: +g.style.opacity > 0.95 }; });
  const said = () => page.evaluate(() => document.querySelector('.control input').getAttribute('aria-valuetext')), door = () => page.evaluate(() => { const r = document.querySelector('.label.door').getBoundingClientRect(); return [r.x, r.y]; });
  const pull = async (x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x + dx * i / 6, y + dy * i / 6); await page.waitForTimeout(40); } await page.waitForTimeout(500); const v = await said(); const n = await page.evaluate(() => window.__lab.frames); await page.mouse.up(); await page.waitForTimeout(900); await page.waitForFunction(k => window.__lab.frames >= k, n + 20, { timeout: 60000 }); return v; };
  try {
    await page.goto(`${server.url}?batch=1#package-stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 });
    for (const [address, dx, dy] of [['package/stack', 0, -40], ['mind/stack', 0, 40], ['machine/stack', 90, 25]]) {
      await page.evaluate(a => window.__lab.be(a), address); await page.waitForFunction(() => +document.querySelector('.grip').style.opacity > 0.95 && document.querySelector('.label.door')?.style.opacity === '1', null, { timeout: 60000 }); await page.waitForTimeout(1200);
      const was = await said(), k = await knob(), d = await door(), now = await pull(k.x, k.y, dx, dy); assert.notEqual(now, was, `${address}: nothing changed`); assert.equal(await said(), now, `${address}: it let go of what was set`);
      const moved = await door(); assert.ok(Math.abs(moved[0] - d[0]) < 8, `${address}: the picture turned by ${moved[0] - d[0]} px`);
      await pull(k.x - 260, k.y + 40, address.startsWith('mind') ? -90 : 90, 0); assert.equal(await said(), now, `${address}: a hand on the picture changed the machine`); /* there and back: it turns only so far */ assert.ok(Math.abs((await door())[0] - moved[0]) > 3 || Math.abs((await door())[1] - moved[1]) > 3, `${address}: the picture did not turn`);
    }
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});
