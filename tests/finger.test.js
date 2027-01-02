/* On a phone (kit/app.js): a finger over the words goes from layer to layer, and what leaves the page has left it before the words come. In a real browser */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const browser = await open().catch(() => null), skip = browser ? false : 'no browser here';
after(() => browser?.close());
const visit = async (hash, size, run) => {
  const server = await serve(), page = await browser.newPage({ viewport: size }), wrong = [];
  page.on('pageerror', e => wrong.push(e.message));
  try { await page.goto(`${server.url}?batch=1${hash}`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; }); await run(page, n => page.evaluate(async n => { const f = window.__lab.frames; while (window.__lab.frames < f + n) await new Promise(r => setTimeout(r, 20)); }, n)); } finally { await page.close(); server.close(); }
  assert.deepEqual(wrong, []);
};

test('on a phone a finger that goes up or down over the words goes to the layer below or above, one at a time and with the finger; sideways it turns the picture', { skip }, async () => {
  await visit('#chip-stack', { width: 390, height: 844 }, async (page, frames) => {
    await frames(30);
    /* as a finger does it: every step is one frame at least, and what is seen while it still lies there */
    const swipe = async (dx, dy, on = '.caption h1') => {
      const [x, y] = await page.evaluate(on => { const r = [...document.querySelectorAll(on)].find(e => e.getClientRects().length).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, on), touch = (type, x, y) => page.evaluate(([type, x, y]) => { (window.__on ??= document.elementFromPoint(x, y)).dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: 1, bubbles: true, cancelable: true, clientX: x, clientY: y })); if (type === 'pointerup') window.__on = null; }, [type, x, y]);
      await page.evaluate(() => { document.getElementById('world').setPointerCapture = () => {}; }); await touch('pointerdown', x, y);
      for (let i = 1; i <= 10; i++) { await touch('pointermove', x + dx * i / 10, y + dy * i / 10); await frames(2); }
      await frames(20); const held = await page.evaluate(() => ({ deep: window.__lab.dials.value('deep'), turn: window.__lab.dials.target('turn') })); await touch('pointerup', x + dx, y + dy); await page.waitForTimeout(500); await page.waitForFunction(() => Number.isInteger(window.__lab.aim.deep) && window.__lab.dials.settled(), null, { timeout: 60000 }); await frames(20); return { ...held, hash: await page.evaluate(() => location.hash) };
    };
    const half = await swipe(0, -95); assert.ok(half.deep > 3.4 && half.deep < 3.6, `half way it is ${half.deep}`); assert.equal(half.turn, 0); assert.equal(half.hash, '#blocks-stack');
    assert.equal((await swipe(0, -12)).hash, '#blocks-stack', 'a finger that hardly moved means nothing'); assert.equal((await swipe(0, -430)).hash, '#gate-stack', 'one layer, however far'); assert.equal((await swipe(0, 90)).hash, '#blocks-stack');
    assert.equal((await swipe(0, -90, '.caption .there, .caption .other, .caption button')).hash, '#gate-stack', 'it may begin on a word that can be tapped'); assert.equal((await swipe(0, 90, '.caption .there, .caption .other, .caption button')).hash, '#blocks-stack');
    const side = await swipe(90, 8); assert.equal(side.hash, '#blocks-stack'); assert.ok(Math.abs(side.turn) > 0.2);
    /* it stays as the hand left it for as long as one stays; the next layer is met as it was drawn, and the browser's Back finds the one before as it was left */
    const eye = () => page.evaluate(() => ['turn', 'tilt'].map(k => window.__lab.dials.value(k))), left = await eye(); assert.equal(left[0], side.turn);
    await page.evaluate(() => window.__lab.go('gate/stack')); await page.waitForFunction(() => location.hash === '#gate-stack', null, { timeout: 60000 }); assert.deepEqual(await eye(), [0, 0]);
    await page.goBack(); await page.waitForFunction(() => location.hash === '#blocks-stack' && window.__lab.dials.settled(), null, { timeout: 60000 }); assert.deepEqual(await eye(), left);
    assert.equal((await swipe(0, -90)).hash, '#gate-stack'); assert.deepEqual(await eye(), [0, 0]); assert.equal((await swipe(0, 90)).hash, '#blocks-stack');
    /* inside a layer, where no way between two can be seen, and out at the top and in again */
    await page.evaluate(() => window.__lab.be('gate/real')); await frames(30); assert.equal((await swipe(0, -90)).hash, '#switch-real');
    await page.evaluate(() => window.__lab.be('mind/stack')); await frames(30); assert.equal((await swipe(0, 90)).hash, '#stack'); assert.equal((await swipe(0, -90)).hash, '#mind-stack');
  });
});

test('on a phone a finger that taps a name is one step: the browser’s Back puts the thing down again', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await page.goto(`${server.url}?batch=1#atom-stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    await page.waitForTimeout(2500);   // till the names stand still
    const at = await (await page.waitForFunction(() => { const e = [...document.querySelectorAll('.label[data-thing]')].find(e => +e.style.opacity > 0.9), r = e?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; }, null, { timeout: 60000 })).jsonValue();
    await page.touchscreen.tap(...at); await page.waitForFunction(() => /^#atom-stack\../.test(location.hash), null, { timeout: 60000 }); await page.waitForTimeout(400);
    await page.goBack(); await page.waitForFunction(() => location.hash === '#atom-stack' && !document.body.classList.contains('near'), null, { timeout: 60000 });
  } finally { await page.close(); server.close(); }
});

test('on a phone a slider answers a finger that goes sideways: one that goes up over it means the next layer, or the page; and every picture of a question keeps a hand of its own', { skip }, async () => {
  const server = await serve(), context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await context.newPage(), cdp = await context.newCDPSession(page), long = { timeout: 90000 }, url = server.url.split('#')[0];
  const swipe = async (on, dx, dy) => { const r = await page.locator(on).boundingBox(), x = r.x + r.width * 0.3, y = r.y + r.height / 2, touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.length ? [{ x: p[0], y: p[1] }] : [] }); await touch('touchStart', x, y); for (let i = 1; i <= 8; i++) { await touch('touchMove', x + dx * i / 8, y + dy * i / 8); await page.waitForTimeout(40); } await touch('touchEnd'); await page.waitForTimeout(400); };
  try {
    await page.goto(`${url}?batch=1#switch-stack`); await page.waitForFunction(() => window.__lab?.ready, null, { timeout: 120000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; }); await page.waitForTimeout(2500);
    const slider = '.control:not(.give) input', value = q => page.evaluate(q => +document.querySelector(q).value, q), was = await value(slider);
    await swipe(slider, 6, -120); await page.waitForFunction(() => location.hash === '#atom-stack', null, long);
    await page.evaluate(() => window.__lab.be('switch/stack')); await page.waitForTimeout(2500); assert.equal(await value(slider), was, 'the voltage was not meant'); await swipe(slider, 90, 4); assert.notEqual(await value(slider), was, 'and sideways it is'); assert.equal(await page.evaluate(() => location.hash.split('-')[0]), '#switch');
    await page.goto('about:blank'); await page.goto(`${url}?batch=1#ask-trust-read`); await page.waitForFunction(() => window.__lab?.ready && window.__lab.question.worlds.now().ready, null, { timeout: 120000 }); await page.waitForTimeout(2000);
    const hand = '.worlds-hand input', top = () => page.evaluate(() => document.querySelector('.ask-pane').scrollTop), before = [await value(hand), await top()]; await swipe(hand, 5, -110); assert.equal(await value(hand), before[0]); assert.ok(await top() > before[1] + 40, 'the page went up');
    /* pulled to its end here, and the next picture still stands where it is to be met; back here, it is where the hand left it */
    const to = async s => { await page.evaluate(s => { const p = document.querySelector('.ask-pane'), e = p.querySelector(`section[data-scene=${s}]`); p.scrollTop = s === 'hand' ? 0 : p.scrollTop + e.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight * 0.6; }, s); await page.waitForFunction(s => window.__lab.question.worlds.now().scene === s, s, long); await page.evaluate(async () => { const l = window.__lab, u = () => l.question.worlds.now().u; for (let was = null; was === null || Math.abs(u() - was) > 1e-4;) { was = u(); const n = l.frames; while (l.frames < n + 4) await new Promise(r => setTimeout(r, 20)); } }); };   // until the hand has come to where it belongs, and not for so long: a slow machine draws few pictures in a second and a half, and it was read on its way, at 501 and at 508
    await to('hand'); await page.evaluate(() => { const p = document.querySelector('.worlds-hand input'); p.focus(); p.value = 1000; p.dispatchEvent(new Event('input')); });
    await to('chip'); assert.equal(await value(hand), before[0]); await to('hand'); assert.equal(await value(hand), 1000);
  } finally { await context.close(); server.close(); }
});

for (const [name, size] of [['at a desk', { width: 1440, height: 900 }], ['on a phone', { width: 390, height: 844 }]]) test(`${name} the other plates have left the page before the words of a layer stand there`, { skip }, async () => {
  await visit('#stack', size, async (page, frames) => {
    for (const [i, id] of [[0, 'mind'], [3, 'chip'], [6, 'switch']]) {
      await page.evaluate(() => window.__lab.be('whole/stack')); await frames(30);
      const lie = await page.evaluate(async ([i, id]) => {
        const l = window.__lab, d = l.dials, was = [d.set, d.jump, d.tick], frame = () => new Promise(requestAnimationFrame), out = []; l.be(`${id}/stack`); d.jump('deep', i);
        for (const open of [0.86, 0.9, 0.95, 0.99]) {
          was[1].call(d, 'open', open); d.set = d.jump = d.tick = () => {}; for (let n = 0; n < 40; n++) await frame();
          const said = +getComputedStyle(document.body).getPropertyValue('--said'), words = document.querySelector('.caption').getBoundingClientRect().top;
          l.stack.sets[0].forEach((p, k) => { if (k === i || !p.g.visible || said < 0.25) return; const up = p.g.position.y - l.stack.yOf(k), ys = l.stack.cornersOf(k).map(([x, y, z]) => l.project(x, y + up, z)?.[1] ?? 0), top = Math.min(...ys) - 30, foot = Math.max(...ys); if (top < innerHeight && foot > words) out.push(`${id} at ${open}: plate ${k} from ${Math.round(top)} to ${Math.round(foot)}, words from ${Math.round(words)}`); });
          [d.set, d.jump, d.tick] = was;
        }
        return out;
      }, [i, id]);
      assert.deepEqual(lie, []);
    }
  });
});

test('on a phone the layer in view and the two beside it are named, each once: the one below at its door in the picture; one finger on a name is there; what a measure means stands in the place of the words, never on the pile; and bar, line and sentence stand clear of each other', { skip }, async () => {
  await visit('#chip-stack', { width: 390, height: 844 }, async (page, frames) => {
    const list = () => page.evaluate(() => { const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], names = [...document.querySelectorAll('.spine-name > b')].filter(e => getComputedStyle(e).opacity > 0.9), labels = [...document.querySelectorAll('.label')].filter(e => e.style.opacity > 0.5); return { names: names.map(e => e.firstChild.textContent), door: labels.filter(l => l.matches('.door')).map(l => l.textContent), lie: labels.filter(l => names.some(n => meet(box(l), box(n)))).map(l => l.textContent) }; });
    await frames(60); assert.deepEqual(await list(), { names: ['Package', 'Chip'], door: ['Block'], lie: [] });
    await page.evaluate(() => window.__lab.pull('share', 8)); await page.waitForFunction(() => !document.querySelector('.caption .did').hidden, null, { timeout: 60000 }); await frames(60); assert.deepEqual(await list(), { names: ['Package', 'Chip'], door: ['Block'], lie: [] });
    const [bar, name, says] = await page.evaluate(() => ['.strip', '.before span', 'p:not(.all)'].map(q => { const r = document.querySelector(`.caption .did ${q}`).getBoundingClientRect(); return [r.top, r.bottom]; })); assert.ok(name[0] - bar[1] >= 3 && says[0] - name[1] >= 3, `${bar}, ${name}, ${says}`);
    for (const [name, nth, to] of [['.label.door', 0, '#blocks-stack'], ['.spine-name > b', 3, '#chip-stack']]) { const r = await page.locator(name).nth(nth).boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await page.waitForFunction(to => location.hash === to, to, { timeout: 60000 }); await frames(60); }
    await page.evaluate(() => window.__lab.be('whole/stack')); await frames(60);
    for (const n of [1, 20]) {
      await page.evaluate(n => window.__lab.pull('answers', n), n); await frames(40); await page.click('.judge'); await page.waitForFunction(() => document.querySelector('.tip.on') && document.body.classList.contains('judges'), null, { timeout: 60000 }); await frames(4);
      const { foot, tip, words, slider } = await page.evaluate(() => { const l = window.__lab, top = q => document.querySelector(q).getBoundingClientRect(); return { foot: Math.max(...l.stack.cornersOf(7).map(p => l.project(...p)[1])), tip: [top('.tip').top, top('.tip').bottom], words: top('.caption').top, slider: top('.control').top }; });
      assert.ok(tip[0] > foot + 8 && words > foot + 8 && tip[1] < slider, `${n}: the pile ends at ${foot}, the words begin at ${words}, what is said of the measure stands from ${tip}, the slider at ${slider}`);
      await page.mouse.move(195, 300); await page.waitForFunction(() => !document.body.classList.contains('judges'), null, { timeout: 60000 });
    }
  });
});

test('on a phone the list of machines lies over the names under it; their lines can be compared, and one that leaves all others far behind is drawn broken; and inside a layer only that layer is named, beside the way back and not on the picture', { skip }, async () => {
  await visit('#stack', { width: 390, height: 844 }, async (page, frames) => {
    await frames(30); await page.click('.which'); await page.waitForFunction(() => !document.querySelector('.which-list').hidden);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.which-list b')].filter(b => { const r = b.getBoundingClientRect(); return !document.querySelector('.which-list').contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2)); }).map(b => b.textContent)), []);
    const lines = await page.evaluate(() => [...document.querySelectorAll('.run:not([hidden])')].map(r => ({ n: Number(r.querySelector('output').textContent.replace(/[^0-9.]/g, '')), long: r.querySelector('i').getBoundingClientRect().width, broken: r.querySelector('i').classList.contains('beyond') })));
    const whole = lines.filter(l => !l.broken), each = whole.map(l => l.long / l.n); assert.ok(whole.length >= 4 && lines.length - whole.length <= 1 && Math.max(...each) < 1.1 * Math.min(...each) && Math.min(...lines.map(l => l.long)) > 12, JSON.stringify(lines));
    await page.evaluate(() => window.__lab.be('chip/idea')); await frames(60);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.spine-name > b')].filter(e => getComputedStyle(e).opacity > 0.1).map(e => e.firstChild.textContent)), ['Chip']);
    for (const w of [390, 360]) { await page.setViewportSize({ width: w, height: w === 390 ? 844 : 640 }); for (const a of ['machine/real', 'package/real', 'blocks/larger', 'switch/real']) { await page.evaluate(a => window.__lab.be(a), a); await frames(60); await page.waitForTimeout(500); const r = await page.evaluate(() => { const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, n = [...document.querySelectorAll('.spine-name > b')].find(e => getComputedStyle(e).opacity > 0.9); return { name: box(n), home: box(document.querySelector('.spine-home')), look: box([...document.querySelectorAll('#frame button')].find(b => b.textContent === 'Look')), ask: box(document.querySelector('.big-ask')) }; }); assert.ok(r.name[0] >= r.home[2] && r.name[2] < r.look[0] && r.name[3] <= r.ask[1], `${a} at ${w}: it stands beside the way back, and not on the picture: ${JSON.stringify(r)}`); } }
    /* and beside what is read nothing black lies on the picture: one goes on down by reading */
    await page.evaluate(() => window.__lab.be('mind/stack')); await frames(10); await page.evaluate(() => [...document.querySelectorAll('#frame button')].find(b => b.textContent === 'Read').click()); await page.waitForFunction(() => document.body.classList.contains('reading'), null, { timeout: 60000 }); await frames(60);
    const names = await page.evaluate(() => [...document.querySelectorAll('.label')].filter(e => +e.style.opacity > 0.5).map(e => e.className)); assert.ok(names.length && !names.some(c => c.includes('door')), names.join());
  });
});

test('on a phone no name lies on the plate it belongs to: each stands beside it, on a line that ends at its thing, in every machine', { skip }, async () => {
  await visit('#chip-stack', { width: 390, height: 844 }, async (page, frames) => {
    const wrong = [];
    for (const a of ['mind/stack', 'machine/stack', 'package/stack', 'chip/stack', 'blocks/stack', 'gate/stack', 'switch/stack', 'atom/stack', 'mind/stack~cast', 'switch/stack~adds', 'package/stack~beneath', 'machine/stack~flows']) {
      await page.evaluate(a => window.__lab.be(a), a); await frames(60);
      wrong.push(...await page.evaluate(a => {
        const l = window.__lab, i = l.aim.deep, c = l.stack.cornersOf(i).slice(0, 4).map(p => l.project(...p)), [left, right, back, front] = c, out = [], all = [...document.querySelectorAll('.label:not(.token)')].filter(e => +e.style.opacity > 0.5).map(e => ({ t: e.textContent, r: e.getBoundingClientRect(), line: parseFloat(getComputedStyle(e, '::before').height) }));
        const side = (p, q, [x, y]) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), ring = [left, back, right, front], on = p => ring.every((q, k) => side(q, ring[(k + 1) % 4], p) > 0);
        if (all.length < 2) out.push(`${a}: ${all.length} names`);
        for (const { t, r, line } of all) { for (const x of [r.left + 4, (r.left + r.right) / 2, r.right - 4]) if (on([x, (r.top + r.bottom) / 2])) { out.push(`${a}: "${t}" lies on the plate`); break; } if (!(line >= 22)) out.push(`${a}: "${t}" has a line of ${line}`); }
        all.forEach((p, k) => all.slice(k + 1).forEach(q => { if (p.r.left < q.r.right && p.r.right > q.r.left && p.r.top < q.r.bottom && p.r.bottom > q.r.top) out.push(`${a}: "${p.t}" lies on "${q.t}"`); }));
        return out;
      }, a));
    }
    assert.deepEqual(wrong, []);
  });
});

test('on a phone nobody is dared before a hand has changed something, and the colours of heat say which is little and which the most', { skip }, async () => {
  await visit('#package-stack', { width: 390, height: 844 }, async (page, frames) => {
    const dared = () => page.evaluate(() => [document.querySelector('.dare').textContent, [...document.querySelectorAll('.run:not([hidden]) s')].some(s => !s.hidden)]);
    await frames(40); assert.deepEqual(await dared(), ['One package:', false]);
    await page.evaluate(() => window.__lab.pull('road', 3)); await frames(10); const [text, mark] = await dared(); assert.ok(mark && text !== 'One package:', text);
    await page.evaluate(() => window.__lab.be('package/real+heat')); await frames(30);
    const [scale, trust] = await page.evaluate(() => ['.scale', '.trust'].map(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(); return { on: +getComputedStyle(e).opacity, left: r.left, right: r.right, middle: (r.top + r.bottom) / 2 }; }));
    assert.ok(scale.on > 0.9 && scale.left > 0 && scale.right < trust.left && Math.abs(scale.middle - trust.middle) < 6, JSON.stringify([scale, trust]));
  });
});

test('on a phone Find lies over the bar: nothing shows through what is typed and what is found', { skip }, async () => {
  for (const hash of ['#stack', '#gate-stack', '#ask-perfect-read']) await visit(hash, { width: 390, height: 844 }, async page => {
    await page.locator('.find > button').click(); await page.locator('.find input').fill('memory'); await page.waitForTimeout(400);
    const under = await page.evaluate(() => { const box = document.querySelector('.find'), r = box.getBoundingClientRect(); return [...document.querySelectorAll('.ways *, .form *, .spine-home')].filter(e => !e.children.length && e.getClientRects().length).map(e => e.getBoundingClientRect()).filter(q => q.top < r.bottom).map(q => document.elementFromPoint(Math.max(r.left, Math.min(r.right - 1, q.x + q.width / 2)), Math.max(r.top + 3, q.y + q.height / 2))).filter(e => !box.contains(e)).length; });
    assert.equal(under, 0, `${hash}: the bar lies on what is typed`);
  });
});
