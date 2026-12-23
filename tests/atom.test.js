/* The atoms: a real silicon crystal, at its sourced measure, standing where the switch's middle sheet is. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crystal, view, CELL, BOND, R, BARE } from '../places/atom/index.js';
import { figure } from '../engines/data/facts.js';
import { sizesAt } from '../places/switch/layout.js';
import { PLACES, DIVE } from '../lab/atlas.js';
import { DIALS } from '../kit/dials.js';
import { wordsAt } from '../words/index.js';

test('every atom stands where a silicon crystal has it: each to four others, at one distance, never nearer', () => {
  assert.equal(CELL, figure('silicon-crystal', 'cell').value);
  assert.ok(Math.abs(BOND - 0.2352) < 1e-3 && R === BOND / 2);
  const all = crystal(), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  assert.ok(all.length > 400 && all.length < 2600, `${all.length} atoms`);
  const S = sizesAt(0), top = S.sheetY[1] + S.sheetThick;
  for (const p of all) { assert.ok(p[1] <= top && p[1] > S.sheetY[1], 'inside the middle sheet'); assert.ok(p[2] <= 0 && p[2] > -BARE - 2 * R, 'behind the cut'); }
  for (const p of all.filter((_, i) => i % 7 === 0)) {
    const d = all.filter(q => q !== p).map(q => near(p, q)), beside = d.filter(v => v < BOND * 1.01).length;
    assert.ok(Math.min(...d) > BOND * 0.99, 'no two share a place');
    assert.ok(beside <= 4);
    if (Math.abs(p[0]) < 3 && top - p[1] > 0.4 && top - p[1] < 2.6 && p[2] < -0.4 && p[2] > -1.2) assert.equal(beside, 4, 'four others');
  }
  assert.equal(Math.round(S.sheetThick / CELL), 9, 'as many cells as the page says');
});

test('it is the end of the way down, past the switch', () => {
  assert.equal(DIVE.at(-1).id, 'atom');
  assert.equal(DIALS.zoom.max, PLACES.find(p => p.id === 'atom').zoom);
  assert.ok(view.span < CELL * 6 && view.span > CELL * 3, 'a few cells fill the picture, and no field of them');
  assert.match(wordsAt('atom/real').guess, /guest/);
});
