/* The switch's picture: its sizes are sourced, its boxes never overlap (so any flat cut is a clean section), its
   parts never appear or vanish between levels, and its electrons obey the law the Idea level shows. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIZE, BENT, FACT } from '../places/switch/size.js';
import { fact } from '../engines/data/facts.js';
import { layout, sizesAt, cutBox, DEPTH, FIELD, GATES, FAR_GATES } from '../places/switch/layout.js';
import { createElectrons, hillAt, pushAt, HILL_OFF, HILL_ON, CROSS } from '../places/switch/electrons.js';
import { MATERIALS } from '../kit/styles.js';

test('the switch is drawn from sourced figures; whatever is drawn to fit says so', () => {
  for (const [k, v] of Object.entries(SIZE)) assert.ok(Number.isFinite(v) && v > 0, `${k} must be a positive size`);
  const src = readFileSync(new URL('../places/switch/size.js', import.meta.url), 'utf8');
  for (const k of Object.keys(SIZE)) {
    const line = src.split('\n').find(l => l.trim().startsWith(k + ':'));
    const other = line.match(/figure\('([^']+)', '([^']+)'\)/);
    assert.ok(/nm\('/.test(line) ? fact(FACT).figures[k] : other ? fact(other[1]).figures[other[2]] : /drawn/.test(line), `${k} is either a sourced figure or marked drawn`);
  }
  assert.ok(SIZE.gateLength + 2 * SIZE.innerSpacer < SIZE.gatePitch, 'a gate and its spacers fit inside one gate pitch');
  assert.ok(SIZE.sheets * (SIZE.sheetThick + SIZE.sheetGap) < SIZE.stack, 'the sheets fit inside the stack');
  for (const k of Object.keys(BENT)) assert.ok(BENT[k] > SIZE[k], `Larger than life only makes ${k} larger`);
  assert.match(fact(FACT).verified, /^\d{4}-\d{2}-\d{2}$/, 'a fact says when it was checked');
});

test('a place names materials, never colours', () => {
  const src = readFileSync(new URL('../places/switch/layout.js', import.meta.url), 'utf8');
  assert.equal(/#[0-9a-f]{6}/i.test(src), false, 'no colour in the layout');
  assert.ok(Object.keys(layout(0).parts).every(m => MATERIALS.includes(m)));
});

const overlap = (a, b) => a[0] < b[1] - 1e-9 && b[0] < a[1] - 1e-9 && a[2] < b[3] - 1e-9 && b[2] < a[3] - 1e-9 && a[4] < b[5] - 1e-9 && b[4] < a[5] - 1e-9;

test('no two boxes overlap, at true size and bent, so a flat cut shows a clean section', () => {
  for (const bend of [0, 0.5, 1]) {
    const L = layout(bend);
    const all = [L.parts, L.far].flatMap(set => Object.entries(set).flatMap(([m, list]) => list.map(b => ({ m, b }))));
    for (const { b } of all) assert.ok(b[0] < b[1] && b[2] < b[3] && b[4] < b[5], 'every box has a size');
    /* the middle switch and its neighbours either side: every pair */
    const near = all.filter(({ b }) => b[0] < 60 && b[1] > -60 && b[4] < 30 && b[5] > -30);
    /* and where the switches drawn in full meet the field beyond */
    near.push(...all.filter(e => !near.includes(e) && e.b[0] < 290 && e.b[1] > 190 && e.b[4] < 190 && e.b[5] > 60));
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
      assert.equal(overlap(near[i].b, near[j].b), false, `${near[i].m} [${near[i].b}] overlaps ${near[j].m} [${near[j].b}] at bend ${bend}`);
    }
  }
});

test('no part appears or vanishes between true size and Larger than life', () => {
  const count = bend => [layout(bend).parts, layout(bend).far].map(set => Object.values(set).map(l => l.length).join()).join();
  assert.equal(count(0), count(0.37)); assert.equal(count(0), count(1));
  assert.deepEqual(sizesAt(0).sheetY, [10, 25, 40]);
  assert.ok(sizesAt(1).oxide > sizesAt(0).oxide);
});

test('the neighbours go on past the picture: the field reaches far beyond the switches drawn in full', () => {
  const { parts, far } = layout(0);
  assert.ok(FAR_GATES > GATES.at(-1) * 4 && FIELD > 1000);
  assert.ok(far.doped.length > parts.doped.length * 20, 'far more switches in the field than in the middle');
  assert.equal(far.sheet.length + far.oxide.length, 0, 'the field is drawn from outside only');
  assert.ok(DEPTH <= FIELD);
});

test('a cut removes what is in front of it and trims what it passes through', () => {
  assert.equal(cutBox([0, 1, 0, 1, 5, 9], 5), null);
  assert.deepEqual(cutBox([0, 1, 0, 1, -5, 9], 0), [0, 1, 0, 1, -5, 0]);
  assert.deepEqual(cutBox([0, 1, 0, 1, -9, -5], 0), [0, 1, 0, 1, -9, -5]);
  const cut = Object.values(layout(0).parts).flat().map(b => cutBox(b, 0)).filter(Boolean);
  assert.ok(cut.every(b => b[5] <= 0) && cut.some(b => b[5] === 0) && cut.every(b => b[4] >= -FIELD));
});

test('the electrons obey the law: many cross a low hill, almost none a high one', () => {
  const geo = { reach: 11, span: 22, lanes: 3 };
  const crossed = hill => { const e = createElectrons({ geo, seed: 3 }); for (let i = 0; i < 1200; i++) e.step(1 / 60, hill); return e.crossed(); };
  const on = crossed(hillAt(1, 1)), weak = crossed(hillAt(1, pushAt(1.05, 0.598))), off = crossed(hillAt(0, 1));
  assert.ok(on > 100, `a gate fully on lets a stream across (${on})`);
  assert.ok(weak < on / 3, `at 1.05 V far fewer cross (${weak} against ${on})`);
  assert.ok(off <= 3, `with the gate off almost none do (${off})`);
  for (const push of [0.6, 0.4, 0.2]) assert.ok(Math.abs(crossed(hillAt(1, push)) / on - push) < 0.1, `at a push of ${push} about that share gets across`);
  assert.equal(hillAt(0, 1), HILL_OFF); assert.ok(Math.abs(hillAt(1, 1) - HILL_ON) < 1e-9);
  assert.equal(pushAt(1.8, 0.598), 1); assert.equal(pushAt(0.5, 0.598), 0);
});

test('an electron is never lost: the same ones leave the drain and come back to the source', () => {
  const e = createElectrons({ geo: { reach: 11, span: 22, lanes: 3 }, count: 40, seed: 5 });
  for (let i = 0; i < 3000; i++) e.step(1 / 60, 0.2);
  assert.equal(e.list.length, 40);
  assert.ok(e.list.every(p => Number.isFinite(p.x) && Number.isFinite(p.e) && p.e >= 0));
  assert.ok(e.list.filter(p => p.state === CROSS).length <= 9, 'only so many fit in the channel at once');
});
