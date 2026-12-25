/* The switch of memory that adds, cut open: the law of keeping and hurrying, that no way to be has both, and that the picture
   draws what the engine says. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine, checkEngine } from '../engines/contract.js';
import keep, { SKIN, WAY, SKINS, WAYS, RAISED, YEARS, feltAt, forgets, lastsAt } from '../engines/keep.js';
import { figure } from '../engines/data/facts.js';
import { slowAt, fast, TRIES } from '../places/keep/index.js';
import { SIZE } from '../places/switch/size.js';
import { keepNumbers, waitAt } from '../lab/numbers.js';
import hurry from '../engines/hurry.js';

const at = (skin, way) => runEngine(keep, { skin, way }).values;

test('as it comes from its factory the slow switch is as slow as was reported, and keeps most of its number', () => {
  assert.deepEqual(checkEngine(keep, 'keep'), []);
  const v = at(SKIN, WAY);
  assert.equal(v.longer, figure('memory-recipe', 'slower').value);
  assert.ok(Math.abs(v.left - 90) < 0.1 && v.over === 1, `${v.left}`);
});

test('a shorter way hurries and forgets', () => {
  let last = at(SKIN, WAYS[1]);
  for (let w = WAYS[1] - 5; w >= WAYS[0]; w -= 5) { const v = at(SKIN, w); assert.ok(v.longer < last.longer && v.left <= last.left, `${w}`); last = v; }
  assert.equal(last.left, 0);
  assert.ok(forgets(2) > forgets(6) && feltAt(2, 40) < feltAt(6, 40), 'under a thinner skin an end is forgotten sooner');
});

test('a thinner skin gains a little, and gives way: the raised voltage at a store is what the thick one is for', () => {
  const f = (id, k) => figure(id, k).value, stands = skin => runEngine(keep, { skin }).passes;
  assert.ok(Math.abs(lastsAt(f('glass-gives-way', 'needs')) - YEARS) < 1e-9 && RAISED === f('glass-gives-way', 'volts'), 'at the voltage that was studied it lasts as long as was asked');
  assert.ok(stands(SKIN) && lastsAt(SKIN) > 1000 && stands(f('memory-skins', 'thick')) && !stands(f('memory-skins', 'thin')), 'the thick skin that memory has stands it, and the thin one does not');
  /* ten times sooner for each MV/cm: from 5 to 6 MV/cm */
  assert.ok(Math.abs(lastsAt(RAISED * 2) / lastsAt(RAISED * 10 / 6) - 10) < 1e-6);
  assert.ok(at(3.5, WAY).left >= at(SKIN, WAY).left && at(3.5, WAY).left - at(SKIN, WAY).left < 10 && at(3.5, WAY).longer < at(SKIN, WAY).longer);
  for (const s of [1.5, 2.2, 3, 3.3]) assert.equal(at(s, WAYS[1]).left, 0, `${s} nm gives way, however long the way`);
  /* the known rule: about ten times as much through the skin for each 0.2 nm less */
  const step = at(2.6, WAY).skinLeak / at(2.8, WAY).skinLeak; assert.ok(step > 8 && step < 20, step.toFixed(1));
});

test('nobody gets both vessels full, and there is more than one good way to be', () => {
  let best = 0;
  const good = [];
  for (let s = SKINS[0]; s <= SKINS[1]; s += 0.1) for (let w = WAYS[0]; w <= WAYS[1]; w++) { const v = at(Math.min(SKINS[1], s), w), m = Math.min(v.full, v.left); best = Math.max(best, m); if (m > 45) good.push([s, w]); }
  assert.ok(best > 45 && best < 65, best.toFixed(0));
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
  assert.equal(keepNumbers().slower, String(figure('memory-recipe', 'slower').value), 'and untouched the line under the title says what its layer says');
  assert.match(keepNumbers(2.2).skinLasts, /hours$/);
});

test('what is done to the switch is done to the machine: quicker switches help a little, and one that forgets writes nothing', () => {
  assert.deepEqual(checkEngine(hurry, 'hurry'), []);
  assert.equal(runEngine(hurry, {}).values.takes, 1);
  const all = change => waitAt(64, 1, change), was = all({}).all, ways = Array.from({ length: WAYS[1] - WAYS[0] + 1 }, (_, i) => WAYS[0] + i), at_ = glass => ways.map(reach => all({ glass, reach })), best = l => l.filter(w => !w.none).reduce((a, b) => (b.all > a.all ? b : a)).all;
  /* the factory's own way is about as good as any under its skin: longer is slower, shorter soon has to write back all the time */
  assert.ok(best(at_(SKIN)) < was * 1.02);
  assert.ok(all({ reach: WAYS[1] }).all < was * 0.9 && all({ reach: 43 }).all < was && all({ reach: WAYS[0] }).none && all({ reach: WAYS[0] }).limit === 'forgets');
  /* a thinner skin does gain, but never twice as much, for a row has to be opened all the same; and one too thin holds nothing */
  assert.ok(best(at_(3.5)) > was * 1.1 && best(at_(3.5)) < was * 1.3);
  assert.deepEqual([all({ glass: 2.2 }).limit, all({ glass: 2.2 }).none], ['gives', true]);
  /* a store that keeps longer is written back less often, and by no more than all of that can it gain */
  assert.ok(runEngine(hurry, { reach: WAYS[1] }).values.back < 1);
});
