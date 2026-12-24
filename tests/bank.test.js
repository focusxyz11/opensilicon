/* Memory that adds, the Block, Larger than life: one bank. Its row is really added up, its time is the engine's, and what
   a hand has set stays. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import bank, { ABREAST, BITES, HOLDS, OPEN, CLOSE, EACH, DIGITS, STORE, rowOf, bite } from '../engines/bank.js';
import { checkEngine, runEngine } from '../engines/contract.js';
import { createBank, view, RATE } from '../places/adds/bank.js';
import { createAdder } from '../places/blocks/adder.js';
import { createBoxes } from '../kit/boxes.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { valuesAt } from '../lab/numbers.js';

const at = bites => runEngine(bank, { bites }).values;

test('a row is really added up: the total is the plain sum of all its products, and it fits its digits', () => {
  for (const k of [0, 1, 7]) {
    const row = rowOf(k); let total = 0, plain = 0;
    for (let j = 0; j < BITES; j++) {
      const b = bite(row, j, total);
      for (let i = 0; i < ABREAST; i++) plain += row[j * ABREAST + i] * STORE[j * ABREAST + i];
      assert.deepEqual(b.levels.map(l => l.length), [16, 8, 4, 2, 1], 'sixteen products, and fifteen adders in four rows');
      assert.equal(b.total, plain); total = b.total;
    }
    assert.ok(total > 1000 && total < 2 ** DIGITS);
  }
  assert.notDeepEqual(rowOf(0), rowOf(1));
});

test('the time of a row is opening, its bites and closing; and a sip of it is far dearer than all of it', () => {
  assert.deepEqual(checkEngine(bank, 'bank'), []);
  let last = 0;
  for (const n of [1, 2, 16, BITES]) { const v = at(n); assert.equal(v.ns, OPEN + n * EACH + CLOSE); assert.equal(v.used, n * ABREAST); assert.ok(v.works > last && v.works < 100); last = v.works; }
  assert.equal(at(BITES).used, HOLDS);
  assert.ok(at(BITES).each / at(1).each > 20, 'numbers a ns');
  assert.ok(at(1).ns > at(BITES).ns / 2, 'though it takes half as long for one sixty-fourth of the numbers');
});

const stageOf = () => ({ THREE, RoundedBoxGeometry, scene: new THREE.Scene() }), make = () => { const s = stageOf(); return createBank(s, createBoxes(s)); };
const STEP = { level: 2, dt: 1 / 30, still: false, held: false, wide: 900, deep: 1, heat: 0 }, V = valuesAt({ supply: 0.7, alive: 240, heat: 100, passes: true, reads: '1' });
const until = (a, f, state = STEP) => { let t = 0; while (!f(a.now())) { a.update({ ...STEP, ...state }); t += STEP.dt; assert.ok(t < 200); } return t; };

test('by itself it opens, uses and closes a row in the proportions the engine gives, and one number leaves', () => {
  const a = make();
  until(a, s => s.row === 1);
  const opens = until(a, s => s.phase === 'eat'), eats = until(a, s => s.phase === 'close');
  assert.ok(Math.abs(opens * RATE - OPEN) < 1.5 && Math.abs(eats * RATE - BITES * EACH) < 1.5, `${opens} s, ${eats} s`);
  until(a, s => s.leaving >= 0);
  const row = rowOf(1); assert.equal(a.now().sent, row.reduce((s, v, i) => s + v * STORE[i], 0), 'what leaves is the whole sum');
  assert.ok(until(a, s => s.row === 2) * RATE < CLOSE + 1.5);
});

test('a hand says how much of a row is used, and that stays; or it takes one bite at a time, and time stands still', () => {
  const a = make();
  a.flip('use', 1);
  for (const row of [2, 3]) { until(a, s => s.row === row && s.phase === 'close'); assert.equal(a.now().begun, 1); assert.match(a.telling().text, new RegExp(`${at(1).used} numbers in ${at(1).ns} ns`)); }
  a.flip('use', BITES); a.flip('bite');
  until(a, s => s.landed === 1 && s.phase === 'eat' && !s.waves);
  const total = a.now().total;
  for (let i = 0; i < 900; i++) a.update(STEP);
  assert.equal(a.now().total, total, 'nothing goes on by itself');
  a.flip('bite'); a.flip('bite'); until(a, s => s.landed === 3 && !s.waves);
  assert.equal(a.now().begun, 3);
  assert.equal(a.now().total, bite(rowOf(a.now().row), 2, bite(rowOf(a.now().row), 1, total).total).total);
  /* with less motion a click shows at once what comes of it */
  const b = make(); b.update({ ...STEP, still: true }); assert.ok(b.now().waves); b.flip('use', 4); b.update({ ...STEP, still: true }); assert.equal(b.now().landed, 4);
});

test('everything in it answers the pointer, and all of it stands clear of the words', () => {
  const a = make(); until(a, s => s.phase === 'eat');
  const said = new Set();
  for (let z = -8; z < 6; z += 0.1) for (const x of [-7.5, -7, -4, 0, 5]) { const hit = a.pick([x * 6.4e5, 5e5 + 9e7, z * 6.4e5], [0, -1, 0], V); if (hit) { said.add(hit.name); assert.doesNotMatch(hit.name + hit.line, /[{}]/); } }
  assert.ok(said.size >= 7, [...said].join(', '));
  assert.deepEqual(a.pick([0, 5e5 + 2 * 6.4e5, 9e7], [0, 0, -1], V).act.digit[0], 'use');
  for (const [W, room] of [[1440, [255, 172, 1270, 595]], [1280, [255, 172, 1110, 410]], [390, [36, 142, 372, 410]]]) {
    const v = view(room, { made: 1, most: W * (W < 900 ? 1 : 0.635), least: 0, middle: W / 2, unit: 800 });
    assert.ok(v.at[0] - v.wide / 2 >= room[0] - 1 && v.at[0] + v.wide / 2 <= room[2] + 1 && v.wide > 0.5 * W, `${W}: ${v.wide.toFixed(0)} wide`);
  }
});

test('in today\'s machine it is not even made, and in the other the one adder steps aside', () => {
  const s = stageOf(), a = createAdder(s, createBoxes(s)), n = s.scene.children.length;
  a.update({ ...STEP, pace: 1, made: 0 }); assert.equal(s.scene.children.length, n);
  a.update({ ...STEP, pace: 1, made: 1 }); assert.equal(s.scene.children.length, n + 1);
  assert.deepEqual(s.scene.children.map(c => c.visible), [false, false, true]);
  a.update({ ...STEP, pace: 1, made: 0 }); assert.deepEqual(s.scene.children.map(c => c.visible), [true, false, false]);
});

test('a hand that asks for a bite is answered at once, whatever the row is doing, and does not wait long', () => {
  for (const phase of ['open', 'close']) {
    const a = make(); a.update(STEP); until(a, s => s.phase === phase && (phase === 'open' || s.leaving > 0));
    a.flip('bite'); a.update(STEP);
    assert.match(a.telling().text, /first|then a bite/, phase);
    const t = until(a, s => s.phase === 'eat' && s.waves > 0); assert.ok(t < 6, `${phase}: ${t.toFixed(1)} s until it falls`);
    assert.equal(a.now().begun, 1);
  }
});
