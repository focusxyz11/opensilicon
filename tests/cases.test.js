/* Something is wrong (lab/cases.js): whether each case can be found out and put right by the law, whether every way in is open, and whether the
   page itself holds to it, by hand, from the complaint to the last word. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, complaint, drawnAt, repairAt, seenAt } from '../lab/cases.js';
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
    const parts = [...new Set(all.map(p => repairAt(c.id, p)).filter(Boolean))], right = parts.find(p => complaint(c.id, [p]).met), wrong = parts.filter(p => p !== right), as = complaint(c.id);
    assert.ok(!as.met && as.asks.some(a => !a.ok) && as.asks.some(a => a.ok)); assert.ok(wrong.length >= 2);
    for (const p of wrong) assert.deepEqual(complaint(c.id, [p]), as, p);
    for (const tried of [[right], [...wrong, right], [right, ...wrong]]) { const r = complaint(c.id, tried); assert.ok(r.met && r.asks.every(a => a.ok), String(tried)); }
  }
});

test('once it is right, what is measured is right too; only the worn part stays worn where it is, so that one can go down and see why', () => {
  const odd = (id, part) => all.filter(p => seenAt(id, p, [part]).odd);
  assert.deepEqual(odd('late', 'worn'), ['blocks', 'gate', 'switch']); assert.deepEqual(odd('coarse', 'bits'), []); assert.deepEqual(odd('late', 'bits'), all.filter(p => seenAt('late', p).odd));
});

test('no two of them are alike: the same complaint, other things odd, and what mends one does nothing for another', () => {
  const odd = c => all.filter(p => seenAt(c.id, p).odd).join(), ends = c => [...new Set(all.map(p => repairAt(c.id, p)).filter(p => p && complaint(c.id, [p]).met))].join();
  for (const f of [odd, ends, c => c.who, c => complaint(c.id).asks[1].want]) assert.equal(new Set(CASES.map(f)).size, CASES.length);
  /* a mind whose numbers were cut says the same strange word again; and when they are whole again it takes longer for a word */
  assert.notEqual(seenAt('coarse', 'mind').says, seenAt('late', 'mind').says); assert.ok(drawnAt('coarse').bits < drawnAt('coarse', ['bits']).bits); assert.equal(drawnAt('late').bits, drawnAt('coarse', ['bits']).bits);
  assert.notEqual(complaint('coarse', ['bits']).asks[1].want, complaint('coarse').asks[1].want);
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
      /* on a phone the layers keep their names beside the plate, each with what was found there, far enough apart for a finger; one press on a name and one is there. Once all is right the list is as ever */
      const narrow = viewport.width < 900, list = () => page.evaluate(() => [...document.querySelectorAll('.spine-name > b')].map(e => ({ seen: getComputedStyle(e).opacity > 0.9, says: getComputedStyle(e.lastChild).display === 'none' ? '' : e.lastChild.textContent, y: e.getBoundingClientRect().top })));
      await go('chip/stack');
      if (narrow) {
        const rows = await list(); assert.ok(rows.every((r, i) => r.seen && (!i || r.y - rows[i - 1].y > 26))); assert.deepEqual(rows.map(r => r.says), all.map(p => (['mind', 'atom'].includes(p) ? seenAt('late', p).note : '')));
        const { x, y, width, height } = await page.locator('.spine-name > b').nth(all.indexOf('gate')).boundingBox(); await page.mouse.click(x + width / 2, y + height / 2); await until(() => location.hash === '#gate-stack');
      }
      await go('gate/stack'); await measure(); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met')); if (narrow) await until(() => [...document.querySelectorAll('.spine-name > b')].every(e => getComputedStyle(e).opacity < 0.1)); assert.deepEqual(await asks(), ['ok', 'ok']); assert.ok((await page.textContent('.probe-did')).includes(word('lab.cases.late.why')));
      await go('switch/stack'); await measure(); assert.ok((await page.textContent('.probe p')).includes('worn')); assert.equal(await page.isVisible('.probe button'), false);   // why it failed can still be found out
      await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => document.querySelector('.needs:not([hidden]) [data-does=next]:not([hidden])')?.getClientRects().length); await page.click('.needs [data-does=next]');
      await until(() => !window.__lab.wrong() && !document.body.classList.contains('ill') && document.querySelector('.needs:not([hidden]) .asks li')); assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('open-silicon')).solved), ['late']);
      /* the other one, by its link: its layers of sums are thin; the right repair says what it did, and what is still open */
      await page.goto(`${server.url}?wrong=coarse#stack`); await until(() => window.__lab?.ready && window.__lab.wrong()?.id === 'coarse' && document.body.classList.contains('ill'));
      await go('mind/stack'); await measure(); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met')); const said = await page.textContent('.probe-did'); assert.ok(said.includes(word('lab.cases.coarse.met')) && said.includes(word('lab.cases.coarse.why')), said); assert.equal(await page.isVisible('.probe .odd'), false, 'what was wrong is not said of a machine that is right');
      /* they say so at the whole stack; whoever goes on from there has today's machine back, with its slider */
      await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => window.__lab.wrong()?.told); await page.evaluate(() => window.__lab.be('blocks/stack')); await until(() => !window.__lab.wrong() && !document.body.classList.contains('ill'));
      /* and a machine sent by somebody comes first */
      await page.goto(`${server.url}?made=own-544-14-4&for=library#stack-beneath`); await until(() => window.__lab?.ready && !window.__lab.wrong()?.taken && /sent to you/.test(document.querySelector('.needs').innerText));
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(thrown, []);
});
