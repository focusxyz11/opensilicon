/* A line through the chips of some years: only what came later can say that it was right. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import moore from '../questions/moore.js';
import { LAST } from '../engines/foresee.js';

test('past the last chip any line is the visitor\'s own, and wins nothing: nobody can judge it', () => {
  for (const which of [0, 1]) for (const from of [1975, 1989, 2005]) for (const bend of [null, 0, 0.5, 2]) { const o = moore.run({ now: LAST, from, which, bend }); assert.ok(o.yours && !o.passes); }
  assert.ok(moore.run({ now: 1996, from: 1992, which: 0, bend: null }).passes, 'one that was right for twenty years does');
});
