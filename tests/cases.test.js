/* Something is wrong (lab/cases.js): whether each case can be found out and put right by the law, whether every way in is open, and whether the
   page itself holds to it, by hand, from the complaint to the last word. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import touch, { PAIRS, readAt } from '../engines/touch.js';
import { CASES, complaint, drawnAt, handAt, isKnown, pairAt, repairAt, seenAt, wornAt, wornNow } from '../lab/cases.js';
import { keepCase } from '../kit/visit.js';
import { LAYERS, find } from '../lab/atlas.js';
import { sliderAt } from '../lab/sliders.js';
import { NEEDS } from '../lab/needs.js';
import { splitThing } from '../lab/things.js';
import { STUCK } from '../lab/stuck.js';
import { TEXT } from '../places/plates/mind.js';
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

test('whoever repairs before they have understood has one question left: it can be seen at a layer where the repair does not have to be done, still after it, and only then what is behind it comes up', () => {
  for (const c of CASES) {
    const parts = [...new Set(all.map(p => repairAt(c.id, p)).filter(Boolean))], right = parts.find(p => complaint(c.id, [p]).met), at = all.filter(p => repairAt(c.id, p) === right);
    assert.ok(c.shows.length && c.shows.every(p => p in c.at)); assert.ok(at.some(p => !c.shows.includes(p)), `${c.id}: it can be put right without having been understood`); assert.ok(!isKnown(c.id, at.filter(p => !c.shows.includes(p))) && isKnown(c.id, c.shows));
    for (const k of ['why', 'then']) assert.ok(word(`lab.cases.${c.id}.${k}`).endsWith('?')); assert.notEqual(word(`lab.cases.${c.id}.why`), word(`lab.cases.${c.id}.then`));
    if (c.go) { const [at, thing] = c.go.split('.'); assert.ok(find(at) && (!thing || STUCK[`${find(at).place}.${thing}`]), c.go); } if (c.go || c.made) assert.ok(word(`lab.cases.${c.id}.way`));
    /* what it shows after the repair is not that all is as on any other day */
    if (!c.pairs) for (const p of c.shows) { const { says } = seenAt(c.id, p, [right]); assert.notEqual(says, seenAt(CASES.find(x => !x.pairs && x !== c).id, p).says); assert.doesNotMatch(says, /[{}]|NaN|as on any other day/); assert.ok(says.split(' ').length <= 26, says); }
  }
  assert.match(seenAt('coarse', 'package', ['bits']).says, /25%/); assert.match(seenAt('late', 'switch', ['worn']).says, /worn/);
});

test('no two of them are alike: the same complaint, other things odd, and what mends one does nothing for another', () => {
  const odd = c => all.filter(p => seenAt(c.id, p).odd).join(), ends = c => [...new Set(all.map(p => repairAt(c.id, p)).filter(p => p && complaint(c.id, [p]).met))].join();
  for (const f of [odd, ends, c => c.who, c => complaint(c.id).asks[1].want]) assert.equal(new Set(CASES.map(f)).size, CASES.length);
  /* a mind whose numbers were cut says the same strange word again; and when they are whole again it takes longer for a word */
  assert.notEqual(seenAt('coarse', 'mind').says, seenAt('late', 'mind').says); assert.ok(drawnAt('coarse').bits < drawnAt('coarse', ['bits']).bits); assert.equal(drawnAt('late').bits, drawnAt('coarse', ['bits']).bits);
  assert.notEqual(complaint('coarse', ['bits']).asks[1].want, complaint('coarse').asks[1].want);
});

test('the strange word is none the mind could have meant, and a pace is told with the one it had before', () => {
  const odd = word('lab.cases.odd').replace(/\W/g, ''); for (const k of TEXT) for (const of of ['words', 'others']) assert.notEqual(word(`mind.${of}.${k}`).replace(/\W/g, ''), odd);
  const [had, now] = [[], ['bits']].map(p => complaint('coarse', p).asks[1].now), n = s => s.match(/\d+/)[0]; assert.ok(+n(now) < +n(had)); assert.ok(now.includes(`not ${n(had)}`), now);
});

test('where the way on leads to a layer, a hand is told what it can do there, and never how far', () => {
  for (const c of CASES.filter(c => c.go && !splitThing(c.go).id)) {
    const says = handAt(c.who, c.go); assert.ok(says && !/\d/.test(says) && says.split(' ').length <= 13, says); assert.ok(sliderAt(c.go), 'there is something to take hold of');
    assert.equal(handAt('library', c.go), ''); assert.equal(handAt(c.who, 'machine/stack'), '');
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
      const page = await browser.newPage({ viewport }), until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 }), go = async a => { await page.evaluate(x => window.__lab.be(x), a); await until(() => document.querySelector('.probe:not([hidden]) button')?.getClientRects().length); await page.waitForTimeout(800); };   // a button that comes to lie where one has just pressed waits for 0.7 s (kit/app.js), and no hand is here that would need as long
      const measure = async () => { await page.click('.probe .big-go'); await until(() => !window.__lab.wrong().looking && !document.querySelector('.probe-says').hidden && !document.querySelector('.probe .big-go')); }, asks = () => page.evaluate(() => [...document.querySelectorAll('.calls .asks li')].map(l => l.className));
      page.on('pageerror', e => thrown.push(e.message));
      await page.addInitScript(() => { if (!localStorage.getItem('open-silicon')) localStorage.setItem('open-silicon', JSON.stringify({ met: ['mind/stack'], helped: ['library'], batch: 3 })); });
      await page.goto(`${server.url}#stack`); await until(() => window.__lab?.ready && window.__lab.wrong() && document.querySelector('.needs:not([hidden]) [data-does=take]:not([hidden])'));
      assert.equal(await page.textContent('.needs [data-does=take]'), word('lab.cases.late.take'));
      await page.click('.needs [data-does=take]'); await until(() => window.__lab.wrong().taken && document.body.classList.contains('ill'));
      /* a layer where all is well, first; then one where it is not, and a repair that is none */
      await go('atom/stack'); await measure(); assert.equal(await page.isVisible('.probe button'), false); assert.equal(await page.isVisible('.probe .odd'), false); assert.equal(await page.isVisible('.gauges'), false, 'two numbers to choose stand only where there are two');
      await go('mind/stack'); await measure(); await until(() => window.__lab.followed()?.[2] > 0.5); assert.ok(await page.isVisible('.probe .odd')); await page.click('.probe .share'); await until(() => !document.querySelector('.probe-did').hidden); assert.deepEqual(await asks(), ['', 'ok']);
      /* her name beside the Mind leads to what she asks for, and never ends her case: only what says so does that */
      await until(() => +document.querySelector('.label.does')?.style.opacity > 0.9); { const r = await page.locator('.label.does').boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); } await until(() => location.hash === '#stack'); assert.ok(await page.evaluate(() => window.__lab.wrong()?.taken && window.__lab.wrong().seen.length === 2));
      /* what was found is still known after the page was closed and opened */
      await page.reload(); await until(() => window.__lab?.ready && window.__lab.wrong()?.seen.length === 2 && document.body.classList.contains('ill'));
      /* on a phone the layers keep their names beside the plate, each with what was found there, far enough apart for a finger; one press on a name and one is there. Once all is right the list is as ever: the layer in view and the two beside it (tests/finger.test.js) */
      const narrow = viewport.width < 900, list = () => page.evaluate(() => [...document.querySelectorAll('.spine-name > b')].map(e => ({ seen: getComputedStyle(e).opacity > 0.9, says: getComputedStyle(e.lastChild).display === 'none' ? '' : e.lastChild.textContent, y: e.getBoundingClientRect().top })));
      await go('chip/stack');
      if (narrow) {
        const rows = await list(); assert.ok(rows.every((r, i) => r.seen && (!i || r.y - rows[i - 1].y > 26))); assert.deepEqual(rows.map(r => r.says), all.map(p => (['mind', 'atom'].includes(p) ? seenAt('late', p).note : '')));
        const { x, y, width, height } = await page.locator('.spine-name > b').nth(all.indexOf('gate')).boundingBox(); await page.mouse.click(x + width / 2, y + height / 2); await until(() => location.hash === '#gate-stack');
      }
      await go('gate/stack'); await measure(); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met')); assert.deepEqual(await asks(), ['ok', 'ok']); assert.ok((await page.textContent('.probe-did')).includes(word('lab.cases.late.why')));
      /* but why it failed has not been seen: at the whole stack that question stands, and the layers can still be looked at, till it is found */
      await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => document.querySelector('.needs:not([hidden]) [data-does=leave]:not([hidden])')); assert.ok((await page.textContent('.needs .for')).includes(word('lab.cases.late.why'))); assert.equal(await page.isVisible('.needs [data-does=next]'), false);
      await go('switch/stack'); if (narrow) assert.ok((await list()).every(r => r.seen)); await measure(); assert.ok((await page.textContent('.probe-says')).includes('worn')); assert.ok(await page.isVisible('.probe-says')); assert.equal(await page.isVisible('.probe button'), false); assert.ok((await page.textContent('.probe-did')).includes(word('lab.cases.late.then')));
      /* what somebody was once stuck on is only looked at: the machine that was put right is still there after it */
      if (!narrow) { await page.click('.probe-did a'); await until(() => window.__lab.close()?.stuck); assert.equal(await page.evaluate(() => window.__lab.wrong()?.id), 'late'); await page.keyboard.press('Escape'); await until(() => !window.__lab.close()); }
      if (narrow) await until(at => [...document.querySelectorAll('.spine-name > b')].every((e, i) => (Math.abs(i - at) < 2 ? getComputedStyle(e).opacity > 0.9 : getComputedStyle(e).opacity < 0.1)), all.indexOf('switch'));
      await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => document.querySelector('.needs:not([hidden]) [data-does=next]:not([hidden])')?.getClientRects().length); await page.click('.needs [data-does=next]');
      await until(() => !window.__lab.wrong() && !document.body.classList.contains('ill') && document.querySelector('.needs:not([hidden]) .asks li')); assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('open-silicon')).solved), ['late']);
      /* the other one, by its link: its layers of sums are thin; the right repair says what it did, and what is still open */
      await page.goto(`${server.url}?wrong=coarse#stack`); await until(() => window.__lab?.ready && window.__lab.wrong()?.id === 'coarse' && document.body.classList.contains('ill')); await until(t => document.querySelector('.now h1').textContent === t, word('lab.cases.coarse.whose'));
      await page.evaluate(() => window.__lab.pull('supply', 0.5));   // what a hand had changed before they came is not in the machine that goes on for them (grip.asks, below)
      await go('mind/stack'); await measure(); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met')); const said = await page.textContent('.probe-did'); assert.ok(said.includes(word('lab.cases.coarse.met')) && said.includes(word('lab.cases.coarse.why')), said); assert.equal(await page.isVisible('.probe .odd'), false, 'what was wrong is not said of a machine that is right');
      await go('package/stack'); await measure(); assert.ok((await page.textContent('.probe-says')).includes('25%')); assert.ok((await page.textContent('.probe-did')).includes(word('lab.cases.coarse.then'))); /* from there it goes on for whoever came; or */ if (narrow) { await page.click('.probe-did a'); await until(() => location.hash === '#mind-stack' && !window.__lab.wrong() && document.querySelector('.control input')?.getClientRects().length); assert.ok((await page.textContent('.calls .for')).includes(word('lab.needs.who.voice.is')), 'it goes on for whoever came'); /* and it is said and shown there what a hand can take hold of, until it did */
        await until(t => document.querySelector('.now .lead').textContent === t && document.querySelector('.grip.asks'), word('lab.cases.coarse.hand')); await page.evaluate(() => window.__lab.pull('bits', 8)); await until(t => !document.querySelector('.grip.asks') && !document.querySelector('.did').hidden && !document.querySelector('.now .lead').getClientRects().length, null); await page.evaluate(() => window.__lab.be('machine/stack')); await until(t => document.querySelector('.now .lead').textContent !== t, word('lab.cases.coarse.hand')); assert.equal(await page.locator('.grip.asks').count(), 0); }
      /* they say so at the whole stack; whoever goes on from there has today's machine back, with its slider */
      else { await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => window.__lab.wrong()?.told); await page.evaluate(() => window.__lab.be('blocks/stack')); await until(() => !window.__lab.wrong() && !document.body.classList.contains('ill')); }
      /* and a machine sent by somebody comes first */
      await page.goto(`${server.url}?made=own-544-14-4&for=library#stack-beneath`); await until(() => window.__lab?.ready && !window.__lab.wrong()?.taken && /sent to you/.test(document.querySelector('.needs').innerText));
      await page.close();
    }
  } finally { server.close(); }
  assert.deepEqual(thrown, []);
});

test('two wires that touch: of all that two gauges can read, half the sums come out wrong, a few of them call for nothing, and no flood is ever missed', () => {
  const v = touch.run({ a: 1, b: 1, touch: 1 }).values, well = touch.run({ a: 1, b: 1, touch: 0 }).values;
  assert.deepEqual([PAIRS.length, v.reads, v.wrong, v.wolf, v.missed], [64, 6, 32, 12, 0]); assert.deepEqual([well.reads, well.wrong, well.wolf, well.missed], [2, 0, 0, 0]);
  assert.equal(readAt(3, 3).reads, 6, 'a test that hides it'); assert.ok(readAt(2, 3).wrong && readAt(2, 3).calls && readAt(2, 3).flood, 'a wrong sum, and the right call');
  /* what a layer shows is what it can know: the Mind only the wrong calls, the Block and the Gate every wrong sum; once another adder does the work, none */
  const odd = (p, parts) => PAIRS.filter((_, i) => pairAt('alarm', p, i, parts).odd).length;
  assert.deepEqual(['mind', 'blocks', 'gate'].map(p => odd(p)), [12, 32, 32]); assert.deepEqual(['mind', 'blocks', 'gate'].map(p => odd(p, ['touch'])), [0, 0, 0]); assert.equal(odd('blocks', ['bits']), 32);
  /* its maker tried eight of them, and each hides the fault */
  const { passed } = CASES.find(c => c.pairs); assert.equal(new Set(passed).size, 8); assert.ok(passed.every(i => ['mind', 'blocks', 'gate'].every(p => !pairAt('alarm', p, i).odd)));
  assert.equal(pairAt('alarm', 'chip'), null); assert.equal(pairAt('late', 'mind'), null);
  for (const p of ['mind', 'blocks', 'gate']) for (const i of PAIRS.keys()) for (const parts of [[], ['touch']]) { const r = pairAt('alarm', p, i, parts); assert.doesNotMatch(`${r.big} ${r.says}`, /[{}]|undefined/); assert.ok(r.says.split(' ').length <= 16, r.says); }
});

test('by hand: whoever has been helped does not ask again. Where a case was brought and left, somebody else comes, and the machine is built for them; and once they have theirs, no complaint stands under it', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 640 } }), until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), press = async k => { await until(k => { const b = document.querySelector(`.needs:not([hidden]) [data-does=${k}]`); return b && !b.hidden; }, k); await page.evaluate(k => document.querySelector(`.needs [data-does=${k}]`).click(), k); };
  try {
    await page.addInitScript(() => { if (sessionStorage.getItem('open-silicon-now')) return; localStorage.setItem('open-silicon', JSON.stringify({ met: ['mind/stack'], helped: ['library'], batch: 3 })); sessionStorage.setItem('open-silicon-now', JSON.stringify({ need: { who: 'voice', taken: true }, answers: 1 })); });
    await page.goto(`${server.url.split('#')[0]}#stack`); await until(() => window.__lab?.ready); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
    await until(() => document.querySelector('.needs:not([hidden]) .asks li')); assert.ok(await page.evaluate(() => !document.querySelector('.caption .trouble').hidden));
    /* at the layer where it is held up, what is wanted is for speed, and they ask for more than that */
    await page.evaluate(() => window.__lab.be('package/stack')); await until(() => !document.querySelector('.calls').hidden && !document.querySelector('.caption .trouble').hidden); assert.equal(await page.evaluate(() => document.querySelector('.caption .trouble b').textContent), word('lab.frame.troubleHere'));
    await page.evaluate(() => { window.__lab.be('whole/stack'); window.__lab.pull('bits', 6); window.__lab.pull('road', 15); });
    await until(() => document.querySelector('.needs').classList.contains('met') && document.querySelector('.caption .trouble').hidden);
    await press('next'); await until(() => window.__lab.wrong() && !window.__lab.wrong().taken); await press('take'); await until(() => window.__lab.wrong().taken); await press('leave');
    await until(comes => { const p = document.querySelector('.needs:not([hidden]) .for'); return p && !p.textContent.includes(comes) && !document.querySelector('.needs [data-does=take]').hidden; }, word('lab.needs.who.voice.comes'));
    const asks = await page.evaluate(() => document.querySelector('.needs .for').textContent), who = NEEDS.find(n => word(`lab.needs.who.${n.id}.comes`) === asks); assert.ok(who && who.id !== 'voice', asks);
    await press('take'); await until(is => document.querySelector('.needs .for').textContent === is, word('lab.needs.for', { is: word(`lab.needs.who.${who.id}.is`) })); assert.ok(!await page.evaluate(() => window.__lab.wrong()?.taken));
    await press('leave'); await until(comes => document.querySelector('.needs .for').textContent === comes, asks);
  } finally { await page.close(); server.close(); }
});

test('by hand: the test is the visitor’s own. One that hides the fault finds nothing, one that shows it opens the repair, and what was tried goes along from layer to layer', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 700 } }), thrown = [], until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 });
  page.on('pageerror', e => thrown.push(e.message));
  const go = async p => { await page.evaluate(x => window.__lab.be(x), `${p}/stack`); await until(() => document.querySelector('.probe.pairs:not([hidden]) .gauges-pad')?.getClientRects().length); await page.waitForTimeout(1500); };
  const read = async (a, b) => { const [x, y, w, h] = await page.evaluate(() => { const r = document.querySelector('.gauges-pad').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }); await page.mouse.click(x + (a + 0.5) / 8 * w, y + (7.5 - b) / 8 * h); await until(i => window.__lab.wrong().pairs.at(-1) === i, b * 8 + a); await page.waitForTimeout(300); };
  const marks = () => page.evaluate(() => ['.fine', '.odd'].map(c => document.querySelectorAll(`.gauges-pad ${c}`).length)), repair = () => page.isVisible('.probe .share');
  try {
    await page.goto(`${server.url.split('#')[0]}?wrong=alarm#stack`); await until(() => window.__lab?.ready && document.body.classList.contains('ill'));
    await go('blocks'); await read(3, 3); assert.equal(await repair(), false); assert.deepEqual(await marks(), [8, 0], 'what its maker tried is there already, and 3 and 3 is one of them'); assert.equal(await page.textContent('.probe-big'), '3 + 3 = 6');
    await read(2, 3); await until(() => document.querySelector('.probe .share')?.getClientRects().length); assert.deepEqual(await marks(), [8, 1]); /* which two numbers a square stands for is read along the sides, before it is pressed too: each number lies in line with its squares */
    assert.deepEqual(await page.evaluate(() => { const mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, squares = [...document.querySelector('.gauges-pad').children].map(mid), of = (q, k, at) => [...document.querySelector(q).children].map((e, v) => [e.textContent === String(v), Math.abs(mid(e)[k] - squares[at(v)][k]) < 1.5, parseFloat(getComputedStyle(e).fontSize) >= 13]).flat(); return [...of('.gauges-one', 0, v => v), ...of('.gauges-other', 1, v => 8 * (7 - v))].filter(ok => !ok).length; }), 0);
    assert.deepEqual(await page.evaluate(() => ['.gauges-one', '.gauges-other'].map(q => [...document.querySelectorAll(`${q} .now`)].map(e => e.textContent).join())), ['2', '3'], 'the two in hand stand out'); assert.deepEqual(await page.evaluate(() => window.__lab.wrong().seen), ['blocks']);
    /* it can be repaired while what stands there is wrong, not under a sum that is right */
    await read(3, 3); assert.equal(await repair(), false); await read(2, 3); assert.equal(await repair(), true);
    /* at the Mind the same two are right, for the call is; there it takes another pair */
    await go('mind'); assert.deepEqual(await marks(), [9, 0]); assert.equal(await repair(), false); await page.focus('.gauges-pad'); for (const k of ['ArrowDown', 'ArrowDown', 'ArrowLeft']) await page.keyboard.press(k);
    await until(() => window.__lab.wrong().seen.length === 2 && window.__lab.wrong().pairs.length === 5); await page.waitForTimeout(300); assert.deepEqual(await marks(), [9, 3]);
    await page.click('.probe .share'); await until(() => !document.querySelector('.probe-did').hidden); assert.equal(await page.evaluate(() => !!document.querySelector('.calls.met')), false, 'a new mind adds with the same adder');
    /* and it is known after the page was opened again */
    await page.reload(); await until(() => window.__lab?.ready && window.__lab.wrong()?.pairs.length === 5);
    await go('gate'); await until(() => document.querySelector('.probe .share')?.getClientRects().length); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met'));
    assert.equal((await marks())[1], 0); assert.match(await page.getAttribute('.probe-did a', 'href'), /fab\/#wire-fill-1$/);
    /* whoever gives the work away at the Block has not seen a wire yet: nothing is given away, and at the Gate the old adder still shows it */
    await page.evaluate(() => window.__lab.be('whole/stack')); await until(() => window.__lab.wrong()?.told); await page.goto(`${server.url.split('#')[0]}?wrong=alarm&batch=1#stack`); await until(() => window.__lab?.ready && !window.__lab.wrong().tried.length);
    await go('blocks'); await read(2, 3); await until(() => document.querySelector('.probe .share')?.getClientRects().length); await page.click('.probe .share'); await until(() => document.querySelector('.calls.met'));
    assert.equal(await page.locator('.probe-did a').count(), 0); assert.equal((await marks())[1], 0);
    await go('gate'); await until(() => document.querySelector('.probe-did a')); assert.ok((await marks())[1] > 0); assert.equal(await repair(), false); await page.evaluate(() => window.__lab.be('switch/stack')); await until(() => location.hash === '#switch-stack' && document.querySelector('.probe .big-go')?.getClientRects().length); assert.equal(await page.isVisible('.probe-big'), false, 'its four wires stay at the Gate'); assert.deepEqual(thrown, []);
  } finally { await page.close(); server.close(); }
});

test('what is late can be seen at the Gate, and what is worn at the Switch, by the numbers that are measured there; in every other machine both look as ever', async () => {
  const THREE = await import('../kit/vendor/three.min.js'), { gate, switch_ } = await import('../places/stack/lower.js'), late = wornAt('late');
  assert.ok(seenAt('late', 'gate').says.includes(`${Math.round(late.late)}%`) && seenAt('late', 'switch').says.includes(`${Math.round(late.worn)} mV`)); assert.deepEqual([late.timed, wornAt('late', ['gate']).timed, wornAt('late', ['gate'], ['bits']).timed, wornAt('late', ['gate'], ['worn']).timed], [false, true, true, false], 'once others do its work, nobody waits for it'); assert.deepEqual([Object.keys(late.tells), Object.keys(wornAt('late', ['mind', 'switch']).tells)], [[], ['switch']]);
  for (const id of ['coarse', 'alarm']) assert.deepEqual([wornAt(id).late, wornAt(id).worn], [0, 0]);
  const make = plate => { const list = [], group = new THREE.Group(), p = plate({ THREE }, group, { add: (tone, ...x) => list.push({ tone, x, t: 0, to: tone }) - 1, box: i => list[i].x, done() {}, set(i, x) { list[i].x = x; }, tint(i, tone, to = tone, t = 0) { Object.assign(list[i], { tone, to, t }); }, send() {} }); return { p, list, group }; };
  /* the plates learn it from the visit, and only while it is that machine that is seen */
  const had = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage'), kept = new Map(); Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } });
  try { keepCase({ id: 'late', taken: true, seen: ['gate'], tried: [] }); assert.deepEqual(wornNow({ idle: false }), wornAt('late', ['gate'])); assert.deepEqual(wornNow({}), {}); keepCase(null); assert.deepEqual(wornNow({ idle: false }), {}); } finally { if (had) Object.defineProperty(globalThis, 'sessionStorage', had); else delete globalThis.sessionStorage; }
  /* the Gate: when its beat is over the answer is as far along its wire as it is late, and only once that was measured it is red, the end of the wire and the next gate alike */
  const g = make(gate), red = () => g.list.filter(q => q.x && (q.tone === 'warm' || (q.to === 'warm' && q.t > 0.9))).map(q => q.x), run = (n, set) => { const all = []; for (let i = 0; i < n; i++) { g.p.update(i / 30, { dt: 1 / 30, set }); all.push(red()); } return all; };
  const out = () => g.p.spots.find(s => s.id === 'out').boxes; assert.ok(run(300, {}).every(l => !l.length)); assert.equal(out().length, 1);
  assert.ok(run(300, late).every(l => !l.length)); const seen = run(300, { ...late, timed: true }).filter(l => l.length === 2); assert.ok(seen.length > 30 && seen.length < 200, `${seen.length}`); const [end, next] = seen[0].sort((a, b) => (b[1] - b[0]) / (b[5] - b[4]) - (a[1] - a[0]) / (a[5] - a[4])), [wire] = out();
  assert.ok(Math.abs((end[0] - wire[0]) / (wire[1] - wire[0]) - 1 / (1 + late.late / 100)) < 1e-6); assert.ok(next[0] >= wire[1] && next[0] - wire[1] < 1); assert.deepEqual(out()[1], next); g.p.update(0, { dt: 0, set: wornAt('late', ['gate']) }); assert.match(g.p.spots.find(s => s.id === 'out').fill.slowness, /10% longer/); run(3, {}); assert.equal(out().length, 1); assert.ok(!g.p.spots.some(s => s.fill)); assert.ok(!red().length);
  /* the Switch: some are caught in its skin and stay where they are, whether it is on or off; and it opens after its gate pulls */
  const s = make(switch_), balls = s.group.children.find(c => c.isInstancedMesh), m4 = new THREE.Matrix4(), at = () => Array.from({ length: balls.count }, (_, i) => { balls.getMatrixAt(i, m4); return [m4.elements[0], m4.elements[12], m4.elements[13], m4.elements[14]]; });
  const lasts = set => { const all = Array.from({ length: 200 }, (_, i) => { s.p.update(i / 30, { dt: 1 / 30, set }); return at(); }); return { still: all[0].filter((q, i) => q[0] > 0.1 && Math.abs(q[1]) < 8 && all.every(l => l[i].every((v, k) => Math.abs(v - q[k]) < 1e-6))).length, crossing: all.filter(l => l.some((q, i) => i < 30 && q[0] > 0.3 && Math.abs(q[1]) < 6.5)).length }; };
  const well = lasts({}), worn = lasts(late); assert.equal(well.still, 0); assert.ok(worn.still >= 12); assert.ok(worn.crossing < well.crossing * 0.8, `${worn.crossing} of ${well.crossing}`); assert.equal(lasts({}).still, 0);
});

test('at the Block the adder that was found wrong is told apart at every moment of the beat, so also for whoever comes back to it; before that it works and waits as the others do, and once others have its work it rests', async () => {
  const THREE = await import('../kit/vendor/three.min.js'), { block } = await import('../places/plates/block.js');
  const had = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage'), kept = new Map(); Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } });
  try {
    for (const { id, who } of CASES.filter(c => c.at.blocks === 'one')) for (const still of [false, true]) {
      const list = [], p = block({ THREE }, new THREE.Group(), { add: (tone, ...x) => list.push({ tone, x, t: 0 }) - 1, done() {}, set(i, x) { list[i].x = x; }, tint(i, tone, to, t = 0) { Object.assign(list[i], { tone, to, t }); }, send() {} }), part = CASES.find(c => c.id === id).pairs ? 'touch' : 'worn';
      const set = idle => ({ serves: 8, answers: NEEDS.find(n => n.id === who).n, idle }), blue = idle => { const [[x0, x1]] = p.one(), of = list.filter(q => ['work', 'warm'].includes(q.to) && q.x[1] - q.x[0] > 0.3), its = of.filter(q => q.x[0] > x0 - 0.01 && q.x[1] < x1 + 0.01), others = of.filter(q => !its.includes(q)); assert.equal(its.length, 32); assert.ok(others.every(q => q.to === 'work')); return [Math.min(...its.map(q => q.t)), Math.max(...others.map(q => q.t)), its.every(q => q.to === 'warm')]; };
      /* two beats, for the second reading is for fewer answers; then away for a while, and back at any moment */
      let t = 0; const run = idle => { for (let i = 0; i < 90; i++) p.update(t, { dt: 1 / 30, set: set(idle), still }); return Array.from({ length: 64 }, () => { t += 0.1; p.update(t, { dt: 0.1, set: set(idle), still }); return blue(idle); }); };
      keepCase({ id, taken: true, seen: [], tried: [] }); const before = run(false); assert.ok(before.some(([b]) => b === 0) && !before.some(([, , red]) => red), `${id}: nothing gives it away`); if (set().answers > 1) assert.ok(before.some(([b]) => b > 0.9));   // with a single answer only the first adder has work
      keepCase({ id, taken: true, seen: ['blocks'], tried: ['bits'] }); for (const from of [0, 47.3, 101.9]) { t += from; const found = run(false); assert.ok(found.every(([b, , red]) => b > 0.99 && red), `${id}: it has the colour of what is wrong, and is never as grey as one that waits`); assert.ok(found.some(([, others]) => others < 0.01), 'and the others go on with their beat'); }
      keepCase({ id, taken: true, seen: ['blocks'], tried: [part] }); assert.ok(run(true).every(([b]) => b < 0.01), `${id}: it has no work any more`);
    }
    assert.equal(wornAt('coarse', ['blocks']).found, false, 'where no adder is wrong none is told apart');
  } finally { if (had) Object.defineProperty(globalThis, 'sessionStorage', had); else delete globalThis.sessionStorage; }
});
