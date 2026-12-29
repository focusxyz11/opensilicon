/* What is still open (lab/seventeen.js, kit/open.js, kit/worlds.js): where each big question stands, what it lights and reaches, its thing in four worlds,
   and the way in, on and back. The last tests need a browser; where there is none they are skipped */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, LAYERS, has } from '../lab/atlas.js';
import { HOME, LIT, homeOf, livesIn, stuckOn } from '../lab/seventeen.js';
import { raisedBy } from '../lab/things.js';
import { stuckAt } from '../lab/stuck.js';
import { part, word } from '../words/index.js';
import { CARDS } from '../cards/index.js';
import cardWords from '../words/en/cards.js';
import { runEngine } from '../engines/contract.js';
import ball from '../engines/ball.js';
import turning from '../engines/turning.js';
import wait from '../engines/wait.js';
import { FITS } from '../engines/today.js';
import exhaust from '../engines/exhaust.js';
import { LIGHT } from '../engines/rebound.js';
import wafer from '../engines/wafer.js';
import foresee, { FIRST, LAST, middleAt } from '../engines/foresee.js';
import { asInput, atLeast, default as vote, PLAIN } from '../engines/vote.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';

const IDS = QUESTIONS.map(q => q.id);

test('every question stands at one layer that it reaches, in a few words of its own, and every layer has one', () => {
  assert.deepEqual(Object.keys(HOME).sort(), [...IDS].sort());
  for (const id of IDS) assert.ok(livesIn(id).includes(LAYERS.findIndex(l => l.id === HOME[id])), `${id} does not reach ${HOME[id]}`);
  LAYERS.forEach((l, i) => { assert.ok(homeOf(i).length >= 1 && homeOf(i).length <= 4, l.id); assert.ok(stuckOn(i).length, `nobody was stuck at ${l.id}`); });
  const short = IDS.map(id => word(`questions.${id}.short`)); assert.equal(new Set(short).size, short.length); for (const s of short) assert.ok(s.split(' ').length <= 4 && !s.includes('?'), s);
});

test('each lights one to three layers, from the top down, every piece has its name, and leads to a thing that raises it', () => {
  assert.deepEqual(Object.keys(LIT).sort(), [...IDS].sort());
  for (const [id, all] of Object.entries(LIT)) {
    assert.ok(all.length >= 1 && all.length <= 3, id);
    const at = all.map(([l]) => LAYERS.findIndex(p => p.id === l));
    assert.ok(at.every((k, i) => k >= 0 && (!i || k > at[i - 1])), `${id}: ${at}`);
    for (const [layer, piece, to] of all) { assert.ok(part(layer, piece).name, `${layer} ${piece}`); assert.ok(raisedBy(id).includes(to) || stuckAt(layer, piece)?.q.includes(id), `${to} does not raise ${id}`); }
  }
  for (const p of LAYERS) assert.ok(Object.values(LIT).some(all => all.some(([l]) => l === p.id)), `no question lives at ${p.id}`);
});

test('every question has a card: its thing in four worlds, its words, and somewhere to live', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), [...IDS].sort()); assert.deepEqual(Object.keys(cardWords).sort(), [...IDS].sort());
  for (const id of IDS) {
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
  const { works, hand, chip } = CARDS.trust, at = [0, 0.25, 0.5, 0.75, 1]; for (const k of ['hand', 'chip']) { const w = at.map(works[k]); assert.deepEqual(w[0], k === 'hand' ? { tries: 1, all: 1 } : { tries: 1, dark: 1 }); for (let i = 1; i < 5; i++) assert.ok(w[i].tries > w[i - 1].tries && (k === 'hand' ? w[i].all > w[i - 1].all : w[i].dark < w[i - 1].dark), `${k} ${i}`); }
  assert.ok(works.hand(0.3).tries > 10 && works.hand(0.3).all > 10, 'far more, and it grew');
  /* the scenes themselves, with nothing to draw on: what is put is counted */
  const count = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }); const set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { size: [], put: (i, p, w) => { m.size[i] = w[0]; }, done: (n = m.size.length) => { m.size.length = n; } }; made.push(m); return m; } }); return u => { set(u, 0, 60); return made.map(m => m.size); }; };
  const block = count(hand), plate = count(chip), share = (bits, machines) => runEngine(exhaust, { bits, machines }).values.day;
  for (const [u, bits, machines] of [[0, 25, 1], [0.5, 31, Math.round(1e6 ** (6 / 11))], [1, 36, 1e6]]) { const [, lit] = block(u), now = share(bits, machines); assert.ok(Math.abs(lit.length - 729 * now) <= 0.5 && now < 0.1, `block ${u}`); }
  for (const u of at) { const [dark, lit] = plate(u), now = share(35, 1e4 + 99e4 * u); assert.ok(Math.abs(lit.reduce((s, w) => s + w, 0) / dark[0] / 484 - now) < 1e-4 && now < 0.1, `plate ${u}`); }
});

test('Efficiency: one lamp while its words say one, then each takes less and all of them more, in the hand and on the chip', () => {
  const { hand, chip } = CARDS.efficiency.works, us = [...Array(101)].map((_, i) => i / 100);
  assert.deepEqual([hand(0), hand(0.28), chip(0)], [{ light: 1, total: 1 }, { light: 1, total: 1 }, { asked: 1, total: 1 }]); assert.ok(hand(0.45).light > 2);
  for (const f of [hand, chip]) { const at = us.map(f).map(({ light, asked = light, total }) => ({ asked, total })); at.slice(1).forEach((b, i) => { const a = at[i]; assert.ok(b.asked >= a.asked && b.total >= a.total - 1e-9 && b.total / b.asked <= a.total / a.asked + 1e-9, `${i}`); }); assert.ok(at[100].asked > 60 && at[100].total > 2); }
  for (const [u, n] of [[0.1, 1], [0.3, 4], [0.68, 16], [1, 64]]) assert.ok(Math.abs(chip(u).asked - n) < 1e-9, `${n} parts`);
  assert.ok(LIGHT > 1.33 && LIGHT < 1.35, 'light for each person against the energy it takes, 1800 to 2000');
});

test('Perfect: what is red on the wafer is what the engine says is late, as the words beside it count; and in the chip all take the voltage that the slowest needs to be in time', () => {
  const { works, hand, chip, look } = CARDS.perfect, at = [0, 0.25, 0.5, 0.75, 1], run = i => runEngine(wafer, i), late = clock => run({ clock }).values.late; for (const k of ['hand', 'chip']) assert.ok(Object.values(works[k](0)).every(v => v === 1), k);
  for (let i = 1; i < 5; i++) { const [a, b] = [at[i - 1], at[i]].map(u => ({ ...works.hand(u), ...works.chip(u) })); assert.ok(b.clock > a.clock && b.inTime < a.inTime && b.energy > a.energy, `${i}`); }
  assert.deepEqual([late(1), late(1 + 0.25 * look.show)], [3, 29], 'the page opens a tenth faster'); assert.ok(late(works.hand(0.78).clock) > 74, 'most of them');
  /* the scenes themselves, with nothing to draw on: what is put is kept */
  const build = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }); const set = scene({ T: any, ink: 'ink', blend: (a, b, t) => ({ t }), group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { put: (i, p, size, r, col) => { m.all[i] = { p, size, col }; }, all: [], done: (n = m.all.length) => { m.all.length = n; } }; made.push(m); return m; } }); return (u, dt) => { set(u, 0, dt); return made.map(m => m.all); }; };
  const chips = build(hand), lanes = build(chip), red = all => all.filter(c => c.col.t === 1).length, none = all => all.filter(c => c.col.t === 0).length;
  for (const u of [0, 0.4, 1, 0, 0.7]) { const [all] = chips(u, 0), n = late(works.hand(u).clock); assert.deepEqual([red(all), none(all)], [n, 148 - n], `at once ${u}`); }
  chips(0, 0); let [now] = chips(1, 0.05); assert.equal(red(now), 3, 'gently'); for (let k = 0; k < 20; k++) [now] = chips(1, 0.05); assert.equal(red(now), late(works.hand(1).clock), 'and it ends');
  for (const u of at) { const [work, wait] = lanes(u, 0), { clock, energy } = works.chip(u), end = 38 / clock - 19, ends = work.map(b => b.p[0] + b.size[0] / 2); assert.equal(work.length, 14); assert.ok(Math.abs(Math.max(...ends) - end) < 1e-9, 'the slowest is just in time'); assert.equal(wait.length, 13, 'and all others wait'); for (const w of wait) assert.ok(Math.abs(w.p[0] + w.size[0] / 2 - end) < 1e-9); assert.ok(work.every(b => Math.abs(b.size[1] / 1.8 - energy) < 1e-9), 'as high as the energy'); }
});

test('Moore: a step for every two years up to the last chips known, each one higher; the blue ones are the line carried on; and on the chip the switches grow while the clock does not', () => {
  const { works, hand, chip } = CARDS.moore, up = (which, a, b) => 2 ** (middleAt(which, b) - middleAt(which, a)); assert.deepEqual([works.hand(0), works.chip(0)], [{ switches: 1 }, { switches: 1, ticks: 1 }]);
  /* the scenes themselves, with nothing to draw on: what is put is what is said */
  const put = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }), set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = []; made.push(m); return { put: (i, p, size) => { m[i] = { x: p[0], z: p[2], top: p[1] + size[1] / 2, size }; }, done: (n = m.length) => { m.length = n; } }; } }); return u => { set(u, 0, 0); return made; }; };
  const [built, blue] = put(hand)(1), tall = built.at(-1).top - built[0].top, at = i => (built[i].top - built[0].top) / tall * Math.log2(works.hand(1).switches); assert.equal(built.length, 26);
  built.forEach((s, i) => { const year = FIRST + 2 * i, now = works.hand(i / 25).switches; assert.ok(year <= LAST && Math.abs(now / up(0, FIRST, year) - 1) < 1e-9 && Math.abs(2 ** at(i) / now - 1) < 1e-9, `${year}`); assert.ok(!i || s.top > built[i - 1].top, `${year} goes up`); });
  const line = runEngine(foresee, { now: LAST, from: FIRST, which: 0 }).at, { top } = built[0]; blue.forEach((s, i) => { const year = 2023 + 2 * i; assert.ok(Math.abs((s.top - top) / tall * Math.log2(works.hand(1).switches) - Math.log2(line(year)) + middleAt(0, FIRST)) < 1e-9, `${year}`); assert.ok(s.top > (blue[i - 1] ?? built.at(-1)).top); });
  let before = 0; const plates = put(chip); for (let k = 0; k <= 4; k++) { const { switches, ticks } = works.chip(k / 4), pieces = plates(k / 4)[0], last = pieces.slice(before); before = pieces.length; assert.ok(Math.abs(switches / up(0, 2005, 2005 + 4 * k) - 1) < 1e-9 && Math.abs(ticks / up(1, 2005, 2005 + 4 * k) - 1) < 1e-9); assert.equal(last.length, Math.round(switches)); for (const p of last) assert.ok(Math.abs(p.size[1] / pieces[0].size[1] - ticks) < 1e-9, `as high as its clock is quick, ${k}`); }
  assert.ok(works.chip(1).switches > 200 && works.chip(1).ticks < 1.3);
});

test('Whole: far steadier than a leg, then no better, then worse; a word is lost about as the square of the bits; and as many of the hundred tries are red as the engine says, soon after the hand has moved', () => {
  const { works, hand, chip } = CARDS.whole, at = [0, 0.25, 0.5, 0.75, 1], down = at.map(u => works.hand(u).down), c = at.map(works.chip);
  /* a leg that is broken for good, in the question's own engine, with one that counts and is never wrong */
  down.forEach((d, k) => { const { whole } = runEngine(vote, { part: PLAIN, ...asInput(Array(7).fill(0), [...Array(k).keys()]) }).values, missed = PLAIN * 0.12; assert.ok(Math.abs((whole - missed) / (1 - 2 * missed) - d * PLAIN) < 1e-9, `${k} gone`); });
  assert.ok(down[0] < 0.05 && down[1] < 0.2 && down[2] > 0.7 && down[2] < 1 && down[3] > 3 && Math.abs(down[4] - 10) < 1e-9); assert.deepEqual(c[0], { flips: 1, lost: 1 });
  for (let i = 1; i < 5; i++) assert.ok(c[i].flips > c[i - 1].flips && c[i].lost > c[i - 1].lost && c[i].lost > c[i].flips ** 1.7 && c[i].lost < c[i].flips ** 2, `${i}`);
  /* the scenes themselves, with nothing to draw on: a mark that stands up is a try that went wrong */
  const scene = make => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = make({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, blend: () => '', many: (_, m, n) => { const e = { n, high: [], put: (i, p, s) => { e.high[i] = s[1]; }, done: () => {} }; made.push(e); return e; } }); return { set, red: () => made.find(e => e.n === 100).high.filter(y => y > 1).length }; };
  for (const [make, says] of [[hand, u => works.hand(u).down * PLAIN], [chip, u => works.chip(u).lost * atLeast(2, 12, 1 / 200)]]) {
    const still = scene(make), moved = scene(make); moved.set(0, 0, 0); for (const u of at) { still.set(u, 0, 0); assert.equal(still.red(), Math.round(100 * says(u)), `${u}`); }
    for (const u of [1, 0, 0.5]) { for (let k = 0; k < 72; k++) moved.set(u, 0, 1 / 60); assert.equal(moved.red(), Math.round(100 * says(u)), `after 1.2 s, ${u}`); }
  }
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

test('what is still open, by hand: every question stands beside its layer and says itself whole, the wheel stays with it, and each can be looked at and read', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1200, height: 760 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), at = hash => until(h => location.hash === h, hash), press = what => page.evaluate(w => document.querySelector(w).click(), what);
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#stack`); await until(() => window.__lab?.ready && window.__lab.frames > 5);
    const stood = () => page.evaluate(() => [...document.querySelectorAll('.spine-name')].map(e => Math.round(e.getBoundingClientRect().top))); 
    /* where the names stand once they stand still */
    let before = null; for (let now = await stood(), k = 0; k < 40 && String(now) !== String(before); k++) { before = now; await page.waitForTimeout(600); now = await stood(); }
    await press('.ways [data-way="asks"]'); await at('#questions'); await until(() => +document.querySelector('.unsolved').style.opacity === 1);
    const stands = await stood(); assert.ok(stands.length === before.length && stands.every((y, i) => Math.abs(y - before[i]) <= 1), `the machine stays where it is: ${before}, then ${stands}`);   // to the pixel it is rounded to
    assert.equal(await page.evaluate(() => document.querySelectorAll('.open-name').length), IDS.length);
    /* each says itself whole, and what it lights is on the plates and stays on the page */
    for (const id of IDS) {
      await page.evaluate(i => document.querySelector(`.open-name[data-id=${i}]`).focus(), id); await until(i => { const a = window.__lab.all(); return a.lit === i && a.by === 1; }, id);
      const [boxes] = await page.evaluate(() => window.__lab.followed()); assert.ok(boxes.length >= LIT[id].length && boxes.every(b => b.every(Number.isFinite)), `${id} lights nothing`);
      assert.equal(await page.textContent('.open-foot h2'), word(`questions.${id}.ask`)); assert.equal(await page.evaluate(() => document.querySelectorAll('.unsolved circle').length), livesIn(id).length, id);
      assert.ok(await page.evaluate(i => { const r = document.querySelector(`.open-name[data-id=${i}]`).getBoundingClientRect(), f = document.querySelector('.open-foot').getBoundingClientRect(); return r.right < innerWidth && f.bottom < innerHeight; }, id), `${id} runs off the page`);
    }
    /* the wheel goes on to a layer, and stays with what is open */
    await page.mouse.move(420, 300); await page.mouse.wheel(0, 200); await at('#questions-mind'); await until(() => document.querySelector('.open-foot h2').textContent.includes('Mind')); assert.equal(await page.evaluate(() => document.querySelectorAll('.open-small button').length), stuckOn(0).length);
    assert.equal(await page.evaluate(() => document.querySelector('.ways [data-way=asks]').getAttribute('aria-current')), 'page');
    /* a small one leads to its thing, and Back to where one was */
    await press('.open-small button'); await until(() => window.__lab.close() && window.__lab.dials.value('near') === 1); await until(t => document.querySelector('.closer h2.stuck')?.textContent === t, word(`stuck.${stuckOn(0)[0].id}.ask`));
    await page.goBack(); await at('#questions-mind'); await until(() => window.__lab.dials.value('near') === 0);
    /* the first way is the same layer as it works */
    await press('.ways [data-way="works"]'); await at('#mind-stack'); await page.goBack(); await at('#questions-mind');
    /* a big one opens, is read, and leads out again: to where it is met, and Back is the page that was read */
    await press('.open-big button'); await until(() => window.__lab.question.open() && window.__lab.dials.value('ask') === 1); const id = await page.evaluate(() => window.__lab.question.now());
    await press('.form .read'); await at(`#ask-${id}-read`); await until(() => document.querySelector('.worlds h1')); assert.equal(await page.textContent('.worlds h1'), word(`questions.${id}.ask`));
    /* the arrows in the list belong to the layer the question stands at; and from its page to another question's is a step: Back is the page that was read, where it was left */
    const home = LAYERS.findIndex(l => l.id === HOME[id]); await until(([u, d]) => { const all = [...document.querySelectorAll('.spine-name')], i = c => all.findIndex(e => e.classList.contains(c)); return i('up') === u && i('down') === d; }, [home - 1, home + 1 < LAYERS.length ? home + 1 : -1]);
    const far = await page.evaluate(() => { const p = document.querySelector('.ask-page'); p.scrollTop = 600; return p.scrollTop; }); await page.waitForTimeout(300); await press('.worlds-meets button'); await until(i => window.__lab.question.now() !== i && window.__lab.question.open(), id); await page.goBack(); await at(`#ask-${id}-read`); await until(([i, y]) => window.__lab.question.now() === i && Math.abs(document.querySelector('.ask-page').scrollTop - y) < 3, [id, far]);
    await press('.worlds-ways button'); await until(() => !window.__lab.question.now() && window.__lab.dials.value('ask') === 0); await page.goBack(); await at(`#ask-${id}-read`);
    /* and a layer in the list at the left leads out of it too */
    await page.evaluate(() => document.querySelectorAll('.spine-name')[2].click()); await until(() => !window.__lab.question.now() && /package/.test(location.hash));
    /* a name may only stand in the bar if it can be asked of every layer */
    for (const { id } of LAYERS) { await page.evaluate(i => window.__lab.be(`${i}/stack`), id); await until(i => [...document.querySelectorAll('.ways [data-way]')].every(a => new RegExp(`#(\\w+-)?${i}(-|$)`).test(a.href)), id); }
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

test('the page of every question: its thing changes with what is read, one hand moves it, its numbers go with it, and it stands still by itself', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1200, height: 760 } }), errors = []; page.on('pageerror', e => errors.push(e.message));
  const until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 });
  try {
    await page.goto(`${server.url.split('#')[0]}?batch=1#ask-geometry-read`); await until(() => window.__lab?.ready && window.__lab.question.worlds.now().ready && window.__lab.dials.value('ask') === 1);
    const now = () => page.evaluate(() => window.__lab.question.worlds.now()), to = scene => page.evaluate(s => { const p = document.querySelector('.ask-page'), e = p.querySelector(`section[data-scene=${s}]`); p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight * 0.38; }, scene);
    for (const s of ['chip', 'ai', 'beyond', 'sides']) { await to(s); await until(k => window.__lab.question.worlds.now().scene === k, s); }
    const says = await page.textContent('.worlds-side .now'); await page.evaluate(() => { const p = document.querySelector('.worlds-hand input'); p.value = 1000; p.dispatchEvent(new Event('input')); }); await until(t => document.querySelector('.worlds-side .now').textContent !== t, says); await until(() => window.__lab.question.worlds.now().u > 0.99);
    const text = await page.innerText('.worlds'); for (const w of ['≈ 35', '≈ 120', '0.73', 'Bassett']) assert.ok(text.includes(w), w); assert.doesNotMatch(text, /[{}]|undefined|NaN/);
    for (const id of IDS) { await page.evaluate(i => window.__lab.question.show(i), id); await until(i => window.__lab.question.worlds.now().id === i && document.querySelector('.worlds-hand span').textContent, id); const t = await page.innerText('.worlds'); assert.doesNotMatch(t, /[{}]|undefined|NaN/, id); assert.ok(t.split(/\s+/).length > 200, `${id} has little to say`); }
    assert.equal((await now()).scene, 'hand'); assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

test('from any question the words are one press away, and all of them can be read again', { skip: !browser }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }), press = q => page.evaluate(q => document.querySelector(q).click(), q);
  const clear = () => page.evaluate(() => [...document.querySelectorAll('.open-name')].filter(e => { let o = 1; for (let x = e; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o > 0.7; }).length);
  try {
    for (const from of ['#ask-geometry', '#ask-geometry-read']) {
      await page.goto('about:blank'); await page.goto(`${server.url.split('#')[0]}?batch=1${from}`); await until(() => window.__lab?.ready && window.__lab.question.now() === 'geometry' && window.__lab.dials.value('ask') === 1);
      await press('.ways [data-way="asks"]'); await until(() => location.hash === '#questions' && !window.__lab.question.now() && window.__lab.dials.value('ask') === 0);
      await until(() => window.__lab.all().all === true && [...document.querySelectorAll('.open-name')].every(e => +getComputedStyle(e).opacity > 0.95)); await page.waitForTimeout(900);
      assert.equal(await clear(), 17, from);
    }
    await page.evaluate(() => document.querySelector('.open-name[data-id="geometry"]').dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))); await until(() => window.__lab.all().all === 'geometry');
    await page.waitForTimeout(700); assert.equal(await clear(), 17, 'pointed at one, the others can still be read');
    await press('.ways [data-way="asks"]'); await until(() => window.__lab.all().all === true);
  } finally { await page.close(); server.close(); }
});
