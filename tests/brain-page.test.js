/* The page where a brain stands beside today's machine (brain/), used on a phone and in a real browser; where there is none it is skipped.
   Until 30 December nobody had opened it there: every story on the machine's side was empty, Back left the lab, and what a part had
   changed was told without what it had been before. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null), LONG = { timeout: 90000 };
after(() => browser?.close());

test('a brain on a phone: every thing tells its story, Back goes back and keeps what was borrowed, and a part is told beside what was before it', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), context = await browser.newContext({ viewport: { width: 390, height: 560 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const rests = async (n = 3) => { await page.waitForFunction(() => window.__brain.dials.settled(), null, LONG); const f = await page.evaluate(() => window.__brain.frames); await page.waitForFunction(k => window.__brain.frames >= k, f + n, LONG); await page.waitForTimeout(250); };
  const at = hash => page.waitForFunction(h => location.hash === h, hash, LONG);
  const told = () => page.evaluate(() => ({ title: document.querySelector('.caption h1').textContent, lead: document.querySelector('.caption .lead').textContent, away: document.querySelectorAll('.caption .away').length, rows: [...document.querySelectorAll('.race .run')].filter(r => r.offsetHeight > 4).length }));
  const url = `${server.url.split('#')[0]}brain/?batch=1`;
  try {
    await page.goto(url); await page.waitForFunction(() => window.__brain?.ready && window.__brain.stacks[4], null, LONG); await rests();
    /* down, a part put in, further, and Back: where one was, and the machine as one has made it */
    await page.evaluate(() => window.__brain.go(3)); await at('#chip'); await page.evaluate(() => window.__brain.take(['fold'])); await at('#chip~fold'); await rests();
    assert.equal((await told()).rows, 2, 'with it, and without it');
    await page.evaluate(() => window.__brain.go(2)); await at('#package~fold'); await page.goBack(); await at('#chip~fold'); await rests(); await page.goBack(); await at('#~fold'); await rests();
    await page.goForward(); await at('#chip~fold'); await rests();
    /* the machine's side, and the brain's: nothing is empty, and Back closes a thing */
    for (const thing of [{ side: 1, id: 'banks' }, { side: 1, id: 'adders' }, { side: 0, id: 'sheet' }]) {
      await page.evaluate(t => window.__brain.look(t), thing); await at(`#chip.${thing.id}~fold`); await rests(); const t = await told();
      assert.ok(t.title && t.lead.split(' ').length > 4 && !t.away, `${thing.id}: ${JSON.stringify(t)}`);
      await page.goBack(); await at('#chip~fold'); await rests();
    }
    /* a finger on the nerve cell takes the cell, though its name's stem ends there and the line is near; pressed only, it tells its story */
    await page.evaluate(() => { window.__brain.take([]); window.__brain.go(5); }); await at('#gate'); await rests(4);
    const [x, y] = await page.evaluate(() => { const r = [...document.querySelectorAll('.label')].find(e => e.dataset.thing === 'body' && e.style.opacity === '1').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.touchscreen.tap(x, y); await at('#gate.body'); await rests(); await page.goBack(); await at('#gate'); await rests(4);
    const cdp = await context.newCDPSession(page), touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.length ? [{ x: p[0], y: p[1] }] : [] });
    await touch('touchStart', x, y + 26); for (let i = 1; i <= 6; i++) await touch('touchMove', x + (330 - x) * i / 6, y + 20); await touch('touchEnd'); await at('#gate~cell');
    /* and folded, what that saves is in the table */
    await page.evaluate(() => { window.__brain.take(['cell', 'fold']); window.__brain.go(null); }); await at('#~cell+fold'); await rests();
    const cells = await page.evaluate(() => [...document.querySelectorAll('.tried tr')].slice(1).map(r => r.cells[3].textContent)); assert.equal(cells[0], '–'); assert.equal(new Set(cells.slice(1)).size, cells.length - 1, cells.join());
    assert.deepEqual(errors, []);
  } finally { await context.close(); server.close(); }
});
