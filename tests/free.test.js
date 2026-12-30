/* What is free in a solid: the law of the gap, the guests in silicon, and the two pictures that follow them. */

import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import gap, { SILICON, gapAt, free, fermi, sunk, LOWEST, HIGHEST, COLD, HOT, ROOM, ATOMS } from '../engines/gap.js';
import guests, { MOST } from '../engines/guests.js';
import { figure } from '../engines/data/facts.js';
import { BOND } from '../places/atom/index.js';
import { layer } from '../places/free/lattice.js';
import { EXTENT } from '../places/free/freed.js';
import { SOLIDS } from '../places/free/step.js';
import { wideSay } from '../lab/numbers.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const law = i => runEngine(gap, i).values, sheet = i => runEngine(guests, i).values;

test('heat frees as many electrons as were measured, in silicon and in diamond', () => {
  const near = (id, by) => { const n = free(figure(id, 'gap').value, ROOM) * 1e21, told = figure(id, 'free').value; assert.ok(n > told / by && n < told * by, `${id}: ${n}`); };
  near('silicon-gap', 1.3);
  near('diamond-gap', 10);   // known to its power of ten only
  assert.ok(Math.abs(gapAt(ROOM) - SILICON) < 0.01, 'and the gap falls as it is told');
  assert.ok(Math.abs(fermi(-6.001) / fermi(-5.999) - 1) < 0.02, 'the law has no seam');
});

test('however far heat and floor are dragged, the law has an answer: all corners of the two', () => {
  for (const celsius of [COLD, -232, ROOM, HOT]) for (const g of [LOWEST, 0, SILICON, SOLIDS.glass, HIGHEST]) { const v = law({ gap: sunk(g, celsius), celsius }); assert.ok(Object.values(v).every(Number.isFinite) && !/NaN|Infinity/.test(wideSay(v.wide)), `${g} eV at ${celsius} °C`); }
});

test('the higher the step the rarer, the hotter the more; and only a metal does not care', () => {
  let last = 0;
  for (let g = LOWEST; g <= HIGHEST; g += 0.1) { const v = law({ gap: g }); assert.ok(v.atoms >= last && v.atoms >= 1 && v.wide > 0); last = v.atoms; }
  for (const g of [SOLIDS.silicon, SOLIDS.diamond, SOLIDS.glass]) assert.ok(law({ gap: g, celsius: HOT }).atoms < law({ gap: g }).atoms / 1e3);
  assert.ok(Math.abs(law({ gap: SOLIDS.metal, celsius: HOT }).atoms / law({ gap: SOLIDS.metal }).atoms - 1) < 0.1);
  assert.deepEqual([5e3, 6.7e15, 2.8e25].map(wideSay), ['5 µm', '6,700 km', '3 light years']);
});

test('all charges in the sheet together are none, and each guest does what is said of it', () => {
  for (const five of [0, 1, 6, MOST]) for (const three of [0, 1, 6]) for (const celsius of [COLD, -100, ROOM, 500, HOT]) {
    const v = sheet({ five, three, celsius });
    assert.ok(Math.abs(v.electrons + v.kept - v.holes - v.open - (five - three)) < 0.01, `${five}, ${three} at ${celsius}`);
    for (const x of Object.values(v)) assert.ok(x >= 0 && Number.isFinite(x));
  }
  assert.ok(sheet({ five: 1 }).electrons > 0.8 && sheet({ five: 0, three: 1 }).holes > 0.65, 'at room temperature nearly all are free');
  assert.ok(sheet({ five: 1, celsius: -200 }).kept > 0.9, 'cold, it keeps its own');
  assert.ok(sheet({ five: 2, three: 2 }).electrons < 0.01, 'the two kinds cancel each other');
  const hot = sheet({ five: 2, celsius: HOT }); assert.ok(hot.holes > 2 * 2 && hot.electrons / hot.holes < 1.3, 'very hot, the guests no longer matter');
});

test('the layer is a real one: every atom holds three others in it, at the distance they have in the crystal', () => {
  for (const e of Object.values(EXTENT)) {
    const { atoms, bonds, bondsOf } = layer(...e);
    assert.ok(atoms.length > 25 && atoms.length < 120);
    for (const b of bonds) { const [p, q] = [atoms[b.a], atoms[b.b]]; assert.ok(Math.abs(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) - BOND) < 1e-9); assert.notEqual(p.up, q.up); }
    atoms.forEach((p, i) => { assert.ok(bondsOf[i].length <= 3); if (Math.abs(p.x) < e[0] - 0.25 && Math.abs(p.z) < e[1] - 0.25) assert.equal(bondsOf[i].length, 3); });
  }
  assert.ok(ATOMS > 49 && ATOMS < 51);
});

test('whatever a hand does to the atoms, no electron is made of nothing, and the picture comes to what the engine says', async () => {
  const THREE = await import('../kit/vendor/three.min.js');
  globalThis.document ??= { createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
  const { createFreed } = await import('../places/free/freed.js'), f = createFreed({ THREE }, new THREE.Group()), camera = new THREE.PerspectiveCamera();
  const run = (warm, s) => { for (let k = 0; k < s * 30; k++) f.update({ t: 1, warm, volts: 1, dt: 1 / 30, still: false, held: false, small: false, camera }); };
  const sum = () => assert.equal(f.electrons().length - f.holes().length, f.count(1) - f.count(2));
  sum(); assert.equal(f.electrons().length, 1);
  let at = 0; for (const [warm, n] of [[ROOM, 3], [900, 4], [ROOM, 5], [-240, 2], [HOT, 6], [ROOM, 0]]) { for (let k = 0; k < n; k++) { f.turn((at += 7) % f.net().atoms.length); sum(); } run(warm, 12); sum(); }
  run(ROOM, 20); sum();
  const e = f.told(); assert.ok(Math.abs(f.electrons().length - Math.round(e.electrons + e.kept)) <= 1 && Math.abs(f.holes().length - Math.round(e.holes + e.open)) <= 1, `${f.electrons().length} and ${f.holes().length}, told ${JSON.stringify(e)}`);
});

test('turned by a hand as far as it goes, all of the picture with its heat stays over the words, and unturned it is as large as ever', async () => {
  const { fit, turned } = await import('../places/free/view.js'), { FOV } = await import('../kit/stage.js');
  for (const [W, H, box, tilt, points] of [[1440, 900, [259, 176, 1158, 566], 0.27, [[-1.62, 0.1, -0.4], [1.74, 0.55, 0.4], [-1.62, -0.37, 0.79], [1.62, -0.37, 0.79], [1.62, 0.55, -0.4]]], [390, 844, [102, 168, 302, 456], 0.27, [[-1.02, 0.1, -0.4], [1.14, 0.9, 0.4], [-1.02, -0.6, 0.79], [1.02, -0.6, 0.79], [1.02, 0.9, -0.4]]], [1440, 900, [295, 176, 1138, 588], 0.98, [[-2.11, 0.02, -0.82], [2.11, 0.02, -0.82], [-2.11, -0.28, 1.12], [2.11, -0.28, 1.12]]]]) {
    const how = { size: [W, H], unit: Math.min(H / 1.12, W / 1.624) }, mid = [0, 0.1, 0], plain = fit(points, mid, tilt, 0, box, how); assert.deepEqual(turned(points, mid, tilt, 0, box, how, [0, 0]), plain);
    let last = plain.span; for (const up of [-0.042, 0, 0.1575]) for (const round of [-0.245, -0.1, 0, 1e-6, 0.1, 0.245]) {
      const v = turned(points, mid, tilt, 0, box, how, [up, round]), f = H / (2 * Math.tan(FOV * Math.PI / 360)), far = f * v.span / how.unit, t = tilt + up; assert.ok(v.span >= plain.span && v.span < plain.span * 1.6, `${up} ${round}: ${v.span / plain.span}`); assert.deepEqual([v.tilt, v.turn], [tilt, 0]);
      for (const q of points) { const p = q.map((x, k) => x - mid[k]), u = p[0] * Math.sin(round) + p[2] * Math.cos(round), by = f / (far - u * Math.cos(t) - p[1] * Math.sin(t)), x = W * (0.5 + v.aside[0]) + (p[0] * Math.cos(round) - p[2] * Math.sin(round)) * by, y = H * (0.5 + v.aside[1]) - (p[1] * Math.cos(t) - u * Math.sin(t)) * by; assert.ok(y < box[3] + 1 && y > box[1] - 1 && x > box[0] - 1 && x < box[2] + 1, `${W}, ${up} ${round}: ${x}, ${y}`); }
      if (round === 1e-6 && !up) assert.ok(Math.abs(v.span - plain.span) < 1e-3, 'it begins without a jump');
    }
  }
});

const browser = await open().catch(() => null);
after(() => browser?.close());

test('on a phone, tall or short, the heat that is to be dragged lies over the words and not behind them', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve();
  try {
    for (const [width, height] of [[390, 844], [360, 640]]) {
      const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
      await page.goto(`${server.url.split('#')[0]}#atom-larger`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 });
      for (const at of ['atom/larger', 'atom/idea']) {
        await page.evaluate(a => window.__lab.be(a), at);
        for (const turn of [0, 0.7, -0.7]) { await page.evaluate(v => { window.__lab.dials.set('turn', v); window.__lab.dials.set('tilt', v ? 0.45 : 0); }, turn); await page.waitForFunction(() => { const e = [...document.querySelectorAll('.label')].find(l => l.dataset.thing === 'warmth'); return e && +e.style.opacity > 0.9 && e.getBoundingClientRect().bottom + 20 < document.querySelector('.caption').getBoundingClientRect().top; }, null, { timeout: 60000 }); }
      }
      await page.close();
    }
  } finally { server.close(); }
});
