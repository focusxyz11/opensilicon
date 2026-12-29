/* There and back between a layer as it works and the same layer as it is made (kit/ways.js), and what the total review found in the
   factory (#132). In a real browser; where there is none it is skipped. Nothing is drawn, so it is quick */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null);
after(() => browser?.close());

test('from inside a layer to how it is made, and back to where one stood; the page there is that layer’s; no button is empty; the handle goes with the picture', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 480 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const ready = async what => { await page.waitForFunction(w => window[w]?.ready && window[w].frames > 5, what, { timeout: 60000 }); };
  const way = name => page.evaluate(n => { [...document.querySelectorAll('.ways a')].find(a => a.textContent === n).click(); }, name);
  const at = hash => page.waitForFunction(h => location.hash === h, hash, { timeout: 60000 });
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#switch-real`);
    await ready('__lab'); await at('#switch-real');
    await way('How it’s made'); await ready('__fab');
    await page.waitForFunction(() => document.querySelector('.acts'), null, { timeout: 60000 });
    const empty = () => page.evaluate(() => [...document.querySelectorAll('.acts button')].filter(b => !b.hidden && !b.textContent.trim()).length);
    assert.equal(await empty(), 0, 'every button says something');
    /* all of it is made, and the switch was asked for: its own chapter opens, not that of the last step */
    await page.evaluate(() => window.__fab.readHere());
    await page.waitForFunction(() => window.__fab.page.place(), null, { timeout: 60000 });
    assert.equal(await page.evaluate(() => window.__fab.page.place().chapter), 'switch');
    await page.evaluate(() => window.__fab.page.setOpen(false));
    { const n = await page.evaluate(() => window.__fab.frames); await page.waitForFunction(n => window.__fab.frames > n + 4, n, { timeout: 60000 }); }
    await way('How it works'); await ready('__lab');
    await at('#switch-real');
    /* a step in the factory: the handle is where the picture is, all the way */
    await page.goto(`${server.url.split('#')[0].replace(/index\.html$/, '')}fab/?batch=1#join-chip`);
    await ready('__fab');
    const far = await page.evaluate(async () => { const f = window.__fab, s = document.querySelector('.time input'); f.go(1); let most = 0; for (let k = 0; k < 40; k++) { await new Promise(r => requestAnimationFrame(r)); most = Math.max(most, Math.abs(Number(s.value) - f.dials.value('t'))); } return [most, f.dials.target('t') - f.dials.value('t')]; });
    assert.ok(far[1] > 0.001, 'it is still on its way'); assert.ok(far[0] < 0.02, `the handle was ${far[0]} ahead`);
    assert.equal(await empty(), 0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

/* a side trip out of a question's picture, and home again (kit/near.js, kit/question.js) */
test('out through a question and back: its way home names the layer it was met at, and no Back is dead', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const home = () => page.evaluate(() => document.querySelector('.ask-back span').textContent), at = hash => page.waitForFunction(h => location.hash === h, hash, { timeout: 90000 });
  const asked = () => page.waitForFunction(() => window.__lab?.ready && window.__lab.question.open(), null, { timeout: 90000 });
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#ask-whole`);
    await asked();
    const was = await home();
    await page.waitForSelector('.ask-page a');
    const to = await page.evaluate(() => { const a = document.querySelector('.ask-page a'); a.click(); return a.getAttribute('href'); });
    await at(to);
    await page.goBack(); await asked();
    assert.equal(await home(), was);
    /* what a hand had made of it is there again too, and the line one had read to, by whichever way one went out */
    await page.waitForFunction(() => window.__lab.dials.value('ask') === 1, null, { timeout: 90000 });   // the page stands open: before that nothing the hand does is drawn yet
    await page.evaluate(() => window.__lab.question.read(false)); await page.waitForFunction(() => document.querySelector('.ask-reads')?.textContent, null, { timeout: 90000 });   // as a picture: behind the words it is hidden, and writes no numbers
    const reads = () => page.evaluate(() => [document.querySelector('.ask-reads').textContent, Math.round(document.querySelector('.ask-page').scrollTop)]);
    await page.evaluate(() => { const c = document.querySelector('.ask-picture'); c.focus(); for (let i = 0; i < 6; i++) c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); window.__lab.question.read(true); });
    await page.waitForFunction(() => document.querySelector('.worlds-ways'), null, { timeout: 90000 }); await page.evaluate(() => document.querySelector('.worlds-ways').scrollIntoView());
    await page.waitForTimeout(400);
    const made = await reads();
    assert.ok(made[1] > 100);
    await page.evaluate(() => document.querySelector('.worlds-ways button').click());
    await page.waitForFunction(() => !window.__lab.question.now() && !location.hash.startsWith('#ask'), null, { timeout: 90000 });
    await page.goBack(); await asked();
    assert.equal((await reads())[1], made[1], 'the line one had read to');
    /* its page is there in words again, and the picture lies hidden behind it: its numbers are written as soon as it is looked at */
    await page.evaluate(() => window.__lab.question.read(false)); await page.waitForFunction(() => document.querySelector('.ask-reads').textContent, null, { timeout: 90000 });
    assert.equal((await reads())[0], made[0], 'what a hand had made of it');
    /* home from it, and Back is the question again; the next time the way home is a step back, and Back goes on from there */
    await page.evaluate(() => document.querySelector('.ask-back').click());
    await page.waitForFunction(() => !window.__lab.question.now() && !location.hash.startsWith('#ask'), null, { timeout: 90000 });
    await page.goBack(); await asked();
    assert.equal(await home(), was);
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

/* what the third total review found (#132, 26 December): each was a page that stood still or a link that said something else, though every part of it was right by itself */
test('no thing leads to a place without a name; a machine with borrowed contacts goes on being drawn; a link carries the machine that is seen', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), base = server.url.split('#')[0], context = await browser.newContext({ viewport: { width: 1000, height: 640 } }), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), goesOn = async w => { const n = await page.evaluate(w => window[w].frames, w); await until(([w, n]) => window[w].frames > n + 5, [w, n]); };
  try {
    /* the factory: every way on of every thing says where it leads, and the one that stood still opens */
    await page.goto(`${base}fab/#join-memory.memory`); await until(() => window.__fab?.ready); await goesOn('__fab'); await until(() => document.querySelector('.acts'));
    const ways = await page.evaluate(() => window.__fab.ways()); assert.ok(ways.length > 60); assert.deepEqual(ways.filter(w => !w.name?.trim() || /[{}]/.test(w.name)), []);
    /* beside a brain: contacts borrowed, then on to the next layer */
    await page.goto(`${base}brain/#blocks~fold`); await until(() => window.__brain?.ready && window.__brain.frames > 5); await page.evaluate(() => window.__brain.take(['fold', 'contact'])); await goesOn('__brain');
    await page.evaluate(() => window.__brain.be('gate')); await goesOn('__brain'); await until(() => location.hash.startsWith('#gate'));
    /* a machine that was sent, changed at the Block, and sent on: who opens the link gets the one that was seen */
    await page.goto(`${base}?made=own-544-14-4&for=library#stack-beneath`); await until(() => window.__lab?.ready && !document.querySelector('.needs').hidden);
    await page.evaluate(() => { window.sent = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => void window.sent.push(t) }, configurable: true }); window.__lab.pull('ways', 256); }); await goesOn('__lab');
    await until(() => [...document.querySelectorAll('.needs button')].some(b => b.dataset.does === 'send' && b.getClientRects().length)); await page.evaluate(() => document.querySelector('.needs [data-does=send]').click()); await until(() => window.sent.length);
    assert.match(await page.evaluate(() => window.sent[0]), /made=own-256-14-4&for=library/);
  } finally { await context.close(); server.close(); }
  assert.deepEqual(errors, []);
});

test('on a phone the picture and its words are back where they stood once the page is closed; a thumb scrolls the page wherever it rests; and the second press of a quick hand is not taken for a button that has just come there', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  try {
    await page.goto(`${server.url}?batch=1#gate-stack`);
    await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 60000 });
    const top = async () => { await page.waitForTimeout(1500); return page.evaluate(() => document.querySelector('.caption').getBoundingClientRect().top); }, stood = await top();
    for (const on of [true, false]) { await page.evaluate(v => window.__lab.words.setOpen(v), on); await page.waitForFunction(v => window.__lab.dials.value('read') === v, on ? 1 : 0, { timeout: 60000 }); if (!on) continue; await top();
      const past = await page.evaluate(() => { const g = document.querySelector('.page'), b = g.getBoundingClientRect(), was = g.scrollTop, no = [...document.querySelectorAll('.claim')].filter(c => { g.scrollTop = c.offsetTop + c.offsetHeight - b.height * 0.5; return ![0.1, 0.3, 0.5, 0.7, 0.9, 0.98].every(y => g.contains(document.elementFromPoint(195, b.top + b.height * y))); }).map(c => c.dataset.address); g.scrollTop = was; return no; });
      assert.deepEqual(past, [], 'what lies behind the page is touched there'); }
    const now = await top(); assert.ok(stood > 200 && Math.abs(now - stood) < 3, `its words stood at ${stood}, and stand at ${now}`);
    const did = await page.evaluate(async () => {
      const read = document.querySelector('.form .read'), r = read.getBoundingClientRect(), at = { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, cancelable: true, detail: 1 }, first = document.createElement('button'), wait = ms => new Promise(f => setTimeout(f, ms)), open = [];
      const press = () => { const e = document.elementFromPoint(at.clientX, at.clientY); for (const k of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(k, at)); e.dispatchEvent(new MouseEvent('click', at)); open.push(window.__lab.words.isOpen()); };
      Object.assign(first.style, { position: 'fixed', zIndex: 9, left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px`, pointerEvents: 'auto' }); first.onclick = () => first.remove(); document.querySelector('#frame').append(first);
      press(); press(); await wait(1000); press(); return open;
    });
    assert.deepEqual(did, [false, false, true]);
  } finally { await page.close(); server.close(); }
});
