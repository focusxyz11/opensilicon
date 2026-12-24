/* The questions whose pictures have more than one thing to hold: geometry and efficiency. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import sheet, { cutsOf } from '../engines/sheet.js';
import rebound from '../engines/rebound.js';

const run = (e, i) => runEngine(e, i), ok = (e, i) => assert.ok(run(e, i).passes, `${e.id} ${JSON.stringify(i)}`), no = (e, i) => assert.ok(!run(e, i).passes, `${e.id} ${JSON.stringify(i)}`);

test('a sheet of parts: a flat one is not enough however wide, and layers with channels are, in more than one way', () => {
  for (const uneven of [0, 1]) {
    for (let spacing = 0.6; spacing <= 1.12; spacing += 0.04) no(sheet, { spacing, uneven });
    no(sheet, { spacing: 0.8, sheets: 3, uneven });
    ok(sheet, { spacing: 0.75, sheets: 2, one: -6, two: 0, three: 6, uneven });
    ok(sheet, { spacing: 0.85, sheets: 3, one: -4, two: 4, uneven });
  }
  /* wider is cooler and farther; a channel cools, and is in the way; one that lies beside the sheet does nothing */
  const v = i => run(sheet, i).values, a = v({ spacing: 0.7 }), b = v({ spacing: 1 }), c = v({ spacing: 0.7, one: 0 }), d = v({ spacing: 0.7, one: 20 });
  assert.ok(b.trip > a.trip && b.heat < a.heat && c.trip > a.trip && c.heat < a.heat);
  assert.deepEqual(d, a);
  assert.ok(Math.abs(v({ spacing: Math.SQRT1_2 }).heat - 2) < 0.02, 'a flat, even sheet is as hot as its parts are close');
  assert.equal(cutsOf(10, [-3, 3, 30]).length, 2);
});

test('cheaper answers: less energy in all by a smaller appetite, a limit or a price that is kept, and never by cheapness alone', () => {
  for (const cheaper of [1, 2, 4, 8]) no(rebound, { cheaper, appetite: 1.1 });
  ok(rebound, { cheaper: 4, appetite: 0.8 });
  ok(rebound, { cheaper: 4, appetite: 1.4, limit: 0.9 });
  ok(rebound, { cheaper: 4, appetite: 1.4, passed: 0.5 });
  const v = run(rebound, { cheaper: 4, appetite: 1.4, limit: 0.9 }).values;
  assert.ok(v.away > 0.3 && Math.abs(v.given * 0.25 - v.total) < 1e-9);
  assert.equal(run(rebound, { cheaper: 4, passed: 0 }).values.price, 1);
});
