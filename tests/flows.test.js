/* Inside the machine whose numbers flow. The Block, Larger than life: a field of adders that hand their numbers on. How many work is
   the engine's, every sum is really worked out, what the hand pulls stays under it, and one that is stopped does the harm it says. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import onward, { ROWS, ALONG, given, keptBy, works, sumAt, isWrong, harm } from '../engines/onward.js';
import { checkEngine, runEngine } from '../engines/contract.js';
import { createField, createHand, view } from '../places/flows/index.js';
import { createAdder } from '../places/blocks/adder.js';
import { createBoxes } from '../kit/boxes.js';
import { valuesAt } from '../lab/numbers.js';
import { MACHINES } from '../lab/atlas.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';

const at = i => runEngine(onward, i).values, WHOLE = new Set(), ALL = ROWS * ALONG;
const stageOf = () => ({ THREE, RoundedBoxGeometry, scene: new THREE.Scene() }), make = () => { const s = stageOf(), a = createField(s, createBoxes(s)); a.update(STEP); return a; };
const STEP = { level: 2, dt: 1 / 30, still: false, held: false, wide: 900, deep: 1, heat: 0 }, V = valuesAt({ supply: 0.7, alive: 240, heat: 100, passes: true, reads: '1' });

test('one answer leaves nearly every adder waiting, and more behind it fill the field', () => {
  assert.deepEqual(checkEngine(onward, 'onward'), []);
  for (const [rows, along] of [[ROWS, ALONG], [256, 256]]) {
    let last = 0;
    for (const answers of [1, 2, 8, 95, 1000]) { const v = at({ answers, rows, along }); assert.ok(v.share > last && v.share < 1); last = v.share; assert.equal(v.beats, answers + rows + along - 2); }
    const { half } = at({ rows, along }); assert.ok(at({ answers: half, rows, along }).share >= 0.5 && at({ answers: half - 1, rows, along }).share < 0.5);
  }
  /* counted one by one, beat by beat, it is the same */
  let worked = 0; for (let beat = 0; beat < at({}).beats; beat++) for (let r = 0; r < ROWS; r++) for (let c = 0; c < ALONG; c++) worked += beat === r + c ? 1 : 0;
  assert.equal(worked / ALL / at({}).beats, at({}).share);
});

test('every sum is what its column keeps times what came in; one that is stopped spoils its column and those after it', () => {
  for (let k = 0; k < 5; k++) for (let c = 0; c < ALONG; c++) assert.equal(sumAt(k, ROWS - 1, c, WHOLE), [...Array(ROWS).keys()].reduce((n, r) => n + keptBy(r)[c] * given(k)[r], 0));
  assert.deepEqual(harm(WHOLE), { idle: 0, wrong: 0 });
  /* the turn on the page can be done: at the end of a row it harms one sum, at its beginning all */
  assert.deepEqual(harm(new Set([`2,${ALONG - 1}`])), { idle: 0, wrong: 1 });
  assert.deepEqual(harm(new Set(['2,0'])), { idle: ALONG - 1, wrong: ALONG });
  assert.equal(works(2, 3, new Set(['2,3'])), false); assert.equal(works(1, 3, new Set(['2,3'])), true); assert.ok(isWrong(0, ROWS - 1, 5, new Set(['2,3'])) && !isWrong(0, ROWS - 1, 2, new Set(['2,3'])));
});

test('it goes by itself, what a hand pulls stays under it both ways, and it stands for a while when it is let go', () => {
  const a = make(); a.after(3); const was = a.now().beat; a.update(STEP); assert.ok(a.now().beat > was);
  a.to(6);
  const z = a.spots().find(s => s.id === 'number').at[2], ray = x => ({ o: [x * 6.4e5, 5e5 + 9e7, z], d: [0, -1, 0] }), pull = a.grab(ray(0));
  pull(ray(1.62 * 2)); assert.ok(Math.abs(a.now().beat - 8) < 1e-6, 'two places on is two beats on');
  pull(ray(-1.62)); assert.ok(Math.abs(a.now().beat - 5) < 1e-6, 'and back');
  a.update(STEP); assert.equal(a.now().beat, 5, 'nothing moves by itself under the hand');
  for (let i = 0; i < 90; i++) a.update(STEP); assert.ok(a.now().beat > 5, 'and then it goes on');
  assert.equal(a.grab({ o: [0, 5e5 + 9e7, 40 * 6.4e5], d: [0, -1, 0] }), null, 'beside it the picture is turned');
  /* with less motion it stands, and the hand still moves it */
  const b = make(); b.update({ ...STEP, still: true }); const stood = b.now().beat; b.update({ ...STEP, still: true }); assert.equal(b.now().beat, stood); assert.ok(b.now().busy > 1);
  b.grab(ray(0))(ray(1.62)); b.update({ ...STEP, still: true }); assert.ok(Math.abs(b.now().beat - stood - 1) < 1e-6);
});

test('a click stops an adder and lets it work again, and the picture says what that does', () => {
  const a = make(), hit = () => { const s = a.spots().find(s => s.id === 'adder'); return a.pick([s.at[0] + 1e5, 5e5 + 9e7, s.at[2] + 2e5], [0, -1, 0], V); };
  a.to(7); a.update(STEP); assert.ok(Math.abs(a.now().busy - ROWS) < 1e-6);
  assert.equal(hit().key, 'adder'); hit().act.do(); assert.equal(a.now().stopped.length, 1); assert.match(a.telling().text, /^one stopped: \d more get nothing/);
  a.update(STEP); assert.ok(a.now().busy < ROWS);
  hit().act.do(); assert.equal(a.now().stopped.length, 0);
  hit().act.do(); a.labels().find(l => l.is === 'does').do(); assert.equal(a.now().stopped.length, 0);
  /* the page's slider sets how many answers follow each other */
  a.asked({ answers: 40 }, () => {}); a.to(20); a.update(STEP); assert.ok(a.now().busy > ALL - 1e-6); assert.match(a.telling().text, /^40 answers: each adder works 40 beats of 53/);
});

test('everything in it answers the pointer, all of it stands clear of the words, and it is there in its own machine only', () => {
  const a = make(), said = new Set();
  for (let z = -7; z < 7; z += 0.07) for (let x = -8.5; x < 8.5; x += 0.17) { const hit = a.pick([x * 6.4e5, 5e5 + 9e7, z * 6.4e5], [0, -1, 0], V); if (hit) { said.add(hit.key); assert.doesNotMatch(hit.name + hit.line, /[{}]/); } }
  assert.deepEqual([...said].sort(), ['adder', 'kept', 'number', 'share', 'sum']);
  for (const [W, room] of [[1440, [255, 172, 1270, 595]], [1280, [255, 172, 1110, 410]], [390, [36, 142, 372, 410]]]) { const v = view(room, { made: 3, most: W * (W < 900 ? 1 : 0.635), least: 0, middle: W / 2, unit: 800 }); assert.ok(v.at[0] - v.wide / 2 >= room[0] - 1 && v.at[0] + v.wide / 2 <= room[2] + 1 && v.wide > 0.45 * W, `${W}: ${v.wide.toFixed(0)} wide`); }
  const s = stageOf(), all = createAdder(s, createBoxes(s)), hand = createHand(s), made = MACHINES.findIndex(m => m.id === 'flows');
  all.update({ ...STEP, pace: 1, made }); assert.ok(hand.holds(0.25, 2)); assert.equal(s.scene.children.filter(c => c.visible).length, 1);
  all.update({ ...STEP, pace: 1, made: 0 }); assert.equal(hand.holds(0.25, 2), false);
});
