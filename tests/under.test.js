/* The Block of the machine whose adders lie beneath the memory, Larger than life: what lies under one bank. Its times are the
   engine's and agree with the law of the whole machine, its sums are really worked out, and what a hand has set stays. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import under, { ABREAST, WAVES, AGAIN, DIGITS, fallen, ownOf, pass } from '../engines/under.js';
import wait from '../engines/wait.js';
import { figure } from '../engines/data/facts.js';
import { controls } from '../engines/data/beneath.js';
import { checkEngine, runEngine } from '../engines/contract.js';
import { createUnder, createGrip, view, stops, START } from '../places/beneath/index.js';
import { createAdder } from '../places/blocks/adder.js';
import { createBoxes } from '../kit/boxes.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { valuesAt } from '../lab/numbers.js';

const at = i => runEngine(under, i).values;

test('one reading serves every answer here, and there each needs its own: so they change places, and neither always wins', () => {
  assert.deepEqual(checkEngine(under, 'under'), []);
  for (const ways of stops()) {
    const one = at({ ways }), { turns, room } = one;
    assert.ok(one.here > one.there, 'for one answer the memory by itself is quicker');
    assert.ok(at({ ways, answers: turns }).here < at({ ways, answers: turns }).there && at({ ways, answers: turns - 1 }).here > at({ ways, answers: turns - 1 }).there, `${ways}: they change places at ${turns}`);
    assert.equal(at({ ways, answers: room }).here, one.here, 'as many as there are adders for take no longer than one');
    assert.ok(at({ ways, answers: room + 1 }).here > one.here, 'and one more does');
    assert.ok(room > 9, 'every row that can be drawn has its adders');
  }
  assert.ok(at({ ways: 256 }).here > 3 * at({ ways: 1024 }).here && at({ ways: 256 }).room > 3 * at({ ways: 1024 }).room, 'fewer ways: slower to read, and more room');
});

test('the times are those the whole machines are judged by', () => {
  const share = figure('one-mind', 'size').value / figure('h100-measured', 'holds').value;
  const adds = runEngine(wait, { machine: 1 }).values, beneath = runEngine(wait, { machine: 2 }).values;
  assert.ok(Math.abs(adds.busy / 100 * adds.ms - AGAIN * share) < 1e-9, 'one reading inside the memory');
  assert.ok(Math.abs(beneath.waits / 100 * beneath.ms / (at({}).here * share) - 1) < 0.02, 'and one by all the ways, with one short answer');
});

test('every row has the same numbers and another sum, and each is really added up', () => {
  const totals = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(r => { let total = 0, plain = 0; for (let k = 0; k < WAVES; k++) { const p = pass(k, r, total); fallen(k).forEach((w, i) => { plain += w * ownOf(r)[i]; }); assert.equal(p.along.length, ABREAST); assert.equal(p.total, plain); total = p.total; } assert.ok(total < 2 ** DIGITS); return total; });
  assert.equal(new Set(totals).size, totals.length);
});

const stageOf = () => ({ THREE, RoundedBoxGeometry, scene: new THREE.Scene() }), make = () => { const s = stageOf(); return createUnder(s, createBoxes(s)); };
const STEP = { level: 2, dt: 1 / 30, still: false, held: false, wide: 900, deep: 1, heat: 0 }, V = valuesAt({ supply: 0.7, alive: 240, heat: 100, passes: true, reads: '1' });
const until = (a, f) => { let t = 0; while (!f(a.now())) { a.update(STEP); t += STEP.dt; assert.ok(t < 200); } return t; };

test('by itself it reads the bank once, every row comes to its own sum, and the answers leave; nothing changes what a hand has set', () => {
  const a = make(); a.update(STEP);
  assert.equal(a.now().rows, START);
  a.set({ rows: 4 });
  until(a, s => s.done > 0);
  a.now().totals.forEach((v, r) => { let total = 0; for (let k = 0; k < WAVES; k++) total = pass(k, r, total).total; assert.equal(v, total, `row ${r}`); });
  until(a, s => s.round === 2);
  assert.equal(a.now().rows, 4); assert.equal(a.now().ways, 1024);
  /* with less motion it is a moment that stands */
  const b = make(); b.update({ ...STEP, still: true }); const was = JSON.stringify(b.now()); b.update({ ...STEP, still: true }); assert.equal(JSON.stringify(b.now()), was); assert.ok(b.now().totals.some(v => v));
});

test('rows are added and taken off, the line is dragged, and what no longer fits comes back with its room', () => {
  const a = make(); a.update(STEP);
  const down = (x, z) => [[x * 6.4e5, 5e5 + 9e7, z * 6.4e5], [0, -1, 0]], hit = id => { const s = a.spots().find(s => s.id === id); return a.pick([s.at[0], 5e5 + 9e7, s.boxes[0][4] / 2 + s.boxes[0][5] / 2], [0, -1, 0], V); };
  hit('place').act.do(); assert.equal(a.now().rows, START + 1);
  a.set({ ways: 256, rows: 9 }); for (let i = 0; i < 60; i++) a.update(STEP);
  assert.equal(a.now().rows, 9); assert.equal(a.spots().some(s => s.id === 'place'), false, 'full');
  const line = a.spots().find(s => s.id === 'line'), hold = a.grab({ o: [0, 5e5 + 9e7, line.at[2]], d: [0, -1, 0] });
  assert.ok(hold); assert.equal(a.grab({ o: down(0, 2.5)[0], d: [0, -1, 0] }), null, 'anywhere else the picture is turned');
  const [o, d] = down(0, -5.9 + 8.8 * controls(1024)); hold({ o, d });
  assert.equal(a.now().ways, 1024); assert.equal(a.now().rows, a.now().room); assert.ok(a.now().room < 9);
  a.set({ ways: 256 }); assert.equal(a.now().rows, 9);
  /* the page's own slider and the rows are one: so many answers are asked for, a row for each, and what has no room is said */
  const b = make(), told = []; b.update(STEP); b.asked({ answers: 1, ways: 1024 }, (k, v) => told.push([k, v])); assert.equal(b.now().rows, 1);
  b.set({ rows: 3 }); assert.deepEqual(told, [['answers', 3]], 'a hand that adds a row asks for an answer');
  b.asked({ answers: 3, ways: 1024 }); b.asked({ answers: 95, ways: 1024 }, (k, v) => told.push([k, v])); assert.equal(b.now().rows, b.now().room); assert.match(b.telling().text, new RegExp(`^95 answers, ${b.now().room} drawn: .* ${Math.round(at({ answers: 95 }).there)} ms`), 'the times are for all that are asked for');
  b.set({ ways: 256 }); assert.equal(b.now().rows, 9); assert.deepEqual(told.at(-1), ['ways', 256], 'and the line is the whole machine\'s');
  /* a row that stands is looked at closely, and only its story takes one off; pushed past its end, the line says why it stops */
  const row = b.spots().find(s => s.id === 'adders'), seen = b.pick([row.at[0], 5e5 + 9e7, row.boxes[2][4] / 2 + row.boxes[2][5] / 2], [0, -1, 0], V);
  assert.ok(seen.act.says); seen.act.do(); assert.equal(b.now().rows, 8);
  b.grab({ o: [0, 5e5 + 9e7, b.spots().find(s => s.id === 'line').at[2]], d: [0, -1, 0] })({ o: down(0, 2)[0], d: [0, -1, 0] }); assert.equal(b.now().ways, 1024); assert.match(b.telling().text, /^no further/);
});

test('everything in it answers the pointer, and all of it stands clear of the words', () => {
  const a = make(); for (let i = 0; i < 30; i++) a.update(STEP);
  const said = new Set();
  for (let z = -8; z < 6; z += 0.05) for (const x of [-7.5, -7, 0, 7]) { const hit = a.pick([x * 6.4e5, 5e5 + 9e7, z * 6.4e5], [0, -1, 0], V); if (hit) { said.add(hit.name); assert.doesNotMatch(hit.name + hit.line, /[{}]/); } }
  assert.ok(said.size >= 7, [...said].join(', '));
  for (const [W, room] of [[1440, [255, 172, 1270, 595]], [1280, [255, 172, 1110, 410]], [390, [36, 142, 372, 410]]]) {
    const v = view(room, { made: 2, most: W * (W < 900 ? 1 : 0.635), least: 0, middle: W / 2, unit: 800 });
    assert.ok(v.at[0] - v.wide / 2 >= room[0] - 1 && v.at[0] + v.wide / 2 <= room[2] + 1 && v.wide > 0.5 * W, `${W}: ${v.wide.toFixed(0)} wide`);
  }
});

test('on a phone "here" stands after its line, wherever the line between ways and rows lies', () => {
  const a = make(); for (const ways of stops()) {
    a.set({ ways }); for (let i = 0; i < 90; i++) a.update({ ...STEP, wide: 330 });
    const name = a.labels().find(l => l.id === 'here'), bar = a.spots().find(s => s.id === 'here').boxes[0];
    assert.ok(name.at[0] >= bar[1], `${ways} ways: the name lies on its line`);
  }
});

test('it is made when it is first seen, and in each machine its own Block is there and no other', () => {
  const s = stageOf(), a = createAdder(s, createBoxes(s)), n = s.scene.children.length, grip = createGrip(s);
  a.update({ ...STEP, pace: 1, made: 2 }); assert.equal(s.scene.children.length, n + 1);
  assert.deepEqual(s.scene.children.map(c => c.visible), [false, false, true]);
  assert.ok(grip.holds(0.25, 2));
  a.update({ ...STEP, pace: 1, made: 1 }); assert.deepEqual(s.scene.children.map(c => c.visible), [false, false, false, true]);
  assert.equal(grip.holds(0.25, 2), false, 'the hand is on nothing that is not seen');
  a.update({ ...STEP, pace: 1, made: 0 }); assert.deepEqual(s.scene.children.map(c => c.visible), [true, false, false, false]);
});
