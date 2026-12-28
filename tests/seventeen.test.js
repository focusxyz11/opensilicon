/* All the big questions beside the stack (lab/seventeen.js, kit/deck.js): the order they lie in, what each of them lights,
   its card, and the way in, on and back. The last test needs a browser; where there is none it is skipped */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, LAYERS, has } from '../lab/atlas.js';
import { CHAIN, LIT, besides } from '../lab/seventeen.js';
import { raisedBy } from '../lab/things.js';
import { stuckAt } from '../lab/stuck.js';
import { part, word } from '../words/index.js';
import { stuckOn, livesIn } from '../kit/deck.js';
import { CARDS } from '../cards/index.js';
import cardWords from '../words/en/cards.js';
import { runEngine } from '../engines/contract.js';
import ball from '../engines/ball.js';
import turning from '../engines/turning.js';
import wait from '../engines/wait.js';
import { FITS } from '../engines/today.js';
import exhaust from '../engines/exhaust.js';
import { LIGHT } from '../engines/rebound.js';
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

test('every question has a card: its thing in four worlds, its words, and somewhere to live', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), [...CHAIN].sort()); assert.deepEqual(Object.keys(cardWords).sort(), [...CHAIN].sort());
  for (const id of CHAIN) {
    const c = CARDS[id], w = cardWords[id]; for (const k of ['hand', 'chip', 'ai', 'beyond']) assert.equal(typeof c[k], 'function', `${id} ${k}`);
    for (const k of ['do', 'low', 'mid', 'high', 'chip', 'ai', 'beyond']) assert.ok(w[k], `${id} ${k}`);
    assert.ok(livesIn(id).length, `${id} lives nowhere`);
    /* what is worked out has words for every number, at every place of the hand */
    for (const [k, f] of Object.entries(c.works ?? {})) assert.ok(w.against[k], `${id} ${k}`);
    for (const [k, f] of Object.entries(c.works ?? {})) for (const u of [0, 0.37, 1]) for (const [n, v] of Object.entries(f(u))) assert.ok(Number.isFinite(v) && w.reads[n], `${id} ${k} ${n}`);
  }
});

test('Geometry: apart is cooler and further, in the hand and on the chip, and neither shape has both', () => {
  for (const k of ['hand', 'chip']) { const at = [0, 0.25, 0.5, 0.75, 1].map(CARDS.geometry.works[k]); for (let i = 1; i < at.length; i++) assert.ok(at[i].heat < at[i - 1].heat && at[i].trip > at[i - 1].trip, `${k} ${i}`); }
  const v = runEngine(ball, { spacing: 2 }).values; assert.equal(v.trip, 2); assert.equal(v.heat, 0.5 / 2 + 0.5 / 4);
});

test('Time: a faster world leaves what was learned of it further behind, as the memory run step by step says too; and quicker sums give hardly more words, while fetches stay slow', () => {
  for (const [pace, memory] of [[0.04, 50], [0.5, 20], [1.2, 50], [4, 3]]) {
    let x = 0, y = 0, a = 0; for (let k = 0; k < 4000; k++) { a = k * pace / 100 * 2 * Math.PI; x += (Math.cos(a) - x) / memory; y += (Math.sin(a) - y) / memory; }
    const v = runEngine(turning, { pace, memory }).values, late = (a - Math.atan2(y, x)) * 180 / Math.PI % 360; assert.ok(Math.abs(late - v.behind) < 1e-6 && Math.abs(Math.hypot(x, y) - v.left) < 1e-9, `${pace} ${memory}: ${late} ${v.behind}`);
  }
  const { hand, chip } = CARDS.time.works, us = [0, 0.25, 0.5, 0.75, 1], h = us.map(hand), c = us.map(chip); assert.deepEqual([h[0], c[0]], [{ pace: 1, behind: 1 }, { sums: 1, words: 1 }]);
  for (let i = 1; i < us.length; i++) { assert.ok(h[i].pace > h[i - 1].pace && h[i].behind > h[i - 1].behind); assert.ok(c[i].sums > c[i - 1].sums && c[i].words > c[i - 1].words); }
  /* the same machine as in the stack: were its sums to take no time at all, that would still be the most it gains */
  const { busy, waits } = runEngine(wait, { answers: FITS }).values; assert.ok(Math.abs(c[4].words - 1 / (1 - busy / 100 * (1 - 1 / c[4].sums))) < 1e-9); assert.ok(waits > 50 && c[4].words < 1 / (1 - busy / 100) && c[4].words < c[4].sums / 4);
});

test('Trust: far more is tried and there is far more to try, what is lit is what was tried, and nearly all of it stays dark', () => {
  const { works, hand, chip } = CARDS.trust, at = [0, 0.25, 0.5, 0.75, 1]; for (const k of ['hand', 'chip']) { const w = at.map(works[k]); assert.deepEqual(w[0], { tries: 1, dark: 1 }); for (let i = 1; i < 5; i++) assert.ok(w[i].tries > w[i - 1].tries && (k === 'hand' ? w[i].dark > w[i - 1].dark : w[i].dark < w[i - 1].dark), `${k} ${i}`); }
  assert.ok(works.hand(0.3).tries > 10 && works.hand(0.3).dark > 10, 'far more, and it grew');
  /* the scenes themselves, with nothing to draw on: what is put is counted */
  const count = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }); const set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { size: [], put: (i, p, w) => { m.size[i] = w[0]; }, done: (n = m.size.length) => { m.size.length = n; } }; made.push(m); return m; } }); return u => { set(u, 0, 60); return made.map(m => m.size); }; };
  const block = count(hand), plate = count(chip), share = (bits, machines) => runEngine(exhaust, { bits, machines }).values.day;
  for (const [u, bits, machines] of [[0, 26, 1], [1 / 3, 29, 100], [1, 35, 1e6]]) { const [, lit] = block(u), now = share(bits, machines); assert.ok(Math.abs(lit.length - 729 * now) <= 0.5 && now < 0.1, `block ${u}`); }
  for (const u of at) { const [dark, lit] = plate(u), now = share(35, 1e4 + 99e4 * u); assert.ok(Math.abs(lit.reduce((s, w) => s + w, 0) / dark[0] / 484 - now) < 1e-4 && now < 0.1, `plate ${u}`); }
});

test('Efficiency: one lamp while its words say one, then each takes less and all of them more, in the hand and on the chip', () => {
  const { hand, chip } = CARDS.efficiency.works, us = [...Array(101)].map((_, i) => i / 100);
  assert.deepEqual([hand(0), hand(0.28), chip(0)], Array(3).fill({ asked: 1, total: 1 })); assert.ok(hand(0.45).asked > 2);
  for (const f of [hand, chip]) { const at = us.map(f); at.slice(1).forEach((b, i) => { const a = at[i]; assert.ok(b.asked >= a.asked && b.total >= a.total - 1e-9 && b.total / b.asked <= a.total / a.asked + 1e-9, `${i}`); }); assert.ok(at[100].asked > 60 && at[100].total > 2); }
  for (const [u, n] of [[0.1, 1], [0.3, 4], [0.68, 16], [1, 64]]) assert.ok(Math.abs(chip(u).asked - n) < 1e-9, `${n} parts`);
  assert.ok(LIGHT > 1.33 && LIGHT < 1.35, 'light for each person against the energy it takes, 1800 to 2000');
});

test('where the machines stand on a question: worked out by the law of the stack, each pays somewhere, and each leads to a place', () => {
  for (const [id, { sides }] of Object.entries(CARDS)) {
    if (!sides) continue; const w = cardWords[id].sides, scenes = ['hand', 'chip', 'ai', 'beyond']; for (const k of ['way', 'back', 'there', 'do', 'all']) assert.ok(w[k], `${id} ${k}`);
    for (const s of scenes) { assert.equal(typeof sides[s], 'function', `${id} ${s}`); assert.ok(has(sides.to[s]), sides.to[s]); for (const u of [0, 0.5, 1]) for (const k of ['name', 'side', 'now', 'says']) assert.ok(!/[{}]|NaN|undefined/.test(word(`cards.${id}.sides.${s}.${k}`, sides.works[s](u))), `${id} ${s} ${k}`); assert.match(w[s].now, /^≈/, 'a heat is a guess'); }
  }
  const { works } = CARDS.geometry.sides, few = ['hand', 'chip', 'ai', 'beyond'].map(s => works[s](0)), many = ['hand', 'chip', 'ai', 'beyond'].map(s => works[s](1));
  assert.equal(few[0].answers, 1); assert.equal(many[0].answers, 95);
  for (const i of [0, 1]) { assert.ok(few[i].warmest < few[2].warmest && many[i].warmest > many[2].warmest, 'close is cooler only while little is asked'); assert.ok(many[i].less > 10); }
  assert.ok(many[3].words > many[2].words && many[3].idle > 90 && many[3].room < 10, 'spread out: fast, and mostly waiting');
});

const browser = await open().catch(() => null);
after(() => browser?.close());

test('a card by hand: turned over, opened wide with what is worked out in it, laid out with all others, and back step by step', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), at = hash => until(h => location.hash === h, hash), lit = id => until(id => { const a = window.__lab.all(); return a.lit === id && a.by === 1; }, id);
  const press = what => page.evaluate(w => document.querySelector(w).click(), what), text = what => page.evaluate(w => document.querySelector(w).textContent, what), now = () => page.evaluate(() => window.__lab.deck.state());
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#stack`);
    await until(() => window.__lab?.ready && window.__lab.frames > 5);
    await press('.ways [data-way="asks"]'); await at('#questions'); await until(() => window.__lab.deck.ready());
    /* each card says its question whole, and what it lights is on the plates and stays on the page */
    const first = CHAIN.indexOf((await now()).held);
    for (let k = 0; k < CHAIN.length; k++) {
      const id = CHAIN[(first + k) % CHAIN.length]; if (k) await press('.deck .after'); await lit(id);
      const [boxes, rounds] = await page.evaluate(() => window.__lab.followed());
      assert.ok(boxes.length + rounds.length >= LIT[id].length, `${id} lights nothing`);
      assert.ok([...boxes, ...rounds].every(b => b.every(Number.isFinite)), id);
      assert.equal(await text('.deck .front h2'), word(`questions.${id}.ask`));
    }
    /* over, wide, and in the wide one the same hand moves all four */
    await page.evaluate(() => window.__lab.deck.be('geometry')); await lit('geometry');
    await press('.front .deck-ways button'); assert.equal((await now()).over, true);
    for (const k of ['chip', 'ai', 'beyond', 'open']) assert.ok((await text('.deck-told')).includes(word(`questions.geometry.${k}`)), k);
    await press('.back .deck-ways button:last-child'); await until(() => window.__lab.deck.state().open === 1);
    await page.evaluate(() => window.__lab.deck.pull(1)); await until(() => document.querySelector('.world em').textContent.startsWith('2.2'));
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.world em')].map(e => e.className)), ['known', 'known', '', '']);
    /* the four machines at the same place, one of them closer, and a step back each time */
    await press('.deck-hand .deck-fold'); await until(w => document.querySelector('.world small').textContent === w, word('cards.geometry.sides.hand.name')); await page.evaluate(() => window.__lab.deck.pull(1)); await until(() => document.querySelector('.deck-wide .deck-hand > span').textContent.endsWith('95'));
    await page.keyboard.press('ArrowRight'); assert.deepEqual([(await now()).sided, (await now()).closer], [true, 0]); await page.keyboard.press('Escape'); assert.deepEqual([(await now()).sided, (await now()).closer], [true, null]);
    await page.keyboard.press('Escape'); await until(() => !window.__lab.deck.state().sided); assert.equal((await now()).open, 1, 'still open');
    await page.keyboard.press('Escape'); await until(() => window.__lab.deck.state().open === 0);
    /* a layer asks what somebody was once stuck on there, and leads to the card of the big question behind it */
    await page.evaluate(() => window.__lab.deck.be('layer', 3)); await until(() => document.querySelector('.deck-card').classList.contains('asks'));
    assert.equal(await page.evaluate(() => document.querySelectorAll('.deck-layer .one').length), stuckOn(3).length);
    await press('.deck-layer .one div button'); await lit(stuckOn(3)[0].q[0]);
    /* all of them on the table, and one taken from it */
    await press('.deck-all'); await until(n => document.querySelectorAll('.deck-wall .mini').length === n, CHAIN.length); await page.evaluate(() => document.querySelectorAll('.deck-wall .mini')[1].click()); await lit(CHAIN[1]);
    assert.equal((await now()).laid, false);
    /* into its picture, and back to its card */
    await page.evaluate(() => window.__lab.deck.be(window.__lab.deck.state().held, 'back')); await until(() => window.__lab.deck.state().over); await press('.deck-told .next .to'); await at(`#ask-${CHAIN[1]}`);
    await until(() => window.__lab.question.open() && window.__lab.dials.value('ask') === 1); assert.equal(await page.evaluate(() => window.__lab.dials.value('up')), 1, 'the stack is still there');
    await press('.ask-back'); await at('#questions'); await lit(CHAIN[1]);
    await until(() => window.__lab.dials.value('ask') === 0); assert.equal((await now()).over, true, 'as it was left');
    while (await page.evaluate(() => location.hash) !== '#stack') { const was = JSON.stringify(await now()); await page.keyboard.press('Escape'); await until(w => location.hash === '#stack' || JSON.stringify(window.__lab.deck.state()) !== w, was); }
    /* the name of a lit piece leads to the thing itself */
    await page.goto(`${server.url.split('#')[0]}?batch=1#questions`); await page.reload();
    await until(() => window.__lab?.ready && window.__lab.all().by === 1 && document.querySelector('[data-id^="lit-"]'));
    const id = await page.evaluate(() => window.__lab.all().lit), to = LIT[id][0][2];
    await page.evaluate(l => document.querySelector(`[data-id="lit-${l}"]`).click(), LIT[id][0][0]);
    await at(`#${to.replace('/', '-')}`);
    assert.equal(await page.evaluate(() => window.__lab.all().all), null);
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});
