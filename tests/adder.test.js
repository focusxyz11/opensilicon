/* The Block, Larger than life: the adder is a real one, gate by gate, the picture shows what its gates say, and it is the
   same adder the layers over and under it speak of. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import adder, { DIGITS, NANDS, MOST, FEEDS, SUM, CARRY, follow, reads, furthest } from '../engines/adder.js';
import clock, { V_TOP, V_LOW } from '../engines/clock.js';
import oneWord from '../engines/word.js';
import { runEngine } from '../engines/contract.js';
import { WAYS, view, createAdder } from '../places/blocks/adder.js';
import { createBoxes } from '../kit/boxes.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { valuesAt } from '../lab/numbers.js';
import { find } from '../lab/atlas.js';
import { readFileSync } from 'node:fs';

const V = valuesAt({ supply: V_TOP, alive: 240, heat: 100, passes: true, reads: '1' });

test('it adds, whatever it said before, and it is made of nothing but the gates a sum is said to take', () => {
  let n = 7; const roll = () => (n = (n * 48271) % 2147483647) % (MOST + 1);
  let before = null;
  for (let k = 0; k < 400; k++) { const a = roll(), b = roll(), all = follow(a, b, before); assert.equal(reads(all.at(-1)), a + b, `${a} + ${b}`); before = all.at(-1); }
  assert.equal(FEEDS.length, NANDS);
  assert.equal(before.length, runEngine(oneWord).values.gates, 'as many gates as the Gate says it takes to add two numbers');
  assert.equal(V.addGates, String(DIGITS * NANDS));
});

test('the adder that is proved is this one: every gate listens to what FEEDS says, and the carry goes into the next step', () => {
  const lean = readFileSync(new URL('../proofs/adder/Adder.lean', import.meta.url), 'utf8');
  const gates = [...lean.matchAll(/let g(\d) := nand (\w+) (\w+)/g)], of = x => (/^g\d$/.test(x) ? +x[1] : x);
  assert.deepEqual(gates.map(m => +m[1]), FEEDS.map((_, k) => k));
  assert.deepEqual(gates.map(m => [of(m[2]), of(m[3])]), FEEDS);
  assert.ok(lean.includes(`(g${SUM}, g${CARRY})`) && lean.includes('(step a b c).1 :: add r (step a b c).2') && /def nand .*:= !\(x && y\)/.test(lean));
  assert.ok(!/\bsorry\b|\baxiom\b/.test(lean), 'nothing in it is left open');
});

test('the answer waits for the carry: the further it runs the longer, and until then it reads something else', () => {
  const at = (a, b) => runEngine(adder, { a, b }).values;
  assert.equal(at(1023, 1).far, 10);
  assert.equal(at(MOST, 1).far, DIGITS, 'a carry can run through every digit, as the page dares you to make it');
  assert.equal(at(21845, 10922).far, 0);
  let last = 0; for (let k = 1; k <= DIGITS; k++) { const { ticks } = at(2 ** k - 1, 1); assert.ok(ticks > last, `through ${k} digits`); last = ticks; }
  const all = follow(1023, 1, follow(1023, 0).at(-1)).map(reads);
  assert.equal(all[0], 1023); assert.equal(all.at(-1), 1024);
  assert.ok(all.slice(1, -1).some(v => v !== 1023 && v !== 1024), 'on the way it reads a wrong number');
  assert.equal(furthest(1, 1), 1);
});

test('at a lower voltage it takes as much longer as the one clock says', () => {
  for (const supply of [V_LOW, 0.6, 0.8, V_TOP]) assert.ok(Math.abs(runEngine(adder, { supply }).values.longer * runEngine(clock, { supply }).values.pace - 1) < 1e-9);
  assert.equal(runEngine(adder).values.longer, 1);
});

const make = () => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }; return createAdder(stage, createBoxes(stage)); };
const STEP = { level: 2, pace: 1, dt: 1 / 60, still: false, held: false, wide: 900, deep: 1, heat: 0 };
const said = a => a.telling().text, numbers = a => a.labels().map(l => l.text).join(' ');

test('by itself it does one sum after another, and once a hand has set a digit nothing in it moves by itself', () => {
  const a = make(), sums = new Set();
  for (let i = 0; i < 60 * 60; i++) { a.update(STEP); if (a.telling().on) sums.add(said(a)); }
  for (const [x, y] of WAYS) assert.ok([...sums].some(s => s.includes((x + y).toLocaleString('en-US'))), `${x} + ${y}`);
  a.show(1000, 0, 100);
  a.flip(1, 0);
  for (let i = 0; i < 600; i++) a.update(STEP);
  const rest = numbers(a);
  assert.match(rest, /1,000.*1.*1,001/);
  for (let i = 0; i < 60 * 30; i++) { a.update(STEP); assert.equal(numbers(a), rest); }
  a.flip(1, 0);
  for (let i = 0; i < 600; i++) a.update(STEP);
  assert.match(numbers(a), /one number: 1,000.*the other: 0.*the answer: 1,000/, 'a second click takes it back');
});

test('a slower clock slows the carry in the picture just as much; and with less motion the answer is there at once', () => {
  const time = pace => { const a = make(); a.show(MOST, 1, 0); let n = 0; while (!a.telling().on && n < 1e5) { a.update({ ...STEP, pace }); n++; } return n; };
  const fast = time(1), slow = time(0.25);
  assert.ok(Math.abs(slow / fast - 4) < 0.1, `${slow} against ${fast}`);
  assert.ok(fast / 60 > 3 && fast / 60 < 8, 'the longest carry takes a few seconds: it can be followed');
  const a = make(); a.update({ ...STEP, still: true }); a.update({ ...STEP, still: true }); assert.ok(a.telling().on);
});

test('it stands at the Block, and on every page all of it stands clear of the words', () => {
  assert.equal(find('blocks/larger').at.zoom, find('blocks/real').at.zoom, 'it comes out of the city, where that is looked at');
  for (const [W, room] of [[1440, [255, 172, 1270, 595]], [1280, [255, 172, 1110, 410]], [1100, [255, 172, 930, 470]], [390, [36, 142, 372, 410]]]) {
    const v = view(room, { most: W * (W < 900 ? 1 : 0.635), least: 0, middle: W / 2, unit: 800 }), high = v.wide * v.deep * 0.304;
    assert.ok(v.at[0] - v.wide / 2 >= room[0] - 1 && v.at[0] + v.wide / 2 <= room[2] + 1 && high <= room[3] - room[1] + 1, `${W}: ${v.wide.toFixed(0)} by ${high.toFixed(0)}`);
    assert.ok(v.wide > 0.5 * W, `${W}: only ${v.wide.toFixed(0)} wide`);
  }
});

test('on a phone every digit is as wide as a finger, and the one under it is the one that flips; beside its page it stands in the middle', () => {
  const a = make(), room = [36, 142, 372, 410], v = view(room, { most: 390, least: 0, middle: 195, unit: 800 }), px = v.span / 800;
  for (let i = 0; i < 9; i++) a.update({ ...STEP, wide: v.wide, deep: v.deep });
  a.show(1023, 1, 100); assert.match(said(a), /^255 \+ 1 = 256 · the carry ran through 8 digits/, 'and a carry can still run through all of them');
  a.show(0, 0, 100); let last = null;
  const at = (x, z) => a.pick([x, 1e9, z], [0, -1, 0], {})?.act?.digit, one = a.spots().find(s => s.id === 'digit').at, seen = new Map();
  for (let x = -200; x < 200; x++) { const d = at(v.center[0] + x * px, one[2]); if (d) { seen.set(d[1], (seen.get(d[1]) ?? 0) + 1); assert.ok(last === null || d[1] <= last); last = d[1]; } }
  assert.equal(seen.size, 8); for (const [i, n] of seen) assert.ok(n >= 26, `digit ${i}: ${n} px`);
  for (const [W, plate] of [[1440, [55, 90, 509, 850]], [1280, [55, 90, 435, 690]]]) { const v = view(plate, { most: W * 0.635, least: 0, middle: W / 2, unit: 800 }); assert.ok(Math.abs(v.at[0] - (plate[0] + plate[2] + 148) / 2) < 1 && v.wide > 500, `${W}: ${v.at[0]}`); }
  view([255, 172, 1270, 595], { most: 914, least: 0, middle: 720, unit: 800 });
});
