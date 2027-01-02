/* The engines against the figures of the old lab they were ported from (by way of the second start's tests), and
   the engine contract every number in the frame goes through. */

import wait from '../engines/wait.js';
import { ROAD, FITS } from '../engines/today.js';
import warm, { pileAt, OFTEN, MOST_WARM, PLACES, ROOM } from '../engines/warm.js';
import { PIECE } from '../engines/data/beneath.js';
import { V_TOP } from '../engines/clock.js';
import { figure } from '../engines/data/facts.js';
import { ORDER } from '../engines/data/rule-order.js';
import ruleEngine from '../engines/rule.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { checkEngine, runEngine, judge } from '../engines/contract.js';
import swing from '../engines/swing.js';
import sky130 from '../engines/sky130.js';
import copies, { wearShift } from '../engines/copies.js';
import scribe from '../engines/scribe.js';
import grip, { FINGERS, edgeAt, outlineOf } from '../engines/grip.js';
import looking, { CROWD, LOOKS, seenBy } from '../engines/looking.js';
import flip from '../engines/flip.js';
import tries, { MOST, asInput, spread } from '../engines/tries.js';
import road from '../engines/road.js';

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

test('copies: at 1.1 of the old transistor\'s 1.8 V 85 of 100 chips of a billion switches live ten years, and 73 of the chip on the stack; all of them at its highest, none at half of it', () => {
  const r = judge(copies, { copies: 1e9, supply: 1.1 * V_TOP / 1.8 });
  near(r.values.alive, 85, 1e-9, 'alive'); near(r.values.spread, 16.2, 0.05, 'spread'); near(r.values.limit, 0.7516 * V_TOP / 1.8, 1e-9, 'limit');
  assert.equal(r.fates.length, 240); assert.equal(r.passes, false);
  near(judge(copies, { supply: 1.1 * V_TOP / 1.8 }).values.alive, 72.9, 0.05, 'as many switches as the chip on the stack has');
  assert.equal(judge(copies, { supply: V_TOP }).passes, true);
  assert.equal(runEngine(copies, { supply: V_TOP / 2 }).values.alive, 0);
  assert.equal(wearShift(10), 30, 'the wear the judge uses: its full guess at ten years');
});

test('the heat of a flip goes as the square of the voltage, said against the start', () => {
  near(runEngine(flip).values.heat, 100, 1e-9, 'at the start');
  near(runEngine(flip, { supply: V_TOP / 2 }).values.heat, 25, 1e-9, 'half the voltage, a quarter of the heat');
  assert.ok(runEngine(flip, { supply: 0.7 }).tradeoffs.length, 'it names what a lower voltage costs');
});

test('breaking it: the heat falls well before the chips die, and the verdict comes from the engine', () => {
  const lowestThatHolds = [1.05, 1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.67, 0.65].filter(v => runEngine(copies, { supply: v }).passes).at(-1);
  assert.equal(lowestThatHolds, 0.67);
  assert.ok(runEngine(flip, { supply: lowestThatHolds }).values.heat < 45, 'under half the heat is free; after that, chips die');
});

test('trying against an idea: every wire joins every pin once, trying only ever shortens it, and more pins need more tries', () => {
  const at = Array.from({ length: 61 }, (_, k) => Math.round(MOST ** (k / 60))), wires = (pins, sheet = 11) => { const on = asInput(spread(pins, sheet)); return at.map(t => judge(tries, { tries: t, ...on })); };
  for (const pins of [10, 30, 60]) { let last = Infinity; for (const r of wires(pins)) { for (const o of [r.idea, r.found]) assert.equal(new Set(o).size, pins); assert.ok(r.values.wire <= last + 1e-9); last = r.values.wire; } }
  /* on one sheet the idea may be lucky: the middle one of fifteen */
  const first = pins => Array.from({ length: 15 }, (_, sheet) => { const k = wires(pins, sheet).findIndex(r => r.values.wire < 1); return k < 0 ? Infinity : at[k]; }).sort((a, b) => a - b)[7];
  const [few, some, many] = [10, 30, 60].map(first);
  assert.ok(2 * few < some && 2 * some < many && many < Infinity, `beaten sooner on fewer pins: ${few}, ${some}, ${many}`);
});

test('a memory can be too short and too long, and with too few looks none is right', () => {
  const lost = (memory, high, looks = 4) => judge(road, { memory, looks, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(k => [`y${k}`, k % 2 ? high : -high])) }).values.lost;
  assert.ok(lost(10, 20) < 0.05 && lost(1, 20) > 0.3 && lost(45, 20) > 0.3);
  for (let m = 1; m <= 60; m++) assert.ok(lost(m, 30, 2) > 0.05, `${m}`);
});

test('a copied mind: in exact bodies it writes at once, in loose ones only after practice, and loose ones take less', () => {
  const at = (loose, n) => judge(scribe, { loose, one: n, two: n, three: n, four: n, five: n });
  assert.ok(at(0.01, 0).values.write === 5 && !at(0.2, 0).passes && at(0.2, 30).passes);
  assert.ok(at(0.2, 30).values.off < at(0.2, 10).values.off && at(0.2, 10).values.off < at(0.2, 0).values.off, 'practice helps');
  assert.ok(at(0.2, 30).values.energy < at(0.01, 0).values.energy / 100, 'looser is cheaper, lessons and all');
  assert.ok(!at(0.6, 60).passes, 'and there is an end to it');
  near(at(0.2, 0).values.energy, 1 / 400, 1e-12, 'twice as loose, a quarter of the energy');
});

test('a hand and a stone: stiff fingers must know it, softer ones forgive, and the softest lift nothing', () => {
  const at = (soft, knows, squeeze = 0.2) => judge(grip, { soft, knows, squeeze });
  assert.ok(!at(0.045, 0).held && at(0.045, 1).held && !at(0.045, 1).passes, 'a stiff hand has to know the stone, and to lift it once is not enough');
  assert.ok(at(0.08, 0, 0.35).held && judge(grip, { soft: 0.08, squeeze: 0.35, hardly: 1 }).passes && !at(0.045, 0, 0.35).held, 'a softer one that closes harder does with nothing');
  assert.ok(!at(0.2, 1).held && at(0.2, 1).values.carried < 1, 'and a very soft one cannot lift it, however well it knows it');
  for (const f of at(0.05, 0.2).fingers) assert.ok(f.press >= 0 && Math.abs(f.edge - edgeAt(outlineOf(0), f.a)) < 1e-9);
  assert.equal(at(0.05, 0.2).fingers.length, FINGERS);
});

test('many options and few looks: more people see more until they have too much to tell each other', () => {
  const most = [...Array(CROWD).keys()].map(k => seenBy(k + 1));   // the first of them is the visitor, whose looks are really had
  const top = most.indexOf(Math.max(...most));
  assert.ok(top > 20 && top < 39 && most[0] === 0 && most[1] === LOOKS - 1 && most.at(-1) < most[top]);
  assert.ok(!judge(looking, { made: 3000, people: 31 }).passes && judge(looking, { made: 3000, people: 31, halo: 0.1 }).passes);
  near(judge(looking, { made: 118, people: 2 }).values.found, 0.5, 1e-3, 'half of them seen');
});

test('a rule that settles down falls quiet in its picture, and one that never does stays in ink', () => {
  const left = rule => { const { fresh } = runEngine(ruleEngine, { rule }), rows = [...fresh.slice(30, 40)]; return rows.reduce((s, r) => s + r.reduce((a, v) => a + v, 0) / r.length, 0) / rows.length; };
  for (const rule of [0, 4, 73, 108, 170, 184]) assert.ok(left(rule) < 0.1, `rule ${rule} still has ${left(rule).toFixed(2)} of its ink`);
  for (const rule of [30, 90]) assert.ok(left(rule) > 0.6, `rule ${rule} has only ${left(rule).toFixed(2)}`);
  assert.ok(left(110) > 0.25 && left(110) < 0.75, 'rule 110 is both: a few things that move over a ground that repeats');
});

test('the time of a word comes close to what was measured on real machines', () => {
  const at = o => runEngine(wait, o), F = (id, k) => figure(id, k).value;
  near(at({ answers: 1 }).values.ms, F('one-mind', 'word'), 0.1 * F('one-mind', 'word'), 'one answer on a real H100');
  near(at({ answers: 32 }).values.ms, F('one-mind', 'word32'), 0.1 * F('one-mind', 'word32'), 'thirty-two');
  near(at({}).values.energy, F('one-mind', 'energy'), 0.1 * F('one-mind', 'energy'), 'its energy');
  /* other minds on the same card, and one on the next: [GB, KB for a word that is kept, TB a second, answers, ms measured] (the same study, table 4) */
  for (const [size, kept, road, n, ms] of [[29.5, 160, 2.28, 1, 15.4], [29.5, 160, 2.28, 32, 16.9], [24, 128, 2.28, 1, 13.9], [24, 128, 2.28, 32, 16.0], [54, 128, 4.44, 1, 15.1]]) {
    const law = F('one-mind', 'rest') + (size + n * kept * 0.26 / 1e3) / road + n * size / F('h100-measured', 'sums');   // answers of 260 words, as in the study
    assert.ok(Math.abs(law / ms - 1) < 0.15, `${size} GB, ${n} at once: ${law.toFixed(1)} against ${ms}`);
  }
  assert.ok(FITS > 90 && FITS < 100, 'about 32 answers of 3,000 words, or three times as many of 1,000');
});

test('changing one layer: a wider road helps until something else takes longest, and a lower voltage costs little until it costs a lot', () => {
  const at = o => runEngine(wait, o), base = at({}).values;
  /* on real cards, the widest road at 3.35 TB a second, eleven times the road made a word a little over four times as fast (facts: wider-roads).
     Nobody has measured one of 22 TB a second at a package that may draw 700 W: held back by that, it gains less */
  const wide = at({ road: 22 }), gain = wide.values.words / base.words;
  assert.ok(gain > 2.8 && gain < 3.6, `${gain}`);
  assert.equal(at({ road: ROAD * 2 }).limit, 'road'); assert.equal(wide.limit, 'slows', 'and then the road is not the trouble any more'); assert.ok(wide.values.cools > 10 && !at({ road: ROAD * 2 }).values.cools);
  /* whatever a hand sets, no package draws more than it may or gets too warm; more of them share the work, and none has to hold back */
  const F = k => figure('nvidia-h100', k).value;
  for (const guests of [-10, -5, -1, 30]) for (const road of [1, ROAD, 8, 22]) for (const supply of [0.47, 0.8, 1.05]) for (const broad of [15, 40, 55]) for (const answers of [1, 95]) for (const share of [1, 8]) { const v = at({ guests, road, supply, broad, answers, share }).values, watts = v.energy * v.all / share; assert.ok(watts <= F('power') + 1e-3 && v.warmest <= figure('h100-too-hot', 'slows').value + 1e-3, JSON.stringify({ guests, road, supply, broad, answers, share, watts })); }
  assert.equal(at({ road: 22, share: 2 }).values.cools, 0);
  let last = 0; for (let r = 1; r <= 22; r += 0.5) { const w = at({ road: r }).values.words; assert.ok(w > last); last = w; }
  /* at three quarters of its clock a real machine lost 3 to 7% of its words and saved 4 to 11% */
  const held = at({ supply: 0.89 }).values;
  assert.ok(held.pace > 0.72 && held.pace < 0.78);
  assert.ok(1 - held.words / base.words > 0.03 && 1 - held.words / base.words < 0.07); assert.ok(1 - held.energy / base.energy > 0.04 && 1 - held.energy / base.energy < 0.11);
  const cost = Array.from({ length: 59 }, (_, i) => at({ supply: Math.round(47 + i) / 100 }).values.energy), low = cost.indexOf(Math.min(...cost));
  assert.ok(low > 10 && low < 40, 'the cheapest voltage lies in between, neither the highest nor the lowest');
  assert.equal(at({ supply: 0.48 }).limit, 'dim');
  /* memory that adds: faster than one that was built, slower than its road alone would make it */
  const adds = at({ machine: 1 }).values.words / base.words;
  assert.ok(adds > figure('memory-that-adds', 'faster').value && adds < 8, `${adds}`);
});

test('the 256 rules lie so that neighbours look alike, and a hand that goes across them sees no flicker', () => {
  assert.deepEqual([...ORDER].sort((a, b) => a - b), [...Array(256).keys()], 'every rule once');
  const seen = ORDER.map(() => null), look = r => (seen[r] ??= (() => { const { picture, fresh } = runEngine(ruleEngine, { rule: r }), v = new Float32Array(16 * 7); for (let j = 0; j < 42; j++) for (let k = 0; k < 128; k++) if (picture[j][k]) v[Math.floor(j / 6) * 16 + (k >> 3)] += (0.12 + 0.68 * fresh[j][k]) / 48; return v; })());
  const jump = (a, b) => look(a).reduce((s, v, i) => s + Math.abs(v - look(b)[i]), 0) / 112, mean = list => list.slice(1).reduce((s, r, i) => s + jump(list[i], r), 0) / 255;
  assert.ok(mean(ORDER) < 0.4 * mean([...Array(256).keys()]), 'far calmer than in the order of their numbers');
});

test('a pile of memory with adders under it: higher is warmer, too warm holds it up, and the best height depends on the work', () => {
  const F = (id, k) => figure(id, k).value, at = (answers, high) => { const r = runEngine(wait, { answers, machine: 2, high }); return { ...r.values, limit: r.limit }; }, HEIGHTS = [4, 5, 6, 7, 8], best = n => HEIGHTS.reduce((a, b) => (at(n, b).all > at(n, a).all ? b : a));
  for (const n of [1, 8, 32, 64, 95]) { let last = 0; for (const h of HEIGHTS) { const v = at(n, h); assert.ok(v.hottest >= last && v.hottest <= MOST_WARM + 1e-6, `${n} answers, ${h} high`); last = v.hottest; assert.equal(v.limit === 'hot', v.hottest > MOST_WARM - 1e-6); } }
  assert.equal(best(1), HEIGHTS.at(-1), 'with little to do, as high as it goes'); assert.ok(best(95) < best(32), 'with much to do, a lower pile writes more');
  /* the pile's own temperatures fall from the lowest up, and none is cooler than the room */
  const pile = pileAt(90, 8); assert.equal(pile[0], 90); assert.ok(pile.every((t, k) => !k || (t < pile[k - 1] && t > ROOM)));
  /* two studies of such piles say how much heat they bear, for each mm² and under 85 °C: this law lies at the upper end, and says so in words */
  const bears = (OFTEN - ROOM) / ((runEngine(warm, { heat: 100, high: 4 }).values.hottest - ROOM) / (100 / (PLACES * PIECE))), strict = F('heat-under-memory', 'heat') / F('heat-under-memory', 'area'), mild = F('heat-through-chips', 'bears');
  near(strict / bears, 0.55, 0.05, 'the stricter study: about half'); near(mild / bears, 0.94, 0.05, 'the milder one: nearly as much');
});
