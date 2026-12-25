/* Blind trying against an idea, on pins that a hand can move: by pulling alone it is not beaten by a tenth in the tries that
   are paid for, on no visit; and wherever a pin makes the idea run a long way back, it nearly always is. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mulberry } from '../engines/copies.js';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import tries, { MOST, PAID, SLIM, WIDE, asInput, crowds, rows, spread, steady } from '../engines/tries.js';

const run = (P, i = {}) => runEngine(tries, { tries: PAID, ...i, ...asInput(P) });
/* the sheets of the picture (questions/compute.js) */
const SHEETS = [[spread(22, 43), { wide: WIDE }], [crowds(24, 52), { wide: WIDE }], [rows(8, 3, 138), { wide: WIDE }], [spread(20, 110, SLIM), { wide: SLIM }], [crowds(21, 73, SLIM), { wide: SLIM }], [rows(5, 4, 210, SLIM), { wide: SLIM }]], START = 200;
const links = o => o.slice(1).map((k, j) => `${Math.min(k, o[j])} ${Math.max(k, o[j])}`);

test('every visit: not by pulling alone; a pin that makes the idea run far wins nearly always, and a move leaves most of the found wire as it was', () => {
  let traps = 0, won = 0, all = 0, wins = 0, same = 0;
  for (const [P, i] of SHEETS) {
    for (let t = 1; t <= PAID; t = Math.ceil(t * 1.2)) assert.ok(!run(P, { ...i, tries: t }).passes, `${t} tries are enough`);
    assert.ok(!run(P, i).passes);
    const o = run(P, i), had = new Set(links(o.found)), r = mulberry(4); let here = 0;
    for (let n = 0; n < 30; n++) {
      const Q = [...P]; Q[Math.floor(r() * P.length)] = [i.wide * (0.03 + 0.94 * r()), 0.08 + 0.84 * r()];
      const full = Array.from({ length: 60 }, (_, k) => Q[k] ?? [-1, -1]), q = run(Q, { ...i, run: steady(full, i.wide, o.wound) });
      all++; if (q.passes) { wins++; here++; } if (q.long.idea > 1.12 * o.long.idea) { traps++; if (q.passes) won++; }
      same += links(q.found).filter(l => had.has(l)).length / (P.length - 1);
    }
    assert.ok(here >= 2, 'one move can be enough on every sheet');
  }
  assert.ok(traps > 25 && won / traps > 0.85, `${won} of ${traps} traps`); assert.ok(wins / all < 0.4, `${wins} of ${all} moves of any kind`);
  assert.ok(same / all > 0.68, `${same / all} of the links stay`);   // the pin that moves takes three of some twenty with it in any case
});

test('only runs of the middle third are ever chosen, and the same pins keep the same run', () => {
  const [P, i] = SHEETS[0], full = Array.from({ length: 60 }, (_, k) => P[k] ?? [-1, -1]), o = run(P, i), lengths = Array.from({ length: 27 }, (_, k) => run(P, { ...i, run: k }).long.wound).sort((a, b) => a - b);
  for (const order of [o.wound, o.idea, [...P.keys()]]) { const l = run(P, { ...i, run: steady(full, i.wide, order) }).long.wound; assert.ok(l >= lengths[9] && l <= lengths[17]); }
  assert.equal(run(P, { ...i, run: steady(full, i.wide, o.wound) }).long.wound, o.long.wound);
});

test('on every visit more tries go a long way, from well behind the idea to about as good, and never make a wire longer', () => {
  for (const [P, i] of SHEETS) {
    const at = t => run(P, { ...i, tries: t }).values.wire;
    assert.ok(at(START) >= 1.2 && at(PAID) <= 1.005 && at(START) - at(PAID) > 0.25, `${at(START)} to ${at(PAID)}`);
    let last = Infinity; for (let t = 1; t <= MOST; t = Math.ceil(t * 1.5)) { const w = at(t); assert.ok(w <= last + 1e-9); last = w; }
  }
});

test('while a pin is in the hand the idea answers and the wire that was found stretches; let go, that is found anew; beside the sheet a pin is not joined', () => {
  const [P, i] = SHEETS[0], n = P.length, before = run(P, i), Q = [...P]; Q[7] = [2.2, 0.5]; const after0 = run(Q, i);
  const held = run(Q, { ...i, run: after0.run, had: before.run, loose: 7, wasX: P[7][0], wasY: P[7][1] }), after = run(Q, i);
  assert.deepEqual(held.idea, after.idea); assert.deepEqual(held.found, before.found); assert.notDeepEqual(after.found, before.found); assert.equal(held.values.wire, after.values.wire);
  Q[7] = [-0.4, 0.5]; const off = run(Q, i); assert.ok(off.values.pins === n - 1 && !off.idea.includes(7) && !off.found.includes(7));
  for (const n of [0, 1, 2]) assert.equal(run(P.slice(0, n), i).passes, false);
});

test('the ways out of its picture lead to what is there', () => {
  const ways = [...readFileSync(new URL('../questions/compute.js', import.meta.url), 'utf8').matchAll(/h\.way\(.*?'([\w-]+\/[\w~]+)(?:\.(\w+))?'/g)];
  assert.equal(ways.length, 2);
  for (const [, at, thing] of ways) assert.ok(has(at) && (!thing || thingsAt(find(at).address).includes(thing)), `${at}.${thing}`);
});
