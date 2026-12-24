/* There and back between a layer as it works and the same layer as it is made (kit/ways.js), and what the total review found in the
   factory (#132). In a real browser; where there is none it is skipped. Nothing is drawn, so it is quick */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null);

test('from inside a layer to how it is made, and back to where one stood; the page there is that layer’s; no button is empty; the handle goes with the picture', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 480 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const ready = async what => { await page.waitForFunction(w => window[w]?.ready && window[w].frames > 5, what, { timeout: 60000 }); };
  const way = name => page.evaluate(n => { [...document.querySelectorAll('.ways a')].find(a => a.textContent === n).click(); }, name);
  const at = hash => page.waitForFunction(h => location.hash === h, hash, { timeout: 60000 });
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#switch-real`);
    await ready('__lab'); await at('#switch-real');
    await way('As it is made'); await ready('__fab');
    await page.waitForFunction(() => document.querySelector('.acts'), null, { timeout: 60000 });
    const empty = () => page.evaluate(() => [...document.querySelectorAll('.acts button')].filter(b => !b.hidden && !b.textContent.trim()).length);
    assert.equal(await empty(), 0, 'every button says something');
    /* all of it is made, and the switch was asked for: its own chapter opens, not that of the last step */
    await page.evaluate(() => window.__fab.readHere());
    await page.waitForFunction(() => window.__fab.page.place(), null, { timeout: 60000 });
    assert.equal(await page.evaluate(() => window.__fab.page.place().chapter), 'switch');
    await page.evaluate(() => window.__fab.page.setOpen(false));
    { const n = await page.evaluate(() => window.__fab.frames); await page.waitForFunction(n => window.__fab.frames > n + 4, n, { timeout: 60000 }); }
    await way('As it works'); await ready('__lab');
    await at('#switch-real');
    /* a step in the factory: the handle is where the picture is, all the way */
    await page.goto(`${server.url.split('#')[0].replace(/index\.html$/, '')}fab/?batch=1#join-chip`);
    await ready('__fab');
    const far = await page.evaluate(async () => { const f = window.__fab, s = document.querySelector('.time input'); f.go(1); let most = 0; for (let k = 0; k < 40; k++) { await new Promise(r => requestAnimationFrame(r)); most = Math.max(most, Math.abs(Number(s.value) - f.dials.value('t'))); } return [most, f.dials.target('t') - f.dials.value('t')]; });
    assert.ok(far[1] > 0.001, 'it is still on its way'); assert.ok(far[0] < 0.02, `the handle was ${far[0]} ahead`);
    assert.equal(await empty(), 0);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
