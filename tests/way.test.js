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
    await page.mouse.click(70, 30); await frames(8);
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

test('on a phone a finger that goes up or down over the words goes to the layer below or above, one at a time and with the finger; sideways it turns the picture', { skip }, async () => {
  await visit('#chip-stack', { width: 390, height: 844 }, async (page, frames) => {
    await frames(30);
    /* as a finger does it: every step is one frame at least, and what is seen while it still lies there */
    const swipe = async (dx, dy) => {
      const [x, y] = await page.evaluate(() => { const r = document.querySelector('.caption h1').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), touch = (type, x, y) => page.evaluate(([type, x, y]) => { (window.__on ??= document.elementFromPoint(x, y)).dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: 1, bubbles: true, cancelable: true, clientX: x, clientY: y })); if (type === 'pointerup') window.__on = null; }, [type, x, y]);
      await page.evaluate(() => { document.getElementById('world').setPointerCapture = () => {}; }); await touch('pointerdown', x, y);
      for (let i = 1; i <= 10; i++) { await touch('pointermove', x + dx * i / 10, y + dy * i / 10); await frames(2); }
      await frames(20); const held = await page.evaluate(() => ({ deep: window.__lab.dials.value('deep'), turn: window.__lab.dials.target('turn') })); await touch('pointerup', x + dx, y + dy); await page.waitForTimeout(500); await page.waitForFunction(() => Number.isInteger(window.__lab.aim.deep) && window.__lab.dials.settled(), null, { timeout: 60000 }); await frames(20); return { ...held, hash: await page.evaluate(() => location.hash) };
    };
    const half = await swipe(0, -95); assert.ok(half.deep > 3.4 && half.deep < 3.6, `half way it is ${half.deep}`); assert.equal(half.turn, 0); assert.equal(half.hash, '#blocks-stack');
    assert.equal((await swipe(0, -12)).hash, '#blocks-stack', 'a finger that hardly moved means nothing'); assert.equal((await swipe(0, -430)).hash, '#gate-stack', 'one layer, however far'); assert.equal((await swipe(0, 90)).hash, '#blocks-stack');
    const side = await swipe(90, 8); assert.equal(side.hash, '#blocks-stack'); assert.ok(Math.abs(side.turn) > 0.2);
    /* inside a layer, where no way between two can be seen, and out at the top and in again */
    await page.evaluate(() => window.__lab.be('gate/real')); await frames(30); assert.equal((await swipe(0, -90)).hash, '#switch-real');
    await page.evaluate(() => window.__lab.be('mind/stack')); await frames(30); assert.equal((await swipe(0, 90)).hash, '#stack'); assert.equal((await swipe(0, -90)).hash, '#mind-stack');
  });
});

for (const [name, size] of [['at a desk', { width: 1440, height: 900 }], ['on a phone', { width: 390, height: 844 }]]) test(`${name} the other plates have left the page before the words of a layer stand there`, { skip }, async () => {
  await visit('#stack', size, async (page, frames) => {
    for (const [i, id] of [[0, 'mind'], [3, 'chip'], [6, 'switch']]) {
      await page.evaluate(() => window.__lab.be('whole/stack')); await frames(30);
      const lie = await page.evaluate(async ([i, id]) => {
        const l = window.__lab, d = l.dials, was = [d.set, d.jump, d.tick], frame = () => new Promise(requestAnimationFrame), out = []; l.be(`${id}/stack`); d.jump('deep', i);
        for (const open of [0.86, 0.9, 0.95, 0.99]) {
          was[1].call(d, 'open', open); d.set = d.jump = d.tick = () => {}; for (let n = 0; n < 40; n++) await frame();
          const said = +getComputedStyle(document.body).getPropertyValue('--said'), words = document.querySelector('.caption').getBoundingClientRect().top;
          l.stack.sets[0].forEach((p, k) => { if (k === i || !p.g.visible || said < 0.25) return; const up = p.g.position.y - l.stack.yOf(k), ys = l.stack.cornersOf(k).map(([x, y, z]) => l.project(x, y + up, z)?.[1] ?? 0), top = Math.min(...ys) - 30, foot = Math.max(...ys); if (top < innerHeight && foot > words) out.push(`${id} at ${open}: plate ${k} from ${Math.round(top)} to ${Math.round(foot)}, words from ${Math.round(words)}`); });
          [d.set, d.jump, d.tick] = was;
        }
        return out;
      }, [i, id]);
      assert.deepEqual(lie, []);
    }
  });
});
