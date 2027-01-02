/* Show more, tell less (the owner, 24 December): no picture has more than a hundred words on it. Counted in a real browser, at
   every address, with the longest question that may stand there and the longest line the column may tell. What is drawn is
   left out, so it is quick; where there is no browser it is skipped, and `npm run check` counts it.

   And a visit by mouse, for no other test ever runs the page: whatever can be gone into opens, leads back, and throws nothing. */

import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { FITS } from '../engines/today.js';
import { serve } from './serve.mjs';
import { open, texts } from './screen.mjs';
import { ADDRESSES, FOLLOWED, MADE, QUESTIONS, asksOf, isLong, find } from '../lab/atlas.js';
import { PULL, changes, steps, valueAt } from '../lab/sliders.js';
import { written } from '../kit/visit.js';
import { word } from '../words/index.js';

const MOST = 100, WHY = 20, count = t => t.trim().split(/\s+/).filter(s => s && s !== '≈').length;   // the sign of a guess is no word
const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());

describe('in a browser', { skip, concurrency: true }, () => {
test('no picture has more than a hundred words on it', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), much = [];
  try {
    await page.goto(`${server.url}?batch=1#stack`);
    await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 });
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    /* somebody who needs a machine comes once a layer has been seen (lab/needs.js), never while one looks at the Mind, and is there from then on: on a slow machine it takes more than one try */
    for (let tries = 0; ; tries++) {
      await page.evaluate(() => window.__lab.be('package/stack')); await page.waitForTimeout(6000);
      const came = await page.waitForFunction(() => { window.__lab.be('mind/stack'); return [...document.querySelectorAll('.label[data-id="caller"]')].some(e => +e.style.opacity > 0.5); }, null, { timeout: 30000, polling: 2500 }).catch(e => { if (tries > 4) throw e; });
      if (came) break;
    }
    /* with the most that is said of a machine: one that came by a link, and was changed */
    await page.evaluate(() => { sessionStorage['open-silicon-now'] = JSON.stringify({ ways: 544, own: 1, answers: 1, high: 4, lent: 'own-544-71-4' }); });
    /* and then every layer of today's machine once more, pulled to its end beside two others: there the lab says what that did (lab/why.js), which may take twenty words more, with the row in the race; the question has stepped back, but for one that the machine answers (lab/bets.js) */
    const hand = Object.entries(changes('today')).filter(([k]) => PULL[k].at.length).map(([k, layer]) => ({ address: `${layer}/stack`, k, v: k === 'supply' ? 0.8 : k === 'guests' ? PULL.guests.start - 1 : valueAt(k, PULL[k].start === valueAt(k, 1) ? 0 : 1) })).concat({ address: 'whole/stack', k: 'answers', v: 14 }, { address: 'gate/stack', k: 'broad', v: 20 }, ...['whole', 'mind', 'machine', 'chip'].map(p => ({ address: `${p}/stack`, k: 'need' })));
    for (const { address, k, v } of [...[...new Set([...ADDRESSES, ...FOLLOWED, ...MADE].map(a => a.address))].map(address => ({ address })), ...hand]) {
      let said_ = false;
      const from = await page.evaluate(a => { window.__lab.be(a); return window.__lab.frames; }, address);
      /* and once more for somebody who needs it (lab/needs.js) */
      if (k === 'need') { await page.waitForFunction(n => window.__lab.frames >= n, from + 45, { timeout: 120000 }); await page.evaluate(() => document.querySelector('.needs:not([hidden]) [data-does=take]:not([hidden])')?.click()); await page.waitForTimeout(600); if (!await page.evaluate(() => !!document.querySelector(':is(.needs, .calls):not([hidden]) .asks li'))) much.push(`${address}: nobody asks for anything`); }
      else if (k) { await page.waitForFunction(n => window.__lab.frames >= n, from + 45, { timeout: 120000 }); await page.evaluate(([k, v]) => { for (const [o, x] of [['road', 15], ['bits', 4], [k, v]]) window.__lab.pull(o, x); }, [k, v]); await page.waitForTimeout(900); said_ = await page.evaluate(() => !document.querySelector('.did').hidden); if (!said_) much.push(`${address}: nothing is said of ${k}`); }
      await page.waitForFunction(n => window.__lab.frames >= n, from + 45, { timeout: 120000 });
      const a = find(address), own = await page.evaluate(() => ['.big-ask', '.spine-take.tells span', '.big-ask em'].map(q => document.querySelector(q)?.innerText ?? '')), lines = await page.evaluate(() => [...document.querySelectorAll('.spine-take span')].map(e => e.textContent));
      const seen = [...new Set((await page.evaluate(texts, '')).map(t => t.s))].reduce((n, s) => n + count(s), 0);
      const called = await page.evaluate(() => [...document.querySelectorAll('.label[data-id="caller"]')].some(e => +e.style.opacity > 0.5)), stands = await page.evaluate(() => document.querySelector('.big-ask').dataset.id);
      if (called && stands && isLong(stands)) much.push(`${address}: a long question where somebody asks for a machine`);
      const asked = asksOf(a.place).filter(q => (a.at.up && !called) || a.at.zoom === null || !isLong(q)).map(q => count(word(`questions.${q}.ask`)) + count(word('lab.question.into')));
      const words = seen - (a.place === 'whole' ? count(own[1]) - Math.max(...lines.map(count)) : k && await page.evaluate(() => document.body.classList.contains('told') || !document.querySelector('.calls').hidden) ? 0 : count(own[0]) - count(own[2]) - Math.max(0, ...asked));
      if (words > MOST + (k ? WHY : 0)) much.push(`${address}${k ? `, ${k} pulled` : ''}: ${words}`);
    }
  } finally { await page.close(); server.close(); }
  assert.deepEqual(much, [], `more than ${MOST} words`);
});

test('every slider of every machine can be pulled to both ends, and a machine that was sent can be opened, without one error', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), wrong = [];
  let now = '';
  page.on('pageerror', e => wrong.push(`${now}: ${e.message}`));
  const opened = async to => { now = to; await page.goto(server.url + to); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 60000 }).catch(() => wrong.push(`${to} does not open`)); };
  try {
    await opened('?batch=1#stack');
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    for (const [id, s] of Object.entries(PULL)) for (const address of s.at) {
      now = `${id} at ${address}`;
      await page.evaluate(a => window.__lab.be(a), address);
      const said = await page.evaluate(([k, all]) => { try { for (const v of all) window.__lab.pull(k, v); return null; } catch (e) { return e.message; } }, [id, [0, steps(id), 0].map(i => valueAt(id, i / steps(id))).concat(s.start)]);
      if (said) wrong.push(`${now}: ${said}`);
    }
    for (const high of [PULL.high.min, PULL.high.max]) await opened(`?made=${written({ own: 1, ways: 544, answers: 71, high })}#stack-beneath`);
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});

test('a thing of the factory raises a question, which has one page in the lab and leads back to that very thing, from the page too', { skip }, async () => {
  const server = await serve(), wrong = [];
  try {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width, height } }), until = (f, x) => page.waitForFunction(f, x, { timeout: 90000 });
      page.on('pageerror', e => { if (!/^Transition was/.test(e.message)) wrong.push(`${width}: ${e.message}`); });   // a browser without a screen gives up turning the one page into the other, and just shows it
      await page.goto(`${server.url}fab/#wafer-try.bad`);
      await until(() => window.__fab?.ready);
      await page.evaluate(() => { window.__fab.stage.render = () => {}; });
      await until(() => window.__fab.near === 1);
      /* it has one page, in the lab: that leads back to the very thing, and so does Back */
      const inLab = q => until(q => location.hash === `#ask-${q}` && window.__lab?.question.whole() && window.__lab.dials.value('ask') === 1, q), there = () => until(() => location.hash === '#wafer-try.bad' && window.__fab?.near === 1);
      await page.click('.closer .asks-big'); await inLab('perfect'); await page.goBack(); await there();
      await page.click('.closer .asks-big'); await inLab('perfect'); await page.evaluate(() => document.querySelector('.ask-back').click()); await there();
      await page.evaluate(() => { window.__fab.stage.render = () => {}; window.__fab.page.setOpen(true); });
      await until(() => window.__fab.dials.value('read') === 1);
      await page.evaluate(() => document.querySelectorAll('.wonder')[2].click()); await inLab('compute'); await page.keyboard.press('Escape');
      await until(() => window.__fab?.page.isOpen() && window.__fab.dials.value('read') === 1); await page.evaluate(() => { window.__fab.stage.render = () => {}; });
      /* what is asked for under a paragraph comes forward, its line can be read without scrolling, and asked for again it steps back */
      await page.evaluate(() => { location.hash = '#read-line-world'; });
      await until(() => window.__fab.dials.value('into') === 2);
      const row = page.locator('.picks button').nth(1);
      await row.click();
      await until(() => window.__fab.forward === 1 && window.__fab.page.picked().join() === 'masks');
      await until(() => { const r = document.querySelector('.picked').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; });
      await row.click();
      await until(() => window.__fab.forward === 0 && !document.querySelector('.picked').textContent);
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(wrong, []);
});

test('a phone: a big question shows what is to be tried beside its picture when it lies on its side, a finger finds what it can tap, and no two names of the dial read as one', { skip }, async () => {
  const server = await serve(), wrong = [];
  try {
    for (const [width, height] of [[844, 390], [740, 360]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(`${server.url}?batch=1#stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 });
      await page.evaluate(() => { window.__lab.stage.render = () => {}; });
      for (const { id } of QUESTIONS) {
        await page.evaluate(id => { location.hash = `ask-${id}`; }, id);
        await page.waitForFunction(id => window.__lab.dials.value('ask') === 1 && window.__lab.question.now() === id && window.__lab.question.whole(), id, { timeout: 90000 });
        await page.evaluate(() => { const p = document.querySelector('.ask-pane'), e = p.querySelector('section[data-scene=try]'); p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - 40; });
        await page.waitForFunction(() => { const of = q => document.querySelector(q)?.getBoundingClientRect(), p = of('.ask-pane'), c = of('.ask-picture'), d = of('.worlds-dare'), e = [...document.querySelectorAll('.ask-reads p')]; return e.length && c.height > 200 && d.right <= c.left && d.top >= p.top && e.every(e => { const r = e.getBoundingClientRect(); return r.top >= c.bottom && r.top < p.bottom && r.right <= innerWidth; }); }, null, { timeout: 8000 }).catch(() => wrong.push(`${width}: what is to be tried, its picture and its numbers are not in sight together, ${id}`));
      }
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(`${server.url}?batch=1#stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 });
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    for (const address of ['whole/stack', 'gate/idea']) {
      const from = await page.evaluate(a => { window.__lab.be(a); return window.__lab.frames; }, address); await page.waitForFunction(n => window.__lab.frames >= n, from + 45, { timeout: 90000 });
      wrong.push(...await page.evaluate(() => [...document.querySelectorAll('.ways > a:not([aria-current]), .form button, .stop')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]')).flatMap(e => {
        const r = e.getBoundingClientRect(), x = r.left + r.width / 2, mine = y => e.contains(document.elementFromPoint(x, y)); let y0 = r.top + r.height / 2, y1 = y0; if (!mine(y0)) return [];
        while (mine(y0 - 1)) y0--; while (mine(y1 + 1)) y1++;
        return y1 - y0 + 1 >= 40 ? [] : [`${e.textContent}: ${y1 - y0 + 1} px for a finger`]; })));
    }
    wrong.push(...await page.evaluate(() => { const at = [...document.querySelectorAll('.stop:not(:disabled)')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return { t: e.textContent, r: r.getBoundingClientRect() }; }); return at.slice(1).filter((a, i) => a.r.left - at[i].r.right < 12).map(a => `${a.t} stands ${Math.round(a.r.left - at[at.indexOf(a) - 1].r.right)} px after the name before it`); }));
    await page.close();
  } finally { server.close(); }
  assert.deepEqual(wrong, []);
});

test('the picture on the page is the picture itself: its knob is pulled beside the words, the words under it say what that did, and it can be put back', { skip }, async () => {
  const server = await serve(), wrong = [];
  try {
    for (const [width, height] of [[1280, 720], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width, height } }), until = (f, x) => page.waitForFunction(f, x, { timeout: 90000 }), says = () => page.evaluate(() => [...document.querySelectorAll('.page-did')].map(e => e.innerText.replace(/\s+/g, ' ')));
      page.on('pageerror', e => wrong.push(`${width}: ${e.message}`));
      await page.goto(`${server.url}?batch=1#package-stack`);
      await until(() => window.__lab?.ready);
      await page.evaluate(() => { window.__lab.stage.render = () => {}; window.__lab.words.setOpen(true); });
      await until(() => window.__lab.dials.value('read') === 1 && +document.querySelector('.grip').style.opacity > 0.95);
      const rest = async () => { for (let was = null; ;) { const now = await page.evaluate(() => window.__lab.words.page.scrollTop); if (now === was) return; was = now; await page.waitForTimeout(400); } };
      const read = () => page.evaluate(() => { window.__read ??= [...document.querySelectorAll('.claim[data-address="package/stack"] > p')].find(p => p.getBoundingClientRect().bottom > innerHeight * 0.45); return window.__read.getBoundingClientRect().top; });
      await rest();
      const [x, y] = await page.evaluate(() => /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(document.querySelector('.grip').style.transform).slice(1).map(Number)), top = await read(), start = await page.evaluate(() => window.__lab.set.road);
      if (width < 900) assert.ok(await page.evaluate(() => [...document.querySelectorAll('.label')].filter(e => +e.style.opacity > 0.5 && getComputedStyle(e).display !== 'none').length > 1), 'on a phone the picture beside the words has its names');
      await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x, y - i * 5); await page.waitForTimeout(40); }
      assert.deepEqual(await says(), [], 'nothing is said while the hand is on it');
      assert.ok(Math.abs(await read() - top) < 3, `${width}: and what is read does not move meanwhile`);
      await page.mouse.up();
      await until(() => document.querySelector('.page-did .strip .bit'));
      assert.ok(await page.evaluate(r => window.__lab.set.road > r, start));
      assert.equal(await page.evaluate(() => document.querySelector('.page-did').closest('.claim').dataset.address), 'package/stack');
      assert.match(await page.evaluate(() => document.querySelector('.claim[data-address="package/stack"] .takes').textContent), /road of/, 'the chapter says that this layer was changed');
      await page.evaluate(() => document.querySelector('.page-did .back').click());
      await until(r => window.__lab.set.road === r && !document.querySelector('.page-did'), start);
      /* a number that is pulled in the text says it under its own paragraph, by keyboard too */
      await page.evaluate(() => document.querySelector('.claim[data-address="package/stack"] .n[data-k="road"]').focus());
      await page.keyboard.press('Shift+ArrowRight');
      await until(() => { const e = document.querySelector('.page-did'); return [e?.previousElementSibling, e?.nextElementSibling].some(p => p?.querySelector('.n[data-k="road"]')); });   // or over it, where the paragraph does not end in sight
      /* and another one, pulled by hand, stays under that hand although the first answer goes; none is said till it lets go */
      const other = page.locator('.claim[data-address="package/stack"] .n:not([data-k="road"])').first();
      await other.evaluate(e => { window.__lab.words.page.scrollTop += e.getBoundingClientRect().top - innerHeight * 0.7; });
      await rest();
      let at = null; for (let was = NaN; at?.y !== was; await page.waitForTimeout(400)) { was = at?.y; at = await other.boundingBox(); }   // the first answer may still be opening over it: only then a hand comes
      await page.mouse.move(at.x + 9, at.y + 9); await page.mouse.down();
      for (let i = 1; i <= 5; i++) { await page.mouse.move(at.x + 9 + i * 7, at.y + 9); await page.waitForTimeout(50); assert.ok(Math.abs((await other.boundingBox()).y - at.y) < 3, `${width}: the text moves under the hand`); }
      assert.deepEqual(await says(), []);
      { const b = await other.boundingBox(); assert.ok(Math.abs(b.x - at.x) < 3, `${width}: nor does it run to another line`); }
      await page.mouse.up();
      await until(() => document.querySelector('.page-did .back:not([hidden])'));
      await page.waitForTimeout(700);
      { const b = await other.boundingBox(); assert.ok(Math.abs(b.y - at.y) < 3 && Math.abs(b.x - at.x) < 3, `${width}: and it stands there still when the answer has opened`); }
      /* the contents are the pile in words: a row for every chapter, and it leads there */
      await page.click('.to-contents');
      await until(() => window.__lab.words.page.scrollTop < 40 && window.__lab.dials.value('open') === 0);
      assert.equal(await page.locator('.row-to').count(), 18, 'twelve places and six more machines');
      await page.click('.row-to b:text-is("Switch")');
      await until(() => location.hash === '#read-switch' && window.__lab.dials.value('open') === 1);
      await page.goBack();
      await until(() => location.hash === '#read' && window.__lab.words.isOpen() && window.__lab.words.page.scrollTop < innerHeight);
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(wrong, []);
});

test('a phone on its side has the picture at the left and the words at the right; a note moves neither; answers that came along are said, and a world that is not real is drawn at the scale of the real one', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 844, height: 390 } }), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  const rests = async (frames = 45) => { const n = await page.evaluate(() => window.__lab.frames); await page.waitForFunction(k => window.__lab.frames >= k, n + frames, { timeout: 60000 }); };
  const at = i => page.evaluate(i => { const box = q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x, y: r.y, end: r.bottom, right: r.right }; }, l = window.__lab, c = l.stack.cornersOf(i).map(p => l.project(...p)); return { left: c[0][0], right: c[1][0], words: box('.caption'), control: box('.control'), names: [...document.querySelectorAll('.spine-name')].map(e => e.getBoundingClientRect().y) }; }, i);
  try {
    await page.goto(`${server.url}?batch=1#stack`);
    await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 });
    await page.evaluate(() => { window.__lab.stage.render = () => {}; window.__lab.be('whole/stack'); }); await rests();
    const pile = await at(4); if (pile.right - pile.left < 180 || pile.right > pile.words.x) wrong.push(`the pile reaches from ${pile.left} to ${pile.right}, the words begin at ${pile.words.x}`);
    if (pile.names.some((y, i) => i && y - pile.names[i - 1] < 24)) wrong.push('its names lie on each other');
    await page.evaluate(() => window.__lab.be('machine/stack')); await rests();
    const a = await at(1); if (a.right - a.left < 300 || a.right > a.words.x || a.words.end > a.control.y) wrong.push(`the plate reaches from ${a.left} to ${a.right}, the words end at ${a.words.end}, the slider begins at ${a.control.y}`);
    /* what is guessed lies over the picture, and goes with a press beside it */
    await page.setViewportSize({ width: 1280, height: 800 }); await page.evaluate(() => window.__lab.be('package/stack')); await rests();
    const b = await at(2); await page.click('.trust'); await rests(); const c = await at(2); await page.mouse.click(1100, 200); await rests(10);
    if (Math.abs(b.left - c.left) > 1 || Math.abs(b.right - c.right) > 1) wrong.push('the note about what is guessed moves the picture');
    if (await page.evaluate(() => document.querySelector('.keeps').classList.contains('on'))) wrong.push('the note stays after a press beside it');
    await page.evaluate(n => window.__lab.pull('answers', n), FITS); await rests(10);
    if (!(await page.textContent('.trouble')).includes(FITS)) wrong.push('nobody says how many answers are asked for');
    await page.click('.fewer'); if (await page.evaluate(() => window.__lab.set.answers) !== 1) wrong.push('the answers are not put back');
    await page.evaluate(() => { window.__lab.pull('bits', 2); window.__lab.be('mind/stack'); }); await rests(10);
    const long = () => page.evaluate(() => { const r = document.querySelector('.run.changed'); return { v: +r.querySelector('output').textContent.replace(/[^\d.]/g, ''), long: +r.querySelector('i').style.scale.split(' ')[0] }; }), real = await long();
    await page.evaluate(() => document.querySelector('.why').click()); await rests(20); const not = await long();
    if (not.v > real.v && not.long < real.long) wrong.push(`${not.v} has a shorter line than ${real.v}`);
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});

test('at a desk the line under a layer stands in the middle and stays there, whether one is only looking or has begun to do something', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(`${server.url}?batch=1#gate-stack`); await page.waitForFunction(() => window.__lab?.ready && window.__lab.dials.settled(), null, { timeout: 90000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; }); await page.waitForTimeout(1500);
    /* the words of one row, from the first to the last that can be seen */
    const row = () => page.evaluate(() => { const r = [...document.querySelectorAll('.caption > :is(.telling, .trouble, .acts, .level-line)')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible').map(e => e.getBoundingClientRect()); return { middle: Math.round((Math.min(...r.map(b => b.left)) + Math.max(...r.map(b => b.right))) / 2), top: Math.round(Math.min(...r.map(b => b.top))), quiet: document.body.classList.contains('quiet') }; });
    const before = await row(); await page.mouse.move(1180, 300); await page.mouse.down(); for (let x = 1180; x > 1150; x -= 5) { await page.mouse.move(x, 300); await page.waitForTimeout(80); } await page.mouse.up(); await page.waitForFunction(() => !document.body.classList.contains('quiet'), null, { timeout: 60000 }); await page.waitForTimeout(1000); const after = await row();
    assert.ok(before.quiet && !after.quiet); for (const r of [before, after]) assert.ok(Math.abs(r.middle - 720) < 12, JSON.stringify([before, after])); assert.ok(Math.abs(before.top - after.top) < 3, JSON.stringify([before, after]));
  } finally { await page.close(); server.close(); }
});

test('at a desk the name of a machine is read whole over its large number, however long both are, and a pull moves neither the number nor the slider', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), wrong = []; page.on('pageerror', e => wrong.push(e.message));
  try {
    await page.goto(`${server.url}?batch=1#machine-stack-flows`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    const frames = n => page.evaluate(async n => { const l = window.__lab, k = l.frames + n; while (l.frames < k) await new Promise(r => setTimeout(r, 20)); }, n);
    for (const [width, height] of [[1440, 900], [940, 700]]) { await page.setViewportSize({ width, height }); for (const [to, k, answers, unit] of [['machine/stack~flows', 'chips', 95], ['package/stack~beneath', 'high', 95], ['gate/stack', 'broad', 1, '°C']]) {
      await page.evaluate(([to, n]) => { window.__lab.be(to); window.__lab.pull('answers', n); }, [to, answers]); let was = null;
      for (const v of [0.33, 1].map(u => valueAt(k, u))) {
        await page.evaluate(([k, v]) => window.__lab.pull(k, v), [k, v]); await frames(5);
        if (unit && !was) for (let n = 0; n < 5 && !(await page.textContent('.run[aria-pressed="true"] output')).includes(unit); n++) { await page.evaluate(() => document.querySelector('.judge').click()); await frames(2); }   // the longest number there is
        const s = await page.evaluate(() => { const r = document.querySelector('.run[aria-pressed="true"]'), lines = e => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].map(b => [b.left, b.top, b.right, b.bottom].map(Math.round)); }, b = document.querySelector('.control input').getBoundingClientRect(); return { said: r.innerText, name: lines(r.querySelector('b')), number: lines(r.querySelector('output')), slider: [Math.round(b.top), Math.round(b.bottom)] }; }), [n] = s.name, [o] = s.number;
        if (s.name.length !== 1 || s.number.length !== 1 || (n[2] > o[0] && n[3] > o[1] + (o[3] - o[1]) * 0.25) || n[1] < s.slider[1] - 4) wrong.push(`${width}: they lie on each other: ${JSON.stringify(s)}`);   // over its figures a letter's own box is empty for a quarter of its height
        if (was && (was.slider[0] !== s.slider[0] || was.number[0][1] !== o[1])) wrong.push(`${width}: a pull moved them: ${JSON.stringify([was, s])}`); was = s;
      } } await page.evaluate(() => document.querySelector('.judge').click()); }
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});

test('inside a layer, at a desk, neither the name nor the picture moves when more answers are asked for', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), wrong = [];
  const after_ = async n => { const from = await page.evaluate(() => window.__lab.frames); await page.waitForFunction(k => window.__lab.frames >= k, from + n, { timeout: 60000 }); }, top = () => page.evaluate(() => document.querySelector('.caption h1').getBoundingClientRect().top);
  try {
    await page.goto(`${server.url}?batch=1#chip-larger~flows`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 60000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    for (const at of ['chip/larger~flows', 'switch/larger', 'blocks/larger~adds', 'machine/real']) {
      await page.evaluate(a => { window.__lab.pull('answers', 1); window.__lab.be(a); }, at); await after_(25); const was = await top();
      for (const n of [2, 30]) { await page.evaluate(n => window.__lab.pull('answers', n), n); await after_(25); if (await page.evaluate(() => document.querySelector('.did').hidden)) wrong.push(`${at}, ${n}: nothing is told`); const now = await top(); if (Math.abs(now - was) > 2) wrong.push(`${at}, ${n}: the name moves by ${(now - was).toFixed(0)}`); }
    }
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});

test('on a phone whose browser keeps its bars the picture has its size, no words lie on it, a pull moves neither, and a finger moves the dial', { skip }, async () => {
  const server = await serve(), wrong = [];
  try {
    for (const [width, height] of [[390, 664], [360, 640]]) {
      const page = await browser.newPage({ viewport: { width, height } }), size = `${width} by ${height}`;
      page.on('pageerror', e => wrong.push(`${size}: ${e.message}`));
      await page.goto(`${server.url}?batch=1#stack`);
      await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 });
      await page.evaluate(() => { window.__lab.stage.render = () => {}; });
      const rests = async (ms, frames = 45) => { const n = await page.evaluate(() => window.__lab.frames); await page.waitForTimeout(ms); await page.waitForFunction(k => window.__lab.frames >= k, n + frames, { timeout: 60000 }); };   // so long, and so many pictures: a busy machine draws few
      const at = i => page.evaluate(i => {
        const box = q => document.querySelector(q).getBoundingClientRect(), l = window.__lab, c = l.stack.cornersOf(i).map(p => l.project(...p));
        return { wide: c[1][0] - c[0][0], high: Math.min(c[0][1], c[1][1]), title: Math.round(box('.caption h1').y), ask: box('.big-ask').bottom, words: box('.caption').y, ends: box('.caption').bottom, control: box('.control').y };
      }, i);
      for (const [i, id] of [[2, 'package'], [0, 'mind'], [3, 'chip'], [7, 'atom']]) {
        await page.evaluate(a => window.__lab.be(a), `${id}/stack`);
        await rests(id === 'package' ? 2400 : 900);   // once a layer has been seen, somebody comes to stand beside the Mind
        const a = await at(i);
        if (a.wide < width * (width === 390 ? 0.55 : 0.4)) wrong.push(`${size}, ${id}: its plate is ${Math.round(a.wide)} px wide`);
        if (a.ask > a.high + 2 || a.words < a.high + 40) wrong.push(`${size}, ${id}: words lie on the picture`);
        await page.evaluate(() => { const s = document.querySelector('.control input'); s.value = s.value > 0.5 ? 0.3 : 0.8; s.dispatchEvent(new Event('input')); });
        await rests(900);
        const b = await at(i);
        if (Math.abs(b.title - a.title) > 1 || Math.abs(b.wide - a.wide) > 4) wrong.push(`${size}, ${id}: a pull moved the words by ${b.title - a.title}, and the plate from ${Math.round(a.wide)} to ${Math.round(b.wide)}`);
        if (b.ends > b.control) wrong.push(`${size}, ${id}: the words lie on the slider`);
      }
      /* the dial's knob goes along, and lets go at the nearest way of drawing */
      const [from, to] = await page.evaluate(() => { window.__lab.be('chip/stack'); const m = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }; return [m(document.querySelector('.knob')), m(document.querySelectorAll('.stop')[2])]; });
      await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(to[0] - 8, from[1] + 4, { steps: 5 }); await rests(150, 3);
      const held = await page.evaluate(() => { const r = document.querySelector('.knob').getBoundingClientRect(); return r.x + r.width / 2; }); await page.mouse.up();
      if (Math.abs(held - to[0] + 8) > 3) wrong.push(`${size}: the dial's knob is not under the hand`);
      await page.waitForFunction(() => location.hash === '#chip-cutaway', null, { timeout: 30000 }).catch(() => wrong.push(`${size}: the dial lets go of what it was drawn to`));
      /* and each name beside the pile can be hit, with somebody who needs a machine under it */
      await page.evaluate(() => window.__lab.be('mind/stack')); await rests(2500); await page.evaluate(() => window.__lab.be('whole/stack')); await rests(700);
      await page.evaluate(() => document.querySelector('.needs [data-does=take]')?.click()); await rests(700);
      const missed = await page.evaluate(() => [...document.querySelectorAll('.spine-name')].filter(e => { const r = e.querySelector('b').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.spine-name') !== e; }).map(e => e.innerText));
      if (missed.length) wrong.push(`${size}: a finger on ${missed} opens another layer`);
      /* beside another machine the visitor's own has a line too, and what can be pressed is still free */
      await page.evaluate(() => { document.querySelector('.needs [data-does=leave]')?.click(); window.__lab.pull('bits', 4); window.__lab.be('whole/stack~adds'); }); await rests(1500);
      const [acts, slider] = await page.evaluate(() => [document.querySelector('.trouble').parentElement.getBoundingClientRect().bottom, document.querySelector('.control').getBoundingClientRect().top]);
      if (acts > slider + 1) wrong.push(`${size}: in another machine the slider lies ${Math.round(acts - slider)} px over what can be pressed`);
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(wrong, []);
});

test('a visit by mouse: a story, a question, the page, and Back from each, without one error', { skip }, async () => {
  const server = await serve(), wrong = [];
  try {
    for (const [width, height] of [[1280, 720], [1440, 900], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width, height } }), at = () => page.evaluate(() => location.hash), until = (f, x) => page.waitForFunction(f, x, { timeout: 60000 }), size = `${width} by ${height}`;
      page.on('pageerror', e => wrong.push(`${size}: ${e.message}`));
      await page.goto(`${server.url}#package-stack`);
      await until(() => window.__lab?.ready);
      await page.evaluate(() => { window.__lab.stage.render = () => {}; });
      /* a thing that can be tried: its story ends over its slider */
      await page.evaluate(() => window.__lab.go('package/stack.road'));
      await until(() => +getComputedStyle(document.querySelector('.closer')).opacity === 1 && window.__lab.close());
      const [story, control] = await page.evaluate(() => [document.querySelector('.closer').getBoundingClientRect().bottom, document.querySelector('.control').getBoundingClientRect().top]);
      assert.ok(story <= control, `${size}: the story runs into its slider by ${Math.round(story - control)} px`);
      await page.goBack();
      await until(() => location.hash === '#package-stack' && !window.__lab.close() && +document.querySelector('.big-ask').style.opacity > 0.9);
      /* what somebody was once stuck on is met first, and leads to its thing; back from there, the big question behind it stands there */
      await page.click('.big-ask');
      await until(() => location.hash === '#package-stack.road' && document.querySelector('.closer h2.stuck') && window.__lab.dials.value('near') === 1);
      await page.goBack();
      await until(() => location.hash === '#package-stack' && !window.__lab.close() && !document.querySelector('.big-ask').dataset.id.startsWith('stuck:') && +document.querySelector('.big-ask').style.opacity > 0.9);
      /* a question, and back to where it was asked */
      await page.click('.big-ask');
      await until(() => location.hash.startsWith('#ask-') && window.__lab.dials.value('ask') === 1 && window.__lab.question.whole());
      await page.goBack();
      await until(() => location.hash === '#package-stack' && window.__lab.dials.value('ask') === 0);
      /* from the question into the lab, and Back is the question again */
      if (width === 1440) {
        await page.evaluate(() => window.__lab.question.show('efficiency'));
        await until(() => window.__lab.dials.value('ask') === 1 && window.__lab.question.whole());
        await page.locator('.worlds-stack button').nth(2).click();
        await until(() => location.hash.startsWith('#chip-') && window.__lab.dials.value('ask') === 0);
        await page.goBack();
        await until(() => location.hash === '#ask-efficiency' && window.__lab.question.now() === 'efficiency');
        await page.evaluate(() => window.__lab.question.show(null));
        await until(() => location.hash === '#package-stack' && window.__lab.dials.value('ask') === 0);
      }
      /* the page, and back */
      await page.click('.form .read');
      await until(() => window.__lab.words.isOpen() && window.__lab.dials.value('read') === 1);
      await page.goBack();
      await until(() => !window.__lab.words.isOpen());
      assert.equal(await at(), '#package-stack', `${size}: Back from the page`);
      if (width === 1440) for (const { id } of QUESTIONS) { await page.evaluate(q => window.__lab.question.show(q), id); await until(q => window.__lab.question.now() === q && window.__lab.question.whole(), id); }
      /* while the whole stack rests the race has the number of today's machine alone, until it is pointed at or a hand has pulled something, and nothing is dared before the machine is changed; and no long question stands over the wires */
      if (width === 1440) {
        await page.evaluate(() => { window.__lab.question.show(null); window.__lab.be('whole/stack'); });
        const has = n => until(k => document.querySelector('.control.rests') ? [...document.querySelectorAll('.run:not([hidden]) output')].filter(e => +getComputedStyle(e).opacity > 0.9).length === k && !document.querySelector('.dare').textContent && !document.querySelector('.run:not([hidden]) s:not([hidden])') : k === 0, n);
        await has(1); await page.hover('.run.adds'); await has(6); await page.mouse.move(700, 300);
        await page.evaluate(() => window.__lab.pull('answers', 2)); await until(() => !document.querySelector('.control.rests') && document.querySelector('.dare').textContent && !document.querySelector('.run:not([hidden]) s:not([hidden])'));
        await page.evaluate(() => { window.__lab.pull('answers', 1); window.__lab.be('wiring/real'); });
        await until(() => location.hash === '#wiring-real' && !document.querySelector('.big-ask').dataset.id);
        await page.evaluate(() => window.__lab.be('package/stack')); await until(() => location.hash === '#package-stack');
      }
      /* a rule of the world is thought away: the race says that it is not real, and Escape brings the world back where the visitor stands */
      if (width === 1440) {
        await page.evaluate(() => window.__lab.question.show(null));
        await until(() => location.hash === '#package-stack' && window.__lab.dials.value('ask') === 0 && document.querySelector('.why').getBoundingClientRect().width);
        const race = () => page.evaluate(() => [document.querySelector('.race').classList.contains('unreal'), document.querySelector('.run.today output').textContent]), was = await race();
        await page.click('.why');
        await until(() => document.querySelector('.race.unreal'));
        const then = await race(); assert.ok(/^≈/.test(then[1]) && then[1] !== was[1], `${was} and ${then}`);
        await page.keyboard.press('Escape');
        await until(() => !document.querySelector('.race.unreal'));
        assert.deepEqual([await race(), await at()], [was, '#package-stack']);
      }
      /* by the keys: the note over the caption is shut first and nothing else moves; and what stands forward is moved in the picture as a hand would */
      if (width === 1440) {
        await page.evaluate(() => window.__lab.question.show(null));
        await until(() => window.__lab.dials.value('ask') === 0);
        await page.evaluate(() => window.__lab.be('atom/larger'));
        await until(() => location.hash === '#atom-larger');
        await page.click('.trust'); await page.keyboard.press('Escape');
        assert.deepEqual(await page.evaluate(() => [document.querySelector('.keeps').classList.contains('on'), window.__lab.aim.up]), [false, 0]);
        await page.evaluate(() => window.__lab.go('atom/larger.warmth'));
        await until(() => window.__lab.close() && window.__lab.dials.value('near') === 1);
        const warm = () => page.evaluate(() => document.querySelector('.closer').innerText.match(/-?[\d,]+ °C/)[0]), was = await warm();
        await page.keyboard.press('ArrowRight');
        await until(t => !document.querySelector('.closer').innerText.includes(t), was);
        assert.ok(parseFloat(await warm()) > parseFloat(was) && parseFloat(await warm()) < parseFloat(was) + 120, `one step warmer: ${was}, ${await warm()}`);
        assert.equal(await at(), '#atom-larger.warmth');
        /* down to one switch, that switch stands clear of its neighbours, and further down everything does */
        await page.evaluate(() => window.__lab.be('switch/real')); await until(() => location.hash === '#switch-real');
        const back = () => page.evaluate(() => window.__lab.followed()); { const [boxes, , w] = await back(); assert.ok(boxes.length > 3 && w > 0.5); }
        await page.evaluate(() => window.__lab.be('atom/real')); await until(() => location.hash === '#atom-real'); assert.equal((await back())[2], 0);
        /* a machine that comes by a link says whose it is where one arrives, and leaves the place to its words when one has gone on */
        await page.goto(`${server.url}?made=own-928-27-4#package-stack-beneath`); await until(() => window.__lab?.ready && !document.querySelector('.made-as').hidden && /928/.test(document.querySelector('.made-as').textContent));
        await page.evaluate(() => window.__lab.be('chip/stack~beneath')); await until(() => document.querySelector('.made-as').hidden);
        /* and whom it is for goes along: by the link, into the fab, where the pile stands in the place of their number, and back */
        await page.goto(`${server.url}?made=own-544-14-4&for=library#stack-beneath`); await until(() => window.__lab?.ready && /sent to you/.test(document.querySelector('.needs').innerText) && document.querySelectorAll('.needs .ok').length === 2);
        await page.goto(`${server.url}fab/#beneath-works`); await until(() => window.__fab?.ready && document.querySelectorAll('.calls:not([hidden]) .ok').length === 2 && getComputedStyle(document.querySelector('.dare')).opacity === '0');
        assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.knobs.making label')].filter(l => l.offsetWidth).map(l => l.querySelector('input').min)), ['4', '128']);
        await page.evaluate(() => { const i = document.querySelector('.knobs.making label:not([hidden]) input'); i.value = 8; i.dispatchEvent(new Event('input')); }); await until(() => document.querySelectorAll('.calls .ok').length === 1);
        await page.goto(`${server.url}#package-stack-beneath`); await until(() => window.__lab?.ready && document.querySelectorAll('.calls:not([hidden]) .ok').length === 1);
      }
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(wrong, []);
});
});

test('in a low window the plate has the room there is, a pull does not move it, no two names lie on each other, and the wheel beside a slider belongs to the story over it', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 620 } }), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  try {
    await page.goto(`${server.url}?batch=1#gate-stack`);
    await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 90000 });
    await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    const rests = async (ms = 900, frames = 50) => { const n = await page.evaluate(() => window.__lab.frames); await page.waitForTimeout(ms); await page.waitForFunction(k => window.__lab.frames >= k, n + frames, { timeout: 60000 }); };
    const at = i => page.evaluate(i => { const box = q => document.querySelector(q).getBoundingClientRect(), l = window.__lab, c = l.stack.cornersOf(i).map(p => l.project(...p)); return { wide: c[1][0] - c[0][0], left: c[0][0], title: box('.caption h1').y, ends: box('.caption').bottom, dial: box('.levels').y }; }, i);
    for (const [width, height, least] of [[1280, 620, 350], [1024, 560, 215]]) {
      await page.setViewportSize({ width, height });
      for (const [i, id, slider, to] of [[5, 'gate', 'broad', 50], [6, 'switch', 'supply', 0.7], [3, 'chip', 'keeps', 900]]) {
        await page.evaluate(a => window.__lab.be(a), `${id}/stack`); await rests();
        const a = await at(i); if (a.wide < least) wrong.push(`${width}, ${id}: its plate is ${Math.round(a.wide)} px wide`);
        await page.evaluate(([k, v]) => window.__lab.pull(k, v), [slider, to]); await rests();
        const b = await at(i); if (Math.abs(b.title - a.title) > 1 || Math.abs(b.wide - a.wide) > 2 || Math.abs(b.left - a.left) > 2) wrong.push(`${width}, ${id}: a pull moved the picture or its title`);
        if (b.ends > b.dial) wrong.push(`${width}, ${id}: the words lie on the dial`);
      }
      await page.evaluate(() => window.__lab.be('switch/cutaway')); await rests();
      wrong.push(...await page.evaluate(() => { const l = [...document.querySelectorAll('.label')].filter(e => +e.style.opacity > 0.3).map(e => ({ t: e.textContent, r: e.getBoundingClientRect() })); return l.flatMap((a, i) => l.slice(i + 1).filter(b => a.r.left < b.r.right && a.r.right > b.r.left && a.r.top < b.r.bottom && a.r.bottom > b.r.top).map(b => `${innerWidth}: "${a.t}" lies on "${b.t}"`)); }));
    }
    await page.evaluate(() => window.__lab.go('package/real.memory'));
    await page.waitForFunction(() => window.__lab.close() && +getComputedStyle(document.querySelector('.closer')).opacity > 0.95, null, { timeout: 60000 }); await rests();
    const story = await page.evaluate(() => { const r = document.querySelector('.closer').getBoundingClientRect(); return [r.left + 20, r.bottom + 40]; });
    await page.mouse.move(...story); await page.mouse.wheel(0, 80); await rests(500, 5);
    if (!await page.evaluate(() => window.__lab.close() && document.querySelector('.closer').scrollTop > 40)) wrong.push('the wheel beside the slider does not turn the story');
  } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
});

test('a machine that writes no words is judged by its own job and by nothing else; and inside a layer, at a desk, one other machine stands beside the one in view', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), until = f => page.waitForFunction(f, null, { timeout: 120000 });
  try {
    await page.goto(`${server.url}?batch=1#blocks-stack~taught`); await until(() => window.__lab?.ready); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    await until(() => document.querySelector('.judge').disabled); assert.equal(await page.textContent('.judge'), word('taught.job.of'));
    await page.evaluate(() => { window.__lab.be('chip/larger~flows'); window.__lab.pull('answers', 2); }); await until(() => !document.querySelector('.judge').disabled && document.body.matches(':not(.stack, .whole)'));
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('.run')].filter(e => getComputedStyle(e).display !== 'none').length), 2);
  } finally { await page.close(); server.close(); }
});
