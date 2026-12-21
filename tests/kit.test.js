/* The kit: the levels, the dials that ease, and one style per level that every place uses. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, LEVEL_IDS, weightsAt } from '../kit/levels.js';
import { word } from '../words/index.js';
import { createDials } from '../kit/dials.js';
import { STYLES, MATERIALS, styleAt, hexToRgb, rgbToHex, FLOWS } from '../kit/styles.js';

test('four levels, from the real look to the idea, each with the one question it answers', () => {
  assert.deepEqual(LEVELS.map(l => word(`lab.levels.${l.id}.name`)), ['Real', 'Cutaway', 'Larger than life', 'Idea']);
  for (const l of LEVELS) assert.match(word(`lab.levels.${l.id}.question`), /\?$/);
  assert.deepEqual(weightsAt(1.25), { real: 0, cutaway: 0.75, larger: 0.25, idea: 0 });
});

test('a dial eases toward its target and never jumps past it', () => {
  const d = createDials();
  d.set('level', 2);
  let before = d.value('level');
  for (let i = 0; i < 600; i++) { d.tick(1 / 60); assert.ok(d.value('level') >= before && d.value('level') <= 2); before = d.value('level'); }
  assert.equal(d.value('level'), 2); assert.ok(d.settled());
  d.set('level', 99); assert.equal(d.target('level'), LEVELS.length - 1, 'a target stays in range');
  d.set('supply', 1.05); d.tick(1, { still: true }); assert.equal(d.value('supply'), 1.05, 'reduced motion lands at once');
  assert.throws(() => d.set('nothing', 1), RangeError);
});

test('every level styles every material, so a place can never bring its own look', () => {
  assert.deepEqual(Object.keys(STYLES), LEVEL_IDS);
  for (const id of LEVEL_IDS) {
    assert.deepEqual(Object.keys(STYLES[id].materials).sort(), [...MATERIALS].sort(), id);
    for (const m of MATERIALS) assert.match(STYLES[id].materials[m].color, /^#[0-9a-f]{6}$/);
  }
  /* Larger than life is about what moves: the parts go pale, nearer one another than at Cutaway, and only the gate, which pushes, keeps its colour */
  const spread = id => { const c = MATERIALS.filter(m => m !== 'gate').map(m => hexToRgb(STYLES[id].materials[m].color)); return Math.max(...[0, 1, 2].map(k => Math.max(...c.map(v => v[k])) - Math.min(...c.map(v => v[k])))); };
  assert.ok(spread('larger') < spread('cutaway') * 0.4, 'what stands still goes pale');
  assert.equal(STYLES.larger.materials.gate.color, STYLES.cutaway.materials.gate.color);
  assert.equal(new Set(MATERIALS.map(m => STYLES.cutaway.materials[m].color)).size, MATERIALS.length, 'one colour for each material at Cutaway');
  assert.equal(new Set(MATERIALS.map(m => STYLES.idea.materials[m].color)).size, 1, 'Idea is paper-white');
  assert.equal(STYLES.idea.shadow, 0, 'no cast shadow at Idea');
  assert.match(FLOWS.electron, /^#[0-9a-f]{6}$/);
});

test('a style between two levels is between their styles', () => {
  const half = styleAt(weightsAt(0.5)), real = styleAt(weightsAt(0)), cut = styleAt(weightsAt(1));
  for (const m of MATERIALS) half.materials[m].color.forEach((v, i) => assert.ok(Math.abs(v - (real.materials[m].color[i] + cut.materials[m].color[i]) / 2) < 1e-9));
  assert.equal(rgbToHex(styleAt(weightsAt(1)).materials.gate.color), STYLES.cutaway.materials.gate.color);
  assert.deepEqual(hexToRgb('#ff0000'), [1, 0, 0]);
});
