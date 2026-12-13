import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEVELS, LEVEL_IDS, weightsAt, levelIndex } from '../kit/levels.js';
import { STYLES, styleAt, blend } from '../kit/styles.js';
import { createDials, DIALS } from '../kit/dials.js';
import { checkEngine, runEngine } from '../engines/contract.js';
import swing, { swingLimit } from '../engines/swing.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const shape = o => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o);

test('every level has one style set, and every set has the same fields', () => {
  assert.deepEqual(Object.keys(STYLES), LEVEL_IDS, 'one style set per level, in the levels\' order');
  const first = shape(STYLES[LEVEL_IDS[0]]);
  for (const id of LEVEL_IDS) assert.deepEqual(shape(STYLES[id]), first, `${id}'s style set has different fields`);
});

test('the style at a whole level is that level\'s set; between levels it is a blend', () => {
  LEVELS.forEach((l, i) => assert.deepEqual(styleAt(i), STYLES[l.id]));
  assert.equal(blend('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(blend(0, 10, 0.25), 2.5);
  const mid = styleAt(0.5);
  assert.notEqual(mid.sky, STYLES.real.sky);
  assert.notEqual(mid.sky, STYLES.cutaway.sky);
});

test('level weights always add up to one', () => {
  for (const v of [0, 0.3, 1, 1.5, 2.99, 3, -1, 9]) {
    const sum = Object.values(weightsAt(v)).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, `weights at ${v} add to ${sum}`);
  }
  assert.equal(weightsAt(1.25).cutaway, 0.75);
  assert.throws(() => levelIndex('principle'));
});

test('a dial eases to its target and never jumps', () => {
  const d = createDials();
  d.set('cut', 1);
  let last = 0;
  for (let i = 0; i < 300; i++) {
    d.tick(1 / 60);
    const v = d.value('cut');
    assert.ok(v >= last && v - last < 0.05, `cut moved ${v - last} in one frame`);
    last = v;
  }
  assert.equal(d.value('cut'), 1, 'it gets there');
  assert.ok(d.settled());
});

test('a dial stays in its range, and reduced motion lands at once', () => {
  const d = createDials();
  d.set('level', 99);
  assert.equal(d.target('level'), DIALS.level.max);
  d.set('zoom', 0.7);
  d.tick(1 / 60, { still: true });
  assert.equal(d.value('zoom'), 0.7);
  assert.throws(() => d.set('teleport', 1));
});

test('every engine keeps the contract', async () => {
  for (const file of readdirSync(join(root, 'engines')).filter(f => f.endsWith('.js') && f !== 'contract.js')) {
    const mod = await import(`../engines/${file}`);
    assert.deepEqual(checkEngine(mod.default, file.replace(/\.js$/, '')), [], `engines/${file}`);
  }
});

test('the switch turns on no steeper than 59.5 mV per tenfold at room temperature', () => {
  const out = runEngine(swing);
  assert.ok(Math.abs(out.values.swing - 59.53) < 0.01, `got ${out.values.swing}`);
  assert.ok(Math.abs(swingLimit(77) - 15.28) < 0.01, 'colder is steeper');
  assert.throws(() => runEngine(swing, { temperature: 1000 }), RangeError);
});
