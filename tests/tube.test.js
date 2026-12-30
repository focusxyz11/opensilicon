/* A mind in a tube (engines/tube.js): it tells a six from a seven, an answer uses it up, and heat charges it. Against the ten figures that were shown to the real one (engines/data/tube.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../engines/contract.js';
import tube, { COPIES, READS, WARMING, after, ask, charged, lamps, recharged, worn } from '../engines/tube.js';
import { LOOKED, SHOWN } from '../engines/data/tube.js';
import { fact, figure } from '../engines/data/facts.js';

const F = k => figure('a-mind-in-a-tube', k).value, lit = (knows, hours, from = charged()) => after(ask(from, knows), hours).map(lamps), near = (a, b, by, why) => assert.ok(Math.abs(a - b) <= by, `${why}: ${a} and ${b}`);

test('it says of all ten figures what they are, and its lamps are as bright as those that were measured', () => {
  let sum = 0, n = 0;
  for (const { is, knows, lit: real } of SHOWN) {
    const all = lit(knows, LOOKED); all.forEach((l, i) => l.forEach((v, k) => { sum += (v - real[k][i]) ** 2; n++; near(v, real[k][i], 0.16, `${is} after ${LOOKED[i]} h`); }));
    if (is) for (const l of all) assert.equal(l[0] > l[1], is === 6, `${knows}`);
  }
  assert.ok(Math.sqrt(sum / n) < 0.07, `${Math.sqrt(sum / n)}`); assert.equal(SHOWN.filter(s => s.is).length, F('right'));
});

test('nothing in it is lost or made: what it holds is only shared out anew', () => {
  const t = after(ask(charged(), [0.61, 0.369]), [24])[0];
  for (const k of ['six', 'seven']) { const all = ps => ps.reduce((s, p) => s + (t.has[`${p} ${k}`] ?? 0), 0); near(all(['lit', 'lamp']), 2, 1e-3, `lamps, ${k}`); near(all(['shut', 'met', 'ajar', 'open', 'bent', 'almost', 'done', 'free', 'spent']), 1, 1e-3, `pieces, ${k}`); }
  for (const g of t.groups) { near(['shut', 'met', 'ajar', 'open', 'bent', 'almost', 'done', 'free', 'spent'].reduce((s, p) => s + (g.has[p] ?? 0), 0), 1 / F('each'), 1e-4, 'and the pieces of a dot'); }
  for (const v of Object.values(t.has)) assert.ok(v > -1e-3);
});

test('the more alike the two sums, the longer both lamps shine; and one that was asked nothing lights them by itself', () => {
  const wrong = other => lit([0.6, other], [24])[0][1]; [0, 0.2, 0.4, 0.55].reduce((a, o) => { const w = wrong(o); assert.ok(w > a, `${o}`); return w; }, -1);
  assert.ok(judge(tube, { six: 0.61, seven: 0.37 }).passes); assert.ok(!judge(tube, { six: 0.5, seven: 0.47, hours: 24 }).passes, 'too alike');
  const idle = lit([0, 0], [2, 24, 48]); idle.slice(1).forEach((l, i) => assert.ok(l[0] > idle[i][0])); assert.ok(idle[0][0] < 0.03 && idle[2][0] > READS.dark); assert.match(judge(tube, { six: 0, seven: 0, hours: 48 }).verdict, /^Nobody asked/);
});

test('an answer uses it up: asked something else, the lamp of before goes on shining, and only heat puts it out', () => {
  const first = after(ask(charged(), [0.61, 0.1]), [8])[0], cold = judge(tube, { six: 0.61, seven: 0.1, thenSix: 0, thenSeven: 0.7 }), warm = lit([0, 0.7], [8], recharged())[0];
  assert.ok(lamps(first)[0] > READS.bright && !cold.passes && cold.values.litSix >= lamps(first)[0] - 0.01, 'the six stays lit'); assert.ok(cold.values.litSeven > 0.2, 'and the seven lights too');
  assert.ok(warm[1] > READS.bright && warm[0] < 0.1, 'charged, it says seven'); near(lit([0.61, 0.369], [8], recharged())[0][0], lit([0.61, 0.369], [8])[0][0], 0.03, 'though not all of it folds again');
});

test('heat wears it out: hardly after ten times, much after a hundred, and at the end the two lamps are one', () => {
  assert.ok(worn(10) <= 0.05 && worn(100) >= 0.5 && worn(1000) === 1); assert.ok(judge(tube, { rounds: 10 }).passes);
  const apart = rounds => { const { litSix, litSeven } = judge(tube, { rounds }).values; return litSix - litSeven; }; assert.ok(apart(0) > apart(50) && apart(50) > apart(150)); near(apart(400), 0, 1e-9, 'worn out'); assert.ok(!judge(tube, { rounds: 400 }).passes);
  const idle = rounds => judge(tube, { six: 0, seven: 0, rounds }).values.litSix; assert.ok(idle(100) > idle(10) + 0.2 && idle(400) > 0.5, 'and a worn one shines though nobody asked');
  /* a single part that was heated 40 times for 5 minutes, or 100 times for 2: about a tenth less with an answer, and a tenth more without one */
  near(worn(100, 2), 0.2, 0.02, 'as measured');
});

test('what it says goes with its lamps', () => {
  const says = input => judge(tube, input), dark = says({ six: 0.02, seven: 0.01, hours: 0.25 }); assert.ok(!dark.passes); assert.match(dark.verdict, /too dark/); assert.match(says({ six: 0.5, seven: 0.5 }).verdict, /as much a six/);
  const second = says({ six: 0, seven: 0, thenSix: 0.7, thenSeven: 0 }); assert.ok(second.passes); assert.equal(second.verdict, 'It says six.'); assert.equal(says({ six: 0.1, seven: 0.6 }).verdict, 'It says seven.');
  for (let i = 0; i < 60; i++) { const v = k => (i * k * 0.618) % 1, r = says({ six: v(1), seven: v(2), hours: 0.25 + 40 * v(3), ...(i % 2 && { thenSix: v(5), thenSeven: v(7) }), rounds: i % 3 ? 0 : 400 * v(11) }), all = [r.values.litSix, r.values.litSeven]; assert.ok(all.every(l => l > -0.01 && l <= 1)); if (/shine/.test(r.verdict)) assert.ok(Math.max(...all) >= READS.bright, r.verdict); }
});

test('one tube gives the same answer millions of millions of times at once, for the heat of a few drops of water', () => {
  assert.ok(COPIES > 1e13 && COPIES < 1.2e13 && WARMING > 50 && WARMING < 60); assert.match(fact('a-mind-in-a-tube').detail, /^Measured/); assert.equal(fact('strands-that-swap').kind, 'modeled');
  for (const o of Object.values(tube.outputs)) assert.equal(o.kind, 'modeled');
});
