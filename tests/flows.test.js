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
import { MACHINES, find } from '../lab/atlas.js';
import { CHIPS, STAGES, roomFor } from '../engines/flows.js';
import spread from '../engines/spread.js';
import { createAcross, fronts } from '../places/flows/across.js';
import { createTrip } from '../places/die/trip.js';
import { styleAt } from '../kit/styles.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';

const at = i => runEngine(onward, i).values, WHOLE = new Set(), ALL = ROWS * ALONG;
const stageOf = () => ({ THREE, RoundedBoxGeometry, scene: new THREE.Scene() }), make = () => { const s = stageOf(), a = createField(s, createBoxes(s)); a.update(STEP); return a; };
const STEP = { level: 2, dt: 1 / 30, still: false, held: false, wide: 900, deep: 1, heat: 0 }, V = valuesAt({ supply: 0.7, alive: 240, heat: 100, passes: true, reads: '1' });

test('one word leaves nearly every adder waiting, and more right behind it fill the field', () => {
  assert.deepEqual(checkEngine(onward, 'onward'), []);
  for (const [rows, along] of [[ROWS, ALONG], [256, 256]]) {
    let last = 0;
    for (const words of [1, 2, 8, 95, 1000]) { const v = at({ words, rows, along }); assert.ok(v.share > last && v.share < 1); last = v.share; assert.equal(v.beats, words + rows + along - 2); }
    const { half } = at({ rows, along }); assert.ok(at({ words: half, rows, along }).share >= 0.5 && at({ words: half - 1, rows, along }).share < 0.5);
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
  assert.equal(hit().key, 'adder'); hit().act.do(); assert.equal(a.now().stopped.length, 1); assert.match(a.telling().text, /^1 stopped · \d more get nothing/);
  a.update(STEP); assert.ok(a.now().busy < ROWS);
  hit().act.do(); assert.equal(a.now().stopped.length, 0);
  hit().act.do(); a.labels().find(l => l.is === 'does').do(); assert.equal(a.now().stopped.length, 0);
  /* the page's slider sets how many words follow each other */
  a.asked({ words: 40 }, () => {}); a.to(20); a.update(STEP); assert.ok(a.now().busy > ALL - 1e-6); assert.match(a.telling().text, /^40 words: each adder works 40 beats of 53/);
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

/* The Chip, Larger than life: a row of numbers used by every strip it passes, and all the chips that wait */
const HERE = find('chip/larger~flows').at, SEEN_AT = { zoom: HERE.zoom, level: 2, made: HERE.made, style: styleAt({ larger: 1 }), heat: 0, dt: 1 / 30, still: false, held: false, room: [255, 172, 1270, 595], unit: 800, small: false, size: [1440, 900], set: { answers: 1, chips: 300 }, pull() {} };
const chipOf = () => { const s = stageOf(), a = createAcross(s, createBoxes(s)); a.update(SEEN_AT); return a; };

test('what a chip keeps: the mind first, then what the answers have said, and never more than there is', () => {
  assert.deepEqual(checkEngine(spread, 'spread'), []);
  let last = 2;
  for (const chips of CHIPS) for (const answers of [1, 20, 95, 1000]) {
    const v = runEngine(spread, { chips, answers }).values; assert.ok(Math.abs(v.mind + v.said + v.free - 1) < 1e-12 && v.free >= 0); assert.equal(v.written, Math.min(answers, roomFor(chips)));
    if (answers === 1) { assert.ok(v.mind < last); last = v.mind; assert.equal(v.work, chips / STAGES); }
  }
  /* they follow each other all the way round, and no two are ever in one place */
  for (const n of [1, 5, 30, 60, 95]) { const at = fronts(12.3, n); assert.equal(at.length, Math.min(n, STAGES)); assert.equal(new Set(at.map(v => Math.floor(v * 1e6))).size, at.length); assert.ok(at.every(v => v >= 0 && v < STAGES)); }
});

test('one word lights one group; the hand pulls it over the edge into the next, and nothing moves under the hand by itself', () => {
  const a = chipOf(); a.to(7, 0); a.update(SEEN_AT); assert.deepEqual([a.now().here, a.now().lit, a.now().on], [7, 1, true]);
  const box = a.spots().find(s => s.id === 'row').boxes[0], ray = mm => ({ o: [mm * 1e6, box[2] + 9e7, (box[4] + box[5]) / 2], d: [0, -1, 0] }), pull = a.grab(ray(0)), goes = (e, n) => { for (let i = 0; i < n; i++) e.update(SEEN_AT); };
  pull(ray(10)); a.update(SEEN_AT); assert.equal(a.now().here, 7); pull(ray(10)); goes(a, 8); pull(ray(10)); goes(a, 8); pull(ray(10)); goes(a, 8); assert.ok(Math.abs(a.now().gone - 7 - 10 / 31.6) < 1e-6);
  goes(a, 20); assert.ok(Math.abs(a.now().gone - 7 - 10 / 31.6) < 1e-6, 'it waits for the hand'); assert.match(a.telling().text, /^20 of 21 strips have used them$/);
  pull(ray(16)); a.update(SEEN_AT); pull(ray(16)); goes(a, 8); assert.equal(a.now().here, 7, 'not under the hand'); pull(ray(16)); goes(a, 8); assert.match(a.telling().text, /let go: the next chip has them/); goes(a, 12); assert.equal(a.now().here, 8, 'over the edge'); goes(a, 20); assert.ok(a.now().on && a.now().gone < 8 && a.now().gone > 7.53, 'and on that chip, not between the two'); assert.match(a.telling().text, /this chip has them: the mind’s layer 9 of 60/);
  /* before the first group and behind the last there is no chip to go to */
  for (const [at, by] of [[0, -31], [59, 31]]) { const e = chipOf(); e.to(at, 0); e.update(SEEN_AT); e.grab(ray(0))(ray(by)); goes(e, 20); assert.equal(e.now().here, at); }
  /* wherever the chip is taken hold of, also between two strips, the numbers come to the hand and go with it, and the picture does not turn; a click alone moves nothing */
  for (let x = -20; x <= 20; x += 0.1) for (const z of [-12.5, -4.3, 4]) { const e = chipOf(); e.to(7, 0); e.update(SEEN_AT); const at = d => ({ o: [(x + d) * 1e6, box[2] + 9e7, z * 1e6], d: [0, -1, 0] }), hold = e.grab(at(0)); assert.ok(hold, `at ${x.toFixed(1)}`); hold(at(0.1)); e.update(SEEN_AT); assert.equal(e.now().gone, 7); hold(at(1)); goes(e, 9); const to = Math.max(-19.5, Math.min(19.5, x + 1)) / 31.6, lies = e.now().gone - 7; assert.ok(Math.abs(lies - to) < 0.02, `at ${x.toFixed(1)}: ${lies} and not ${to}`); }
  /* a group is gone to by a click, and by itself the one that is seen is passed again */
  const tile = a.spots().find(s => s.id === 'chain').boxes[0], hit = a.pick([tile[0] + 2e6, tile[3] + 9e7, tile[4] + 4e5], [0, -1, 0], V); assert.equal(hit.key, 'chain'); hit.act.do(); assert.equal(a.now().here, 0);
  a.after(1); a.update(SEEN_AT); assert.ok(a.now().on); a.after(8); a.update(SEEN_AT); assert.equal(a.now().on, false); assert.match(a.telling().text, /waits/);
  let t = 0; while (!a.now().on && t++ < 200) { a.after(0.5); a.update(SEEN_AT); } assert.ok(a.now().on, 'and it comes round again');
  const still = chipOf(); still.update({ ...SEEN_AT, still: true }); const stood = still.now().gone; still.update({ ...SEEN_AT, still: true }); assert.equal(still.now().gone, stood);
});

test('where answers find no room it says so, and offers more chips; and it is there in its own machine only', () => {
  const a = chipOf(), told = [], full = { ...SEEN_AT, set: { answers: 30, chips: 300 }, pull: (...x) => told.push(x) };
  a.update(full); assert.match(a.telling().text, /no room for more: 5 of 30/); a.labels().find(l => l.is === 'does').do(); assert.deepEqual(told, [['chips', CHIPS[1]]]);
  a.update({ ...full, set: { answers: 30, chips: 360 } }); assert.equal(a.labels().some(l => l.is === 'does'), false, 'with room the slider alone asks for more'); assert.doesNotMatch(a.telling().text, /no room/);
  a.update({ ...full, set: { answers: 95, chips: 960 } }); assert.equal(a.labels().some(l => l.is === 'does'), false);
  const said = new Set(); for (let z = -14; z < 12; z += 0.3) for (let x = -20; x < 20; x += 0.35) { const hit = a.pick([x * 1e6, 9e7, z * 1e6], [0, -1, 0], V); if (hit) { said.add(hit.key); assert.doesNotMatch(hit.name + hit.line, /[{}]/); } }
  assert.deepEqual([...said].sort(), ['chain', 'field', 'memory', 'middle', 'next', 'row', 'said']);
  assert.ok(a.holds(HERE.zoom, 2, HERE.made) && !a.holds(HERE.zoom, 2, 0)); assert.equal(a.update({ ...SEEN_AT, made: 0 }), null);
  const s = stageOf(), trip = createTrip(s, createBoxes(s)); assert.ok(trip.holds(HERE.zoom, 2, 0) && !trip.holds(HERE.zoom, 2, HERE.made));
});
