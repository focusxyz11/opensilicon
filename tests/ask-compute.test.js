/* Blind trying against an idea, on pins that a hand can move: by pulling alone it is not beaten by a tenth in the tries that
   are paid for, on no visit; and wherever a pin makes the idea run a long way back, it nearly always is. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mulberry } from '../engines/copies.js';
import { runEngine } from '../engines/contract.js';
import { find, has } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import tries, { GOAL, MOST, PAID, SLIM, WIDE, asInput, crowds, lane, rows, steady } from '../engines/tries.js';

const run = (P, i = {}) => runEngine(tries, { tries: PAID, ...i, ...asInput(P) });
/* the sheets of the picture (questions/compute.js) */
const SHEETS = [[lane(18, 2, 93), { wide: WIDE }], [crowds(24, 347), { wide: WIDE }], [rows(9, 3, 286, WIDE, 6), { wide: WIDE }], [lane(16, 2, 332, SLIM), { wide: SLIM }], [crowds(22, 265, SLIM), { wide: SLIM }], [rows(6, 4, 815, SLIM, 6), { wide: SLIM }]], START = 200;
const links = o => o.slice(1).map((k, j) => `${Math.min(k, o[j])} ${Math.max(k, o[j])}`);

test('every visit: not by pulling alone; a pin that makes the idea run far wins nearly always, and a move leaves most of the found wire as it was', () => {
  let traps = 0, won = 0, all = 0, wins = 0, same = 0;
  for (const [P, i] of SHEETS) {
    for (let t = 1; t <= PAID; t = Math.ceil(t * 1.2)) assert.ok(!run(P, { ...i, tries: t }).passes, `${t} tries are enough`);
    assert.ok(!run(P, i).passes);
    const o = run(P, i), had = new Set(links(o.found)), r = mulberry(4); let here = 0;
    for (let n = 0; n < 90; n++) {
      const Q = [...P]; Q[Math.floor(r() * P.length)] = [i.wide * (0.03 + 0.94 * r()), 0.08 + 0.84 * r()];
      const full = Array.from({ length: 60 }, (_, k) => Q[k] ?? [-1, -1]), q = run(Q, { ...i, run: steady(full, i.wide, o.wound) });
      all++; if (q.passes) { wins++; here++; } if (q.long.idea > 1.12 * o.long.idea) { traps++; if (q.passes) won++; }
      same += links(q.found).filter(l => had.has(l)).length / (P.length - 1);
    }
    assert.ok(here >= 6, 'one move can be enough on every sheet');
  }
  assert.ok(traps > 25 && won / traps > 0.85, `${won} of ${traps} traps`); assert.ok(wins / all < 0.4, `${wins} of ${all} moves of any kind`);
  assert.ok(same / all > 0.68, `${same / all} of the links stay`);   // the pin that moves takes three of some twenty with it in any case
});

/* hands that think of where the idea goes, each in its own way, and one that does not. Every one makes a single move */
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), inside = ([x, y], w) => [Math.max(0.04, Math.min(w - 0.04, x)), Math.max(0.05, Math.min(0.95, y))];
const empty = (P, k, r, w) => { let best = null, room = -1; for (let j = 0; j < 8; j++) { const p = [w * (0.02 + 0.48 * r()), 0.06 + 0.88 * r()], d = Math.min(...P.map((q, n) => (n === k ? 9 : far(p, q)))); if (d > room) { room = d; best = p; } } return best; };
const MOVES = {
  /* the pin that the idea runs back to, drawn further away from where it comes */
  farther(P, { idea }, r, w) { let j = 1; for (let k = 1; k < idea.length; k++) if (far(P[idea[k]], P[idea[k - 1]]) > far(P[idea[j]], P[idea[j - 1]])) j = k; const a = P[idea[j - 1]], b = P[idea[j]], way = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r() - 0.5) * 1.4, l = 0.3 + 0.7 * r(); return P.with(idea[j], inside([b[0] + l * Math.cos(way), b[1] + l * Math.sin(way)], w)); },
  /* a pin that it comes to late, set where it goes by early, with room around it */
  behind(P, { idea }, r, w) { const k = idea[Math.floor(P.length * (0.35 + 0.65 * r()))]; return P.with(k, empty(P, k, r, w)); },
  chance: (P, o, r, w) => P.with(Math.floor(r() * P.length), [w * (0.03 + 0.94 * r()), 0.08 + 0.84 * r()])
};
test('who thinks of where the idea goes mostly wins with one move, by either way of thinking, and chance mostly does not', () => {
  const won = { farther: 0, behind: 0, chance: 0 }, N = 40, all = N * SHEETS.length;
  for (const [P, i] of SHEETS) {
    const o = run(P, i), here = {};
    for (const [name, move] of Object.entries(MOVES)) { const r = mulberry(4); here[name] = 0; for (let n = 0; n < N; n++) { const Q = move(P, o, r, i.wide), full = Array.from({ length: 60 }, (_, k) => Q[k] ?? [-1, -1]); here[name] += run(Q, { ...i, run: steady(full, i.wide, o.wound) }).passes; } won[name] += here[name]; }
    assert.ok(here.farther > 0.6 * N && here.behind > 0.35 * N && here.farther > 2 * here.chance && here.behind > 1.5 * here.chance, JSON.stringify(here));
  }
  assert.ok(won.farther > 0.8 * all && won.behind > 0.5 * all && won.chance < 0.25 * all, JSON.stringify(won));
});

test('on the first sheet the hand can feel it: a pin that was left behind, drawn on away, brings the idea into trouble steadily', () => {
  const [P, i] = SHEETS[0], o = run(P, i), k = o.idea.at(-2); let best = o.values.wire;
  for (let d = 0.1; d <= 0.8; d += 0.05) { const Q = P.with(k, [P[k][0] - d, P[k][1]]), full = Array.from({ length: 60 }, (_, n) => Q[n] ?? [-1, -1]), { wire } = run(Q, { ...i, run: steady(full, i.wide, o.wound) }).values; assert.ok(wire < best + 0.03, `${d}: ${wire} after ${best}`); best = Math.min(best, wire); }
  assert.ok(best < GOAL - 0.04);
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

test('the second visit on a wide page can be won by whoever sets a pin where the idea has gone by, in three ways of thinking, and not by pulling alone', () => {
  const P = crowds(24, 347), i = { wide: WIDE }, o = run(P, i), N = 40, won = {};
  for (let t = 1; t <= PAID; t = Math.ceil(t * 1.2)) assert.ok(!run(P, { ...i, tries: t }).passes, `${t} tries are enough`);
  const back = (P, { idea }, r, w) => { const k = idea.at(-1 - Math.floor(3 * r())); return P.with(k, empty(P, k, r, w * 0.65)); };   // one of the last, taken to where the idea began
  for (const [name, move] of Object.entries({ ...MOVES, back })) { const r = mulberry(4); won[name] = 0; for (let n = 0; n < N; n++) won[name] += run(move(P, o, r, WIDE), i).passes; }
  assert.ok(Math.min(won.farther, won.behind, won.back) > 0.65 * N && won.chance < 0.5 * N, JSON.stringify(won));
});

test('the wire that is drawn is the one that is measured, wherever a pin is on its way', () => {
  const [P, i] = SHEETS[3]; let wound = run(P, i).wound;
  for (let s = 0; s <= 40; s++) { const Q = P.with(5, [P[5][0] + (0.1 - P[5][0]) * s / 40, P[5][1] + (0.9 - P[5][1]) * s / 40]), full = Array.from({ length: 60 }, (_, k) => Q[k] ?? [-1, -1]), o = run(Q, { ...i, run: steady(full, i.wide, wound) }), l = w => w.slice(1).reduce((a, k, j) => a + far(Q[k], Q[w[j]]), 0); assert.ok(Math.abs(l(o.found) / l(o.idea) - o.values.wire) < 1e-9); wound = o.wound; }
  assert.ok(!/loose:|had:/.test(readFileSync(new URL('../questions/compute.js', import.meta.url), 'utf8').match(/input: .*/)[0]), 'the picture never asks for a wire that is only stretched');
});
