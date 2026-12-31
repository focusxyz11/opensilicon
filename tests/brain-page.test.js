/* The page where a brain stands beside today's machine (brain/), used on a phone and in a real browser; where there is none it is skipped.
   Until 30 December nobody had opened it there: every story on the machine's side was empty, Back left the lab, and what a part had
   changed was told without what it had been before. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null), LONG = { timeout: 90000 };
after(() => browser?.close());

test('a brain on a phone: every thing tells its story, Back goes back one step and keeps what was borrowed before it, and a part is told beside what was before it', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), context = await browser.newContext({ viewport: { width: 390, height: 560 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const rests = async (n = 3) => { await page.waitForFunction(() => window.__brain.dials.settled(), null, LONG); const f = await page.evaluate(() => window.__brain.frames); await page.waitForFunction(k => window.__brain.frames >= k, f + n, LONG); await page.waitForTimeout(250); };
  const at = hash => page.waitForFunction(h => location.hash === h, hash, LONG);
  const told = () => page.evaluate(() => ({ title: document.querySelector('.caption h1').textContent, lead: document.querySelector('.caption .lead').textContent, away: document.querySelectorAll('.caption .away').length, rows: [...document.querySelectorAll('.race .run')].filter(r => r.offsetHeight > 4).length }));
  const url = `${server.url.split('#')[0]}brain/?batch=1`;
  try {
    await page.goto(url); await page.waitForFunction(() => window.__brain?.ready && window.__brain.stacks[4], null, LONG); await rests();
    /* down, a part put in, further, and Back: where one was, with the machine as it was there */
    await page.evaluate(() => window.__brain.go(3)); await at('#chip'); await page.evaluate(() => window.__brain.take(['fold'])); await at('#chip~fold'); await rests();
    assert.equal((await told()).rows, 2, 'with it, and without it');
    await page.evaluate(() => window.__brain.go(2)); await at('#package~fold'); await page.goBack(); await at('#chip~fold'); await rests(); await page.goBack(); await at('#chip'); await rests();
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
    const steps = await page.evaluate(() => history.length); await touch('touchStart', x, y + 26); for (let i = 1; i <= 6; i++) await touch('touchMove', x + (330 - x) * i / 6, y + 20); await touch('touchEnd'); await at('#gate~cell'); assert.equal(await page.evaluate(() => history.length), steps, 'one step, in the place of the one that was gone back');
    /* a stack with parts in it is the picture on a phone, nearly as large as without them: no table lies under it, and what the parts did is said in a sentence, however they came in */
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { window.__brain.take([]); window.__brain.go(null); }); await at(''); await rests(6);
    const high = () => page.evaluate(() => { const { stage, stacks } = window.__brain, y = [0, 7].flatMap(k => stacks[1].cornersOf(k).map(c => stage.project(...c)[1])); return Math.max(...y) - Math.min(...y); }), bare = await high();
    for (const [parts, name, says] of [[['fold'], 'fold', /140 words a second, not 32/], [['fold', 'gate'], 'gate+fold', /^With the gate .*All together: 140 words a second, not 32/]]) {
      await page.evaluate(p => { window.__brain.ask(1); window.__brain.take(p); }, parts); await at(`#~${name}`); await rests(6); const h = await high(); assert.ok(h > 0.8 * bare && h > 236, `${name}: ${h} of ${bare}`);   // with a table under it: 172 with one part, 131 with two
      assert.equal(await page.evaluate(() => document.querySelector('.tried').offsetHeight), 0); assert.match((await told()).lead, says);
    }
    /* and folded, what that saves is in the table, where there is room for one */
    await page.setViewportSize({ width: 1240, height: 560 }); await page.evaluate(() => { window.__brain.take(['cell', 'fold']); window.__brain.go(null); }); await at('#~cell+fold'); await rests();
    const cells = await page.evaluate(() => [...document.querySelectorAll('.tried tr')].slice(1).map(r => r.cells[3].textContent)); assert.equal(cells[0], '–'); assert.equal(new Set(cells.slice(1)).size, cells.length - 1, cells.join());
    assert.deepEqual(errors, []);
  } finally { await context.close(); server.close(); }
});

/* Until 31 December an address was written only when everything stood still, so Back in the middle of a movement led out of the lab */
test('every step beside a brain is in the history when it is taken: Back in the middle of a movement goes one step back, twice goes two, and never out of the lab', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 340, height: 420 } }), errors = [], url = `${server.url}brain/?batch=1`;
  page.on('pageerror', e => errors.push(e.message));
  const now = () => page.evaluate(() => ({ at: location.hash, steps: history.length, moves: !window.__brain.dials.settled() })), still = () => page.waitForFunction(() => window.__brain.dials.settled(), null, LONG), ready = () => page.waitForFunction(() => window.__brain?.ready, null, LONG);
  const rests = async () => { await page.evaluate(() => { const d = window.__brain.dials; for (const n of d.names) d.jump(n, d.target(n)); }); await still(); };   // how it gets there was seen; to wait for all of it takes minutes where there is no graphics card
  const open = f => page.evaluate(f), back = async to => { await page.goBack(); assert.ok(page.url().startsWith(url), `Back led to ${page.url()}`); assert.equal((await now()).at, to); }, forth = async to => { await page.goForward(); assert.equal((await now()).at, to); };
  try {
    await page.goto(url); await ready(); const { steps } = await now();
    /* right after arriving, by a key, and at once back */
    await page.keyboard.press('ArrowDown'); assert.deepEqual(await now(), { at: '#mind', steps: steps + 1, moves: true }); await back(''); await still(); assert.equal(await open(() => window.__brain.dials.value('open')), 0, 'the whole stack again');
    /* a layer, another one before that is reached, a part, a thing: four steps, each told while the picture is still on its way */
    await open(() => window.__brain.go(3)); assert.equal((await now()).at, '#chip'); await open(() => window.__brain.go(2)); assert.equal((await now()).at, '#package');
    await open(() => window.__brain.take(['fold'])); assert.deepEqual(await now(), { at: '#package~fold', steps: steps + 3, moves: true });
    await back('#package'); await back('#chip'); await forth('#package'); await forth('#package~fold'); assert.equal((await now()).steps, steps + 3, 'nothing is written twice');
    await rests(); assert.equal((await now()).at, '#package~fold'); assert.equal((await now()).steps, steps + 3, 'nor when it stands still');
    /* close to a thing, on to the next layer, and back to that very thing */
    await open(() => window.__brain.go(3)); await rests(); await open(() => window.__brain.look({ side: 0, id: 'sheet' })); assert.equal((await now()).at, '#chip.sheet~fold'); await back('#chip~fold'); await forth('#chip.sheet~fold');
    await open(() => window.__brain.go(4)); assert.equal((await now()).at, '#blocks~fold'); await back('#chip.sheet~fold'); await page.waitForFunction(() => window.__brain.dials.value('near') === 1 && document.body.classList.contains('told'), null, LONG); assert.equal((await now()).at, '#chip.sheet~fold');
    /* what a hand draws along writes nothing: the line, and a slider */
    { const was = await now(), b = await page.locator('.seam b').boundingBox(); await page.mouse.move(b.x + 19, b.y + 19); await page.mouse.down(); for (let i = 1; i < 6; i++) await page.mouse.move(b.x + 19 + i * 8, b.y + 19); await page.mouse.up(); await open(() => { const s = document.querySelector('#answers'); for (let i = 2; i < 30; i++) { s.value = i; s.dispatchEvent(new Event('input')); } }); await rests(); assert.equal((await now()).steps, was.steps); assert.equal((await now()).at, was.at); }
    /* the page loaded anew, and a link with parts: what was before is still before */
    await page.reload(); await ready(); assert.equal((await now()).at, '#chip.sheet~fold'); await back('#chip~fold'); await back('#package~fold');
    await page.goto(`${url}#~gate+fold`); await rests(); assert.equal((await now()).at, '#~gate+fold'); await open(() => window.__brain.go(6)); await back('#~gate+fold');
    /* a link that tells whoever needs a machine where to look is written as the lab writes it: it leads to that layer of this machine */
    await open(() => { location.hash = '#package-stack'; }); await page.waitForFunction(() => location.hash === '#package~gate+fold', null, LONG); await back('#~gate+fold'); await back('#package~fold');
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});
