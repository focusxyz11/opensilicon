/* The big questions whose pictures are played with physics, nature, bits and a wafer: none is met before it is touched, or by one
   blind move, on any visit; and each is met in more than one way. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import rule, { CELLS, HOW, NEVER, awayOf } from '../engines/rule.js';
import sums, { COMMON, STREAMS, asInput } from '../engines/sums.js';
import wafer, { CUT, FASTER, HELPS, HOT, THROWN, WAFERS } from '../engines/wafer.js';
import { AT, GOOD, LIES, START, THROWS, heapOf, whyFar } from '../questions/physics.js';
import signal from '../engines/signal.js';
import { FIRST as WIRE, WIDEST, lineAt } from '../questions/digital.js';
import { FIRST, HOME, madeOf, midOf, oneAt } from '../questions/nature.js';

test('warmer or colder: how many results the nearest rule that never comes back is away is counted from all 256, each of them run', () => {
  const all = [...Array(256).keys()], bits = [...Array(8).keys()];
  for (const one of [0, 1]) {
    assert.deepEqual(NEVER[one ? 'one' : 'chance'], all.filter(r => runEngine(rule, { rule: r, one }).passes));
    for (const r of all) { const away = awayOf(r, one), next = bits.map(b => awayOf(r ^ (1 << b), one)); assert.equal(away === 0, runEngine(rule, { rule: r, one }).passes); assert.ok(away === 0 || next.includes(away - 1), `rule ${r}: some press is warmer`); assert.ok(next.every(n => Math.abs(n - away) <= 1)); }
  }
  assert.deepEqual([awayOf(FIRST[0], oneAt(0)), awayOf(FIRST[1], oneAt(1))], [2, 2]);
});

test('a row that comes back is the one it is said to be again, and what is said of the rows from there on is what they do', () => {
  const met = new Set(), full = row => row.reduce((a, b) => a + b, 0) % CELLS === 0, same = (a, b, by = 0) => a.every((x, k) => x === b[(k + by + CELLS) % CELLS]);
  for (const one of [0, 1]) for (let r = 0; r < 256; r += 1) {
    const { back, passes, values } = runEngine(rule, { rule: r, one }); assert.equal(!back, passes, `rule ${r}`); if (!back) continue;
    const { was, again, how, row } = back, now = runEngine(rule, { rule: r, one, from: was }).picture, next = now[1], turns = again - was; met.add(how);
    assert.equal(values.rows, again); assert.ok(same(now[0], row) && same(runEngine(rule, { rule: r, one, from: again }).picture[0], row), `rule ${r}: row ${again} is row ${was}`);
    if (how === 'alike') assert.ok(turns === 1 && full(row)); if (how === 'still') assert.ok(turns === 1 && same(next, row) && !full(row)); if (how === 'turns') assert.ok(turns > 1 && turns <= 60);
    if (how === 'slides') assert.ok(now.slice(1, 21).some(b => Array.from({ length: 41 }, (_, k) => k - 20).some(by => by && same(row, b, by))), `rule ${r} slides`);
  }
  assert.deepEqual([...met].sort(), [...HOW].sort());
});

test('a rule that settles: no single result turned over changes that, and two do, in more than one way', () => {
  for (const turn of [0, 1]) {
    const never = r => runEngine(rule, { rule: r, one: oneAt(turn) }).passes, bits = [...Array(8).keys()], at = FIRST[turn];
    assert.ok(!never(at) && bits.every(b => !never(at ^ (1 << b))), `visit ${turn + 1}`);
    assert.ok(bits.flatMap(a => bits.filter(b => b > a).map(b => at ^ (1 << a) ^ (1 << b))).filter(never).length >= 3, `visit ${turn + 1}: too few ways`);
  }
});

test('the place that is shown at work tells the truth: every square is what the result of the three above it says; and it begins where three that are not all alike give a full one', () => {
  for (const [turn, r] of [[0, FIRST[0]], [1, FIRST[1]], [0, 30], [1, 110]]) {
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
  for (const r of [156, 30, 110]) { const a = runEngine(rule, { rule: r, one: 1 }), b = runEngine(rule, { rule: r, one: 1, from: 40 }), end = runEngine(rule, { rule: r, one: 1, from: 3000 }); assert.deepEqual(a.picture.slice(40), b.picture.slice(0, a.picture.length - 40)); assert.equal(end.picture.length, a.picture.length); assert.equal(b.values.rows, a.values.rows); assert.equal(a.passes, a.values.rows === 3000); }
  assert.ok(runEngine(rule, { rule: 170, one: 1 }).values.rows === 201, 'one cell that goes round the ring is back after a round');
});

test('far down the rows the page holds a part of the ring where something is still new, if any is, and stays where it is while that is everywhere', () => {
  const home = 100, ink = (r, from, mid) => { const { fresh } = runEngine(rule, { rule: r, one: 1, from }); return fresh.slice(0, 24).reduce((s, row) => s + Array.from({ length: 34 }, (_, k) => row[(mid - 17 + k + 201) % 201]).reduce((a, b) => a + b, 0), 0) / 24 / 34; };
  for (const r of [30, 45, 60, 110, 124, 150]) { let mid = home, moved = 0; for (let from = 0; from <= 3000; from += 100) { const next = midOf(r, 1, from, mid); if (next !== mid) moved++; mid = next; if (from) assert.ok(ink(r, from, mid) > 0.05, `rule ${r}, row ${from}`); } if ([30, 45, 150].includes(r)) assert.equal(moved, 0, `rule ${r} is new everywhere`); assert.equal(midOf(r, 1, 0, 7), home); }
});
