/* Whoever leaves a question by a way out of its picture, and comes Back, finds it as it was (kit/hands.js): the same dial, and
   every value that was set. And a question that is opened anew begins at its own beginning. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../lab/atlas.js';
import { leaveAsItIs, wasLeft } from '../kit/hands.js';

test('every question that is left and found again is as it was', async () => {
  for (const { id } of QUESTIONS) {
    const card = (await import(`../questions/${id}.js`)).default, seen = at => structuredClone(card.input(...at)), first = [...card.start], fresh = seen(first);
    for (const at of [[0.83, 0.21], [0.12, 0.9]]) {
      const set = seen(at);
      leaveAsItIs(id); assert.ok(wasLeft(id), id);
      const [u, v = 0.5] = card.start;   // as kit/question.js takes it
      assert.deepEqual([u, v], at, `${id}: the dial`); assert.deepEqual(seen([u, v]), set, `${id}: what was set`);
    }
    assert.ok(!wasLeft(id), id); assert.deepEqual([...card.start], first, `${id}: opened anew`); assert.deepEqual(seen(first), fresh, id);
  }
});
