/* Show more, tell less (the owner, 24 December): no picture has more than a hundred words on it. Counted in a real browser, at
   every address, with the longest question that may stand there and the longest line the column may tell. What is drawn is
   left out, so it is quick; where there is no browser it is skipped, and `npm run check` counts it. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open, texts } from './screen.mjs';
import { ADDRESSES, FOLLOWED, MADE, asksOf, isLong, find } from '../lab/atlas.js';
import { word } from '../words/index.js';

const MOST = 100, count = t => t.trim().split(/\s+/).filter(Boolean).length;
const browser = await open().catch(() => null);

test('no picture has more than a hundred words on it', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), much = [];
  try {
    await page.goto(`${server.url}?batch=1#stack`);
    await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 });
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    for (const address of new Set([...ADDRESSES, ...FOLLOWED, ...MADE].map(a => a.address))) {
      const from = await page.evaluate(a => { window.__lab.be(a); return window.__lab.frames; }, address);
      await page.waitForFunction(n => window.__lab.frames >= n, from + 45, { timeout: 120000 });
      const a = find(address), own = await page.evaluate(() => ['.big-ask', '.spine-take.tells span'].map(q => document.querySelector(q)?.innerText ?? '')), lines = await page.evaluate(() => [...document.querySelectorAll('.spine-take span')].map(e => e.textContent));
      const seen = [...new Set((await page.evaluate(texts, '')).map(t => t.s))].reduce((n, s) => n + count(s), 0);
      const asked = asksOf(a.place).filter(q => a.at.up || a.at.zoom === null || find(address).place.includes('wir') || !isLong(q)).map(q => count(word(`questions.${q}.ask`)) + count(word('lab.question.into')));
      const words = seen - (a.place === 'whole' ? count(own[1]) - Math.max(...lines.map(count)) : count(own[0]) - Math.max(0, ...asked));
      if (words > MOST) much.push(`${address}: ${words}`);
    }
  } finally { await browser.close(); server.close(); }
  assert.deepEqual(much, [], `more than ${MOST} words`);
});
