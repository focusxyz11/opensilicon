/* The engines against the figures of the old lab they were ported from (by way of the second start's tests), and
   the engine contract every number in the frame goes through. */

import ruleEngine from '../engines/rule.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { checkEngine, runEngine, judge } from '../engines/contract.js';
import swing from '../engines/swing.js';
import sky130 from '../engines/sky130.js';
import copies, { wearShift } from '../engines/copies.js';
import scribe from '../engines/scribe.js';
import grip, { FINGERS, edgeAt } from '../engines/grip.js';
import looking, { seenBy } from '../engines/looking.js';
import flip from '../engines/flip.js';
import tries, { STEPS } from '../engines/tries.js';
import road from '../engines/road.js';
import line from '../engines/line.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);

test('every engine keeps the contract', async () => {
  for (const file of readdirSync(new URL('../engines/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'contract.js')) {
    const e = (await import(`../engines/${file}`)).default;
    assert.deepEqual(checkEngine(e, file.replace('.js', '')), [], file);
    runEngine(e);
  }
  assert.throws(() => runEngine(flip, { supply: 3 }), RangeError, 'an input outside its range is refused');
});

test('the law: a gate that lowers the hill by 0.3 V lets about 100,000 times more across at 27 °C', () => {
  const { values } = runEngine(swing, { temperature: 300.15, gate: 0.3 });
  near(values.swing, 59.6, 0.05, 'swing'); near(Math.pow(10, values.tenfolds), 109000, 1000, 'ratio'); near(values.heat, 25.9, 0.05, 'kT');
});

test("the real tool: ngspice on SkyWater's models, looked up; it snaps to the runs that were made", () => {
  const r = runEngine(sky130);
  near(r.values.on, 501, 0.5, 'on'); near(r.values.off, 2.05, 0.005, 'off'); near(r.values.threshold, 0.598, 1e-9, 'vt'); near(r.values.swing, 87.1, 1e-9, 'ss');
  assert.equal(r.passes, true); assert.equal(r.tool, 'ngspice 42');
  for (let c = 0; c < 5; c++) for (const temperature of [-40, 27, 125]) { const x = runEngine(sky130, { corner: c, temperature }); assert.ok(x.values.swing >= x.floor, 'never steeper than the floor'); }
});

test('copies: at 1.1 V 85 of 100 chips of a billion switches live ten years, and 73 of the chip on the stack; all of them at 1.8 V, none at 0.9 V', () => {
  const r = judge(copies, { copies: 1e9 });
  near(r.values.alive, 85, 1e-9, 'alive'); near(r.values.spread, 16.2, 0.05, 'spread'); near(r.values.limit, 0.7516, 1e-9, 'limit');
  assert.equal(r.fates.length, 240); assert.equal(r.passes, false);
  near(judge(copies, {}).values.alive, 72.9, 0.05, 'as many switches as the chip on the stack has');
  assert.equal(judge(copies, { supply: 1.8 }).passes, true);
  assert.equal(runEngine(copies, { supply: 0.9 }).values.alive, 0);
  assert.equal(wearShift(10), 30, 'the wear the judge uses: its full guess at ten years');
});

test('the heat of a flip goes as the square of the voltage, said against the start', () => {
  near(runEngine(flip).values.heat, 100, 1e-9, 'at the start');
  near(runEngine(flip, { supply: 0.9 }).values.heat, 25, 1e-9, 'half the voltage, a quarter of the heat');
  assert.ok(runEngine(flip, { supply: 1.2 }).tradeoffs.length, 'it names what a lower voltage costs');
});

test('breaking it: the heat falls well before the chips die, and the verdict comes from the engine', () => {
  const lowestThatHolds = [1.8, 1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.15, 1.1].filter(v => runEngine(copies, { supply: v }).passes).at(-1);
  assert.equal(lowestThatHolds, 1.15);
  assert.ok(runEngine(flip, { supply: lowestThatHolds }).values.heat < 45, 'under half the heat is free; after that, chips die');
});

test('trying against an idea: every wire joins every pin once, trying only ever shortens it, and more pins need more tries', () => {
  const first = pins => [...Array(STEPS + 1).keys()].find(step => judge(tries, { step, pins }).passes) ?? Infinity;
  for (const pins of [10, 60, 200]) { let last = Infinity; for (let step = 0; step <= STEPS; step++) { const r = runEngine(tries, { step, pins }); for (const o of [r.idea, r.found]) assert.equal(new Set(o).size, pins); assert.ok(r.values.wire <= last + 1e-9); last = r.values.wire; } }
  assert.ok(first(10) < first(40) && first(40) < first(100) && first(100) < Infinity, 'beaten sooner on fewer pins');
  assert.equal(first(200), Infinity, 'and there are more pins than the dial has tries for');
});

test('a memory can be too short and too long, and a world can turn too fast for any', () => {
  const lost = (memory, pace) => judge(road, { memory, pace }).values.lost;
  assert.ok(lost(8, 1) < 0.05 && lost(1, 1) > 0.3 && lost(45, 1) > 0.3);
  for (let m = 1; m <= 60; m++) assert.ok(lost(m, 4) > 0.05, `${m}`);
});

test('a line of machines dwindles when it only checks, breaks when it never does, and can grow in between', () => {
  const at = (checking, slip) => judge(line, { checking, slip }), sizes = r => r.made.map(m => m.parts);
  const dwindles = at(0.6, 0.05), breaks = at(0, 0.05), grows = at(0.25, 0.05);
  assert.ok(sizes(dwindles).at(-1) < sizes(dwindles)[0] && dwindles.made.every(m => m.works) && !dwindles.passes);
  assert.ok(!breaks.made.at(-1).works && breaks.made.length + breaks.never.length === 8 && !breaks.passes);
  assert.ok(grows.passes && sizes(grows).every((n, i, a) => !i || n > a[i - 1]));
  assert.ok(at(0, 0.01).passes, 'careful hands need no checking: there is more than one way');
});

test('a copied mind: in exact bodies it writes at once, in loose ones only after practice, and loose ones take less', () => {
  const at = (loose, lessons) => judge(scribe, { loose, lessons });
  assert.ok(at(0.01, 0).passes && !at(0.2, 0).passes && at(0.2, 30).passes);
  assert.ok(at(0.2, 30).values.off < at(0.2, 10).values.off && at(0.2, 10).values.off < at(0.2, 0).values.off, 'practice helps');
  assert.ok(at(0.2, 30).values.energy < at(0.01, 0).values.energy / 100, 'looser is cheaper, lessons and all');
  assert.ok(!at(0.6, 60).passes, 'and there is an end to it');
  near(at(0.2, 0).values.energy, 1 / 400, 1e-12, 'twice as loose, a quarter of the energy');
});

test('a hand and a stone: stiff fingers must know it, softer ones forgive, and the softest lift nothing', () => {
  const at = (soft, looks) => judge(grip, { soft, looks });
  assert.ok(!at(0.03, 3).passes && at(0.03, 8).passes, 'a stiff hand has to know the stone');
  assert.ok(at(0.05, 2).passes, 'a softer one does with less');
  assert.ok(!at(0.2, 12).passes && at(0.2, 12).values.press < 1, 'and a very soft one cannot lift it, however well it knows it');
  for (const f of at(0.05, 2).fingers) assert.ok(f.press >= 0 && Math.abs(f.stone - edgeAt(f.a)) < 1e-9);
  assert.equal(at(0.05, 2).fingers.length, FINGERS);
});

test('many options and few looks: more people see more until they have too much to tell each other', () => {
  const most = [...Array(60).keys()].map(k => seenBy(k + 1));
  const top = most.indexOf(Math.max(...most));
  assert.ok(top > 20 && top < 40 && most[0] === 60 && most[59] < most[top]);
  assert.ok(!judge(looking, { made: 5000, people: 1 }).passes && judge(looking, { made: 1500, people: 30 }).passes);
  near(judge(looking, { made: 120, people: 1 }).values.found, 0.5, 1e-9, 'half of them seen');
});

test('a rule that settles down falls quiet in its picture, and one that never does stays in ink', () => {
  const left = rule => { const { fresh } = runEngine(ruleEngine, { rule }), rows = [...fresh.slice(30, 40)]; return rows.reduce((s, r) => s + r.reduce((a, v) => a + v, 0) / r.length, 0) / rows.length; };
  for (const rule of [0, 4, 73, 108, 170, 184]) assert.ok(left(rule) < 0.1, `rule ${rule} still has ${left(rule).toFixed(2)} of its ink`);
  for (const rule of [30, 90]) assert.ok(left(rule) > 0.6, `rule ${rule} has only ${left(rule).toFixed(2)}`);
  assert.ok(left(110) > 0.25 && left(110) < 0.75, 'rule 110 is both: a few things that move over a ground that repeats');
});
