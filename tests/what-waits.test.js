/* What waits where numbers flow, drawn on the plates of one chip: words come by, never two in one place, and with fewer answers the pauses
   are longer, as the engine says (places/plates/flows-chip.js). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWords } from '../places/plates/flows-chip.js';
import { flowsAt, roomFor, takenOf, STAGES } from '../engines/flows.js';

const lanes = { lanes: 4, each: 4, apart: 3, all: 9, late: k => 0.9 * k, pause: 18 };
/* how many numbers are there on average, in a long look at it, and the share of the time that there is any */
const share = set => { const w = createWords(lanes); let n = 0, any = 0; for (let i = 0; i < 40000; i++) { w.tick(i / 30, 0.6, set); n += w.at.filter(s => s !== null).length; any += w.on(0, 9); } return [n / 40000, any / 40000]; };

test('one is there when one comes, and it goes on by itself', () => {
  const w = createWords(lanes); w.tick(0, 0.6, {});
  assert.ok(w.at.some(s => s !== null));
  for (let i = 1, was = [...w.at]; i < 3000; i++, was = [...w.at]) { w.tick(i / 30, 0.6, {}); w.at.forEach((s, k) => assert.ok(s === null || (s >= 0 && s <= 9 && (was[k] === null ? s < 0.2 : s >= was[k] || s < 0.2)), 'none jumps')); }
});

test('the more answers, the less it rests, and never more than find room', () => {
  const by = [1, 2, 5].map(answers => share({ chips: 300, answers })), full = share({ chips: 360, answers: 55 });
  assert.ok([...by, full].every(([n], i, all) => !i || n > all[i - 1][0] * 1.1), `${by} ${full}`);
  assert.ok(by[0][1] < 0.8 && full[1] > 0.95 && full[0] > 2.5 * by[0][0]);
  assert.deepEqual(share({ chips: 300, answers: 40 }), by[2], 'more than five find no room on 300 chips');
  assert.ok(1 - flowsAt({ answers: 1, chips: 300 }).idle / 100 <= 1 / STAGES + 1e-9, 'really it is a sixtieth');
});

test('in one lane none runs into the next, also while a hand asks for more', () => {
  const w = createWords(lanes);
  for (let i = 0; i < 6000; i++) {
    w.tick(i / 30, 0.6, { chips: 360, answers: 1 + Math.floor(i / 60) % 55 });
    for (let k = 0; k < 4; k++) { const s = w.at.filter((s, j) => s !== null && j % 4 === k).sort((a, b) => a - b); s.forEach((v, j) => assert.ok(!j || v - s[j - 1] > 2.9, `${s}`)); }
  }
});

test('whoever asks for more sees it at once, and the memory drawn as taken is what the engine says', () => {
  const w = createWords(lanes); let t = 0;
  const go = (s, set) => { for (const to = t + s; t < to; t += 1 / 30) w.tick(t, 0.6, set); };
  go(60, { answers: 1 }); while (w.at.some(s => s !== null)) go(0.1, { answers: 1 });
  go(1.5, { answers: 5 }); assert.ok(w.at.some(s => s !== null));
  for (const chips of [300, 360, 480, 960]) { const { mind, said } = takenOf(chips, 1000), one = takenOf(chips, 1).said; assert.ok(mind + said <= 1 + 1e-9 && mind + said + one > 1, `${chips}`); assert.ok(Math.abs(said / one - roomFor(chips)) < 1e-6); }
});
