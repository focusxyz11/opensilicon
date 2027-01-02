/* The big questions whose pictures are played with physics, nature, bits and a wafer: none is met before it is touched, or by one
   blind move, on any visit; and each is met in more than one way. */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import { word } from '../words/index.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import rule, { CELLS, HOW, LEAST, LIMIT, NEAR, NEVER } from '../engines/rule.js';
import sums, { COMMON, STREAMS, asInput } from '../engines/sums.js';
import wafer, { CUT, FASTER, HELPS, HOT, THROWN, WAFERS } from '../engines/wafer.js';
import { AT, GOOD, LIES, START, THROWS, heapOf, whyFar } from '../questions/physics.js';
import signal from '../engines/signal.js';
import { FIRST as WIRE, WIDEST, lineAt } from '../questions/digital.js';
import { EVEN, FIRST, FOLD, HOME, PAGE, look, madeOf, make, metOf, oneAt, rowOf, share, startOf } from '../questions/nature.js';

/* what somebody says, and has run as far as it goes */
const says = (r, one, said, ran = LIMIT) => runEngine(rule, { rule: r, one, said, ran });

test('said before it is run: on every visit it is won by saying right what comes, of a rule that comes back and of one that never does; never untouched, nor by a word alone, nor before it has ended', () => {
  for (const turn of [0, 1, 2]) {
    const one = oneAt(turn), at = FIRST[turn], { end, values } = says(at, one, 0);
    assert.ok(values.rows > LEAST && !says(at, one, 0, PAGE).passes && !says(at, one, 0).passes, 'nothing was said');
    for (const r of [at, ...(one ? [2, 58] : [194, 6])]) { const { end } = says(r, one, 0); for (const off of [-NEAR, 0, NEAR]) assert.ok(says(r, one, end + off).passes && !says(r, one, end + off, end - 1).passes, `rule ${r}`); for (const off of [-NEAR - 1, NEAR + 1]) assert.ok(!says(r, one, end + off).passes); assert.ok(!says(r, one, NEVER).passes); }
    for (const r of [30, 90, 110]) { assert.ok(says(r, one, NEVER).passes && !says(r, one, NEVER, LIMIT - 1).passes); assert.ok(!says(r, one, LIMIT).passes && !says(r, one, end).passes, 'the last row is not never'); }
    for (const r of [0, 4, 255]) { const o = says(r, one, 0); assert.ok(o.end <= LEAST && !says(r, one, o.end).passes, `rule ${r} is too easy`); }
    /* one word for all rules is right for few of them */
    for (const said of [202, 402, 800, NEVER]) { let n = 0; for (let r = 0; r < 256; r++) n += says(r, one, said).passes; assert.ok(n < 256 / 3, `${said}: ${n}`); }
  }
});

test('what slides can be foreseen on the first page: how many squares to the side in how many rows, and how large the ring is', () => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a); let all = 0, right = 0;
  for (const one of [0, 1]) for (let r = 0; r < 256; r++) {
    const { back, end, all: picture } = says(r, one, 0); if (back?.how !== 'slides') continue; all++;
    /* near the middle, in the last of the rows that are there from the start: after how many rows is a stretch there again, and how far to the side */
    const AT = PAGE - 1, mid = CELLS >> 1, same = (k, by) => Array.from({ length: 29 }, (_, c) => mid - 14 + c).every(c => [0, 1, 2].every(d => picture[AT - d][(c + by + CELLS) % CELLS] === picture[AT - d - k][c]));
    let said = 0; for (let k = 1; k <= 12 && !said; k++) for (let by = 1; by <= 12 && !said; by++) if (same(k, by) || same(k, -by)) said = k * CELLS / gcd(CELLS, by);
    if (said && says(r, one, said).passes) right++;
  }
  assert.ok(all > 200, `${all}`); assert.ok(right / all > 0.75, `${right} of ${all}`);
});

test('an end that was just seen is no foresight: said again of another rule it is right and does not count, and another end does', () => {
  const at = (r, said, met) => runEngine(rule, { rule: r, one: 1, said, met }), s = { rule: 156, said: 200, known: { 30: { ran: LIMIT, ends: NEVER, met: 0 }, 2: { ran: 202, ends: 202, met: NEVER } } };
  assert.ok(at(156, 200, 0).passes && !at(156, 200, 202).passes && at(156, 200, 202).again && at(156, 200, 402).passes && at(148, 400, 202).passes); assert.ok(at(30, NEVER, 202).passes && !at(30, NEVER, NEVER).passes && !at(30, 200, NEVER).again);
  assert.equal(metOf(s), 202, 'the nearest to what is said'); assert.equal(metOf({ ...s, rule: 2 }), NEVER, 'a rule keeps what was seen before its own end'); assert.equal(metOf({ ...s, known: {} }), 0);
});

test('another rule begins at the top and with nothing said, and one whose end was seen is as it was then', () => {
  const s = { rule: 156, from: 90, mid: 7, ran: 130, now: 125, said: 200, known: { 30: { said: NEVER, ran: LIMIT } } };
  make(s, 158); assert.deepEqual([s.rule, s.from, s.mid, s.ran, s.now, s.said], [158, 0, CELLS >> 1, 0, 0, 0]); make(s, 30); assert.deepEqual([s.rule, s.from, s.ran, s.now, s.said], [30, 0, LIMIT, LIMIT, NEVER]);
});

test('a row that comes back is the one it is said to be again, and what is said of the rows from there on is what they do', () => {
  const met = new Set(), full = row => row.reduce((a, b) => a + b, 0) % CELLS === 0, same = (a, b, by = 0) => a.every((x, k) => x === b[(k + by + CELLS) % CELLS]);
  for (const one of [0, 1]) for (let r = 0; r < 256; r += 1) {
    const { back, never, values } = runEngine(rule, { rule: r, one }); assert.equal(!back, never, `rule ${r}`); if (!back) continue;
    const { was, again, how, slide, row } = back, now = runEngine(rule, { rule: r, one, from: was }).picture, next = now[1], turns = again - was; met.add(how);
    assert.equal(values.rows, again); assert.ok(same(now[0], row) && same(runEngine(rule, { rule: r, one, from: again }).picture[0], row), `rule ${r}: row ${again} is row ${was}`);
    if (how === 'alike') assert.ok(turns === 1 && full(row)); if (how === 'still') assert.ok(turns === 1 && same(next, row) && !full(row)); if (how === 'turns') assert.ok(turns > 1 && turns <= 60);
    if (how === 'slides') assert.ok(now.slice(1, 21).some(b => Array.from({ length: 41 }, (_, k) => k - 20).some(by => by && same(row, b, by))), `rule ${r} slides`); assert.equal(!!slide, how === 'slides');
  }
  assert.deepEqual([...met].sort(), [...HOW].sort());
});

test('the place that is shown at work tells the truth: every square is what the result of the three above it says; and it begins where three that are not all alike give a full one', () => {
  for (const [turn, r] of [[0, FIRST[0]], [1, FIRST[1]], [2, FIRST[2]], [0, 30], [2, 110]]) {
    const { picture } = runEngine(rule, { rule: r, one: oneAt(turn) });
    picture.forEach((row, j) => row.forEach((on, c) => { const m = madeOf(picture, j, c); assert.ok(j ? on === ((r >> m) & 1) : m === -1, `rule ${r}, row ${j}, square ${c}`); }));
  }
  const { picture } = runEngine(rule, { rule: FIRST[0], one: 1 }), [off, row] = HOME, m = madeOf(picture, row, (picture[0].length >> 1) + off); assert.ok(m > 0 && m < 7 && (FIRST[0] >> m) & 1);
});

test('a river of currents: neither a calmer world nor more current is enough alone, and both are, in more than one way', () => {
  for (const common of [0, COMMON]) {
    const wins = (noise, streams) => runEngine(sums, { noise, common, ...asInput(streams) }).passes;
    for (let noise = 0.02; noise <= 0.5; noise += 0.01) assert.ok(!wins(noise, START), `shaking ${noise} alone`);
    assert.ok(!wins(AT, Array(STREAMS).fill(1)), 'all of the current alone');
    assert.ok(wins(0.1, [1, 1, 1, 1, 0, 0]) && wins(0.1, Array(STREAMS).fill(0.94)) && wins(0.11, Array(STREAMS).fill(1)), 'four strong ones, six weaker ones, or more shaking');
  }
});

test('what is said of a sum that is too far off is so: a thin current that is widened helps, and so does one more', () => {
  const mild = 0.12, i = (streams, noise = mild) => ({ noise, common: 0, ...asInput(streams) }), off = (streams, noise) => runEngine(sums, i(streams, noise)).values.matter, wide = Array(STREAMS).fill(1);
  assert.equal(whyFar(i(START, AT)), 'lost'); assert.ok(off(wide, AT) > GOOD, 'at first no gate helps enough: it is shaken too hard');
  assert.equal(whyFar(i(START)), 'labels.thin'); START.forEach((a, k) => { if (a) assert.ok(off(START.with(k, 1)) < off(START), `gate ${k}`); });
  for (let n = 1; n < STREAMS; n++) { const some = wide.map((a, k) => (k < n ? a : 0)); assert.equal(whyFar(i(some)), 'labels.few'); assert.ok(off(some.with(n, 1)) < off(some), `${n} streams`); }
  /* on a visit where they share some of the shaking, that is said as long as no gate helps; and what it says is so: with nothing shared the same would be nearer */
  const shared = { ...i(wide), common: COMMON }; assert.equal(whyFar(shared), 'labels.shared'); assert.equal(whyFar(i(wide)), 'labels.thin'); assert.ok(runEngine(sums, shared).values.matter > GOOD && runEngine(sums, i(wide)).passes);
  assert.equal(whyFar(i(wide, 0.05)), 'labels.calm'); assert.equal(whyFar(i(Array(STREAMS).fill(0))), 'labels.few');
  /* shaken harder once it was near enough: the currents go first, by and by, and the bits later and all at once */
  const says = [0.2, 0.25, 0.3, 0.4, 0.5].map(noise => whyFar(i(wide, noise), true)); assert.equal(says[0], 'labels.exact'); assert.equal(says.at(-1), 'labels.neither'); assert.deepEqual(says, [...says].sort());
  for (const noise of [0.2, 0.5]) assert.equal(runEngine(sums, i(wide, noise)).values.bits > GOOD, whyFar(i(wide, noise), true) === 'labels.neither');
});

test('the two heaps of tries say what the number says: as far off, black only within 5%, and no try is lost or lies on another', () => {
  const mean = l => l.reduce((s, v) => s + Math.abs(v), 0) / l.length;
  for (const noise of [0.02, 0.1, AT, 0.35, 0.5]) for (const streams of [START, Array(STREAMS).fill(1)]) {
    const o = runEngine(sums, { noise, ...asInput(streams) }), sum = Math.round(255 * o.values.current / STREAMS), river = LIES.map(q => q * o.spread), bits = THROWS.map(t => (t.reduce((v, u, k) => (u < o.values.bits ? v ^ (1 << k) : v), sum) - sum) / 255);
    assert.ok(Math.abs(mean(river) / o.values.matter - 1) < 0.02 && Math.abs(mean(bits) - o.values.bits) < 0.02, `shaking ${noise}`);
    for (const offs of [river, bits]) for (const near of [4, 5]) { const h = heapOf(offs, near, 7 * near); assert.equal(new Set(h.map(q => `${q.c} ${q.up}`)).size, offs.length); assert.equal(h.filter(q => q.fine).length, offs.filter(e => Math.abs(e) <= GOOD).length); assert.ok(h.every(q => q.fine === (q.c >= -near && q.c < near) && Math.abs(q.c + 0.5) < 7 * near)); }
    /* tries that came to the very same place lie on each other there, and nothing else does: what is nearly never off is not as wide as what is good */
    for (const near of [4, 5]) { const h = heapOf(bits, near, 7 * near), tower = h.filter(q => q.same); assert.equal(tower.length, bits.filter(e => !e).length); assert.ok(h.every(q => !!q.same === (q.c === 0 || q.c === -1)) || !tower.length); if (noise <= 0.1) assert.ok(h.every(q => q.same), 'two dots wide'); }
  }
});

test('every wafer: with the tick where it is asked for, neither voltage nor the cut is enough alone, however far it is pulled; both are, in more than one way, and a hand finds it', () => {
  for (let w = 0; w < WAFERS; w++) {
    const run = i => runEngine(wafer, { wafer: w, ...i }), wins = i => run(i).passes, at = { clock: FASTER }, span = (k, a, b, i) => { let n = 0; for (let x = a; x <= b; x += 0.001) if (wins({ ...i, [k]: x })) n++; return n / 1000; };
    for (let k = 0; k <= 60; k++) { const volts = 0.8 + 0.55 * k / 60, cut = CUT[0] + (CUT[1] - CUT[0]) * k / 60; assert.ok(!wins({ clock: 1 + 0.45 * k / 60 }) && !wins({ volts }) && !wins({ cut }) && !wins({ ...at, volts }) && !wins({ ...at, cut }), `wafer ${w}, one pull`); }
    /* at the most that may be burnt some have to go; at less, more of them */
    const most = Math.sqrt(HOT), ways = [most, most - 0.012, most - 0.024].map(volts => { const o = run({ ...at, volts, cut: volts ** HELPS / FASTER }); assert.ok(o.passes, `wafer ${w} at ${volts}`); return o.values.thrown; });
    assert.ok(ways[0] > 0 && ways[0] <= ways[1] && ways[0] < ways[2] && ways[2] <= THROWN, `wafer ${w}: ${ways}`);
    assert.ok(span('cut', ...CUT, { ...at, volts: most }) > 0.015, `wafer ${w}: no room for the hand on the cut`);   // 9 pixels at a desk, 6 on a phone
  }
  assert.ok([1.303, 1.306].map(e => runEngine(wafer, { clock: FASTER, volts: Math.sqrt(e), cut: 0.94 })).map(o => o.passes).join() === 'true,false', 'what is said as 130% is allowed as 130%');
  const o = runEngine(wafer, { cut: 0.9 }); for (const k of o.copies) assert.equal(k.out, k.drawn > 0.9, 'the slowest go, wherever they lie'); assert.equal(o.values.thrown + o.values.all, o.copies.length);
});

test('a wire: no single pull mends it, on either visit, and every way that does has room for a hand', () => {
  const wins = i => runEngine(signal, i).passes, room = (i, k, a, b) => { let n = 0; for (let x = a; x <= b; x += 0.005) if (wins({ ...i, [k]: x })) n++; return n * 0.005; };
  for (const turn of [0, 1]) {
    const at = { swing: WIRE.swing, time: WIRE.time, line: lineAt(turn), gap: turn ? WIRE.gap : 0 };
    assert.ok(!wins(at)); assert.equal(room(at, 'swing', 0.28, WIDEST) + room(at, 'time', 0.7, 2) + room(at, 'line', -0.5, 0.5) + (turn ? room(at, 'gap', 1.3, 4) : 0), 0, `visit ${turn + 1}`);
  }
  /* half a strength of 0.2 is 14 pixels on a phone, and 0.17 of the time 16 */
  assert.ok(room({ line: 0, time: 1 }, 'swing', 0.28, WIDEST) > 0.19 && room({ line: 0, swing: WIRE.swing }, 'time', 0.7, 2) > 0.16 && room({ line: lineAt(0), time: 1.3 }, 'swing', 0.28, WIDEST) > 0.02);
  assert.ok(room({ line: 0.03, time: 1, gap: 4 }, 'swing', 0.28, WIDEST) > 0.18 && room({ line: 0.09, time: 1.3, gap: 1.3 }, 'swing', 0.28, WIDEST) > 0.16);
});

test('the three thousand rows are there from first to last: the picture is the same wherever it is opened, and it says how many are new', () => {
  for (const r of [156, 30, 110]) { const a = runEngine(rule, { rule: r, one: 1 }), b = runEngine(rule, { rule: r, one: 1, from: 40 }), end = runEngine(rule, { rule: r, one: 1, from: 3000 }); assert.deepEqual(a.picture.slice(40), b.picture.slice(0, a.picture.length - 40)); assert.equal(end.picture.length, a.picture.length); assert.equal(b.values.rows, a.values.rows); assert.equal(a.never, a.values.rows === 3000); }
  assert.ok(runEngine(rule, { rule: 170, one: 1 }).values.rows === 201, 'one cell that goes round the ring is back after a round');
});

test('the way that is drawn is the way it went: wherever it is at its beginning again the row is the same, or another shape of it, and at the end it is what it was', () => {
  const same = (a, b, by = 0) => a.every((x, k) => x === b[(k + by + 20 * CELLS) % CELLS]); let twice = 0;
  for (const one of [0, 1]) for (let r = 0; r < 256; r++) {
    const { back, all } = runEngine(rule, { rule: r, one }), slide = back?.slide; if (!slide) continue;
    const { was, again } = back, turns = again - was; assert.ok(Math.abs(Math.abs(slide.by) * turns / slide.k - slide.rounds * CELLS) < 1e-9, `rule ${r}: whole rounds`);
    for (const n of [1, 2, 5]) assert.ok(same(all[was], all[was + n * slide.k], n * slide.by), `rule ${r}: ${n} times as far to the side`);
    for (let k = 1; k < slide.rounds; k++) { const at = turns * k / slide.rounds; if (Number.isInteger(at)) { twice++; assert.ok(!same(all[was], all[was + at]), `rule ${r}: after ${k} of ${slide.rounds} it is another`); } } assert.ok(same(all[was], all[again]));
    const c = startOf(all[was], all[was + 1]); assert.ok(Number.isInteger(c) && c >= 0 && c < CELLS);
  }
  assert.ok(twice > 20); const { all } = runEngine(rule, { rule: FIRST[0], one: 1 }); assert.equal(startOf(all[0], all[1]), CELLS >> 1, 'a single square is followed from where it stands');
});

test('the scale is even as far as almost all has ended, goes back and forth without loss, and what counts as right is wide enough for a finger', () => {
  let was = -1; for (let n = 0; n <= LIMIT; n += 7) { const t = share(n); assert.ok(t > was && Math.abs(rowOf(t) - n) < 1e-6); was = t; } assert.equal(share(LIMIT), 1); assert.ok(Math.abs(share(FOLD) - EVEN) < 1e-9 && Math.abs(share(200) - 2 * share(100)) < 1e-12);
  let ends = 0, later = 0; for (const one of [0, 1]) for (let r = 0; r < 256; r++) { const o = runEngine(rule, { rule: r, one }); if (!o.never && o.end > LEAST) { ends++; later += o.end > FOLD; } } assert.ok(later / ends < 0.12, `${later} of ${ends}`);
  assert.ok(2 * NEAR * 128 * EVEN / FOLD > 20, 'of 128 pixels on a phone');
});

test('a press on the whole picture looks there from close: at rows that were run, never beyond them, and the place at work is there', () => {
  for (const [c, row] of [[0, 0], [100, 60], [200, 119], [37, 300]]) { const s = { asks: 3 }; look(s, c, row, 7, PAGE); assert.equal(s.mid, c); assert.ok(s.from >= 0 && s.from + 7 <= PAGE); assert.deepEqual([s.seen[0] + (CELLS >> 1), s.asks], [c, -1]); assert.ok(s.seen[1] > s.from); }
});

/* in a real browser; where there is none it is skipped */
const browser = await open().catch(() => null), LONG = { timeout: 60000 }; after(() => browser?.close());
test('the rows wait until something was said: a pull on the dot runs none and asks for the flag; then the flag, the dot, and it is won, on a wide page and with a small one', { skip: browser ? false : 'no browser here' }, async () => {
  const server = await serve(), L = k => word(`questions.nature.labels.${k}`);
  try {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width, height } }), wrong = []; page.on('pageerror', e => wrong.push(e.message));
      await page.addInitScript(() => { const C = CanvasRenderingContext2D.prototype, { arc, roundRect } = C, mine = c => c.canvas.classList.contains('ask-picture'); C.arc = function (x, y, r) { if (mine(this) && r === 10) window.__dot = [x, y]; return arc.apply(this, arguments); }; C.roundRect = function (x, y, w, h) { if (mine(this)) window.__flag = [x + w / 2, y + h / 2]; return roundRect.apply(this, arguments); }; });
      await page.goto(`${server.url.split('#')[0]}#ask-nature-read`); await page.waitForFunction(() => window.__lab?.ready && window.__lab.question.now() === 'nature' && window.__lab.question.whole(), null, LONG); await page.evaluate(() => { window.__lab.stage.render = () => {}; const P = document.querySelector('.ask-pane'), e = P.querySelector('section[data-scene=try]'); P.scrollTop += e.getBoundingClientRect().top - P.getBoundingClientRect().top - P.clientHeight * (innerWidth <= 900 ? 0.62 : 0.3); });
      await page.waitForFunction(() => window.__lab.question.worlds.now().scene === 'try' && document.querySelector('.ask-reads b') && window.__dot && window.__flag, null, LONG); await page.waitForTimeout(900);
      const pull = async (what, rows) => { const [x, y, far] = await page.evaluate(async ([k, [from, to]]) => { const r = document.querySelector('.ask-picture').getBoundingClientRect(), { PAGE, share } = await import('/questions/nature.js'), end = r.height - (r.height > 400 ? 24 : 20), tall = (end - window.__first) / (1 - share(PAGE)), p = window[k]; return [r.x + p[0], r.y + p[1], tall * (share(to) - share(from))]; }, [what, rows]); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + far, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(500); };
      const says = () => page.evaluate(() => [document.querySelector('.ask-reads b').textContent, document.querySelector('.ask-verdict').textContent, document.querySelector('.ask-verdict').classList.contains('won')]); await page.evaluate(() => { window.__first = window.__dot[1]; });
      await pull('__dot', [PAGE, 400]); assert.deepEqual(await says(), [String(PAGE), L('first'), false], `${width}`);
      await pull('__flag', [330, 202]); assert.deepEqual((await says()).slice(1), [L('run'), false]); await pull('__dot', [PAGE, 400]); const [rows, , won] = await says(); assert.ok(rows === '202' && won, `${width}: ${rows}`); assert.deepEqual(wrong, []); await page.close();
    }
  } finally { server.close(); }
});
