/* A line through the chips of some years: only what came later can say that it was right. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import moore from '../questions/moore.js';
import { runEngine } from '../engines/contract.js';
import foresee, { FIRST, LAST, WANTED } from '../engines/foresee.js';

test('past the last chip any line is the visitor\'s own, and wins nothing: nobody can judge it', () => {
  for (const which of [0, 1]) for (const from of [1975, 1989, 2005]) for (const bend of [null, 0, 0.5, 2]) { const o = moore.run({ now: LAST, from, which, bend }); assert.ok(o.yours && !o.passes); }
  assert.ok(moore.run({ now: 1996, from: 1992, which: 0, bend: null }).passes, 'one that was right for twenty years does');
});

const drawn = (which, year, slope, far, seen = year) => moore.run({ which, now: far, far, line: { year, slope, far: seen }, old: [] }), ups = Array.from({ length: 101 }, (_, k) => k / 100);
test('the second time a line is judged only by the years that have come, and it does not matter when they do', () => {
  for (const which of [0, 1]) for (const slope of [0, 0.35, 0.5, 0.9]) {
    const all = drawn(which, 1982, slope, LAST); let was = 0;
    for (let far = 1982; far < 2021; far++) { const o = drawn(which, 1982, slope, far); assert.ok(o.values.held <= far - 1982 && o.values.held >= was && o.values.held <= all.values.held); assert.ok(!o.passes || far >= 1982 + WANTED); assert.ok(!o.parts || o.parts.year <= far, 'what is not there yet is not told'); was = o.values.held; }
  }
  assert.ok(drawn(1, LAST, 0.5, LAST).yours && !drawn(1, LAST, 0.5, LAST).passes); assert.equal(drawn(0, 1982, 0.5, LAST, 1990).after, 8);
});

test('the second time too: from any year there is a line that is right for twenty years, the one it opens with never is, and few are', () => {
  for (const which of [0, 1]) for (let year = 1980; year <= 2001; year++) {
    const right = ups.filter(s => drawn(which, year, s, LAST).passes);
    assert.ok(right.length && right.length <= 20 && !right.includes(0), `${which}, ${year}: ${right.length} of ${ups.length}`);
  }
  /* and it leaves from where the best line stands that year */
  const best = runEngine(foresee, { now: 1995, from: FIRST, which: 1 }); assert.ok(Math.abs(drawn(1, 1995, 0.2, LAST).at(1995) / best.at(1995) - 1) < 1e-9);
});

test('before a line is drawn, and before the years come, nothing is said to be right or wrong', () => {
  const says = (line, far) => moore.read(moore.run({ which: 0, now: far, far, line, old: [] }), k => k, { which: 0, far, line }).reads.map(r => r[1]);
  assert.deepEqual(says({ year: 1980, slope: 0, far: 1980 }, 1980), ['stands', 'seen']);
  assert.deepEqual(says({ year: 1980, slope: 0.5, far: 1980, drawn: true }, 1980), ['stands', 'doubles']);
  assert.deepEqual(says({ year: 1980, slope: 0.5, far: 1980, drawn: true }, 1990), ['held', 'doubles']);
});
