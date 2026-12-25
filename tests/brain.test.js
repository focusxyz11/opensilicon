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
import { MACHINES } from '../lab/machines.js';
import { BRAIN, brainFact } from '../engines/data/brain.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import moving, { PUSH } from '../engines/moving.js';
import borrow, { JOINED, LOWEST, lowestFor } from '../engines/borrow.js';
import { V_TOP } from '../engines/clock.js';
import { waitAt } from '../lab/numbers.js';
import { joined, ROW } from '../places/brain/joined.js';
import { PARTS, SETS, CELL, BESIDE, beside, partAt, setOf, without, judge, numbersOf, saysOf } from '../brain/parts.js';
import sums, { LINE } from '../places/brain/sums.js';
import { WATER } from '../engines/veins.js';
import { veined } from '../places/brain/veins.js';
import beneath from '../places/stack/beneath.js';
import { MOST_WARM, LOWEST as FLAT, HIGHEST } from '../engines/warm.js';
import cells, { chipsFor, FIRST, DENSEST, TILE, closeAt } from '../engines/cells.js';
import { FITS } from '../engines/wait.js';
import { FACTS } from '../engines/data/facts.js';
import W from '../words/en/brain.js';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), data = Object.fromEntries(['person', 'cut', 'gate'].map(f => [f, JSON.parse(read(`../places/brain/data/${f}.json`))]));
const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), brain = createStack(stage, kit, [...upper(data), ...lower(data)]), plates = brain.sets[0], step = { dt: 0.016, still: false, busy: 0.1, made: 0.1, far: 1 };

test('the brain has the lab\'s own eight layers: each a plate with named parts and one door to the next', () => {
  assert.equal(brain.sets.length, 1); assert.equal(plates.length, COUNT);
  plates.forEach((p, i) => {
    const id = LAYERS[i].id, doors = p.spots.filter(s => s.door), last = i === COUNT - 1;
    assert.equal(doors.length, last ? 0 : 1, `${id}: one way down`);
    if (!last) { const { at, scale } = brain.doorOf(i); assert.ok(scale > 0.02 && scale < 0.6 && Math.abs(at[0]) < 50 && Math.abs(at[2]) < 22, `${id}: its door lies on the plate`); assert.ok(W.layers[id].next && W.layers[id].down.length < 44, id); }
    for (const s of p.spots) { assert.ok((s.boxes ?? s.balls).length && s.at.every(Number.isFinite), `${id}.${s.id} lies nowhere`); if (!s.door) { const q = W.parts[id][s.id]; assert.ok(q?.name && q.line && q.story, `${id}.${s.id} says nothing`); assert.ok(q.story.split(/\s+/).length <= 50, `${id}.${s.id} is long`); } if (s.name) assert.ok(W.labels[s.name], `${id}: ${s.name} has no name`); }
    assert.deepEqual(Object.keys(W.parts[id]).filter(k => !['joined', 'veins'].includes(k)).sort(), p.spots.filter(s => !s.door).map(s => s.id).sort(), `${id}: a story of a thing that is not there`);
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
    for (const k of ['put', 'machine', 'after', 'name', 'keeps', 'guess', 'whole', ...(id === 'veins' ? ['lead'] : ['first', 'package'])]) assert.ok(W.borrow[id][k], `${id}: ${k}`);
    for (const f of p.from) assert.ok(FACTS.some(x => x.id === f) || brainFact(f), f);
    for (let n = 1; n <= FITS; n++) for (const supply of [0.12, 0.2, V_TOP]) for (const whole of [true, false]) { const now = { supply, answers: n }, say = saysOf(id, whole ? null : id, now).split('.').reduce((o, k) => o[k], W.borrow), fill = numbersOf(id, now); assert.ok(say, `${id} says nothing of ${n}`); for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b in fill, b); assert.ok(judge(id, now).problem >= 0); }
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
  for (const n of [1, 20, FITS]) { assert.equal(as('gate', n).all, as(null, n).all); assert.ok(as('both', n).all > as('contact', n).all && as('both', n).all > as('both', n, 0.2).all && as('both', n).quick <= 3.001); }
  assert.deepEqual([as(null, 20), as('contact', 20), as('both', 20)].map(j => j.problem), ['package', 'switch', 'blocks'].map(layer));
  assert.equal(as('both', 1).problem, layer('package'));
  assert.ok(as('both', 40).all > as(null, 40).all && as('contact', 40).all < as(null, 40).all && as('both', FITS).all < as(null, FITS).all);
  for (const [set, own] of Object.entries(SETS)) { assert.equal(setOf([...own].reverse()), set); for (const p of own) assert.ok(SETS[without(set, p)]?.length === own.length - 1 || own.length === 1); }
  /* and whatever is asked, there is a sentence for it, and it names the layer rightly */
  for (let n = 1; n <= FITS; n++) for (const supply of [0.12, 0.2, 0.5, V_TOP]) for (const part of [null, ...SETS.both]) {
    const now = { supply, answers: n }, key = saysOf('both', part, now), say = key.split('.').reduce((o, k) => o[k], W.borrow), fill = numbersOf('both', now); assert.ok(say, key);
    for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b in fill, b);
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
  for (const n of [1, 20, FITS]) { const w = waitAt(n, 2, { high: 6 }); near(as('fold', n, 6).all, w.all); near(as('fold', n, 6).warm, w.warmest); assert.equal(as('veins', n).all, as(null, n).all); assert.equal(as('veins', n).energy, as(null, n).energy); assert.ok(as('veins', n).warm < as(null, n).warm); }
  /* with many answers there is a best height, and over it a higher pile is a slower one; with vessels every piece more helps */
  const alone = [4, 5, 6, 7, 8].map(h => as('fold', FITS, h)), both = [4, 5, 6, 7, 8].map(h => as('folded', FITS, h)), best = alone.reduce((a, j, i) => (j.all > alone[a].all ? i : a), 0);
  assert.ok(best > 0 && best < 4 && alone[4].hot); near(alone[4].warm, MOST_WARM); assert.equal(alone[4].problem, layer('package'));
  both.forEach((j, i) => { assert.ok(!i || j.all > both[i - 1].all); assert.ok(j.all >= alone[i].all && j.warm < 60); });
  assert.ok(as('folded', FITS, HIGHEST).all > 1.4 * alone[4].all); near(as('folded', 1).all, as('fold', 1).all);   // while nothing is too warm they are of no use
  /* by hand: 54.7 degrees for 1.3 W on a mm2 */
  near(WATER, 54.7 / 1.3);
  /* what may lie together, and the words for whatever is asked */
  assert.deepEqual(beside(['fold'], 'veins'), ['fold', 'veins']); assert.deepEqual(beside(['gate', 'contact'], 'fold'), ['fold']); assert.deepEqual(beside(['cell'], 'gate'), ['gate']); assert.equal(setOf(['veins', 'fold']), 'folded');
  for (const set of ['fold', 'veins', 'folded']) for (const at of [null, ...SETS[set], ...(set === 'veins' ? [] : BESIDE.fold)]) for (const n of [1, 20, 60, FITS]) for (const high of [FLAT, HIGHEST]) {
    const now = { supply: V_TOP, answers: n, high }, key = saysOf(set, at, now), say = key.split('.').reduce((o, k) => o[k], W.borrow), fill = numbersOf(set, now); assert.ok(say, key); for (const [, b] of say.matchAll(/\{(\w+)\}/g)) assert.ok(b in fill, b);
  }
  for (const set of ['fold', 'folded']) assert.ok(W.borrow[set].titles.package && W.borrow[set].sides.package);
});

test('vessels come in over the plates of the lab, stand as high as the piles, and go again', () => {
  const p = createStack(stage, kit, TODAY.map((q, i) => (i === 1 ? veined(q, 'box') : i === 2 ? veined(beneath.package, 'piles') : q))).sets[0], in_ = q => q.spots.find(s => s.id === 'veins');
  for (const q of [p[1], p[2]]) { const n = q.spots.length; q.update(1, { ...step, veins: 0 }); assert.ok(!in_(q)); q.update(1.1, { ...step, veins: 1 }); assert.ok(in_(q).boxes.length); q.update(1.2, { ...step, veins: 0 }); assert.ok(!in_(q)); assert.equal(q.spots.length, n); }
  p[2].update(2, { ...step, still: true, veins: 1, set: { high: FLAT } }); const low = in_(p[2]).at[1]; p[2].update(2.1, { ...step, still: true, veins: 1, set: { high: HIGHEST } }); assert.ok(in_(p[2]).at[1] > low + 5);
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

test('every word is whole, no number is typed into one, and every fact has a source', () => {
  const app = read('../brain/app.js') + read('../brain/parts.js'), known = new Set([...app.matchAll(/(\w+)(?=: |,| \}|\})/g)].map(m => m[1]));
  const walk = (o, at = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'object') { walk(v, `${at}${k}.`); continue; } assert.doesNotMatch(v.replace('for 1 on', ''), /\d/, `${at}${k} types a number`); for (const [, b] of v.matchAll(/\{(\w+)\}/g)) assert.ok(known.has(b), `${at}${k}: {${b}}`); } };
  walk(W);
  assert.deepEqual(Object.keys(W.layers), ['whole', ...LAYERS.map(l => l.id)]);
  for (const [id, l] of Object.entries(W.layers)) { assert.ok(l.keeps && l.guess, `${id}: what is real and what is guessed`); assert.ok(l.lead.split(/\s+/).length <= 22, `${id}: its line is long`); }
  for (const f of BRAIN) { assert.match(f.url, /^https:/); assert.ok(f.source && f.verified && f.kind && app.includes(`'${f.id}'`), `${f.id} is not used`); }
  assert.match(brainFact('body-from-scans').detail, /CC Attribution 4\.0/); for (const d of ['person', 'cut']) assert.match(data[d].credit, /BodyParts3D.*CC Attribution 4\.0/);
});

test('the page itself can be read by the browser', () => { const r = spawnSync(process.execPath, ['--check', fileURLToPath(new URL('../brain/app.js', import.meta.url))], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); });
