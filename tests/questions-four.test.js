import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEngine } from '../engines/contract.js';
import foresee, { LAST } from '../engines/foresee.js';
import moore from '../questions/moore.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';

test('a prophet: right for twenty years early or late, about the count and about the clock, and judged by no one past the last chip', () => {
  const f = i => runEngine(foresee, i);
  for (const i of [{ now: 1995, from: 1987 }, { now: 2003, from: 1987, which: 1 }]) assert.ok(!f(i).passes, 'met before it is touched');
  const early = f({ now: 1981, from: 1971 }), late = f({ now: 1997, from: 1992 }), clock = f({ now: 1993, from: 1971, which: 1 });
  for (const o of [early, late, clock]) assert.ok(o.passes, o.verdict);
  assert.ok(early.values.seen < late.values.seen && early.values.held > late.values.held, 'who stands early sees far, from a few chips');
  /* the clock's line breaks: whoever stood in 2004 with a long look back was wrong within a few years, and about the count was not */
  assert.ok(f({ now: 2004, from: 1985, which: 1 }).values.held < 6 && f({ now: 2004, from: 1985 }).values.held > 16);
  const yours = moore.run({ now: LAST, from: 2000, which: 0, bend: 0.5 });
  assert.ok(yours.yours && !yours.passes && Math.abs(yours.to(LAST + 2) / yours.to(LAST) - 2) < 1e-9);
  for (const to of ['chip/real.chip', 'chip/stack~adds.banks']) { const [at, id] = to.split('.'); assert.ok(has(at) && thingsAt(find(at).address).includes(id), to); }
});
