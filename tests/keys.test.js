/* By keyboard alone (kit/keys.js): the hand is never empty, and undo is never a way to somewhere else. In a real browser with nothing drawn, so it is quick;
   where there is no browser it is skipped. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { index, search } from '../kit/find.js';
import { ADDRESSES, LAYERS } from '../lab/atlas.js';
import { word } from '../words/index.js';

test('a layer comes first by its own name', () => {
  const list = index();
  for (const p of LAYERS) assert.equal(search(list, word(`${p.id}.rail`))[0].address, `${p.id}/stack`, p.id);
  assert.ok(ADDRESSES.length);
});

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());

test('by keyboard: put back twice stays where one is, a story gives the name back, and a button that is gone hands on', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  const LONG = { timeout: 60000 }, press = k => page.keyboard.press(k), on = () => page.evaluate(() => `${document.activeElement.className}|${document.activeElement.textContent}`);
  const until = (is, x) => page.waitForFunction(is, x, LONG), be = async a => { await page.evaluate(a => window.__lab.be(a), a); await until(h => location.hash === h, a === 'whole/stack' ? '#stack' : `#${a.replace('/', '-')}`); };
  const focus = async q => { await until(q => [...document.querySelectorAll(q)].some(e => e.tabIndex === 0 && e.getClientRects().length && !e.closest('[inert]')), q); await press('Shift'); await page.evaluate(q => [...document.querySelectorAll(q)].find(e => e.tabIndex === 0 && e.getClientRects().length && !e.closest('[inert]')).focus(), q); };
  try {
    await page.goto(`${server.url}#package-stack`);
    await until(() => window.__lab?.ready);
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    await press('ArrowDown'); await until(() => location.hash === '#chip-stack');   // a key was pressed: whoever is here uses the keys
    await press('ArrowUp'); await until(() => location.hash === '#package-stack');
    await focus('.control input'); await press('ArrowRight');
    await until(t => document.querySelector('.other').textContent === t && !document.querySelector('.other').hidden, word('lab.frame.asItWas'));
    await focus('.other'); await press('Enter'); await press('Enter');
    await until(t => document.querySelector('.other').textContent !== t, word('lab.frame.asItWas'));
    assert.equal(await page.evaluate(() => document.activeElement.type), 'range', 'after it is put back, the slider has the keys');
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => location.hash), '#package-stack', 'the second press goes nowhere');

    await be('switch/stack'); await focus('.label[data-thing]');
    const name = await on();
    await press(' '); await until(() => document.activeElement.closest('.closer'));   // space, like Enter
    await press('Escape'); await until(() => document.activeElement.matches('.label') && !window.__lab.close());
    assert.equal(await on(), name, 'back at the name one came from');

    await until(() => Object.values(localStorage).some(v => JSON.parse(v).met?.includes('switch/stack')));   // somebody comes once a layer has been seen
    await be('whole/stack'); await focus('.needs [data-does=take]');
    await press('Enter'); await until(() => document.activeElement.dataset.does === 'leave');
    await until(t => document.querySelector('.voice').textContent.includes(t), word('lab.keys.unmet'));
    assert.deepEqual(wrong, []);
  } finally { await page.close(); server.close(); }
});
