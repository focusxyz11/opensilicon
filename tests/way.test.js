/* The picture keeps its place (kit/app.js): the way up shows what the way down showed, however hard the wheel is turned; the address goes along; what a
   move did is said without the pile over it moving; one Escape is one step; and a click on the way one is on does nothing. In a real browser */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { DIVE } from '../lab/atlas.js';
import { wordsAt } from '../words/index.js';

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
    await page.waitForFunction(() => window.__lab.dials.value('apart') === 1, null, { timeout: 60000 }); await frames(60);   // the pile has opened
    const at = () => page.evaluate(() => [...window.__lab.project(-40, 0, 0), ...window.__lab.project(40, 100, 0), document.querySelector('.control input').getBoundingClientRect().x]), was = await at(), near = async what => (await at()).forEach((v, i) => assert.ok(Math.abs(v - was[i]) < 1.5, `${what}: ${v - was[i]} px`));
    for (const n of [24, 95]) { await page.evaluate(n => window.__lab.pull('answers', n), n); await page.waitForFunction(() => !document.querySelector('.caption .did').hidden, null, { timeout: 30000 }); await frames(30); await near(`${n} answers`); }
    await page.evaluate(() => window.__lab.pull('answers', 1)); await frames(30); await near('one again');
  });
});

test('Escape goes one step: to the way of drawing one came from, onto the plate, to the whole; and a click on the way one is on does nothing', { skip }, async () => {
  await visit('#gate-stack', { width: 1280, height: 800 }, async (page, frames) => {
    const comes = to => page.waitForFunction(h => location.hash === h, to, { timeout: 60000 });
    for (const to of ['larger', 'idea']) { await page.evaluate(t => [...document.querySelectorAll('.stop')].find(b => b.textContent === t).click(), { larger: 'Larger than life', idea: 'Idea' }[to]); await comes(`#gate-${to}`); }
    { const { x, y } = await page.locator('.ways > a[aria-current]').boundingBox(); await page.mouse.click(x + 6, y + 6); } await frames(8);
    assert.deepEqual(await page.evaluate(() => [location.hash, window.__lab.close()]), ['#gate-idea', null]);
    for (const to of ['#gate-larger', '#gate-stack', '#stack']) { await page.keyboard.press('Escape'); await comes(to); }
  });
});

test('a hand that pulls on a name takes hold of what lies under it, and one that clicks means the name', { skip }, async () => {
  await visit('#package-real', { width: 1280, height: 800 }, async (page, frames) => {
    const name = () => page.evaluate(() => { const l = [...document.querySelectorAll('.label')].find(l => l.dataset.thing === 'memory' && l.style.opacity > 0.5), r = l?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.waitForFunction(() => [...document.querySelectorAll('.label')].some(l => l.dataset.thing === 'memory' && l.style.opacity > 0.9), null, { timeout: 60000 }); await frames(10);
    const [x, y] = await name();
    await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x - i * 14, y - i * 8); await frames(1); } await page.mouse.up(); await frames(10);
    assert.equal(await page.evaluate(() => window.__lab.close()), null, 'a pull is no click');
    assert.ok(await page.evaluate(() => window.__lab.set.stacks < 5 || Math.abs(window.__lab.dials.target('turn')) > 0.05), 'nothing was taken hold of');
    const [u, v] = await name(); await page.mouse.click(u, v); await frames(6);
    assert.equal(await page.evaluate(() => window.__lab.close()?.id), 'memory');
  });
});

test('however fast Escape is pressed, and however slow the page, nobody is led out of the lab', { skip }, async () => {
  await visit('#switch-stack', { width: 1280, height: 800 }, async (page, frames) => {
    /* the browser says only after a long while that it has gone back */
    await page.evaluate(() => { const back = history.back.bind(history); window.__backs = 0; history.back = () => { window.__backs++; setTimeout(back, 1600); }; });
    for (const to of ['Cutaway', 'Idea']) { await page.evaluate(t => [...document.querySelectorAll('.stop')].find(b => b.textContent === t).click(), to); await frames(20); }
    for (let i = 0; i < 8; i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); }
    assert.equal(await page.evaluate(() => window.__backs), 1, 'one step at a time');
    for (let i = 0; i < 4; i++) { await page.waitForTimeout(1800); await page.keyboard.press('Escape'); }
    await page.waitForFunction(() => location.hash === '#stack', null, { timeout: 60000 });
  });
});

test('a machine that a hand has stopped is in no race: with its cooler off nothing is said of how fast it is', { skip }, async () => {
  await visit('#machine-cutaway.cooler', { width: 1280, height: 800 }, async (page, frames) => {
    await page.evaluate(() => window.__lab.pull('answers', 60)); await frames(10);
    const said = () => page.evaluate(() => getComputedStyle(document.querySelector('.control .race')).visibility);
    assert.equal(await said(), 'visible');
    await page.evaluate(() => document.querySelector('.closer .do').click()); await frames(6);
    assert.equal(await said(), 'hidden');
    await page.evaluate(() => document.querySelector('.closer .do').click()); await frames(6);
    assert.equal(await said(), 'visible');
  });
});

test('inside a layer, a pull that brings the problem to another one says so where the hand is, and no longer once it is taken back', { skip }, async () => {
  await visit('#gate-real', { width: 1280, height: 800 }, async (page, frames) => {
    const said = () => page.evaluate(() => { const e = document.querySelector('.trouble'); return e.hidden ? '' : e.innerText.replace(/\s+/g, ' '); }), pull = async v => { await page.evaluate(v => window.__lab.pull('supply', v), v); await page.waitForTimeout(500); await frames(20); };
    for (const at of ['gate/real', 'chip/real', 'wiring/real']) {
      await page.evaluate(a => window.__lab.be(a), at); await frames(30); assert.equal(await said(), '', at);
      await pull(0.62); assert.match(await said(), /Now the Switch is the problem\. Too many chips fail/, at); assert.equal(await page.isVisible('.telling'), false, 'it takes the place of another line');
      await pull(0.8); assert.equal(await said(), '', `${at}: at 0.8 V it is where it was`); await pull(1.05); assert.equal(await said(), '');
    }
  });
});

test('a hand on the dial has the picture under it all the way, onto the plate and off it again, also before it lets go; and one thing clicked twice is one step for Back', { skip }, async () => {
  await visit('#gate-idea', { width: 1000, height: 640 }, async page => {
    const until = (f, a) => page.waitForFunction(f, a, { timeout: 60000 }), [left, wide, y] = await page.evaluate(() => { const r = document.querySelector('.track').getBoundingClientRect(); return [r.left, r.width, r.top + r.height / 2]; }), to = async k => page.mouse.move(left + wide * k / 4, y, { steps: 6 });
    const stands = ([up, title]) => { const v = window.__lab.dials.value('up'); return (up ? v > 0.96 : v < 0.04) && document.querySelector('.caption h1').textContent === title; }, plate = wordsAt('gate/stack').name;
    await until(stands, [0, wordsAt('gate/idea').name]); await to(4); await page.mouse.down(); await to(0); await until(stands, [1, plate]); assert.equal(await page.evaluate(() => location.hash), '#gate-idea', 'nothing is chosen before the hand lets go');
    await to(4); await until(stands, [0, wordsAt('gate/idea').name]); await to(0); await until(stands, [1, plate]); await page.mouse.up(); await until(() => location.hash === '#gate-stack');
    await page.mouse.down(); await to(1); await until(stands, [0, wordsAt('gate/real').name]); await page.mouse.up(); await until(() => location.hash === '#gate-real');
    await page.evaluate(() => window.__lab.be('chip/stack')); await until(() => location.hash === '#chip-stack' && [...document.querySelectorAll('.label')].some(l => l.dataset.thing === 'memory' && l.style.opacity > 0.9));
    const steps = () => page.evaluate(() => history.length), was = await steps(), name = page.locator('.label[data-thing=memory]');
    for (let k = 0; k < 2; k++) { const r = await name.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await until(() => window.__lab.close()?.id === 'memory' && window.__lab.dials.value('near') === 1); await page.waitForTimeout(900); }
    assert.equal(await steps(), was + 1); await page.evaluate(() => history.back()); await until(() => location.hash === '#chip-stack' && !window.__lab.close());
  });
});

test('nobody comes to the Mind while one looks at it, so nothing slides away under the hand; on the next visit somebody is there, and a click says who', { skip }, () => visit('#mind-stack', { width: 1280, height: 800 }, async (page, frames) => {
  const until = f => page.waitForFunction(f, null, { timeout: 120000 }), stays = () => page.evaluate(async () => { const l = window.__lab, was = performance.now(); while (performance.now() - was < 9000) await new Promise(r => requestAnimationFrame(r)); return { at: l.project(0, 0, 0), there: [...document.querySelectorAll('.label')].some(e => e.dataset.thing === 'caller') }; });
  await frames(20); const was = await page.evaluate(() => window.__lab.project(0, 0, 0)), is = await stays(); assert.equal(is.there, false); assert.ok([0, 1].every(k => Math.abs(is.at[k] - was[k]) < 1), `${was} ${is.at}`);
  await page.evaluate(() => window.__lab.be('machine/stack')); await frames(20); await page.evaluate(() => window.__lab.be('mind/stack'));
  await until(() => [...document.querySelectorAll('.label')].some(l => l.dataset.thing === 'caller' && l.style.opacity > 0.5)); await page.click('.label[data-thing="caller"]');
  await until(() => /The boy/i.test(document.querySelector('.closer h2')?.textContent)); assert.match(await page.textContent('.closer .is'), /3 seconds/);
  await page.evaluate(() => document.querySelector('.closer .do').click()); await until(() => /For the boy/.test(document.querySelector('.calls .for')?.textContent));
}));
