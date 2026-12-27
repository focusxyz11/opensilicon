/* The picture keeps its place (kit/app.js): the way up shows what the way down showed, however hard the wheel is turned; the address goes along; what a
   move did is said without the pile over it moving; one Escape is one step; and a click on the way one is on does nothing. In a real browser */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { DIVE } from '../lab/atlas.js';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());
const visit = async (hash, size, run) => {
  const server = await serve(), page = await browser.newPage({ viewport: size }), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  try { await page.goto(`${server.url}?batch=1${hash}`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; }); await run(page, n => page.evaluate(async n => { const f = window.__lab.frames; while (window.__lab.frames < f + n) await new Promise(r => setTimeout(r, 20)); }, n)); } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
};

test('from the atoms back up one passes every place that was passed on the way down, and the address says each', { skip }, async () => {
  await visit('#atom-real', { width: 1280, height: 800 }, async (page, frames) => {
    await page.mouse.move(640, 380); await frames(40);
    await page.evaluate(() => { window.__met = []; const look = () => { const l = window.__lab, h = location.hash; if (window.__met.at(-1) !== h) window.__met.push(h); if (l.dials.value('up') > 0) window.__left = h; requestAnimationFrame(look); }; look(); });
    for (let i = 0; i < 200; i++) { await page.mouse.wheel(0, -900); await page.waitForTimeout(120); if (await page.evaluate(() => window.__lab.dials.value('zoom') < 0.13)) break; }   // as hard as a hand can turn it
    const { met, left } = await page.evaluate(() => ({ met: window.__met, left: window.__left ?? null }));
    assert.equal(left, null, 'it went out onto the stack on the way');
    assert.deepEqual(met.slice(0, 8), DIVE.filter(p => p.zoom >= 0.12).map(p => `#${p.id}-real`).reverse());
  });
});

for (const [name, size] of [['at a desk', { width: 1440, height: 900 }], ['on a phone', { width: 390, height: 844 }]]) test(`${name} the whole stack stays where it is when more is asked for, and when that is taken back`, { skip }, async () => {
  await visit('#stack', size, async (page, frames) => {
    for (let last = null, now = ''; now !== last; await frames(60)) { last = now; now = await page.evaluate(() => String(document.querySelector('.control input').getBoundingClientRect().x)); }   // measured once it stands still
    const at = () => page.evaluate(() => [...window.__lab.project(-40, 0, 0), ...window.__lab.project(40, 100, 0), document.querySelector('.control input').getBoundingClientRect().x]), was = await at(), near = async what => (await at()).forEach((v, i) => assert.ok(Math.abs(v - was[i]) < 1.5, `${what}: ${v - was[i]} px`));
    for (const n of [24, 95]) { await page.evaluate(n => window.__lab.pull('answers', n), n); await page.waitForFunction(() => !document.querySelector('.caption .did').hidden, null, { timeout: 30000 }); await frames(30); await near(`${n} answers`); }
    await page.evaluate(() => window.__lab.pull('answers', 1)); await frames(30); await near('one again');
  });
});

test('Escape goes one step: to the way of drawing one came from, onto the plate, to the whole; and a click on the way one is on does nothing', { skip }, async () => {
  await visit('#gate-stack', { width: 1280, height: 800 }, async (page, frames) => {
    const comes = to => page.waitForFunction(h => location.hash === h, to, { timeout: 60000 });
    for (const to of ['larger', 'idea']) { await page.evaluate(t => [...document.querySelectorAll('.stop')].find(b => b.textContent === t).click(), { larger: 'Larger than life', idea: 'Idea' }[to]); await comes(`#gate-${to}`); }
    await page.mouse.click(70, 30); await frames(8);
    assert.deepEqual(await page.evaluate(() => [location.hash, window.__lab.close()]), ['#gate-idea', null]);
    for (const to of ['#gate-larger', '#gate-stack', '#stack']) { await page.keyboard.press('Escape'); await comes(to); await frames(2); }   // the address is there a moment before the picture has heard of it, and no hand is as quick as that
  });
});
