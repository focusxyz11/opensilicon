/* The brain beside today's machine (brain/): eight plates in the lab's own form, a word for every part, a source for every
   number, and one law for what moving costs in both. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { createStack, TODAY, COUNT } from '../places/stack/index.js';
import { upper } from '../places/brain/upper.js';
import { lower } from '../places/brain/lower.js';
import { nearer } from '../places/brain/near.js';
import { LAYERS } from '../lab/atlas.js';
import { MACHINES } from '../machines/index.js';
import { BRAIN, brainFact } from '../engines/data/brain.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import moving, { PUSH } from '../engines/moving.js';
import borrow, { JOINED, LOWEST, lowestFor } from '../engines/borrow.js';
import { V_TOP } from '../engines/clock.js';
import { waitAt } from '../lab/numbers.js';
import { joined, ROW } from '../places/brain/joined.js';
import { PARTS, NAMED, MEET, CELL, BESIDE, beside, partAt, partsOf, setOf, without, thanOf, changed, judge, servedBy, numbersOf, saysOf, webSays } from '../brain/parts.js';
import sums, { LINE } from '../places/brain/sums.js';
import veins, { WATER, FLOW, SLOWEST, tallOf } from '../engines/veins.js';
import { veined } from '../places/brain/veins.js';
import { learned, tabletAt, TABLETS } from '../places/brain/learns.js';
import { createLearner } from '../brain/learner.js';
import { createMind, easeAt, DAYS, DREAMS } from '../engines/learns.js';
import pinching, { AS_BRAIN, LEAST, PURE } from '../engines/pinch.js';
import { ofBrain as ofB } from '../engines/data/brain.js';
import { atom as crystal } from '../places/plates/atom.js';
import beneath from '../places/stack/beneath.js';
import { higher } from '../places/brain/higher.js';
import adds from '../places/stack/adds.js';
import { MOST_WARM, LOWEST as FLAT, HIGHEST } from '../engines/warm.js';
import cells, { chipsFor, FIRST, DENSEST, TILE, closeAt } from '../engines/cells.js';
import { FITS } from '../engines/today.js';
import { NEEDS } from '../lab/needs.js';
import { FACTS } from '../engines/data/facts.js';
import W from '../words/en/brain.js';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), data = Object.fromEntries(['whole', 'cut', 'gate'].map(f => [f, JSON.parse(read(`../places/brain/data/${f}.json`))]));
const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), brain = createStack(stage, kit, [...upper(data), ...lower(data)]), plates = brain.sets[0], step = { dt: 0.016, still: false, busy: 0.1, made: 0.1, far: 1 };

/* every machine that can be made of the parts, each once */
const MIXES = [...new Set(Array.from({ length: 2 ** Object.keys(PARTS).length }, (_, n) => setOf(Object.keys(PARTS).filter((_, i) => n >> i & 1).reduce((a, p) => beside(a, p), []))))].filter(Boolean);
const spoken = key => key.split('&').map(k => k.split('.').reduce((o, q) => o?.[q], W.borrow)), filled = (say, fill, at) => { for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b === 'With' || (b in fill && !/undefined|NaN/.test(String(fill[b]))), `${at}: {${b}}`); };

test('the brain has the lab\'s own eight layers: each a plate with named parts and one door to the next', () => {
  assert.equal(brain.sets.length, 1); assert.equal(plates.length, COUNT);
  plates.forEach((p, i) => {
    const id = LAYERS[i].id, doors = p.spots.filter(s => s.door), last = i === COUNT - 1;
    assert.equal(doors.length, last ? 0 : 1, `${id}: one way down`);
    if (!last) { const { at, scale } = brain.doorOf(i); assert.ok(scale > 0.02 && scale < 0.6 && Math.abs(at[0]) < 50 && Math.abs(at[2]) < 22, `${id}: its door lies on the plate`); assert.ok(W.layers[id].next && W.layers[id].down.length < 44, id); }
    for (const s of p.spots) { assert.ok((s.boxes ?? s.balls).length && s.at.every(Number.isFinite), `${id}.${s.id} lies nowhere`); if (!s.door) { const q = W.parts[id][s.id]; assert.ok(q?.name && q.line && q.story, `${id}.${s.id} says nothing`); assert.ok(q.story.split(/\s+/).length <= 50, `${id}.${s.id} is long`); } if (s.name) assert.ok(W.labels[s.name], `${id}: ${s.name} has no name`); }
    assert.deepEqual(Object.keys(W.parts[id]).filter(k => !['joined', 'veins', 'small'].includes(k)).sort(), p.spots.filter(s => !s.door).map(s => s.id).sort(), `${id}: a story of a thing that is not there`);
    p.update(1, step); p.update(2, { ...step, far: 0 });
  });
});

test('it is not in the race, and it changes no machine', () => {
  assert.ok(!MACHINES.some(m => m.id === 'brain'));
  assert.equal(TODAY.length, COUNT);
});

test('moving costs far more than calculating in both, and only the brain gets rid of it when the way is gone', () => {
  assert.deepEqual(checkEngine(moving, 'moving'), []);
  const at = far => runEngine(moving, { far }).values, now = at(1), none = at(0);
  assert.ok(Math.abs(now.brain - 35) < 1, `as Levy and Calvert say: ${now.brain}`);
  assert.ok(now.machine > 100 && now.machine < 140, `${now.machine}`);
  assert.ok(none.brain < 2 && none.machine > 40, 'the memory itself takes what is left');
  for (const k of ['brain', 'machine']) assert.ok(at(0.5)[k] < now[k] && at(0.5)[k] > none[k]);
  assert.ok(PUSH > 26 && PUSH < 27.5, 'a transistor at its best, as warm as a body');
});

test('a borrowed gate is judged by the law of the race: a word gets cheaper, never sooner, and unlike switches end it', () => {
  assert.deepEqual(checkEngine(borrow, 'borrow'), []);
  const at = (supply, n = JOINED) => runEngine(borrow, { supply, joined: n }), today = waitAt(1), as = at(V_TOP).values;
  assert.ok(Math.abs(as.energy - today.energy) < 1e-9 && as.words === today.words, 'at today\'s voltage nothing is won');
  /* with one charge alone it is today's own switch, at any voltage it can bear */
  for (const v of [1, 0.9, 0.8, 0.7]) { const a = at(v, 1).values, b = waitAt(1, 0, { supply: v }); assert.ok(Math.abs(a.energy - b.energy) < 1e-9 && Math.abs(a.words - b.words) < 1e-9, `${v} V`); }
  const low = lowestFor(JOINED), own = lowestFor(1), r = at(low);
  assert.ok(low > LOWEST && low < 0.25 && own > 0.6, `${low} against ${own}`);
  assert.ok(r.values.energy < 0.7 * today.energy && r.values.energy > 0.6 * today.energy && r.values.words <= today.words && r.limit === 'road', 'the memory and being on are what is left');
  assert.equal(at(low - 0.05).limit, 'dies');
  /* each charge more helps less, for the difference between two switches stays */
  const v = [1, 2, 4, JOINED].map(n => lowestFor(n)); assert.ok(v[0] - v[1] > v[1] - v[2] && v[1] - v[2] > v[2] - v[3] && v[3] > v[0] / JOINED, v.join(' '));
  assert.equal(ROW, Math.round(JOINED));
  assert.ok(runEngine(moving, { cheap: 0.1 }).values.machine > runEngine(moving, {}).values.machine, 'what is left is moving');
});

test('each part that can be borrowed has a place to take it from and one to lie, its words, and its price', () => {
  for (const [id, p] of Object.entries(PARTS)) {
    const at = LAYERS[p.layer].id, own = plates[p.layer].spots; assert.equal(partAt(p.layer), id);
    for (const g of p.grips) assert.ok(own.some(s => s.id === g), `${id} is taken by ${g}, which is not there`);
    for (const k of ['put', 'machine', 'after', 'name', 'keeps', 'guess', 'whole', ...(id === 'veins' ? ['lead'] : id === 'web' ? ['start', 'both', 'forgets'] : ['first', 'package'])]) assert.ok(W.borrow[id][k], `${id}: ${k}`);
    for (const f of p.from) assert.ok(FACTS.some(x => x.id === f) || brainFact(f), f);
    for (let n = 1; n <= FITS; n++) for (const supply of [0.12, 0.2, V_TOP]) for (const whole of [true, false]) { const now = { supply, answers: n }, say = spoken(saysOf(id, whole ? null : id, now)).join(' '), fill = numbersOf(id, now); assert.ok(say, `${id} says nothing of ${n}`); for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b in fill, b); assert.ok(judge(id, now).problem >= 0); }
    assert.ok(at);
  }
  /* what it is without any part is today's machine; with the contacts it is memory that adds, number for number */
  for (const n of [1, 8, 40]) { const now = { supply: V_TOP, answers: n }; assert.equal(judge(null, now).all, waitAt(n).all); assert.equal(judge('contact', now).all, waitAt(n, 1).all); assert.ok(Math.abs(judge('gate', now).energy - waitAt(n).energy) < 1e-9); }
  /* neither part wins always: the gate is never sooner; the contacts are, until enough ask at once; and the problem moves */
  const as = (id, n) => judge(id, { supply: 0.2, answers: n });
  for (const n of [1, 10, 50]) { assert.ok(as('gate', n).all <= as(null, n).all && as('gate', n).energy < as(null, n).energy); assert.equal(as('gate', n).problem, as(null, n).problem); }
  assert.ok(as('contact', 1).all > 5 * as(null, 1).all && as('contact', FITS).all < as(null, FITS).all);
  assert.ok(as('contact', 1).problem !== as('contact', 10).problem);
});

test('both parts together do what neither does alone, move the problem once more, and still do not always win', () => {
  const near = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.005, `${a} is not ${b}`), as = (set, n, supply = V_TOP) => judge(set, { supply, answers: n }), layer = id => LAYERS.findIndex(l => l.id === id);
  /* a gate with one charge changes nothing in a memory either: it is the lab's own machine again */
  for (const n of [1, 4, 28, FITS]) { const w = runEngine(borrow, { supply: V_TOP, joined: 1, answers: n, machine: 1 }), m = waitAt(n, 1); near(w.values.all, m.all); near(w.values.energy, m.energy); assert.equal(w.limit, m.limit); }
  /* alone the gate never hurries; in a memory it does, and more at a higher voltage; but no more than a processor's switch is quicker */
  for (const n of [1, 20, 30]) { assert.equal(as('gate', n).all, as(null, n).all); assert.ok(as('both', n).all > as('contact', n).all && as('both', n).all > as('both', n, 0.2).all && as('both', n).quick <= 3.001); }
  assert.ok(as('both', FITS).hot && !as('contact', FITS).hot, 'what adds quicker gets warmer, until it has to wait');
  assert.deepEqual([as(null, 20), as('contact', 20), as('both', 20)].map(j => j.problem), ['package', 'switch', 'blocks'].map(layer));
  assert.equal(as('both', 1).problem, layer('package'));
  assert.ok(as('both', 40).all > as(null, 40).all && as('contact', 40).all < as(null, 40).all && as('both', FITS).all < as(null, FITS).all);
  for (const [set, own] of Object.entries(NAMED)) assert.equal(setOf([...own].reverse()), set);
  /* and whatever is asked, there is a sentence for it, and it names the layer rightly */
  for (let n = 1; n <= FITS; n++) for (const supply of [0.12, 0.2, 0.5, V_TOP]) for (const part of [null, ...NAMED.both]) {
    const now = { supply, answers: n }, key = saysOf('both', part, now), say = spoken(key).join(' '), fill = numbersOf('both', now, thanOf('both', part)); assert.ok(say, key); filled(say, fill, key);
    if (/here now/.test(say)) assert.equal(as('both', n, supply).problem, PARTS[part].layer);
  }
});

test('a borrowed cell adds without an adder, is quick, and pays with room', () => {
  const now = (answers, room = 0) => ({ supply: V_TOP, answers, room }), layer = id => LAYERS.findIndex(l => l.id === id), near = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.01, `${a} is not ${b}`);
  /* by hand: 4 ms that are left, and one careful step of 520 ns, four times in each of 60 layers, and what has been said over the road */
  for (const n of [1, 20, FITS]) { const { ms, all } = runEngine(cells, { answers: n }).values; near(ms, 4 + 0.1248 + n * 0.1123); near(all, n / ms * 1000); assert.ok(judge('cell', now(n)).all > Math.max(...[null, 'gate', 'contact', 'both'].map(k => judge(k, now(n)).all))); }
  /* the nearer the work comes to the memory, the more chips the mind needs; only the hand at the Package changes how many */
  assert.deepEqual([null, 'gate', 'contact', 'both'].map(k => judge(k, now(1)).room), [31, 31, 124, 124]);
  assert.equal(judge('cell', now(1)).room, Math.ceil(31e9 / (FIRST * TILE))); assert.equal(judge('cell', now(1, 1)).room, Math.ceil(31e9 / (4.8e6 * TILE)));
  assert.ok(judge('cell', now(1, 1)).room > judge(null, now(1)).room, 'even the densest needs more room than today\'s'); near(closeAt(1), DENSEST); assert.equal(judge('cell', now(9, 0.4)).all, judge('cell', now(9)).all);
  assert.equal(judge('cell', now(20)).problem, layer('package'));
  /* it lies alone, and at each layer that it changes it has its words */
  for (const id of CELL) {
    const p = createStack(stage, kit, TODAY.map((q, i) => sums[LAYERS[i].id] ?? q)).sets[0][layer(id)], c = W.borrow.cell;
    for (const room of [0, 0.5, 1]) p.update(1, { ...step, room, lets: room });
    for (const s of p.spots) { if (s.door) { assert.ok(c.next[id]); continue; } const w = c.parts[id][s.id]; assert.ok(w?.name && w.line && w.story, `${id}.${s.id}`); assert.ok(c.labels[s.name], s.name); assert.ok(s.boxes.length); }
    assert.ok(c.takes[id].much && c.takes[id].of); if (id !== 'gate') assert.ok(c.titles[id] && c.sides[id]);
    for (const room of [0, 1]) for (const n of [1, 9]) { const say = saysOf('cell', id === 'gate' ? 'cell' : id, now(n, room)).split('.').reduce((o, k) => o[k], W.borrow), fill = numbersOf('cell', now(n, room)); assert.ok(say); for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b in fill, b); }
  }
  assert.ok(LINE.every(q => q.lets > 0 && q.lets <= 1 && q.push > 0 && q.push <= 1));
});

test('a fold gets warm, vessels cool it, and only both together may go on', () => {
  const as = (set, answers, high = FLAT) => judge(set, { supply: V_TOP, answers, high }), layer = id => LAYERS.findIndex(l => l.id === id), near = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.005, `${a} is not ${b}`);
  /* the fold is the lab's third machine, number for number; the vessels alone change nothing but the warmth */
  for (const n of [1, 20, FITS]) { const w = waitAt(n, 2, { high: 6 }); near(as('fold', n, 6).all, w.all); near(as('fold', n, 6).warm, w.warmest); assert.equal(as('veins', n).all, as(null, n).all); assert.ok(as('veins', n).warm < as(null, n).warm); near((as('veins', n).energy - as(null, n).energy) * as(null, n).all, as('veins', n).pump); }
  /* with many answers there is a best height, and over it a higher pile is a slower one; with vessels every piece more helps */
  const alone = [4, 5, 6, 7, 8].map(h => as('fold', FITS, h)), both = [4, 5, 6, 7, 8].map(h => as('folded', FITS, h)), best = alone.reduce((a, j, i) => (j.all > alone[a].all ? i : a), 0);
  assert.ok(best > 0 && best < 4 && alone[4].hot); near(alone[4].warm, MOST_WARM); assert.equal(alone[4].problem, layer('package'));
  both.forEach((j, i) => { assert.ok(!i || j.all > both[i - 1].all); assert.ok(j.all >= alone[i].all && j.warm < 60); });
  assert.ok(as('folded', FITS, HIGHEST).all > 1.4 * alone[4].all); near(as('folded', 1).all, as('fold', 1).all);   // while nothing is too warm they are of no use
  /* by hand: 54.7 degrees for 1.3 W on a mm2 */
  near(WATER, 54.7 / 1.3);
  /* what may lie together, and the words for whatever is asked */
  assert.deepEqual(beside(['fold'], 'veins'), ['fold', 'veins']); assert.deepEqual(beside(['gate', 'contact'], 'fold'), ['gate', 'contact', 'fold']); assert.deepEqual(beside(['cell'], 'gate'), ['gate']); assert.equal(setOf(['veins', 'fold']), 'folded');
  for (const set of ['fold', 'veins', 'folded']) for (const at of [null, ...NAMED[set], ...(set === 'veins' ? [] : BESIDE.fold)]) for (const n of [1, 20, 60, FITS]) for (const high of [FLAT, HIGHEST]) {
    const now = { supply: V_TOP, answers: n, high }, key = saysOf(set, at, now), say = spoken(key).join(' '), fill = numbersOf(set, now); assert.ok(say, key); for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b in fill, b);
  }
  for (const set of ['fold', 'folded']) assert.ok(W.borrow[set].titles.package && W.borrow[set].sides.package);
});

test('the water has its price: a pump, a pile as high again, and it may not run too slowly', () => {
  const as = (set, answers, stream, more = {}) => judge(set, { supply: 0.25, answers, high: HIGHEST, stream, ...more }), near = (a, b, by = 0.005) => assert.ok(Math.abs(a / b - 1) < by, `${a} is not ${b}`);
  assert.ok(checkEngine(veins)); near(runEngine(veins, { heat: 390, area: 300 }).values.warmest - 21.5, 54.7);
  /* by hand: 180 W for sixty piles with three gaps of 115 mm2. And what so much water is warmed by a watt on each mm2 is about what IBM measured: 4.18 J for a gram and a degree */
  near(as('veins', 1, 1).pump, 180 / 60 / 3 / 115 * 814); near(100 / (4.18 * FLOW / 60), WATER, 0.1);
  /* the slower, the warmer and the cheaper, until the work has to wait; and then it is worse than with no water at all */
  for (const set of MIXES.filter(m => partsOf(m).includes('veins'))) for (const n of [1, 20, FITS]) { let last = null; for (let s = 100; s >= SLOWEST * 100; s -= 5) { const j = as(set, n, s / 100); assert.ok(j.warm <= MOST_WARM + 1e-6, `${set} at ${j.warm}`); if (last) { assert.ok(j.warm >= last.warm - 1e-6 && j.pump < last.pump && j.all <= last.all + 1e-6, set); if (!j.hot) assert.ok(j.energy < last.energy || j.all < last.all); } last = j; } }
  for (const s of [1, 0.4, SLOWEST]) for (const m of ['veins', 'folded']) for (const at of [null, 'veins']) { const now = { supply: V_TOP, answers: FITS, high: HIGHEST, stream: s }; for (const q of spoken(saysOf(m, at, now))) { assert.ok(q); filled(q, numbersOf(m, now), m); } }
  assert.equal(saysOf('veins', 'veins', { supply: V_TOP, answers: FITS, stream: 0.4 }), 'veins.worse');
  assert.ok(as('veins', FITS, SLOWEST).hot && as('veins', FITS, SLOWEST).all < as(null, FITS, 1).all / 2);
  /* where a gate keeps the pile cool, water is only one thing more to pay for, however slowly it runs */
  for (const s of [1, 0.5, SLOWEST]) assert.ok(as('gate+fold+veins', FITS, s).energy > as('gate+fold', FITS, 1).energy && as('gate+fold+veins', FITS, s).all <= as('gate+fold', FITS, 1).all + 1e-9);
  near(tallOf(8, true) / tallOf(8, false), 210 / 120);
  /* and in the picture the pieces move apart by as much, except at the whole, where the next layer lies over them */
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 2 ? veined(beneath.package, 'piles') : q))).sets[0][2], top = (n, more) => { p.update(n, { ...step, still: true, piled: HIGHEST, set: { high: HIGHEST }, ...more }); return p.spots.find(q => q.id === 'memory').at[1]; };
  const dry = top(1, { veins: 0 }), wet = top(1.1, { veins: 1 }); near((wet - 2.4) / (dry - 2.4), 210 / 120, 0.01); assert.ok(top(1.2, { veins: 1, open: 0 }) < 16.5); near(top(1.3, { veins: 0 }), dry);
});

test('any of the parts lie in one machine, by one law, and it is each part\'s own when it lies alone', () => {
  const near = (a, b, of) => assert.ok(Math.abs(a / b - 1) < 1e-6, `${of}: ${a} is not ${b}`), as = (set, answers, more = {}) => judge(set, { supply: V_TOP, answers, high: FLAT, ...more });
  assert.equal(MIXES.length, 39); for (const m of MIXES) { assert.equal(setOf(partsOf(m)), m); for (const p of partsOf(m)) assert.deepEqual(partsOf(without(m, p)), partsOf(m).filter(q => q !== p)); }
  for (const s of ['nonsense', 'gate+cell', 'gate+gate', '+']) assert.equal(partsOf(s), null, s);
  for (const n of [1, 20, 60, FITS]) { near(as('cell', n).all, runEngine(cells, { answers: n }).values.all, 'cell'); near(as('gate', n, { supply: 0.3 }).energy, runEngine(borrow, { supply: 0.3, joined: JOINED, answers: n, machine: 0 }).values.energy, 'gate'); }
  for (const m of MIXES) for (const answers of [1, 20, 60, FITS]) for (const high of [FLAT, 6, HIGHEST]) for (const supply of [0.12, 0.25, V_TOP]) {
    const now = { answers, high, supply, room: 0.4 }, j = judge(m, now), has = partsOf(m); assert.ok(j.all > 0 && j.energy > 0 && j.piles > 0 && j.problem >= 0, m);
    /* no memory is warmer than it may be; and vessels never make anything slower or warmer */
    if (has.some(p => ['contact', 'fold'].includes(p))) assert.ok(j.warm <= MOST_WARM + 1e-6, `${m} at ${j.warm}`);
    if (has.includes('veins')) { const w = judge(without(m, 'veins'), now); assert.ok(j.all >= w.all - 1e-9 && j.warm <= w.warm + 1e-9, m); }
    /* whatever it is asked, at the whole, at each part and at what lies beside it, there are words for it, and every number in them is one */
    for (const at of [null, ...has, ...has.flatMap(p => BESIDE[p] ?? []).filter(l => l !== 'gate')]) for (const last of [null, ...has]) { const key = saysOf(m, at, now, last), part = at in PARTS ? at : null; assert.ok(!/package|piled/.test(key) || at === 'package', `${m} at ${at} speaks of another layer: ${key}`); spoken(key).forEach((say, i) => { assert.ok(say, `${m} at ${at}: ${key}`); filled(say, numbersOf(m, now, thanOf(m, part, last)), key); }); }
    /* where no table stands beside it, what all of them did is said after what the last one did; and of parts that came together it is said at once */
    for (const last of [null, ...has]) { const key = saysOf(m, null, now, last, true); assert.ok(spoken(key).every(Boolean), `${m}: ${key}`); if (last && /mix\.all/.test(key)) assert.notEqual(judge(without(m, last), now).all, judge(null, now).all, `${m}: the same is said twice`); if (!last) assert.doesNotMatch(key, /mix\.(all|today)/); }
  }
});

test('some parts do together what neither does alone, and no machine is always the best', () => {
  const as = (set, answers, more = {}) => judge(set, { supply: 0.25, answers, high: HIGHEST, ...more });
  /* a gate that takes less does for a pile what the vessels do: it may go on, without any water */
  assert.ok(as('fold', FITS).hot && !as('gate+fold', FITS).hot); assert.ok(Math.abs(as('gate+fold', FITS).all / as('folded', FITS).all - 1) < 0.02); assert.ok(as('gate+fold', FITS).energy < as('folded', FITS).energy);
  /* memory that adds gets too warm when it is piled, and then the vessels help; a cell gets more places from a pile, not more speed */
  assert.ok(as('contact+fold', 20).hot && as('contact+fold+veins', 20).all > 1.3 * as('contact+fold', 20).all);
  assert.ok(as('cell+fold', 20).piles < as('cell', 20).piles / 10 && Math.abs(as('cell+fold', 20).all / as('cell', 20).all - 1) < 1e-9);
  for (const m of MEET) assert.ok(spoken(`mix.why.${m}`)[0], m); assert.equal(changed('gate+fold', 'fold', { supply: 0.25, answers: FITS, high: HIGHEST }), 'faster');
  /* the quickest for one is not the quickest for many; and the quickest for one pays for it with room */
  const quickest = n => MIXES.reduce((a, m) => (as(m, n).all > as(a, n).all ? m : a), 'gate'); assert.notEqual(quickest(1), quickest(FITS)); assert.ok(as(quickest(1), 1).room > as(null, 1).room);
});

test('piles of memory that adds grow by two chips for each piece more, and turn red as they get warm', () => {
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 2 ? higher(adds.package) : q))).sets[0][2], top = () => Math.max(...p.spots.find(s => s.id === 'memory').boxes.map(q => q[3]));
  p.update(1, { ...step, still: true, piled: FLAT }); const low = top(); p.update(1.1, { ...step, still: true, piled: HIGHEST, hottest: MOST_WARM }); assert.ok(top() > low + 6); p.update(1.2, { ...step, still: true, piled: FLAT }); assert.ok(Math.abs(top() - low) < 1e-9);
});

test('vessels come in over the plates of the lab, stand as high as the piles, and go again', () => {
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 1 ? veined(q, 'box') : i === 2 ? veined(beneath.package, 'piles') : q))).sets[0], in_ = q => q.spots.find(s => s.id === 'veins');
  for (const q of [p[1], p[2]]) { const n = q.spots.length; q.update(1, { ...step, veins: 0 }); assert.ok(!in_(q)); q.update(1.1, { ...step, veins: 1 }); assert.ok(in_(q).boxes.length); q.update(1.2, { ...step, veins: 0 }); assert.ok(!in_(q)); assert.equal(q.spots.length, n); }
  p[2].update(2, { ...step, still: true, veins: 1, piled: FLAT, set: { high: FLAT } }); const low = in_(p[2]).at[1]; p[2].update(2.1, { ...step, still: true, veins: 1, piled: HIGHEST, set: { high: HIGHEST } }); assert.ok(in_(p[2]).at[1] > low + 5);
  for (const place of ['machine', 'package']) assert.ok(W.parts[place].veins.story); assert.ok(W.labels.veins && W.labels.lowest);
});

test('the borrowed charges lie in today\'s Switch only when they were taken, and have their words', () => {
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 6 ? joined(q) : q))).sets[0][6], has = () => p.spots.some(s => s.id === 'joined');
  p.update(1, { ...step, fit: 0 }); assert.ok(!has()); p.update(1.1, { ...step, fit: 1 }); assert.ok(has()); p.update(1.2, { ...step, fit: 0 }); assert.ok(!has());
  assert.ok(W.parts.switch.joined.story && W.labels.joined);
});

test('a shorter way moves today\'s memory to its chip, and its name goes with it', () => {
  const near = createStack(stage, kit, TODAY.map((p, i) => (i === 2 ? nearer(p) : p))).sets[0][2], memory = () => near.spots.find(s => s.id === 'memory'), from = memory().at[0];
  for (let k = 0; k < 200; k++) near.update(k / 60, { ...step, far: 0, road: 1 });
  assert.ok(Math.abs(memory().at[0]) < Math.abs(from) - 8);
});

test('whoever needs a machine in the lab can have one with borrowed parts too, in more than one way, and no machine is for all of them', () => {
  const ways = new Map(NEEDS.map(x => [x.id, new Set()]));
  for (const x of NEEDS) assert.ok(!servedBy(x.id, null, { answers: x.n }).met, `${x.id} needs nothing`);
  for (const m of MIXES) for (const supply of partsOf(m).includes('gate') ? [0.12, 0.2, 0.3] : [V_TOP]) for (const high of partsOf(m).includes('fold') ? [4, 5, 6, 7, 8] : [4]) for (const stream of partsOf(m).includes('veins') ? [1, 0.5, 0.2, 0.1] : [1]) {
    const met = NEEDS.filter(x => { const q = servedBy(x.id, m, { answers: x.n, supply, high, stream }); for (const a of q.asks) assert.doesNotMatch(`${a.want} ${a.now}`, /[{}]|NaN|undefined|Infinity/, m); return q.met; });
    met.forEach(x => ways.get(x.id).add(m)); assert.ok(met.length < NEEDS.length, `${m} at ${supply} V, ${high} high, is for everybody`);
  }
  for (const [id, by] of ways) assert.ok(by.size >= 2, `${id}: ${[...by].join(', ') || 'no way'}`);
  /* of a cell nobody knows the price, nor what its inexact sums change; and what nobody knows is not enough */
  const known = (who, n) => servedBy(who, 'cell', { answers: n }).asks.filter(a => !a.ok).map(a => a.now); assert.deepEqual(known('nurse', 14), ['nobody knows']); assert.ok(!servedBy('voice', 'cell+fold', { answers: 1, high: 8 }).met);
});

test('what this page calls its picture and its body is no name of a thing in the lab\'s own style', () => {
  const app = read('../brain/app.js'), style = read('../kit/style.css').replace(/\/\*[\s\S]*?\*\//g, ''), mine = [...app.matchAll(/(?:world|body)\.classList\.(?:toggle|add)\('([\w-]+)'(?:, '([\w-]+)')?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean);
  assert.ok(mine.includes('pulls')); for (const c of new Set(mine)) assert.ok(!new RegExp(`(^|[},])\\s*\\.${c}\\s*[{,:]`, 'm').test(style), `.${c} is styled in kit/style.css: the whole picture would take that look`);
});

test('every word is whole, no number is typed into one, and every fact has a source', () => {
  const app = read('../brain/app.js') + read('../brain/parts.js'), known = new Set([...app.matchAll(/(\w+)(?=: |,| \}|\})/g)].map(m => m[1]));
  const walk = (o, at = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') { walk(v, `${at}${k}.`); continue; } assert.doesNotMatch(v.replace('for 1 on', ''), /\d/, `${at}${k} types a number`); for (const [, b] of v.matchAll(/\{(\w+)\}/g)) assert.ok(known.has(b), `${at}${k}: {${b}}`); } };
  walk(W);
  assert.deepEqual(Object.keys(W.layers), ['whole', ...LAYERS.map(l => l.id)]);
  for (const [id, l] of Object.entries(W.layers)) { assert.ok(l.keeps && l.guess, `${id}: what is real and what is guessed`); assert.ok(l.lead.split(/\s+/).length <= 22, `${id}: its line is long`); }
  const told = read('../lab/told.js');   // and what the page of a big question tells of a brain
  for (const f of BRAIN) { assert.match(f.url, /^https:/); assert.ok(f.source && f.verified && f.kind && (app.includes(`'${f.id}'`) || told.includes(`'${f.id}'`)), `${f.id} is not used`); }
  assert.match(brainFact('brain-from-scans').detail, /CC Attribution 4\.0/); for (const d of ['whole', 'cut']) assert.match(data[d].credit, /BodyParts3D.*CC Attribution 4\.0/);
});

test('the page itself can be read by the browser', () => { const r = spawnSync(process.execPath, ['--check', fileURLToPath(new URL('../brain/app.js', import.meta.url))], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); });

test('the small mind really learns: what comes too easily costs what it knew, rest brings much of it back, and a mind that hardly changes hardly learns', () => {
  const [old, his] = ['old', 'his'].map(k => W.borrow.web[k].map(s => s.split(' '))), middle = l => l.sort((a, b) => a - b)[l.length >> 1], SEEDS = [1, 2, 3, 4, 5, 6, 7];
  const at = (ease, rest) => { const all = SEEDS.map(seed => { const m = createMind({ old, his, seed }), d = m.days(easeAt(ease), Math.round(rest * DREAMS)); assert.equal(d.length, DAYS + 1); assert.equal(d[0].old, m.all[0], 'on the first day it knows all that it knew'); return [d[DAYS].old / m.all[0], d[DAYS].his / m.all[1]]; }); return { old: middle(all.map(q => q[0])), his: middle(all.map(q => q[1])) }; };
  const eager = at(0.8, 0), rested = at(0.8, 1), stiff = at(0, 0), calm = at(0.35, 0);
  assert.ok(eager.his > 0.95 && eager.old < 0.8, JSON.stringify(eager)); assert.ok(rested.his > 0.95 && rested.old > eager.old + 0.1, JSON.stringify(rested)); assert.ok(stiff.old === 1 && stiff.his < 0.5, JSON.stringify(stiff)); assert.ok(calm.old > eager.old && calm.his > stiff.his + 0.3, JSON.stringify(calm));
  /* the same mind on the same days is the same; and whatever it knows, there is a sentence for it */
  assert.deepEqual(createLearner({ old, his, seed: 5 }).state.at, createLearner({ old, his, seed: 5 }).state.at);
  const fill = { day: 3, lost: 20 }; for (let a = 0; a <= 1; a += 0.05) for (let b = 0; b <= 1; b += 0.05) for (const day of [0, 3, DAYS]) for (const rest of [true, false]) spoken(webSays({ his: a, old: b }, day, rest)).forEach(say => { assert.ok(say); filled(say, fill, 'web'); });
});

test('the web comes into the machine\'s Mind and goes again: its words lie on the plate, and the plate is as it was', () => {
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 0 ? learned(q) : q))).sets[0][0], ids = () => p.spots.map(s => s.id), was = ids(), [old, his] = ['old', 'his'].map(k => W.borrow.web[k].map(s => s.split(' '))), mind = createLearner({ old, his, seed: 3 });
  mind.set(0.8, 0, 0); for (let i = 0; i < 40; i++) mind.tick(0.05, false);
  p.update(1, { ...step, web: { fit: 1, mind: mind.state, still: true, dt: 0.05 } }); assert.ok(ids().includes('small') && !ids().includes('layers'));
  for (const q of mind.state.at.slice(1)) assert.ok(Math.abs(q[0]) < 46 && q[2] > -20 && q[2] < 7 && q[1] > 1, `a word lies beside the plate: ${q}`);
  for (let i = 0; i < TABLETS; i++) assert.ok(Math.abs(tabletAt(i)[0]) < 44); assert.ok(old.concat(his).every(s => s.length <= TABLETS));
  assert.ok(mind.said.length && mind.said.some(w => w.own), 'it goes on by itself');
  const i = mind.state.words.indexOf('dragon'); mind.from(i); mind.tick(0.01, false); assert.equal(mind.said[0].word, 'dragon');
  p.update(2, { ...step, web: { fit: 0, mind: mind.state, still: true, dt: 0.05 } }); assert.deepEqual(ids(), was);
});

test('the brain of the Machine opens where it lies: on the way down it keeps its size and its place, and its vessels can be taken alone', () => {
  const { at, scale } = brain.doorOf(1), sizeOf = (k, pick) => { plates[k].update(1, { ...step, open: 1, still: true }); plates[k].g.updateMatrixWorld(true); const box = new THREE.Box3(); plates[k].g.traverse(m => { if (m.isMesh && pick(m)) box.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld)); }); return box; };
  const many = m => m.geometry.attributes.a && m.geometry.attributes.position.count > 15000, whole = sizeOf(1, many), cut = sizeOf(2, many), y = k => plates[k].g.position.y;
  for (const [axis, i] of [['x', 0], ['z', 2]]) for (const end of ['min', 'max']) assert.ok(Math.abs(at[i] + scale * cut[end][axis] - whole[end][axis]) < 1, `${axis} ${end}`);
  assert.ok(at[1] + scale * (cut.max.y - y(2)) < whole.max.y - y(1) && whole.min.x > -47 && whole.max.x < 1, 'it lies left of the line');
  const seen = () => { let n = 0; plates[1].g.traverse(m => { if (m.isMesh && m.visible) n++; }); return n; }, all = seen(); plates[1].alone(true); assert.ok(seen() < all && seen() >= 3); plates[1].alone(false); assert.equal(seen(), all);
  /* every vessel begins where a thicker one runs, and none is thicker further out */
  for (const line of data.whole.vessels) line.forEach((q, i) => { assert.equal(q.length, 5); if (i) assert.ok(q[3] <= line[i - 1][3] + 1e-9 && q[4] >= line[i - 1][4], 'it thins on its way'); });
});

test('a pinch wakes both: as much salt as a brain has carries as was measured in people, and silicon wakes long before water', () => {
  const at = among => pinching.run({ among }).values, brain = at(AS_BRAIN), least = at(LEAST), carries = ofB('salt-of-a-brain', 'carries');
  assert.ok(Math.abs(brain.water / carries - 1) < 0.08, `${brain.water} S/m, and ${carries} measured`);
  assert.ok(least.wetter < 1.5 && least.dryer > 1000, 'one in a billion: water hardly notices, silicon does'); assert.ok(brain.wetter > 1e5 && brain.dryer > 1e8);
  let last = { water: PURE.water, silicon: PURE.silicon }; for (let u = 0; u <= 1; u += 0.02) { const v = at(LEAST * (AS_BRAIN / LEAST) ** u); assert.ok(v.water > last.water && v.silicon > last.silicon && v.dryer > v.wetter, `more guests carry more, at ${u}`); last = v; }
});

test('at the Atom what is told is what lies there: no salt, no sodium and no name for it; no guest, no electron', () => {
  const p = plates[7], names = () => p.spots.map(s => s.id); for (const pinch of [1, 0, 0.5, 0, 1]) { p.update(3, { ...step, pinch, still: true }); assert.equal(names().includes('salt'), pinch > 0, `${pinch}`); if (pinch) assert.ok(p.spots[0].balls.length && p.spots[0].at); }
  const group = new THREE.Group(), c = crystal(stage, group, { done() {} }), size = (mesh, i) => { const m = new THREE.Matrix4(); mesh.getMatrixAt(i, m); return m.elements[0]; }, at = (pinch, set = { pinch }) => { for (let i = 0; i < 3; i++) c.update(3 + i, { still: true, dt: 0.1, set }); return c.spots[1].balls.length; };
  const today = at(0, {}); assert.equal(today, 1); assert.equal(at(0), 0); assert.equal(c.spots[2].balls.length, 0); const electrons = group.children.filter(m => m.isInstancedMesh).at(-1); for (let i = 0; i < electrons.count; i++) assert.ok(size(electrons, i) < 0.01, 'none goes by itself');
  assert.ok(at(1) > at(0.5) && at(0.5) > at(0.01) && at(0.01) === 1); assert.equal(at(0, {}), today, 'the lab\'s own plate is as it was');
});

test('where the small mind lies, nothing is left of the plate that it takes the place of; and all of it comes back', () => {
  const boxes = new Map(), group = new THREE.Group(), b = { add: (tone, ...q) => { boxes.set(boxes.size, { tone, q: q.length ? q : null }); return boxes.size - 1; }, set: (n, q) => { boxes.get(n).q = q; }, box: n => boxes.get(n).q, tint() {}, done() {}, send() {} }, print = new THREE.Sprite(new THREE.SpriteMaterial());
  const p = learned((stage_, g, b_) => { g.add(print); const q = TODAY[0](stage_, g, b_); return { ...q, update(...a) { print.visible = true; q.update(...a); } }; })(stage, group, b), old = W.borrow.web.old.map(q => q.split(' ')), his = W.borrow.web.his.map(q => q.split(' ')), mind = createLearner({ old, his, seed: 3 });
  mind.set(0.8, 0, 0); for (let i = 0; i < 40; i++) mind.tick(0.05, false);
  const high = tone => Math.max(-9, ...[...boxes.values()].filter(v => v.tone === tone && v.q).map(v => v.q[3])), arcs = group.children.filter(m => m.geometry?.type === 'TubeGeometry'), at = fit => p.update(1 + fit, { ...step, still: true, dt: 0.05, web: { fit, mind: mind.state, still: true, dt: 0.05 } });
  at(0); assert.ok(high('wait') > 5 && print.visible && arcs.length > 3 && arcs.some(m => m.material.opacity > 0.1)); const row = [...boxes.values()].filter(v => v.tone === 'memory').map(v => v.q);
  at(1); assert.ok(high('wait') < 0, 'the layers of sums lie under the plate'); assert.equal(print.visible, false, 'its words are gone'); assert.ok(arcs.every(m => m.material.opacity === 0));
  assert.equal([...boxes.values()].filter(v => v.tone === 'memory' && v.q?.[4] === 10.5 && v.q[0] === tabletAt(0)[0] - 4.8).length, 1, 'and the first tablet is the small mind\'s');
  at(0); at(0); assert.ok(high('wait') > 5 && print.visible); assert.deepEqual([...boxes.values()].filter(v => v.tone === 'memory').map(v => v.q), row);
});
