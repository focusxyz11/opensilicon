/* A mind cast in metal: its law against what its makers and others say, what time does to it, and its plates. */
import test from 'node:test';
import assert from 'node:assert/strict';
import cast, { CHIPS, CHIP, LATER, LATE, LONGEST, OURS, ROOM, dayOf, guessed, newerAt, secondsFor } from '../engines/cast.js';
import { runEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import { MACHINES } from '../machines/index.js';
import { waitAt } from '../lab/numbers.js';
import { MEASURES, judged } from '../lab/measures.js';
import { whyAt } from '../lab/why.js';
import { PULL } from '../lab/sliders.js';
import { ENGLISH } from '../words/index.js';

const M = MACHINES.findIndex(m => m.id === 'cast'), at = (answers, months) => waitAt(answers, M, { months }), cost = w => judged(MEASURES.find(m => m.id === 'cost'), w).v;

test('the law comes from the chip that was built, and holds within half for the large mind that was simulated', () => {
  const small = k => figure('a-mind-in-metal', k).value, large = k => figure('a-large-mind-in-metal', k).value;
  assert.ok(Math.abs(1 / secondsFor(small('layers')) / small('words') - 1) < 1e-9);
  const off = 1 / secondsFor(large('layers')) / large('words'); assert.ok(off > 0.5 && off < 1.5, `a mind of ${large('layers')} layers: ${off.toFixed(2)} of what they say`);
  assert.equal(CHIPS, 4); assert.ok(ROOM >= 1 && ROOM < 20); assert.ok(CHIP > 1000 && CHIP < 20000, `$ ${CHIP}`);
  /* the makers' own price for a million words comes out again: one small mind on one chip, a year */
  const year = 365.25 * 24, power = small('power') / 1000 * year * figure('price-of-power', 'kwh').value * figure('power-for-power', 'each').value;
  assert.ok(Math.abs((CHIP + power) / (small('words') * year * 3600) * 1e6 / small('million') - 1) < 1e-9);
});

test('it is old the day it comes, and gets older; the known minds come on their days, and the rest is marked as a guess', () => {
  assert.equal(newerAt(0).length, 1, 'one better mind is there before the chips are'); assert.ok(LATER[0].day < LATE * 30);
  const known = LATER.filter(m => m.known); assert.deepEqual(known.map(m => m.day), [20, 134, 232, 260]);
  LATER.reduce((a, b) => { assert.ok(b.day > a.day && b.points > a.points, 'each later, and better'); return b; }, { day: 0, points: OURS });
  assert.ok(LATER.at(-1).day <= dayOf(LONGEST)); assert.ok(!guessed(6) && guessed(8), 'after December 2026 nobody knows');
  assert.equal(at(1, 3).guess, false); assert.equal(at(1, 20).guess, true);
  let was = 0; for (let m = 0; m <= LONGEST; m++) { const { newer, behind, age } = runEngine(cast, { months: m }).values; assert.ok(newer >= was && behind >= 0); assert.equal(age, m + LATE); assert.equal(at(1, m).limit, 'old'); was = newer; }
  assert.ok(was > known.length);
});

test('waiting makes a word cheaper and the mind older, and nothing quicker; today’s machine wins by money while it is new, and loses later', () => {
  assert.equal(at(1, 0).words, at(1, 24).words); assert.ok(cost(at(1, 11)) < cost(at(1, 0)) / 10);
  assert.ok(cost(waitAt(95)) < cost(at(95, 0)) && cost(waitAt(95)) > cost(at(95, 24)));
  const say = (from, to) => whyAt({ made: M, k: 'months', before: { answers: 1, change: from ? { months: from } : {} }, now: { answers: 1, change: { months: to } } });
  assert.equal(say(0, 9).parts, null, 'no bar where no time changed'); assert.match(say(0, 9).says[0], /4 better minds have/); assert.match(say(9, 1).says[0], /^Only one better mind has/); assert.equal(PULL.months.start, 0);
  assert.equal(at(95, 0).written, ROOM); assert.equal(at(95, 0).limit, 'full'); assert.ok(Math.abs(at(ROOM, 0).words * ROOM / at(1, 0).words - 1) < 1e-9, 'they take turns');
});

test('its plates: a better mind stands there once its day has come, what is held can be set, and names are said', async () => {
  const { default: plates } = await import('../places/stack/cast.js'), THREE = await import('../kit/vendor/three.min.js');
  const boxes = [], b = { add: (tone, ...x) => boxes.push({ tone, x }) - 1, box: i => boxes[i].x, done() {}, set(i, x) { boxes[i].x = x; }, tint(i, tone, to, t = 0) { boxes[i].now = [tone, to, t]; }, send() {} };
  const p = plates.mind({ THREE }, new THREE.Group(), b), show = months => { p.update(1, { set: { months }, still: true }); return p.stands().length; };
  for (const m of [0, 3, 9, 24, 0]) assert.equal(show(m), newerAt(m).length, `after ${m} months`);
  assert.equal(p.grip.k, 'months'); assert.ok(p.grip.on(24)[0] > p.grip.on(0)[0] + 40, 'a long way for the hand');
  for (const [layer, make] of Object.entries(plates)) { const q = layer === 'mind' ? p : make({ THREE }, new THREE.Group(), b); for (const still of [false, true]) for (const answers of [1, 95]) q.update(3.3, { set: { months: 12, answers }, dt: 0.05, still }); for (const s of q.spots) { assert.ok(s.boxes.flat().every(Number.isFinite), `${layer}.${s.id}`); if (s.name) assert.ok(ENGLISH.cast.labels[layer][s.name], `${layer}.${s.name}`); } assert.ok(q.door.wide > 5); }
});
