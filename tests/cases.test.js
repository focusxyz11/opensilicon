/* Something is wrong (lab/cases.js): whether each case can be found out and put right by the law, whether every way in is open, and whether the
   page itself holds to it, by hand, from the complaint to the last word. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, complaint, repairAt, seenAt } from '../lab/cases.js';
import { LAYERS } from '../lab/atlas.js';
import { word } from '../words/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here', all = LAYERS.map(p => p.id);
after(() => browser?.close());

test('every layer can be measured; some of it is odd and most of it is not, and where it is odd something of the plate can be shown', () => {
  for (const c of CASES) {
    const odd = all.filter(p => seenAt(c.id, p).odd);
    assert.ok(odd.length >= 2 && odd.length <= all.length / 2, `${c.id}: ${odd}`); assert.deepEqual(Object.keys(c.at).sort(), [...odd].sort());
    for (const p of all) { const { says, note } = seenAt(c.id, p); for (const s of [says, note, word(`lab.cases.look.${p}.do`)]) assert.doesNotMatch(s, /[{}]|NaN|undefined/, p); assert.ok(says.split(' ').length <= 18 && note.split(' ').length <= 3, `${p}: ${says} / ${note}`); }
  }
});

test('a wrong repair changes nothing at all, and the right one everything, in any order', () => {
  for (const c of CASES) {
    const parts = [...new Set(all.map(p => repairAt(c.id, p)).filter(Boolean))], right = repairAt(c.id, c.off[0]), wrong = parts.filter(p => p !== right), as = complaint(c.id);
    assert.ok(!as.met && as.asks.some(a => !a.ok) && as.asks.some(a => a.ok)); assert.ok(wrong.length >= 2);
    for (const p of wrong) assert.deepEqual(complaint(c.id, [p]), as, p);
    for (const tried of [[right], [...wrong, right], [right, ...wrong]]) { const r = complaint(c.id, tried); assert.ok(r.met && r.asks.every(a => a.ok), String(tried)); }
  }
});

test('whoever comes with it says what they see, and never where it began', () => {
  const names = all.map(p => word(`${p}.rail`).toLowerCase());
  for (const c of CASES) for (const k of ['comes', 'take', 'want']) for (const n of names.filter(n => n !== 'machine')) assert.ok(!word(`lab.cases.${c.id}.${k}`).toLowerCase().includes(n), `${k} says ${n}`);
});

test('by hand: it comes by itself to whoever has helped, any layer may be the first, nothing is hidden for good, and it ends', { skip }, async () => {
  const server = await serve(), thrown = [];
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport }), until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 }), go = async a => { await page.evaluate(x => window.__lab.be(x), a); await until(() => document.querySelector('.probe:not([hidden]) button')?.getClientRects().length); };
      const measure = async () => { await page.click('.probe .big-go'); await until(() => !window.__lab.wrong().looking && !document.querySelector('.probe p').hidden && !document.querySelector('.probe .big-go')); }, asks = () => page.evaluate(() => [...document.querySelectorAll('.calls .asks li')].map(l => l.className));
      page.on('pageerror', e => thrown.push(e.message));
      await page.addInitScript(() => { if (!localStorage.getItem('open-silicon')) localStorage.setItem('open-silicon', JSON.stringify({ met: ['mind/stack'], helped: ['library'], batch: 3 })); });
      await page.goto(`${server.url}#stack`); await until(() => window.__lab?.ready && window.__lab.wrong() && document.querySelector('.needs:not([hidden]) [data-does=take]:not([hidden])'));
      assert.equal(await page.textContent('.needs [data-does=take]'), word('lab.cases.late.take'));
      await page.click('.needs [data-does=take]'); await until(() => window.__lab.wrong().taken && document.body.classList.contains('ill'));
      /* a layer where all is well, first; then one where it is not, and a repair that is none */
      await go('atom/stack'); await measure(); assert.equal(await page.isVisible('.probe button'), false); assert.equal(await page.isVisible('.probe .odd'), false);
      await go('mind/stack'); await measure(); await until(() => window.__lab.followed()?.[2] > 0.5); assert.ok(await page.isVisible('.probe .odd')); await page.click('.probe .share'); await until(() => !document.querySelector('.probe-did').hidden); assert.deepEqual(await asks(), ['', 'ok']);
      /* what was found is still known after the page was closed and opened */
      await page.reload(); await until(() => window.__lab?.ready && window.__lab.wrong()?.seen.length === 2 && document.body.classList.contains('ill'));
      await go('gate/stack'); await measure(); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met')); assert.deepEqual(await asks(), ['ok', 'ok']); assert.ok((await page.textContent('.probe-did')).includes(word('lab.cases.done.why')));
      await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => document.querySelector('.needs:not([hidden]) [data-does=next]:not([hidden])')?.getClientRects().length); await page.click('.needs [data-does=next]');
      await until(() => !window.__lab.wrong() && !document.body.classList.contains('ill') && document.querySelector('.needs:not([hidden]) .asks li')); assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('open-silicon')).solved), ['late']);
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(thrown, []);
});
