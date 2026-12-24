/* The switch of memory that adds, cut open: the law of keeping and hurrying, that no way to be has both, and that the picture
   draws what the engine says. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine, checkEngine } from '../engines/contract.js';
import keep, { SKIN, WAY, SKINS, WAYS, feltAt, forgets } from '../engines/keep.js';
import { figure } from '../engines/data/facts.js';
import { slowAt, fast, TRIES } from '../places/keep/index.js';
import { SIZE } from '../places/switch/size.js';
import { keepNumbers } from '../lab/numbers.js';

const at = (skin, way) => runEngine(keep, { skin, way }).values;

test('as it comes from its factory the slow switch is as slow as was reported, and keeps most of its number', () => {
  assert.deepEqual(checkEngine(keep, 'keep'), []);
  const v = at(SKIN, WAY);
  assert.equal(v.longer, figure('memory-recipe', 'slower').value);
  assert.ok(Math.abs(v.left - 90) < 0.1 && v.over === 1, `${v.left}`);
});

test('a shorter way hurries and forgets; a thinner skin holds better too, until electrons go through it', () => {
  let last = at(SKIN, WAYS[1]);
  for (let w = WAYS[1] - 5; w >= WAYS[0]; w -= 5) { const v = at(SKIN, w); assert.ok(v.longer < last.longer && v.left <= last.left, `${w}`); last = v; }
  assert.equal(last.left, 0);
  assert.ok(at(3, WAY).left > at(SKIN, WAY).left && at(3, WAY).longer < at(SKIN, WAY).longer);
  assert.ok(at(2.2, WAY).skinLeak < 5 && at(1.8, WAY).left < 1, 'and between the thinnest skin memory has and the next it is over');
  /* the known rule: about ten times as much through the skin for each 0.2 nm less */
  const step = at(2.6, WAY).skinLeak / at(2.8, WAY).skinLeak; assert.ok(step > 8 && step < 20, step.toFixed(1));
  assert.ok(forgets(2) > forgets(6) && feltAt(2, 40) < feltAt(6, 40), 'under a thinner skin an end is forgotten sooner');
});

test('nobody gets both vessels full, and there is more than one good way to be', () => {
  let best = 0;
  const good = [];
  for (let s = SKINS[0]; s <= SKINS[1]; s += 0.1) for (let w = WAYS[0]; w <= WAYS[1]; w++) { const v = at(Math.min(SKINS[1], s), w), m = Math.min(v.full, v.left); best = Math.max(best, m); if (m > 58) good.push([s, w]); }
  assert.ok(best > 60 && best < 85, best.toFixed(0));
  assert.ok(good.length > 5);
});

test('the two stand at one true scale, no part lies in another, and the ends stay where the vessels stand on them', () => {
  const meets = (a, b) => [0, 2, 4].every(k => a[k] < b[k + 1] - 1e-9 && b[k] < a[k + 1] - 1e-9);
  for (const [s, w] of [[SKIN, WAY], [SKINS[0], WAYS[0]], [SKINS[1], WAYS[1]]]) {
    const all = Object.values(slowAt(s, w)).flat();
    all.forEach((a, i) => { assert.ok(a[0] < a[1] && a[2] < a[3] && a[4] < a[5]); all.slice(i + 1).forEach(b => assert.ok(!meets(a, b), `${a} and ${b}`)); });
    assert.deepEqual(slowAt(s, w).plugs, slowAt(SKIN, WAY).plugs);
    const [q] = slowAt(s, w).skin; assert.ok(Math.abs(q[3] - q[2] - s) < 1e-9 && Math.abs(q[1] - q[0] - w) < 1e-9, 'skin and way are drawn as large as they are');
  }
  const f = fast(); assert.equal(f.filter(([t]) => t === 'sheet').length, SIZE.sheets); f.forEach(([, a], i) => f.slice(i + 1).forEach(([, b]) => assert.ok(!meets(a, b))));
});

test('its words are short at every way to be', () => {
  for (const s of TRIES.skin) for (const w of TRIES.way) for (const v of Object.values(keepNumbers(s, w))) assert.ok(v && v.length < 40 && !/NaN|undefined|[{}]/.test(v), v);
  assert.equal(keepNumbers().keepFull, '33%');
});
