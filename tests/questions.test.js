/* The questions whose pictures have more than one thing to hold (kit/hands.js): each can be met in more than one way, on
   every visit, is never met before it is touched, and every way out of the picture leads somewhere. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import wafer, { WAFERS } from '../engines/wafer.js';
import signal, { misread, NOISE } from '../engines/signal.js';
import sums, { COMMON, STREAMS, asInput } from '../engines/sums.js';
import exhaust, { ASKED, CARRIES, CUTS, MACHINES, arrives, faultOf, hidesIn, proves } from '../engines/exhaust.js';
import rule, { CELLS, SHOWN } from '../engines/rule.js';
import nature, { FIRST, oneAt } from '../questions/nature.js';
import sheet from '../engines/sheet.js';
import rebound from '../engines/rebound.js';
import foresee, { LAST } from '../engines/foresee.js';
import moore from '../questions/moore.js';
import trust, { click, clickAt } from '../questions/trust.js';
import { word } from '../words/index.js';

const run = (e, i) => runEngine(e, i), ok = (e, i) => assert.ok(run(e, i).passes, `${e.id} ${JSON.stringify(i)}`), no = (e, i) => assert.ok(!run(e, i).passes, `${e.id} ${JSON.stringify(i)}`);

test('every way out of a question\'s picture leads to a thing that is there', () => {
  for (const q of ['perfect', 'digital', 'physics', 'trust', 'nature', 'geometry', 'efficiency', 'moore']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
    assert.ok(ways.length, `${q}: no way out of its picture`);
    for (const [, at, thing] of ways) { assert.ok(has(at), `${q}: ${at}`); if (thing) assert.ok(thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`); }
  }
});

test('a wafer: more voltage burns too much, and throwing away costs too many; a little of both is enough, and every wafer is another', () => {
  for (let w = 0; w < WAFERS; w++) { const at = { wafer: w, clock: 1.15 }; no(wafer, { wafer: w }); no(wafer, at); no(wafer, { ...at, volts: 1.35 }); no(wafer, { ...at, cut: 1 / 1.15 }); assert.equal(run(wafer, { ...at, volts: 1.35 }).values.late, 0, 'all in time, and far too warm'); }
  ok(wafer, { clock: 1.15, volts: 1.12, cut: 0.94 });
});

const all = a => asInput(Array(STREAMS).fill(a)), some = (n, a) => asInput(Array.from({ length: STREAMS }, (_, k) => (k < n ? a : 0)));

test('a clean bit: by voltage, by time or by a better line, and what one saves the other pays', () => {
  const start = { swing: 0.64, line: 0.14, time: 1 };
  no(signal, start); no(signal, { ...start, line: 0 });
  /* no single pull is enough, and what is wild is not cheap; at full speed, or on half the energy, it can be done */
  for (let k = 0; k <= 40; k++) { no(signal, { ...start, swing: 0.28 + 0.77 * k / 40 }); no(signal, { ...start, time: 0.7 + 1.3 * k / 40 }); no(signal, { ...start, line: k / 40 - 0.5 }); }
  ok(signal, { swing: 0.85, line: 0, time: 1 }); ok(signal, { swing: 0.64, line: 0, time: 1.25 });
  /* a line in the middle and nobody beside it is the plain law; half the energy needs twice the time */
  assert.ok(Math.abs(run(signal, { swing: 0.8 }).values.wrong - misread(NOISE / 0.8)) < 1e-12);
  assert.ok(Math.abs(run(signal, { swing: 1, time: 1 }).values.wrong - run(signal, { swing: Math.SQRT1_2, time: 2 }).values.wrong) < 1e-9);
});

test('a neighbour wire moves the best line off the middle, and more voltage alone does not help against it', () => {
  const start = { swing: 0.64, line: -0.08, time: 1, gap: 1.3 };
  no(signal, start); ok(signal, { swing: 0.8, line: 0.03, time: 1, gap: 4 }); ok(signal, { swing: 0.8, line: 0.09, time: 1.3 });
  assert.ok(run(signal, { ...start, line: 0.12 }).values.wrong < run(signal, { ...start, line: 0 }).values.wrong);
  assert.ok(run(signal, { swing: 1.5, gap: 1, time: 2 }).values.wrong > run(signal, { swing: 1.5, time: 2 }).values.wrong);
});

test('a sum left to matter: more currents, stronger ones or a calmer world; and one that only trickles brings more shaking than sum', () => {
  no(sums, { noise: 0.15, ...some(5, 0.5) }); ok(sums, { noise: 0.1, ...some(3, 1) }); ok(sums, { noise: 0.1, ...all(0.7) }); ok(sums, { noise: 0.15, ...all(1) }); no(sums, { noise: 0.05, ...some(5, 1) });
  const off = c => run(sums, { noise: 0.15, ...c }).values.matter;
  assert.ok(Math.abs(off(some(4, 1)) / off(some(1, 1)) - 0.5) < 1e-9, 'four times the currents, half as far off');
  assert.ok(off(asInput([1, 1, 1, 0.05, 0, 0])) > off(some(3, 1)));
  /* what they have in common does not cancel, however many there are */
  const shared = n => run(sums, { noise: 0.1, common: COMMON, ...some(n, 1) }).values.matter;
  assert.ok(shared(STREAMS) > 0.5 * shared(1)); ok(sums, { noise: 0.1, common: COMMON, ...some(6, 1) }); no(sums, { noise: 0.1, common: COMMON, ...some(3, 1) }); ok(sums, { noise: 0.1, common: COMMON, ...all(0.93) });
  assert.equal(run(sums, asInput(Array(STREAMS).fill(0))).passes, false);
});

test('a wide adder is tried in pieces, by many machines with one join, or by one machine with more; and it is not done before every join is tried too', () => {
  const run = i => runEngine(exhaust, i);
  for (const [i, joins] of [[{ first: 32, machines: MACHINES }, 1], [{ first: 21, second: 42 }, 2], [{ first: 16, second: 32, third: 48 }, 3]]) for (let tested = 0; tested <= joins; tested++) { const o = run({ bits: ASKED, ...i, tested }); assert.equal(o.values.day, 1); assert.equal(o.values.joins, joins - tested); assert.equal(o.passes, tested === joins, `${joins} joins, ${tested} tried`); }
  assert.ok(!run({ bits: ASKED, machines: MACHINES }).passes, 'no number of machines here tries it whole');
  assert.ok(!run({ bits: ASKED, first: 32, tested: 1 }).passes && !run({ bits: ASKED, first: 10, second: 20, tested: 2 }).passes && !run({ bits: ASKED - 1, first: 16, second: 32, third: 48, tested: 3 }).passes, 'a cut alone is not enough');
  assert.ok(run({ bits: 32, machines: 213504 }).values.day === 1);
  /* one piece alone is every pair of numbers; cut in two, the first takes a carry in: twice as many for it */
  assert.equal(run({ bits: 26 }).values.cases, 2 ** 52); assert.equal(run({ bits: 26, first: 13 }).values.cases, 3 * 2 ** 26);
  for (const i of [{ bits: 26 }, { bits: 40, first: 9, machines: 30 }, { bits: 60, first: 20, second: 45 }]) { const o = run(i), done = o.pieces.reduce((s, p) => s + p.share * p.cases, 0); assert.ok(Math.abs(done / Math.min(o.values.cases, o.perDay * (i.machines ?? 1)) - 1) < 1e-9, 'a day is spent once'); }
  assert.deepEqual([0, 1, 2].map(t => faultOf(t).kind), ['block', 'carry', 'none']); assert.notDeepEqual(faultOf(0).at, faultOf(3).at);
});

test('a join is proved where both that can cross it arrive; the one that hides the fault never is, and only on such a visit', () => {
  assert.deepEqual(CARRIES.map(c => arrives(c, false)), [0, 1]); assert.ok(proves(false) && !proves(true));
  const cuts = [16, 32, 48];
  assert.deepEqual([0, 2, 3, 5].map(t => hidesIn(t, cuts, ASKED)), [null, null, null, null]);
  for (const t of [1, 4, 7, 10]) assert.ok(cuts.includes(hidesIn(t, cuts, ASKED)));
  assert.equal(new Set([1, 4, 7].map(t => hidesIn(t, cuts, ASKED))).size, 3, 'another one each time'); assert.equal(hidesIn(1, [], ASKED), null);
  for (const t of [1, 4, 7]) { for (const first of cuts) assert.notEqual(hidesIn(t, cuts, ASKED, first), first, 'never in the join that is tried first, while there are others'); assert.equal(hidesIn(t, [32], ASKED, 32), 32); }
  const at = tested => runEngine(exhaust, { bits: ASKED, first: 16, second: 32, third: 48, tested });
  assert.deepEqual([0, 1, 3].map(n => at(n).values.joins), [3, 2, 0]); assert.ok(!at(0).passes && !at(2).passes && at(3).passes); assert.equal(at(3).values.cases, at(0).values.cases, 'two more tries are nothing');
});

test('what comes of trying says what it found, and a join that was tried is no longer open', () => {
  const i = trust.input(1, 1), said = tested => trust.read(runEngine(exhaust, { ...i, tested }), k => k, i), whole = trust.input(1, 0);
  assert.equal(faultOf(0).kind, 'block'); assert.equal(said(3).said, 'labels.right', 'no join has lost anything');
  assert.deepEqual([0, 2, 3].map(n => said(n).reads[2].slice(0, 2)), [['3', 'joins'], ['1', 'join'], ['0', 'joins']]);
  assert.deepEqual([0, 2, 3].map(n => !!said(n).reads[2][2]), [true, true, false]); assert.equal(trust.read(runEngine(exhaust, whole), k => k, whole).reads.length, 2, 'uncut, there is no join to speak of');
});

test('Trust: the task speaks of no join, for there is none before one has cut; then a cut is named one, and the line says what to press, in the word that stands there', () => {
  const W = k => word(`questions.trust.${k}`); for (const k of ['dare', 'labels.long', 'labels.both', 'labels.narrow']) assert.ok(!/join/.test(W(k)), k);
  assert.match(W('labels.holds'), /join/); assert.ok(/join/.test(W('labels.open')) && W('labels.open').includes(`“${W('labels.join')}”`));
});

test('no click on the adder is lost: three cut it, and with a fourth the nearest cut moves there, one that is not proved if there is one', () => {
  const s = { cuts: [], sent: [], last: null, moved: null }, at = k => { const does = clickAt(s, k, 2); click(s, does); return does; };
  for (const k of [32, 24, 48]) assert.deepEqual(at(k), { cut: k }); assert.deepEqual(s.cuts, [32, 24, 48]);
  assert.deepEqual(at(16), { cut: 16, from: 24 }); assert.deepEqual([s.cuts, s.moved, s.last], [[32, 16, 48], { to: 16, from: 24, nth: 1 }, 16]); assert.ok(runEngine(exhaust, { bits: ASKED, first: 16, second: 32, third: 48, tested: 3 }).passes, 'and so it can be won from any three cuts');
  s.sent = [16, 48]; assert.deepEqual(at(12), { cut: 12, from: 32 }, 'a proof stays where it is while another cut can move'); assert.deepEqual(s.sent, [16, 48]);
  s.sent = [12, 16, 48]; assert.equal(at(44).from, 48); assert.deepEqual([s.cuts.length, s.sent], [CUTS, [12, 16]], 'a proved one is open again where it goes');
  assert.deepEqual([at(43), at(17)], [{ over: 44 }, { over: 16 }]); assert.deepEqual([s.cuts, s.sent], [[12, 16, 44], [12, 16]], 'a hand that looks again at a join that was tried loses nothing');
  /* wherever one clicks, whatever was cut and proved before, something comes of it */
  for (let bits = 0; bits < 8; bits++) for (let k = 1; k < ASKED; k++) { const was = { cuts: [16, 32, 48], sent: [16, 32, 48].filter((_, j) => bits >> j & 1), last: 48, moved: null }, now = structuredClone(was), does = clickAt(now, k, 2); click(now, does); if (does.over !== undefined) { assert.ok(was.cuts.includes(does.over)); assert.deepEqual(now, was); } else assert.notDeepEqual(now.cuts, was.cuts, `${k}`); assert.equal(new Set(now.cuts).size, now.cuts.length); }
});

test('a cell turned over makes two worlds: what differs is only below it, and grows by one cell a side at most', () => {
  const at = { row: 12, cell: 80 };
  for (const [r, one] of [[30, 0], [90, 1], [0, 0], [110, 0]]) {
    const { apart, picture } = runEngine(rule, { rule: r, one, ...at });
    apart.forEach((row, j) => row.forEach((d, i) => { if (d) assert.ok(j >= at.row && Math.abs(i - at.cell) <= j - at.row, `rule ${r}, row ${j}, cell ${i}`); }));
    assert.equal(apart[at.row][at.cell], 1); assert.equal(picture[0].reduce((a, b) => a + b, 0) === 1, !!one);
    if (r === 0) assert.equal(apart[at.row + 1].reduce((a, b) => a + b, 0), 0, 'under rule 0 it is gone at once');
    if (r === 90) assert.ok(apart[at.row + 1].reduce((a, b) => a + b, 0) === 2);
  }
  assert.equal(runEngine(rule, { rule: 30 }).apart, null); assert.ok(CELLS > SHOWN);
});

test('both first rows have rules that settle and rules that do not, and neither begins with one that does not', () => {
  for (const one of [0, 1]) { const never = [...Array(256).keys()].filter(r => runEngine(rule, { rule: r, one }).never); assert.ok(never.length > 8 && never.length < 128, `${never.length}`); assert.ok(FIRST.every((r, turn) => oneAt(turn) !== one || !never.includes(r))); assert.ok(never.some(r => !never.includes(r ^ 1))); }
  assert.equal(nature.start.length, 1);
});

test('a sheet of parts: a flat one is not enough however wide, and layers with a stream in each are, in more than one way', () => {
  const all = { one: 1, two: 1, three: 1 };
  for (const uneven of [0, 1]) {
    for (let spacing = 0.6; spacing <= 1.12; spacing += 0.04) { no(sheet, { spacing, uneven }); if (!uneven) no(sheet, { spacing, one: 1 }); }
    no(sheet, { spacing: 0.8, sheets: 3, uneven });
    for (const spacing of [0.72, 0.8, 0.9]) ok(sheet, { spacing, sheets: 2, ...all, uneven });
    for (const spacing of [0.6, 0.8, 1]) ok(sheet, { spacing, sheets: 3, ...all, uneven });
    ok(sheet, { spacing: 0.9, sheets: 3, one: 0.75, two: 0.75, three: 0.75, uneven });
  }
  /* wider is cooler and farther; a stream cools, and is in the way; and the farther it comes in, the cooler, never hotter */
  const v = i => run(sheet, i).values, a = v({ spacing: 0.7 }), b = v({ spacing: 1 }), c = v({ spacing: 0.7, one: 1 });
  assert.ok(b.trip > a.trip && b.heat < a.heat && c.trip > a.trip && c.heat < a.heat);
  for (const sheets of [1, 2, 3]) { let was = Infinity; for (const r of [0, 0.25, 0.5, 0.75, 1]) { const { heat } = v({ sheets, spacing: 0.9, one: r, two: r, three: r }); assert.ok(heat <= was + 1e-6, `${sheets} sheets, ${r}: ${heat} after ${was}`); was = heat; } }
  /* all that is made must leave at the top: a flat, even sheet is as hot as its parts are close, and three on each other are far hotter */
  assert.ok(Math.abs(v({ spacing: Math.SQRT1_2 }).heat - 2) < 0.02 && Math.abs(v({ spacing: 1, sheets: 3 }).heat - 6) < 0.1);
});

test('cheaper answers: less energy in all by a smaller appetite, a limit or a price that is kept, and never by cheapness alone', () => {
  for (const cheaper of [1, 2, 4, 8]) no(rebound, { cheaper, appetite: 1.1 });
  ok(rebound, { cheaper: 4, appetite: 0.8 });
  ok(rebound, { cheaper: 4, appetite: 1.4, limit: 0.9 });
  ok(rebound, { cheaper: 4, appetite: 1.4, passed: 0.5 });
  const v = run(rebound, { cheaper: 4, appetite: 1.4, limit: 0.9 }).values;
  assert.ok(v.away > 0.3 && Math.abs(v.given * 0.25 - v.total) < 1e-9);
  assert.equal(run(rebound, { cheaper: 4, passed: 0 }).values.price, 1);
});

test('a prophet: right for twenty years early or late, about the count and about the clock, and judged by no one past the last chip', () => {
  const f = i => runEngine(foresee, i), wins = i => f(i).passes;
  /* one hand alone does not do it, from either of the two beginnings */
  for (const s of [{ now: 2005, from: 1989, which: 0 }, { now: 2003, from: 1989, which: 1 }]) {
    for (let now = 1975; now <= 2020; now++) assert.ok(!wins({ ...s, now, from: Math.max(1971, Math.min(s.from, now - 3)) }), `standing in ${now} is enough`);
    for (let from = 1971; from <= s.now - 3; from++) assert.ok(!wins({ ...s, from }), `looking back to ${from} is enough`);
  }
  /* a long look back, only the last few years, or the clock from three chips */
  for (const i of [{ now: 1993, from: 1984 }, { now: 1996, from: 1992 }, { now: 1987, from: 1981, which: 1 }]) assert.ok(wins(i), f(i).verdict);
  /* there is ground to feel one's way over: of the years early enough to judge, one in eight of all windows, or more, is right */
  for (const which of [0, 1]) { let n = 0, right = 0; for (let now = 1980; now <= 2001; now++) for (let from = 1971; from <= now - 3; from++) { n++; if (wins({ now, from, which })) right++; } assert.ok(right / n > 0.12 && right / n < 0.35, `${which}: ${right / n}`); }
  /* the clock's line breaks: whoever stood in 2004 with a long look back was wrong within a few years */
  assert.ok(f({ now: 2004, from: 1985, which: 1 }).values.held < 8);
  const yours = moore.run({ now: LAST, from: 2000, which: 0, bend: 0.5 });
  assert.ok(yours.yours && moore.read(yours, k => k, { which: 0 }).said === 'labels.yours' && Math.abs(yours.to(LAST + 2) / yours.to(LAST) - 2) < 1e-9);
  for (const to of ['chip/real.chip', 'chip/stack~adds.banks']) { const [at, id] = to.split('.'); assert.ok(has(at) && thingsAt(find(at).address).includes(id), to); }
});
