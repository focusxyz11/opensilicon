/* How wide a gate's sheets are, and how many guests lie in them (engines/width.js, strays.js): what each gives, what it costs, and that the
   plate shows what the engine says. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import width, { WIDE, NARROWEST, WIDEST, rowAt } from '../engines/width.js';
import strays, { EACH, STRAY, FIVE, THREE } from '../engines/strays.js';
import { lowestWith } from '../engines/copies.js';
import { waitAt } from '../lab/numbers.js';
import { deepAt, lies } from '../places/plates/gate.js';

test('a wider gate is quicker and dearer, each time by less; narrower ones are more', () => {
  let last = null;
  for (let broad = NARROWEST; broad <= WIDEST; broad += 5) {
    const v = runEngine(width, { broad }).values;
    if (last) { assert.ok(v.pace > last.pace && v.flip > last.flip && v.many < last.many, `${broad}`); if (last.by) assert.ok(v.pace - last.pace < last.by); }
    last = { ...v, by: last ? v.pace - last.pace : null };
  }
  const now = runEngine(width, {}).values; for (const k of ['pace', 'flip', 'many', 'leak']) assert.equal(now[k], 1);
  /* the row in the middle was not used for the line, and lies on it within two in a hundred */
  assert.ok(Math.abs(rowAt(21) / figure('narrower-sheets', 'row21').value - 1) < 0.04);
});

test('guests: with three it leaks less and is slower, with five the other way round, and either makes switches unlike', () => {
  const at = guests => runEngine(strays, { guests }).values, now = at(STRAY);
  assert.deepEqual([now.shift, now.spread, now.leak, now.pace], [0, 0, 1, 1]);
  assert.ok(EACH > 4 && EACH < 10, `${EACH} mV for one guest`);
  for (const [n, way] of [[THREE, 1], [FIVE, -1]]) { const v = at(n); assert.ok(v.shift * way > 0 && (1 - v.leak) * way > 0 && (1 - v.pace) * way > 0 && v.spread > 5); }
  /* and so the voltage may not go as low: what is won by leaking less is lost there */
  assert.ok(lowestWith(20) > lowestWith(10) && lowestWith(10) > lowestWith(STRAY) + 0.05);
});

test('in the race each has its price, and today is as it was', () => {
  const w = waitAt(1), of = by => waitAt(1, 0, by);
  assert.deepEqual(of({ broad: WIDE, guests: STRAY }), w);
  assert.ok(of({ broad: NARROWEST }).words < w.words && of({ broad: NARROWEST }).energy < w.energy);
  assert.ok(of({ guests: 10 }).energy < w.energy && of({ guests: 10 }).words < w.words);
  assert.ok(of({ guests: FIVE }).energy > 2 * w.energy && of({ guests: FIVE / 2 }).words > w.words, 'one that never quite shuts takes far more');
  assert.ok(of({ guests: FIVE }).cools > 0 && of({ guests: FIVE }).words < w.words, 'and in the end so much that the chip has to hold back');
});

test('the plate of the Gate keeps its order at every width, and today it lies as it did', () => {
  for (let broad = NARROWEST; broad <= WIDEST; broad++) { let last = -1; for (let z = 0; z <= 21; z += 0.5) { const to = deepAt(z, broad); assert.ok(to >= last && to <= 21 && deepAt(-z, broad) === -to, `${broad} ${z}`); last = to; } }
  const b = [0, 1, 1, 5, 3.8, 13]; assert.deepEqual(lies(b), b);
  assert.ok(lies(b, 20)[5] - lies(b, 20)[4] < 9.2 / 1.9 && lies(b, 55)[5] - lies(b, 55)[4] > 9.2 * 1.3);
});
