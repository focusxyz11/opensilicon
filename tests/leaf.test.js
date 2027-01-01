/* The page of a layer (kit/leaf.js): every layer has one, with the same parts in the same order, and nothing on it is empty, unfilled or tied to nothing. The bar's three
   ways are its parts while it is read, its address says which, and Back leads through all of it. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { LAYERS } from '../lab/atlas.js';
import { CHAPTERS, NUMBERS } from '../lab/made.js';
import { homeOf, stuckOn } from '../lab/seventeen.js';
import { word } from '../words/index.js';
import MADE from '../words/en/made.js';
import { PARTS } from '../kit/leaf.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());

test('how each layer is made is told with numbers that are there', () => {
  for (const { id } of CHAPTERS) for (const [, k] of JSON.stringify(MADE.chapters[id]).matchAll(/\{(\w+)\}/g)) assert.ok(k in NUMBERS, `${id}: {${k}}`);
});

test('every layer has its page: the same parts in the same order, all of them told, and every name in them leads to a thing', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  const until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), press = q => page.evaluate(q => document.querySelector(q).click(), q);
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#read-package-made`); await until(() => window.__lab?.ready && window.__lab.frames > 5);
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    await until(() => window.__lab.words.reads().part === 'made'); assert.equal(await page.evaluate(() => location.hash), '#read-package-made', 'a link leads to a part of a page');
    for (const [i, { id }] of LAYERS.entries()) {
      await page.evaluate(id => window.__lab.go(`${id}/stack`), id); await until(id => window.__lab.words.reads().leaf === id && location.hash === `#read-${id}`, id);
      const has = await page.evaluate(() => { const p = document.querySelector('.page'), all = [...p.querySelectorAll('.claim')]; return {
        names: [...p.querySelectorAll('h2')].map(h => h.textContent), nav: [...p.querySelectorAll('.leaf-parts button')].map(b => b.textContent), thin: all.filter(e => !e.classList.contains('folded') && e.innerText.split(/\s+/).length < 20).map(e => e.id || e.className),
        raw: p.innerText.match(/\{\w+\}|\[\[|undefined|NaN/g), asks: p.querySelectorAll('.leaf-ask').length, stuck: p.querySelectorAll('.leaf-part.open h4').length, ways: p.querySelectorAll('.leaf-ways button').length, first: all[0].querySelector('h2').textContent,
        dead: all.flatMap(e => [...e.querySelectorAll('.ref')].map(r => `${e.dataset.address}.${r.dataset.ref}`)), high: p.scrollHeight }; });
      const parts = PARTS.map(k => word(`lab.leaf.${k}`)); assert.deepEqual(has.nav, parts, id); assert.deepEqual(has.names.filter(n => parts.includes(n)), parts.slice(1), `${id}: in one order`);
      assert.equal(has.first, word(`${id}.rail`)); assert.deepEqual([has.thin, has.raw], [[], null], id); assert.deepEqual([has.asks, has.stuck, has.ways], [homeOf(i).length, stuckOn(i).length, i === 0 || i === LAYERS.length - 1 ? 1 : 2], id);
      const gone = await page.evaluate(async list => { const { thingsAt, splitThing } = await import('./lab/things.js'); return list.filter(t => { const { address, id } = splitThing(t); return !thingsAt(address).includes(id); }); }, has.dead); assert.deepEqual(gone, [], id);
    }
    /* the other machines are one line each until somebody wants one: then its picture comes, and it is open at the next layer too */
    const words_ = () => page.evaluate(() => document.querySelector('.page').innerText.split(/\s+/).length), wide = () => page.evaluate(() => [...document.querySelectorAll('.unfold')].map(b => b.getAttribute('aria-expanded')));
    await page.evaluate(() => { location.hash = '#read-blocks-else'; }); await until(() => window.__lab.words.reads().leaf === 'blocks' && window.__lab.words.reads().part === 'else');
    const few = await words_(); assert.ok(few < 3200, `the longest page has ${few} words`); assert.deepEqual(await wide(), ['false', 'false', 'false', 'false', 'false', 'false']); assert.equal(await page.evaluate(() => window.__lab.words.place().made), 0, 'the picture stays with today’s');
    await page.click('.unfold >> nth=2'); await until(() => window.__lab.words.place().made === 3); assert.ok(await words_() > few + 300);
    await page.evaluate(() => window.__lab.words.turnTo('gate/stack')); assert.deepEqual(await wide(), ['false', 'false', 'true', 'false', 'false', 'false']);
    await press('.unfold[aria-expanded=true]'); assert.deepEqual(await wide(), ['false', 'false', 'false', 'false', 'false', 'false']);
    await page.evaluate(() => window.__lab.go('chip/stack~beneath')); await until(() => window.__lab.words.place().made === 2); assert.deepEqual(await wide(), ['false', 'true', 'false', 'false', 'false', 'false'], 'whoever is led to a machine finds it open');
    /* the bar's three ways are the parts of the page, and Back goes through them */
    await page.evaluate(() => window.__lab.go('gate/stack')); await until(() => location.hash === '#read-gate');
    for (const [way, part] of [['made', 'made'], ['asks', 'open']]) { await until(w => !document.querySelector(`.ways [data-way=${w}]`).hasAttribute('aria-current') && /#read-gate/.test(document.querySelector(`.ways [data-way=${w}]`).href), way); await press(`.ways [data-way=${way}]`); await until(([w, p]) => location.hash === `#read-gate-${p}` && document.querySelector(`.ways [data-way=${w}]`).hasAttribute('aria-current'), [way, part]); }
    await press('.leaf-ask'); await until(() => /^#ask-\w+$/.test(location.hash) && window.__lab.question.whole());
    await page.goBack(); await until(() => location.hash === '#read-gate-open' && !window.__lab.question.now());
    await page.goBack(); await until(() => location.hash === '#read-gate-made');
    /* a word in it opens its story right there, and the picture is the same thing */
    await page.evaluate(() => { location.hash = '#read-package-made'; }); await until(() => window.__lab.words.reads().leaf === 'package' && window.__lab.words.reads().part === 'made');
    await press('.leaf-part.made .ref'); await until(() => document.querySelector('.leaf-part.made .page-thing') && window.__lab.close());
    await press('.form .look'); await until(() => !window.__lab.words.isOpen() && !/^#read/.test(location.hash));
    assert.deepEqual(wrong, []);
  } finally { await page.close(); server.close(); }
});
