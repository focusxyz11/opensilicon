/* All the big questions beside the stack (lab/seventeen.js, kit/seventeen.js): the order they are read in, what each of them lights,
   and the way in, on and back. The last test needs a browser; where there is none it is skipped */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, LAYERS } from '../lab/atlas.js';
import { CHAIN, LIT, besides } from '../lab/seventeen.js';
import { raisedBy } from '../lab/things.js';
import { stuckAt } from '../lab/stuck.js';
import { part, word } from '../words/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const meets = (a, b) => QUESTIONS.find(q => q.id === a).meets.includes(b) || QUESTIONS.find(q => q.id === b).meets.includes(a);

test('every question is there once, in a few words of its own, and runs into the next, round to the first', () => {
  assert.deepEqual([...CHAIN].sort(), QUESTIONS.map(q => q.id).sort());
  CHAIN.forEach((id, i) => assert.ok(meets(id, CHAIN[(i + 1) % CHAIN.length]), `${id} does not run into ${CHAIN[(i + 1) % CHAIN.length]}`));
  const short = CHAIN.map(id => word(`questions.${id}.short`));
  assert.equal(new Set(short).size, short.length);
  for (const s of short) assert.ok(s.split(' ').length <= 4 && !s.includes('?'), s);
  assert.deepEqual(besides(CHAIN[0]), [CHAIN.at(-1), CHAIN[1]]);
});

test('each lights one to three layers, from the top down, every piece has its name, and leads to a thing that raises it', () => {
  assert.deepEqual(Object.keys(LIT).sort(), [...CHAIN].sort());
  for (const [id, all] of Object.entries(LIT)) {
    assert.ok(all.length >= 1 && all.length <= 3, id);
    const at = all.map(([l]) => LAYERS.findIndex(p => p.id === l));
    assert.ok(at.every((k, i) => k >= 0 && (!i || k > at[i - 1])), `${id}: ${at}`);
    for (const [layer, piece, to] of all) { assert.ok(part(layer, piece).name, `${layer} ${piece}`); assert.ok(raisedBy(id).includes(to) || stuckAt(layer, piece)?.q.includes(id), `${to} does not raise ${id}`); }
  }
  for (const p of LAYERS) assert.ok(Object.values(LIT).some(all => all.some(([l]) => l === p.id)), `no question lives at ${p.id}`);
});

const browser = await open().catch(() => null);
after(() => browser?.close());

test('in, from one to another, into its picture beside the stack, and back to all of them', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), at = hash => until(h => location.hash === h, hash), lit = id => until(id => { const a = window.__lab.all(); return a.lit === id && a.by === 1; }, id);
  const word_ = i => page.evaluateHandle(i => document.querySelectorAll('.field button')[i], i);
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#stack`);
    await until(() => window.__lab?.ready && window.__lab.frames > 5);
    await page.evaluate(() => document.querySelector('.ways [data-way="asks"]').click());
    await at('#questions');
    /* each of them lights what it says, and only that: the pieces are on the plates, and stay on the page */
    for (const id of CHAIN) {
      await (await word_(CHAIN.indexOf(id))).evaluate(b => b.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })));
      await lit(id);
      const [boxes, rounds] = await page.evaluate(() => window.__lab.followed());
      assert.ok(boxes.length + rounds.length >= LIT[id].length, `${id} lights nothing`);
      assert.ok([...boxes, ...rounds].every(b => b.every(Number.isFinite)), id);
      assert.equal(await page.evaluate(() => document.querySelector('.heard h2').textContent), word(`questions.${id}.ask`));
    }
    /* into one, on to the one beside it, and back to that one among all */
    await (await word_(1)).evaluate(b => b.click());
    await at(`#ask-${CHAIN[1]}`); await until(() => window.__lab.question.open() && window.__lab.dials.value('ask') === 1);
    assert.equal(await page.evaluate(() => window.__lab.dials.value('up')), 1, 'the stack is still there');
    await page.evaluate(() => [...document.querySelectorAll('.ask-sides button')].at(-1).click());
    await at(`#ask-${CHAIN[2]}`);
    await until(() => window.__lab.question.open() && window.__lab.dials.value('ask') === 1);
    await page.evaluate(() => document.querySelector('.ask-back').click());
    await at('#questions'); await lit(CHAIN[2]);
    /* the browser's own way back, to where one came from; and Escape, which leaves them for the stack */
    await page.goBack(); await at('#stack'); await page.goForward(); await at('#questions');
    await until(() => window.__lab.dials.value('ask') === 0);
    await page.keyboard.press('Escape'); await at('#stack');
    /* a name leads to the thing itself */
    await page.goto(`${server.url.split('#')[0]}?batch=1#questions`); await page.reload();
    await until(() => window.__lab?.ready && window.__lab.all().by === 1 && document.querySelector('[data-id^="lit-"]'));
    const id = await page.evaluate(() => window.__lab.all().lit), to = LIT[id][0][2];
    await page.evaluate(l => document.querySelector(`[data-id="lit-${l}"]`).click(), LIT[id][0][0]);
    await at(`#${to.replace('/', '-')}`);
    assert.equal(await page.evaluate(() => window.__lab.all().all), null);
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});
