/* What a thing raises, and the way into a question and out of it (kit/closer.js, kit/hands.js, kit/question.js), in a real browser; where there is none it is skipped. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { word } from '../words/index.js';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here', LONG = { timeout: 60000 };
after(() => browser?.close());

test('a thing keeps its question however low the window is; what it asks for is done by a click on it; whoever goes on from a question sees no other story on the way', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1100, height: 700 } }), wrong = [], until = (is, x) => page.waitForFunction(is, x, LONG);
  page.on('pageerror', e => wrong.push(e.message));
  try {
    await page.goto(`${server.url}#machine-stack.cooler`); await until(() => window.__lab?.ready);
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    const near = () => until(() => +document.querySelector('.closer').style.opacity > 0.95), asks = () => page.evaluate(() => document.querySelector('.asks-big')?.textContent);
    await near(); await page.waitForTimeout(400); assert.equal(await asks(), word('questions.geometry.ask'), 'the cooler');
    await page.evaluate(() => window.__lab.be('machine/real.cooler')); await near(); await until(() => document.querySelector('.closer .try.can'));
    const says = await page.textContent('.closer .do');
    await page.click('.closer .try', { position: { x: 5, y: 5 } }); await until(t => document.querySelector('.closer .do').textContent !== t && !document.querySelector('.try.can'), says);
    await page.click('.asks-big'); await until(() => window.__lab.dials.value('ask') === 1 && window.__lab.question.whole());
    await page.evaluate(() => { window.__most = 0; });
    await page.evaluate(() => { const b = [...document.querySelectorAll('.worlds-stack button')].find(b => /Package/.test(b.textContent)); window.__watch = setInterval(() => { if (window.__lab.dials.target('up') === 1 && window.__lab.dials.value('ask') === 0) return clearInterval(window.__watch); window.__most = Math.max(window.__most, window.__lab.dials.value('ask') < 0.9 && window.__lab.dials.value('ask') > 0 ? +document.querySelector('.closer').style.opacity + +document.querySelector('.big-ask').style.opacity : 0); }, 20); b.click(); });
    await until(() => !window.__lab.question.now() && window.__lab.dials.value('ask') === 0);
    assert.ok(await page.evaluate(() => window.__most) < 0.06, 'nothing of the place that is left comes up again');
    assert.deepEqual(wrong, []);
  } finally { await page.close(); server.close(); }
});

test('a finger on nothing scrolls the page of a question, and one on a knob holds that', { skip }, async () => {
  const server = await serve(), context = await browser.newContext({ viewport: { width: 390, height: 540 }, hasTouch: true, isMobile: true }), page = await context.newPage();
  try {
    await page.goto(`${server.url}#ask-efficiency`); await page.waitForFunction(() => window.__lab?.ready && window.__lab.dials.value('ask') === 1 && window.__lab.question.whole(), null, LONG);
    /* down to what one tries: its picture stands over it, and stays there */
    let top = 0; const down = async () => { top = await page.evaluate(() => { const p = document.querySelector('.ask-pane'), e = p.querySelector('section[data-scene=try]'); p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight * 0.66; return p.scrollTop; }); await page.waitForFunction(() => window.__lab.question.worlds.now().scene === 'try' && document.querySelector('.ask-reads b'), null, LONG); };
    await page.evaluate(() => { window.__lab.stage.render = () => {}; }); await down(); await page.waitForTimeout(700);
    const touch = await context.newCDPSession(page), box = await page.evaluate(() => { const r = document.querySelector('.ask-picture').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
    const swipe = async (x, y, by) => { await page.evaluate(y => { document.querySelector('.ask-pane').scrollTop = y; }, top); const send = (type, at) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: at === null ? [] : [{ x, y: y + at }] }); await send('touchStart', 0); for (let i = 1; i <= 8; i++) { await send('touchMove', by * i / 8); await page.waitForTimeout(25); } await send('touchEnd', null); await page.waitForTimeout(400); return page.evaluate(y => [document.querySelector('.ask-pane').scrollTop - y, document.querySelector('.ask-reads').textContent], top); };
    const was = await page.evaluate(() => document.querySelector('.ask-reads').textContent), free = await swipe(box[0] + 30, box[1] + 40, -140);
    assert.ok(free[0] > 40, 'the page scrolls'); assert.equal(free[1], was, 'and nothing in the picture moves');
    /* the end of the line, at the right: it is found by looking for what the finger takes */
    let held = null; for (let y = box[1] + 60; y < box[1] + box[3] && !held; y += 16) { const now = await swipe(box[0] + box[2] - 44, y, -60); if (Math.abs(now[0]) < 2 && now[1] !== was) held = now; }
    assert.ok(held, 'a knob is held up and down, and the page stays');
    /* where a touch does something at once, a swipe does not do it, and a tap does */
    await page.evaluate(() => window.__lab.question.show('fluid')); await page.waitForFunction(() => window.__lab.question.now() === 'fluid' && window.__lab.question.whole(), null, LONG); await down(); await page.waitForTimeout(900);
    const [x, y, w, h] = await page.evaluate(() => { const r = document.querySelector('.ask-picture').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }), built = () => page.evaluate(() => document.querySelector('.ask-reads').textContent), first = await built(), over = await swipe(x + w / 2, y + h * 0.62, -140);
    assert.ok(over[0] > 40, 'the page scrolls over it'); assert.equal(over[1], first, 'and it is not built again');
    await page.evaluate(y => { document.querySelector('.ask-pane').scrollTop = y; }, top); await page.touchscreen.tap(x + w / 2, y + h * 0.62); await page.waitForTimeout(900); assert.notEqual(await built(), first, 'a tap builds it again');
  } finally { await context.close(); server.close(); }
});

test('every join of the cut adder that waits says so itself, under a finger on a phone; none lies on another; a tried one is gone over again and nothing is lost', { skip }, async () => {
  const server = await serve(), context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await context.newPage(), try_ = word('questions.trust.labels.join');
  try {
    await page.addInitScript(() => { const was = CanvasRenderingContext2D.prototype.fillText; window.__said = []; CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...r) { if (this.canvas.matches?.('.ask-picture')) window.__said.push({ t, x, y, w: this.measureText(t).width }); return was.call(this, t, x, y, ...r); }; const clear = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...r) { if (this.canvas.matches?.('.ask-picture')) window.__said = []; return clear.apply(this, r); }; });
    await page.goto(`${server.url.split('#')[0]}?batch=1#ask-trust-read`); await page.waitForFunction(() => window.__lab?.ready && window.__lab.question.now() === 'trust' && window.__lab.question.whole(), null, LONG);
    await page.evaluate(() => { window.__lab.stage.render = () => {}; const p = document.querySelector('.ask-pane'), e = p.querySelector('section[data-scene=try]'); p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight * 0.62; }); await page.waitForFunction(() => window.__lab.question.worlds.now().scene === 'try' && document.querySelector('.ask-reads b'), null, LONG);
    await page.evaluate(() => window.__lab.question.set(1, 0.99));   // as wide as asked, three cuts, no join tried
    const open = async n => { await page.waitForFunction(([t, n]) => window.__said.filter(s => s.t === t).length === n, [try_, n], LONG); await page.waitForTimeout(900); return page.evaluate(t => { const r = document.querySelector('.ask-picture').getBoundingClientRect(); return window.__said.filter(s => s.t === t).map(s => ({ x: r.x + s.x, y: r.y + s.y + 7, w: s.w })); }, try_); }, reads = () => page.evaluate(() => [...document.querySelectorAll('.ask-reads b')].at(-1).textContent);
    for (let n = 3; n > 0; n--) { const at = (await open(n)).sort((a, b) => a.x - b.x); at.forEach((s, i) => assert.ok(!i || s.x - at[i - 1].x > s.w + 20, 'each by itself')); assert.equal(await reads(), String(n)); await page.touchscreen.tap(at[0].x, at[0].y); }
    await open(0); const won = () => page.evaluate(() => [document.querySelector('.ask-verdict').classList.contains('won'), document.querySelector('.ask-reads').textContent]), was = await won(); assert.ok(was[0], 'every join was tried');
    const row = await page.evaluate(() => { const c = document.querySelector('.ask-picture'), r = c.getBoundingClientRect(), long = Math.min(11, (c.clientWidth - 64) / 64) * 64; return [r.x + c.clientWidth / 2, r.y + 30 + c.clientHeight - 52 - 36, long]; }); await page.touchscreen.tap(row[0], row[1]); await page.waitForTimeout(900); assert.deepEqual(await won(), was, 'a second look at a join takes nothing away');
  } finally { await context.close(); server.close(); }
});

test('nothing plays before a hand is there; what is made of a few parts comes forward whole; and a story that closes on the page leaves the text where it was', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), rests = n => page.evaluate(() => window.__lab.frames).then(f => page.waitForFunction(k => window.__lab.frames >= k, f + n, LONG));
  try {
    await page.goto(`${server.url}#stack`); await page.waitForFunction(() => window.__lab?.ready, null, LONG); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    for (const at of ['gate/larger', 'switch/larger']) {
      await page.evaluate(a => window.__lab.be(a), at); await rests(8);
      const says = () => page.textContent('.clock'), first = await says(); for (let i = 0; i < 5; i++) { await page.waitForTimeout(450); assert.equal(await says(), first, at); }
    }
    await page.evaluate(() => window.__lab.be('blocks/real')); await rests(8);
    const near = () => page.waitForFunction(() => window.__lab.close() && window.__lab.dials.value('near') === 1, null, LONG).then(() => page.evaluate(() => window.__lab.close().boxes)), tile = (mine, k) => page.evaluate(([b, k]) => { const at = window.__lab.project((b[0] + b[1]) / 2 + k * (b[1] - b[0]), b[3], (b[4] + b[5]) / 2); return at && [Math.round(at[0]), Math.round(at[1])]; }, [mine, k]);
    await page.evaluate(() => window.__lab.go('blocks/real.logic')); const all = await near(); assert.equal(all.length, 4, 'by its name, all four');
    await page.keyboard.press('Escape'); await page.waitForFunction(() => !window.__lab.close() && window.__lab.dials.value('near') === 0, null, LONG); await rests(8);
    await page.mouse.click(...await tile(all[0], 0)); assert.deepEqual(await near(), all, 'and by a click on one of them');
    await page.evaluate(() => { const l = window.__lab; l.be('package/stack'); l.words.setOpen(true); }); await page.waitForFunction(() => window.__lab.dials.value('read') === 1, null, LONG); await page.waitForTimeout(700);
    const word_ = i => page.evaluate(([i, press]) => { const all = [...window.__lab.words.page.querySelectorAll('.claim > p .ref')], k = i ?? all.findLastIndex(e => { const y = e.getBoundingClientRect().top; return y > 200 && y < 760; }); if (press) all[k].click(); return [k, all[k].getBoundingClientRect().top]; }, i === undefined ? [null, false] : [i, true]);
    const [i, top] = await word_(); await word_(i); await page.waitForSelector('.page-thing'); await page.waitForTimeout(900);
    const open_ = await page.evaluate(() => [...window.__lab.words.page.querySelectorAll('.claim > p .ref.open')].map(r => r.getBoundingClientRect().top)); assert.ok(open_.some(y => Math.abs(y - top) < 2), 'the word that was touched stays under the finger, however low it stands');
    await word_(i); await page.waitForFunction(() => !document.querySelector('.page-thing'), null, LONG); await page.waitForTimeout(900);
    assert.ok(Math.abs((await page.evaluate(i => [...window.__lab.words.page.querySelectorAll('.claim > p .ref')][i].getBoundingClientRect().top, i)) - top) < 4, 'the word is where it was');
  } finally { await page.close(); server.close(); }
});
