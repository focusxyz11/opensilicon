/* The laws behind two questions: a crowd that votes (engines/vote.js), and a line between fixed and fluid that has to last
   twelve years (engines/fluid.js). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import { runEngine } from '../engines/contract.js';
import fluid, { asInput as built, BUILD, GAIN, idleOf, WORLDS, YEARS } from '../engines/fluid.js';
import question from '../questions/fluid.js';
import vote, { asInput, atLeast, FAILS, TRIES, tryOf } from '../engines/vote.js';

const crowd = (n, supplies = 1) => Array.from({ length: n }, (_, j) => Math.floor(j * supplies / n)), tryOfAll = (i, visit) => Array.from({ length: TRIES }, (_, t) => tryOf(t, i, visit)), says = (n, i = {}, supplies = 1, broken = [1]) => runEngine(vote, { ...asInput(crowd(n, supplies), broken), ...i });

test('a crowd that votes: by few good parts, by many plain ones with counters that vote, and never by more parts alone', () => {
  assert.ok(Math.abs(atLeast(2, 3, 0.1) - 0.028) < 1e-12);
  for (let n = 1; n <= 61; n += 2) assert.ok(!says(n).passes, `${n} plain parts and one counter`);
  assert.ok(says(5, { part: 0.03 }).passes && says(7, { part: 0.05 }).passes && says(9, { counters: 3 }).passes && says(41, { part: 0.3, counters: 3 }).passes);
  assert.ok(!says(9, { counters: 3 }, 1, []).passes, 'a part has to be broken');
  assert.ok(says(3, { part: 0.05 }).values.whole > 0.05, 'of three, one broken: worse than one alone');
});

test('what is said to be once in a hundred is never refused: the line lies where the number does', () => {
  let near = 0; for (const counters of [1, 3, 5]) for (let n = 5; n <= 61; n += 2) for (let part = 0.02; part < 0.3; part += 0.002) { const { passes, values: { whole } } = says(n, { part, counters }); assert.equal(passes, Math.round(1 / whole) >= 100, `${1 / whole}`); if (Math.round(1 / whole) === 100) near++; }
  assert.ok(near); for (let n = 1; n <= 61; n += 2) assert.ok(says(n).values.whole > 0.0115, 'and by more parts alone it does not even come close enough to be said so');
});

test('what the parts have in common no copy mends, and several supplies do', () => {
  const s = { shared: FAILS };
  for (const part of [0.01, 0.1]) for (const n of [9, 25, 61]) for (const supplies of [1, 2]) assert.ok(says(n, { ...s, part, counters: 5 }, supplies).values.whole > FAILS * 0.9);
  assert.ok(says(17, { ...s, counters: 3 }, 4).passes && says(13, { ...s, part: 0.03 }, 3).passes && says(7, { ...s, part: 0.02 }, 5).passes);
});

test('two supplies are worse than one: with a half gone, one part more that is wrong is enough; three and more are better', () => {
  const v = n => says(9, { shared: FAILS }, n, []).values.whole; assert.ok(v(2) > v(1) && v(3) < v(1) && v(4) < v(1));
});

test('the ground says so too: on every second visit the first cut turns more tries wrong than right, each of them where a supply failed', () => {
  for (const visit of [1, 3, 5, 7]) for (const broken of [[], [1], [7]]) for (const first of [4, 5]) {
    const i = { part: 0.1, counters: 1, shared: FAILS, broken }, whole = tryOfAll({ ...i, groups: crowd(9) }, visit), cut = tryOfAll({ ...i, groups: Array.from({ length: 9 }, (_, j) => (j < first ? 0 : 1)) }, visit);
    const wrong = cut.filter((o, t) => o.wrong && !whole[t].wrong), right = cut.filter((o, t) => !o.wrong && whole[t].wrong);
    assert.ok(wrong.length > right.length && wrong.every(o => o.out[0] || o.out[1]), `visit ${visit}: ${wrong.length} went wrong, ${right.length} came right`);
  }
});

test('the tries that are drawn follow the law, and a better part is never wrong where a worse one was right', () => {
  for (const [n, part, counters, shared, supplies] of [[5, 0.1, 1, 0, 1], [9, 0.3, 3, 0, 1], [9, 0.1, 1, FAILS, 1], [15, 0.2, 3, FAILS, 3]]) {
    const i = { part, counters, shared, groups: crowd(n, supplies), broken: [1] }, p = says(n, { part, counters, shared }, supplies).values.whole;
    let bad = 0; for (let v = 0; v < 8; v++) for (let t = 0; t < TRIES; t++) if (tryOf(t, i, v).wrong) bad++;
    const all = 8 * TRIES; assert.ok(Math.abs(bad / all - p) < 4 * Math.sqrt(p * (1 - p) / all), `${bad / all} drawn, ${p} by the law`);
    for (let t = 0; t < TRIES; t++) tryOf(t, { ...i, part: part / 2 }).parts.forEach((w, j) => assert.ok(!w || tryOf(t, i).parts[j]));
  }
});

const lasts = (world, at, fixed, jump = 7) => runEngine(fluid, { world, jump, ...built(at, Array.isArray(fixed) ? fixed : at.map(() => fixed)) }), evenly = n => Array.from({ length: n }, (_, k) => YEARS * k / n);

test('fixed and fluid: seldom built again with much left fluid, or often with much fixed, in every world, and not by one pull', () => {
  for (const world of WORLDS.keys()) {
    for (let f = 0; f <= 1.001; f += 0.05) for (const n of world === 1 ? [] : [1, 2]) assert.ok(!lasts(world, evenly(n), Math.min(1, f)).passes, `world ${world}, built ${n} times, ${f} fixed`);
    for (let g = 0; g <= 1.001; g += 0.05) assert.ok(!lasts(world, evenly(2), [0.8, Math.min(1, g)]).passes && !lasts(world, evenly(2), [Math.min(1, g), 0.8]).passes);
    assert.ok(lasts(world, evenly(8), 0.8).passes, `world ${world}`);
  }
  assert.ok(lasts(0, [0, 4.3, 6.5], [0.7, 0.45, 0.65]).passes && lasts(1, evenly(2), 0.6).passes && lasts(1, [0, 3, 6, 9], 0.7).passes && lasts(1, [0, 3, 6], 0.65).passes && lasts(2, [0, 2.5, 4], [0.8, 0.7, 0.7]).passes, 'fewer, each where it belongs');
});

test('the line has to move: where it lies at first no number of builds is enough, and once it moves there is more than one way', () => {
  const [, opens] = question.start;
  for (const world of WORLDS.keys()) {
    for (let n = 1; n <= 8; n++) assert.ok(!lasts(world, evenly(n), opens).passes, `world ${world}, built ${n} times`);
    assert.ok(lasts(world, evenly(8), 0.8).passes, `world ${world}: often, with much of it fixed`);
  }
  const seldom = (world, f) => Array.from({ length: 80 }, (_, k) => 1.2 + k / 10).some(t => lasts(world, [0, t], f).passes || Array.from({ length: 60 }, (_, m) => t + 1.2 + m / 10).some(z => z < 10.8 && lasts(world, [0, t, z], f).passes));
  assert.ok(seldom(0, 0.6) && lasts(1, evenly(2), 0.6).passes && seldom(2, 0.6), 'and seldom, with less of it fixed');
});

test('where the world jumps, every year counts, and the worst is the one right after it was built', () => {
  const { years, passes, values } = lasts(1, evenly(4), 0.8, 5.9), of = t => years[Math.floor(t * years.length / YEARS)].away;
  assert.ok(values.away < 0.05 && !passes, 'good in the year that is shown, and not in every one');
  assert.ok(of(3.2) > 0.05 && of(5.8) < 0.01 && of(3.2) > of(4.5) && of(6.2) > 0.05);
  for (const jump of [1.1, 6.1, 11]) assert.ok(Math.abs(lasts(1, evenly(4), 0.8, jump).values.away - of(jump)) < 0.006, 'the number is that of the year that is shown');
});

test('the line is the top of what is fixed: what is lost goes with the way the work moves, and every part of the energy is there', () => {
  assert.equal(lasts(0, [0], 0).values.energy, 1); assert.equal(lasts(0, [0], 0).values.away, 0);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  near(idleOf(-0.4, 0.6), 0); near(idleOf(-0.5, 0.6), 0.1); near(idleOf(-3, 0.6), 0.6); near(idleOf(0.2, 0.6), 0.2); near(idleOf(3, 0.6), 0.6); near(idleOf(0, 1), 0);
  const { away, energy } = lasts(0, evenly(3), 0.7).values;
  near(energy, 0.3 + (0.7 - away) / GAIN + 3 * BUILD * 0.7 / YEARS);
  assert.ok(lasts(0, evenly(6), 0.7).values.away < lasts(0, evenly(2), 0.7).values.away);
});

test('every way out of the two pictures leads to a thing that is there', () => {
  for (const q of ['whole', 'fluid']) {
    const ways = [...readFileSync(new URL(`../questions/${q}.js`, import.meta.url), 'utf8').matchAll(/h\.way\([^;]*?'([\w-]+\/[\w~]+)\.(\w+)'/g)];
    assert.equal(ways.length, q === 'whole' ? 3 : 2);
    for (const [, at, thing] of ways) assert.ok(has(at) && thingsAt(find(at).address).includes(thing), `${q}: ${at}.${thing}`);
  }
});
