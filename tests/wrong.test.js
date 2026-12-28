/* Something is wrong (engines/wrong.js): a complaint does not say where it began, and what is measured on the way down does */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import wrong, { FAULTS, PARTS, READINGS, WORK, brokenBy, mended, wrongAt } from '../engines/wrong.js';
import wait from '../engines/wait.js';
import slips from '../engines/slips.js';
import { todayAt, CHANGES, SUMS } from '../engines/today.js';
import { V_LOW } from '../engines/clock.js';
import { HOT, MOST } from '../engines/cooling.js';
import { runEngine } from '../engines/contract.js';
import { LAYERS } from '../lab/atlas.js';
import { MACHINES } from '../machines/index.js';
import { changes, valueAt } from '../lab/sliders.js';

const WORKS = [{}, { answers: 1 }, { answers: 95 }, { share: 1 }, { share: 1, answers: 1 }, { share: 1, answers: 95 }];
const at = (id, work) => wrongAt(brokenBy(id), work), read = (r, id) => r.down.find(d => d.id === id), oddOf = r => r.down.filter(d => d.odd).map(d => d.id), near = (a, b, by, what) => assert.ok(Math.abs(a / b - 1) < by, `${what}: ${a}, and not ${b}`);
const defaultsOf = () => ({ ...Object.fromEntries(Object.entries(CHANGES).map(([k, c]) => [k, c.default])), ...WORK });
const begins = f => PARTS[f.part].at;
/* where a complaint shows: slow where the stack says that a word is held up; hot at the chip, the warmest place of today's machine; unsure in the words */
const shows = r => r.says.map(s => ({ slow: MACHINES[0].troubles[r.limit], hot: 'chip', unsure: 'mind' })[s]);

test('with nothing broken it is today\'s machine, by the same law, and nobody complains', () => {
  for (const work of WORKS) {
    const { says, whole, down } = wrongAt({}, work), v = runEngine(wait, { ...WORK, ...work }).values;
    assert.deepEqual([says, down.filter(d => d.odd)], [[], []]);
    near(whole.words.now, v.words, 1e-9, 'words'); near(whole.energy.now, v.energy, 1e-9, 'energy'); near(whole.warmest.now, v.warmest, 1e-9, 'warmest');
  }
  assert.ok(runEngine(wrong).passes); assert.ok(!runEngine(wrong, { stacks: 0, share: 1 }).passes, 'where the mind finds no room nothing is written');
});

test('every fault is one part at one layer, is complained of whatever the work, and can be seen at the layer where it began', () => {
  assert.ok(FAULTS.length <= 7, 'a handful');
  assert.equal(new Set(FAULTS.map(f => f.part)).size, FAULTS.length);
  for (const r of [...Object.values(PARTS), ...Object.values(READINGS)]) assert.ok(LAYERS.some(l => l.id === r.at));
  assert.deepEqual([...new Set(Object.values(READINGS).map(r => r.at))], LAYERS.map(l => l.id), 'something can be measured at every layer, from the top down');
  for (const f of FAULTS) for (const work of WORKS) {
    const r = at(f.id, work); assert.ok(r.says.length, f.id);
    assert.ok(r.down.some(d => d.at === begins(f) && d.odd), `${f.id} cannot be seen at the ${begins(f)}`);
    assert.ok(r.whole.warmest.now <= HOT + 1e-6 && read(r, 'watts').now <= MOST + 1e-6, `${f.id}: a chip slows down before it burns`);
  }
});

test('one complaint can come from more than one layer', () => {
  for (const s of ['slow', 'hot', 'unsure']) assert.ok(new Set(FAULTS.filter(f => at(f.id).says.includes(s)).map(begins)).size > 1, s);
});

test('from above some look the same; what is measured on the way down tells every one from every other', () => {
  const [a, b] = ['dust', 'paste'].map(id => at(id));
  near(a.whole.words.now, b.whole.words.now, 1e-6, 'one bad cooler of eight takes as much as all eight'); near(a.whole.warmest.now, b.whole.warmest.now, 1e-6, 'and is as hot');
  for (const work of WORKS) assert.equal(new Set(FAULTS.map(f => oddOf(at(f.id, work)).join())).size, FAULTS.length, 'by what is odd alone');
  /* two packages that are hotter than the seven beside them: a thermometer does not tell them apart, a meter for power does */
  const [paste, leaky] = ['paste', 'leaky'].map(id => at(id)); for (const r of [paste, leaky]) assert.ok(read(r, 'apart').odd);
  assert.ok(read(paste, 'watts').now < read(paste, 'watts').was && read(leaky, 'watts').now > 2 * read(leaky, 'watts').was);
});

test('where it is noticed is often not where it began', () => {
  const elsewhere = FAULTS.filter(f => !shows(at(f.id)).includes(begins(f)));
  assert.ok(elsewhere.length > FAULTS.length / 2, elsewhere.map(f => f.id).join());
});

test('mending the wrong part cures nothing, and mending the right one cures all of it', () => {
  for (const f of FAULTS) for (const part of Object.keys(PARTS)) {
    const r = wrongAt(mended(brokenBy(f.id), part));
    if (part === f.part) assert.deepEqual([r.says, oddOf(r)], [[], []], f.id); else assert.deepEqual(r, at(f.id), `${f.id}, ${part}`);
  }
});

test('no slider at another layer cures it either; only the lowest voltage there is hides a brake, for no clock is slower', () => {
  for (const f of FAULTS) for (const [k, layer] of Object.entries(changes('today'))) for (const t of [0, 0.5, 1]) {
    if (k in PARTS || layer === begins(f)) continue;
    const r = at(f.id, { [k]: valueAt(k, t) }); if (r.limit === 'lost' || r.says.length) continue;
    assert.ok(f.id === 'brake' && k === 'supply' && valueAt(k, t) === V_LOW, `${f.id}: ${k} at ${valueAt(k, t)} cures it`);
    assert.ok(read(r, 'supplies').odd, 'and going down still finds it');
  }
  /* the dear mistake: a wider road makes the choked machine as fast as it was, and it is as hot as before */
  const wide = at('dust', { road: 10 }); assert.ok(wide.whole.words.now > wrongAt().whole.words.now && wide.whole.warmest.now > HOT - 0.01 && wide.says.includes('slow'));
});

test('what surprises in them is what the law says', () => {
  /* without enough air it is hot with one answer, and slow only when there is much to do; and it takes a little less for a word than when it was well */
  assert.deepEqual(at('dust', { answers: 1 }).says, ['hot']); assert.deepEqual(at('dust').says, ['slow', 'hot']); assert.ok(at('dust').whole.energy.now < at('dust').whole.energy.was);
  const brake = at('brake'); assert.ok(brake.whole.warmest.now < brake.whole.warmest.was, 'slow, and cooler than ever');
  const coarse = at('coarse'); assert.ok(coarse.whole.words.now > 1.2 * coarse.whole.words.was, 'unsure, and faster than ever');
  /* an adder that is wrong once in a hundred thousand sums: thousands of each word's go through it. Slower by a lower voltage it is later still */
  const late = at('late'); assert.ok(late.through > 1e4 && late.whole.off.now > 1 && read(late, 'varies').now === 1 && read(at('flip'), 'varies').now === 0);
  assert.ok(read(at('late', { supply: 0.8 }), 'later').now > 1.5 * read(late, 'later').now);
});

test('the brake halves the clock at any voltage, and a late adder does its part of the sums, by how many adders there are', () => {
  for (const supply of [1.05, 0.9, 0.8]) { const p = read(at('brake', { supply }), 'pace'); near(p.now, p.was / 2, 1e-4, `at ${supply} V`); }
  /* the sums of a word over the adders of today's chip, one a tick; with fewer adders more go through each */
  near(at('late').through, SUMS / 8 / (719e12 / 1755e6), 1e-9, 'sums through one'); near(at('late', { keeps: 1000 }).through / at('late').through, todayAt({ ...defaultsOf(), keeps: 1000 }).sum / todayAt(defaultsOf()).sum, 1e-9, 'with fewer');
});

test('one odd package of eight: the machine takes what all of them take, together or each by itself', () => {
  for (const share of [1, 8]) { const r = at('leaky', { share }), all = wrongAt({}, { share }), more = read(r, 'watts').now - read(all, 'watts').now;
    assert.ok(more > 100 && read(r, 'apart').odd && !read(r, 'out').odd, 'one hot chip hardly warms the air of eight');
    if (share === 8) near(r.whole.energy.now, all.whole.energy.now + more / (WORK.answers * r.whole.words.now), 1e-9, 'its leaking is paid once'); }
});

test('what cannot be cooled goes off, and whatever is broken together, no chip burns', () => {
  const r = at('dust'), both = wrongAt({ ...brokenBy('dust'), ...brokenBy('paste') }); assert.ok(r.whole.words.now > 0); assert.deepEqual([both.says, both.whole.words.now], [['still'], 0]);
  /* of two faults one is mended: the other is left as if it had been alone */
  assert.deepEqual(wrongAt(mended({ ...brokenBy('dust'), ...brokenBy('late') }, 'air')), at('late'));
  let n = 7; const roll = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const input = Object.fromEntries(Object.entries(wrong.inputs).map(([k, { range: [a, b] }]) => [k, k === 'bits' ? [16, 8, 6, 4, 3, 2][Math.floor(roll() * 6)] : ['share', 'stacks', 'answers', 'supplies'].includes(k) ? Math.round(a + roll() * (b - a)) : a + roll() * (b - a)])), { values: v } = runEngine(wrong, input);
    assert.ok(v.warmest <= HOT + 1e-3 && v.watts <= MOST + 1e-3 && v.words >= 0 && v.off <= 100, JSON.stringify(input));
  }
});

test('a number that flips is a matter of centuries for one machine, and of days for a hall of them', () => {
  const { years } = runEngine(wrong).values; assert.equal(years, runEngine(slips, { answers: WORK.answers }).values.years); assert.ok(years > 100 && years * 365 / 10000 < 30);
});
