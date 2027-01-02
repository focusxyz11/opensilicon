/* What is still open (lab/seventeen.js, lab/choices.js, kit/question.js, kit/worlds.js): which choice each big question is about, where in the stack it is met, its thing in four
   worlds, and the way in, on and back. The last tests need a browser; where there is none they are skipped */

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, LAYERS, MACHINES, has, find } from '../lab/atlas.js';
import { CHOICES, choiceOf } from '../lab/choices.js';
import { HOME, LIT, homeOf, livesIn, metAt, stuckOn } from '../lab/seventeen.js';
import { raisedBy, splitThing, thingsAt } from '../lab/things.js';
import { stuckAt } from '../lab/stuck.js';
import { part, word } from '../words/index.js';
import { CARDS } from '../cards/index.js';
import { STRETCH } from '../cards/efficiency-sides.js';
import cardWords from '../words/en/cards.js';
import questionWords from '../words/en/questions.js';
import { checkEngine, runEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import ball from '../engines/ball.js';
import turning from '../engines/turning.js';
import twice, { HIDDEN, ONE, OTHER } from '../engines/twice.js';
import wait from '../engines/wait.js';
import { FITS } from '../engines/today.js';
import cast, { CHIPS, dayOf, LATER } from '../engines/cast.js';
import { COMES, FLOOR, monthsAt, STEP } from '../cards/fluid-sides.js';
import * as glass from '../cards/perfect-sides.js';
import { STOPS } from '../cards/time.js';
import exhaust from '../engines/exhaust.js';
import line, { evenly, MOST as SIXTH } from '../engines/line.js';
import { LIGHT } from '../engines/rebound.js';
import scribe from '../engines/scribe.js';
import wafer from '../engines/wafer.js';
import { DEEP, LONG, NUMBERS } from '../engines/rounded.js';
import fluid, { asInput as built, idleOf, WORLDS } from '../engines/fluid.js';
import loosen, { WORK } from '../engines/loosen.js';
import sums, { asInput as asStreams } from '../engines/sums.js';
import signal, { misread } from '../engines/signal.js';
import analog from '../engines/analog.js';
import tape, { LIMIT as FAR, MACHINES as FIVE, STATES, tapeAt } from '../engines/tape.js';
import topple, { setUp, DIGITS as LINES, EACH, MOST as LARGEST } from '../engines/topple.js';
import { follow, reads as readsOf } from '../engines/adder.js';
import grip, { FINGERS as TEN } from '../engines/grip.js';
import pull, { FINGERS, HIGH, LINKS, MOST, pointsOf, stoneAt, WIDE } from '../engines/pull.js';
import foresee, { FIRST, LAST, middleAt } from '../engines/foresee.js';
import { asInput, atLeast, default as vote, PLAIN } from '../engines/vote.js';
import { BOARD, onBoard } from '../engines/tries.js';
import placing, { PARTS, WIRES } from '../engines/placing.js';
import looking, { ASKED, LOOKS, NAMES, MIDDLE, nearestOf, vaseAt, yoursFor } from '../engines/looking.js';
import plans, { FIRST as FEW, SHOWN, hottest, planAt, roads } from '../engines/plans.js';
import { createTools } from '../cards/tools.js';
import * as THREE from '../kit/vendor/three.min.js';
import flock, { BIRDS, SEES } from '../engines/flock.js';
import loop from '../engines/loop.js';
import marks, { SUMS } from '../engines/marks.js';
import { serve } from './serve.mjs';
import { open } from './screen.mjs';
import { against } from '../kit/say.js';

const IDS = QUESTIONS.map(q => q.id);

test('every question stands at one layer that it reaches, in a sentence of its own, and every layer has one', () => {
  assert.deepEqual(Object.keys(HOME).sort(), [...IDS].sort());
  for (const id of IDS) assert.ok(livesIn(id).includes(LAYERS.findIndex(l => l.id === HOME[id])), `${id} does not reach ${HOME[id]}`);
  LAYERS.forEach((l, i) => { assert.ok(homeOf(i).length >= 1 && homeOf(i).length <= 4, l.id); assert.ok(stuckOn(i).length, `nobody was stuck at ${l.id}`); });
const short = IDS.map(id => word(`questions.${id}.short`)); assert.equal(new Set(short).size, short.length); for (const t of short) assert.ok(t.split(' ').length <= 11 && t.endsWith('?'), t);
});

test('each lights one to three layers, from the top down, every piece has its name, and leads to a thing that raises it', () => {
  assert.deepEqual(Object.keys(LIT).sort(), [...IDS].sort());
  for (const [id, all] of Object.entries(LIT)) {
    assert.ok(all.length >= 1 && all.length <= 3, id);
    const at = all.map(([l]) => LAYERS.findIndex(p => p.id === l));
    assert.ok(at.every((k, i) => k >= 0 && (!i || k > at[i - 1])), `${id}: ${at}`);
    for (const [layer, piece, to] of all) { assert.ok(part(layer, piece).name, `${layer} ${piece}`); assert.ok(raisedBy(id).includes(to) || stuckAt(layer, piece)?.q.includes(id), `${to} does not raise ${id}`); }
  }
  for (const p of LAYERS) assert.ok(Object.values(LIT).some(all => all.some(([l]) => l === p.id)), `no question lives at ${p.id}`);
});

test('every question is about one of the five choices, and so is every machine but today’s; and the small stack on its page leads to a thing that is there', () => {
  assert.deepEqual(CHOICES.flatMap(c => c.asks).sort(), [...IDS].sort()); assert.deepEqual(CHOICES.flatMap(c => c.tries).sort(), MACHINES.slice(1).map(m => m.id).sort());
  for (const c of CHOICES) { assert.ok(c.asks.length >= 2 && c.asks.length <= 4, c.id); for (const k of ['name', 'line', 'tried']) assert.ok(word(`lab.choices.${c.id}.${k}`)); assert.match(word(`lab.choices.${c.id}.name`), /\?$/); assert.equal(word(`lab.choices.${c.id}.tried`).endsWith(':'), c.tries.length > 0, c.id); }
  for (const id of IDS) { const met = metAt(id); assert.ok(choiceOf(id)); assert.deepEqual(met.flatMap((m, i) => (m ? [i] : [])), livesIn(id), `${id}: as many layers as it reaches`); for (const m of met) if (m) { const { address, id: thing } = splitThing(m.to); assert.ok(find(address) && thingsAt(address).includes(thing), `${id}: ${m.to}`); } }
});

test('every question has a card: its thing in four worlds, its words, and somewhere to live', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), [...IDS].sort()); assert.deepEqual(Object.keys(cardWords).sort(), [...IDS].sort());
  for (const id of IDS) {
    const c = CARDS[id], w = cardWords[id]; for (const k of ['hand', 'chip', 'ai', 'beyond']) assert.equal(typeof c[k], 'function', `${id} ${k}`);
    for (const k of ['do', 'low', 'mid', 'high', 'chip', 'ai', 'beyond']) assert.ok(w[k], `${id} ${k}`);
    for (const k of ['chip', 'ai', 'beyond']) assert.ok(w.does[k] && w.does[k].split(' ').length <= 6, `${id}: what the hand does under ${k}`);
    assert.ok(livesIn(id).length, `${id} lives nowhere`);
    /* what is worked out has words for every number, at every place of the hand */
    for (const [k, f] of Object.entries(c.works ?? {})) assert.ok(w.against[k], `${id} ${k}`);
    for (const [k, f] of Object.entries(c.works ?? {})) for (const u of [0, 0.37, 1]) for (const [n, v] of Object.entries(f(u))) assert.ok(Number.isFinite(v) && w.reads[n], `${id} ${k} ${n}`);
  }
});

test('Physics: the pen is as far off as the engine says and red past 5%, the square is the energy that keeps the bits apart, and as many answers are red as a mind has lost', () => {
  const { works, hand, chip, ai, look } = CARDS.physics, at = [0, 0.3, 0.5, look.show, 1], shake = u => 1 + 2 * u; for (const k of ['hand', 'chip', 'ai']) assert.ok(Object.values(works[k](0)).every(v => Math.abs(v - 1) < 1e-9), k);
  /* the scenes themselves, with nothing to draw on: what is put is kept, in the order it was made in */
  const build = scene => { const many = [], solid = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), xyz = () => { const v = { set: (x, y, z) => Object.assign(v, { x, y, z }) }; return v; }; const set = scene({ T: any, ink: 'ink', blend: a => a, group: () => any, mat: c => c, mesh: (geo, col) => { const m = { col, position: xyz(), scale: xyz(), rotation: xyz() }; solid.push(m); return m; }, many: (geo, col) => { const m = { col, all: [], put: (i, p, size, r, c) => { m.all[i] = { p, size, col: c }; }, rod: (i, a, b, w) => { m.all[i] = { a, b, w }; }, done: (n = m.all.length) => { m.all.length = n; } }; many.push(m); return m; } }); return (u, t = 0) => { set(u, t, 0); return { many, solid }; }; };
  const cord = build(hand), bits = build(chip), mind = build(ai);
  for (const u of at) for (const t of [0, 5]) {
    const { matter } = runEngine(sums, { noise: 0.08 * shake(u), ...asStreams(Array(6).fill(1)) }).values, { many } = cord(u, t), [blue, ink, red] = [many.find(m => m.col === '#3b74e6'), ...many.slice(-3, -1)].map(m => m.all), full = 12, right = new Map(blue.map(l => [l.a[0].toFixed(6), l.a[1]]));
    const offs = l => l.map(q => Math.abs(q.a[1] - right.get(q.a[0].toFixed(6))) / full), all = [...offs(ink), ...offs(red)]; assert.equal(all.length, blue.length); assert.ok(Math.abs(all.reduce((s, v) => s + v, 0) / all.length / matter - 1) < 0.03, `${u} ${t}`); assert.ok(offs(ink).every(v => v <= 0.05 + 1e-9) && offs(red).every(v => v > 0.05), 'red is more than 5% off');
    /* the cord is as long as it was: where the wheels have gone, its end has gone */
    const rods = many.find(m => m.all.length === 8).all, length = rods.reduce((s, r) => s + Math.abs(r.a[1] - r.b[1]), 0) - (rods[7].a[1] - rods[7].b[1]), end = blue.reduce((a, l) => (l.a[0] > a[0] ? l.a : a), [-99]); assert.ok(Math.abs(length - end[1] - (cord.long ??= length - end[1])) < 0.5, `${u} ${t}`);
  }
  for (const u of at) { const { solid } = bits(u), { x, z } = solid[0].scale, { energy, apart } = works.chip(u), one = bits(0).solid[0].scale.x; bits(u); assert.ok(Math.abs(x * z / one ** 2 - energy) < 1e-9 && Math.abs(x / one - apart) < 1e-9); assert.ok(Math.abs(energy - runEngine(signal, { swing: 0.5 * shake(u) }).values.energy / 0.25) < 1e-9 && Math.abs(misread(0.12 * shake(u) / (0.5 * shake(u))) - misread(0.24)) < 1e-12, 'no more are misread'); }
  for (const u of at) { const { left } = runEngine(analog, { noise: shake(u) }).values, tiles = mind(u).many.find(m => m.all.length === 100).all; assert.equal(tiles.filter(q => q.col === '#e0561f').length, 100 - Math.round(left), `${u}`); }
  /* the sign over the board: just one is seen wherever the hand is, and it says how many are ticked */
  { const signs = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), many = [], T = new Proxy({ Sprite: class { constructor() { this.scale = { set(x, y) { Object.assign(this, { x, y }); } }; this.position = { set() {} }; this.material = { color: any }; this.visible = true; this.text = said; signs.push(this); } } }, { get: (o, k) => o[k] ?? any }); let said = null;
    globalThis.document = { createElement: () => ({ getContext: () => ({ measureText: () => ({ width: 100 }), fillText: (l, _, y) => { if (y < 60) said.length = 0; said.push(l); } }) }) };
    try {
      const spot = () => ({ set() {} }), set = ai({ T: new Proxy(T, { get: (o, k) => { if (k === 'Sprite') said = []; return o[k]; } }), ink: 'ink', group: () => ({ position: spot(), rotation: {}, add() {} }), mat: c => c, mesh: () => ({ position: spot(), scale: spot(), rotation: {} }), many: () => { const m = []; many.push(m); return { put: (i, p, size, r, col) => { m[i] = col; }, rod() {}, done() {} }; } }), seen = [];
      for (let k = 0; k <= 200; k++) { const u = (k <= 100 ? k : 200 - k) / 100; set(u, 0, 0); const now = signs.filter(s => s.visible); assert.equal(now.length, 1, `${u}`); const right = many.find(m => m.length === 100).filter(col => col !== '#e0561f').length; assert.equal(now[0].text.join(' ').replaceAll('\u00a0', ' '), cardWords.physics.right.replaceAll('\u00a0', ' ').replace('{n}', right), `${u}`); seen.push(right); }
      assert.ok(seen[50] >= 99 && seen[100] < 25, 'nothing is lost for long, and then much of it'); assert.equal(signs.length, new Set(seen).size, 'none is made twice');
    } finally { delete globalThis.document; } }
});

test('Geometry: apart is cooler and further, in the hand and on the chip, and neither shape has both', () => {
  for (const k of ['hand', 'chip']) { const at = [0, 0.25, 0.5, 0.75, 1].map(CARDS.geometry.works[k]); for (let i = 1; i < at.length; i++) assert.ok(at[i].cool > at[i - 1].cool && at[i].trip > at[i - 1].trip, `${k} ${i}`); }
  const v = runEngine(ball, { spacing: 2 }).values; assert.equal(v.trip, 2); assert.equal(v.heat, 0.5 / 2 + 0.5 / 4);
});

test('the pages of the questions do not grow without end: whoever adds a sentence takes one out', () => {
  const count = v => (typeof v === 'string' ? v.split(/\s+/).length : Object.values(v ?? {}).reduce((n, x) => n + count(x), 0)), long = IDS.map(id => [id, count(questionWords[id]) + count(cardWords[id].sides)]);
  for (const [id, n] of long) assert.ok(n <= 900, `${id}: ${n} words`); assert.ok(long.reduce((n, [, x]) => n + x, 0) <= 11300, 'all of them');
});

test('what a hand did to a picture is said as a sentence, and a number that has not changed is not counted', () => {
  for (const id of IDS) for (const [k, f] of Object.entries(CARDS[id].works ?? {})) for (const u of [0, 0.37, 1]) { const said = against(id, f(u), word(`cards.${id}.against.${k}`)); assert.match(said, /^[A-Z][^×{}]+: \S/, `${id} ${k}: ${said}`); assert.ok(!/NaN|undefined|: 1 times|, 1 times/.test(said), said); }
  assert.match(against('digital', { less: 1.8, sum: 1.01 }, 'So'), /^So: 1.8 times .*, about the same sum$/); assert.equal(against('fluid', { done: 1, energy: 1 }, 'So'), 'So: nothing has changed yet');
});

test('Digital: as many heights as the picture has, as many red as the wire misreads, and a balance that leans as the two sums differ, and hardly, though every number in one pan is rough', () => {
  const { works, hand, chip, ai, look } = CARDS.digital, at = [0, 0.1, 0.25, look.show, 0.5, 0.7, 1]; assert.deepEqual([works.hand(1), works.chip(0.5), works.ai(0)], [{ heights: 1 }, { wrong: 1 }, { less: 1, sum: 1 }]);
  /* the scenes themselves, with nothing to draw on: what is put is kept */
  const build = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }); const set = scene({ T: any, ink: 'ink', blend: a => a, group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { put: (i, p, size, r, col) => { m.all[i] = { p, size, col }; }, rod: () => {}, all: [], done: (n = m.all.length) => { m.all.length = n; } }; made.push(m); return m; } }); return (u, t = 0, dt = 0) => { set(u, t, dt); return made.map(m => m.all); }; };
  const wave = build(hand), wire = build(chip), pans = build(ai), heights = all => new Set(all.map(c => c.size[1].toFixed(9))).size;
  for (const u of at) for (const t of [0, 7]) { const [all] = build(hand)(u, t); assert.equal(all.length, LONG * DEEP); assert.equal(heights(all), 2 * works.hand(u).heights, `heights ${u} ${t}`); }
  wave(0); for (let k = 0; k < 120; k++) wave(1, Math.min(1, k / 60), 1 / 60); assert.ok(wave(1, 1, 1 / 60)[0].every(c => Math.min(Math.abs(c.size[1] - 2), Math.abs(c.size[1] - 20)) < 0.1), 'gently, and it ends');
  /* the border: a sheet of glass, just between what is called something and what is not */
  { const all = [], solid = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), xyz = () => ({ set(x, y, z) { Object.assign(this, { x, y, z }); } }), set = hand({ T: any, blend: (a, b, t) => t, group: () => any, mat: c => c, mesh: (geo, col) => { const m = { col, position: xyz(), scale: xyz() }; solid.push(m); return m; }, many: () => ({ put: (i, p, size, r, col) => { all[i] = { x: p[0], called: col }; }, done: () => {} }) });
    for (const u of at) { set(u, 0, 0); for (const { col, position: { x } } of solid) { assert.equal(col, '#3b74e6'); assert.ok(all.every(c => (c.called === 1) === (c.x < x)) && all.every(c => Math.abs(c.x - x) > 0.69), `the border, ${u}`); } } }
  for (const u of at) { const red = wire(u)[1].filter(b => b.col === '#e0561f').length, { wrong } = runEngine(signal, { swing: 0.64, line: 0.9 * (u - 0.5) }).values; assert.ok(Math.abs(red - 20 * wrong) <= 0.5 + 1e-9, `${red} red, ${20 * wrong} said, ${u}`); }
  assert.equal(wire(0.5)[1].filter(b => b.col === '#e0561f').length, 0); assert.equal(wire(look.show)[1].filter(b => b.col === '#e0561f').length, 1, 'the page opens with one misread');
  /* the pans: a post for each number, as high as it is large; at the right the first ones, and no others, have only two heights, or none; and what stands there is together as much as the engine says */
  const share = b => b.size[1] < 0.121 ? 0 : b.size[1]; for (const u of at) { const all = pans(u)[0], n = NUMBERS.length, exact = all.slice(0, n), rough = all.slice(n), called = Math.round(n * u), sum = a => a.reduce((x, b) => x + share(b), 0); assert.equal(all.length, 2 * n); assert.ok(Math.abs(sum(rough) / sum(exact) - works.ai(u).sum) < 2e-3 && Math.abs(works.ai(u).sum - 1) < 0.04, `${u}`);
    assert.ok(new Set(rough.slice(0, called).map(b => share(b).toFixed(6))).size <= 3); rough.slice(called).forEach((b, i) => { assert.equal(b.size[1], exact[called + i].size[1]); assert.ok(b.p[0] > 0 && exact[i].p[0] < 0); }); }
  { const beams = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), spot = () => ({ x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }); } }), meshes = [], set = ai({ T: any, ink: 'ink', blend: a => a, group: () => ({ rotation: {}, position: {} }), mat: () => any, mesh: () => { const m = { position: spot(), scale: spot(), rotation: { z: null } }; meshes.push(m); return m; }, many: () => ({ put: () => {}, rod: () => {}, done: () => {} }) });
    for (const u of at) { set(u, 0, 0); const lean = meshes.map(m => m.rotation.z).find(z => z !== null), [a, b] = meshes.slice(-2).map(m => m.position.y), { sum } = works.ai(u); assert.ok(Math.abs(lean) < 0.09 && (sum === 1 ? a === b : Math.sign(a - b) === Math.sign(sum - 1)), `the heavier pan is the lower one, ${u}`); beams.push(-lean / (sum - 1)); } const told = beams.filter(Number.isFinite); assert.ok(told.length > 4 && told.every(x => x > 0 && Math.abs(x - told[0]) < 1e-6)); }
  assert.ok(works.ai(1).less > 10 && NUMBERS.every(v => Math.abs(Math.round(2 * v) / 2 - v) > 0), 'each one is off');
});

test('Time: a faster world leaves what was learned of it further behind, as the memory run step by step says too; and while one number comes, a sum is laid for every tick; and the hand is where its two memories leave it', () => {
  for (const [pace, memory] of [[0.04, 50], [0.5, 20], [1.2, 50], [4, 3]]) {
    let x = 0, y = 0, a = 0; for (let k = 0; k < 4000; k++) { a = k * pace / 100 * 2 * Math.PI; x += (Math.cos(a) - x) / memory; y += (Math.sin(a) - y) / memory; }
    const v = runEngine(turning, { pace, memory }).values, late = (a - Math.atan2(y, x)) * 180 / Math.PI % 360; assert.ok(Math.abs(late - v.behind) < 1e-6 && Math.abs(Math.hypot(x, y) - v.left) < 1e-9, `${pace} ${memory}: ${late} ${v.behind}`);
  }
  const { hand, chip, beyond } = CARDS.time.works, us = [0, 0.25, 0.5, 0.75, 1], h = us.map(hand), c = us.map(chip); assert.deepEqual([h[0], c[0], beyond(0)], [{ pace: 1, behind: 1 }, { ticks: 1 }, { off: 1 }]);
  for (let i = 1; i < us.length; i++) { assert.ok(h[i].pace > h[i - 1].pace && h[i].behind > h[i - 1].behind); assert.ok(c[i].ticks > c[i - 1].ticks); }
  /* the scene itself, with nothing to draw on: what is red lies along the way of the world, from where the arrow points to where the world is, and is as long as the engine says; and where a hand has moved, it comes to that */
  const ways = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = CARDS.time.hand({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = []; ways.push(m); return { put: () => {}, rod: (i, a, b) => { m[i] = [a, b]; }, done: () => {} }; } });
  const turned = ([x, y], [p, q]) => Math.atan2(x * q - y * p, x * p + y * q) * 180 / Math.PI, red = () => ways[0].reduce((s, [a, b]) => s + turned(b, a), 0), says = u => runEngine(turning, { pace: 0.04 * hand(u).pace }).values.behind; assert.equal(ways.length, 1);
  for (const u of us) { set(u, 0, 0); assert.ok(Math.abs(red() - says(u)) < 1e-6, `red, ${u}`); ways[0].slice(1).forEach(([a], i) => assert.deepEqual(a, ways[0][i][1], 'in one piece')); }
  for (const u of [1, 0]) { for (let k = 0; k < 600; k++) set(u, 0, 1 / 60); assert.ok(Math.abs(red() - says(u)) < 1e-6, `after a while, ${u}`); }
  /* the number: as many sums lie there as the clock has ticked, it has gone as much of its way, and at the end it is with the adder */
  const lots = [], chipSet = CARDS.time.chip({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { put: [], rod: [], n: 0 }; lots.push(m); return { put: (i, p) => { m.put[i] = p; }, rod: (i, a, b) => { m.rod[i] = [a, b]; }, done: (n = Math.max(m.put.length, m.rod.length)) => { m.n = n; } }; } }), far = rs => rs.reduce((s, [a, b]) => s + Math.hypot(...a.map((v, i) => v - b[i])), 0), near = figure('shared-memory-measured', 'near').value; assert.equal(c[4].ticks, near);
  for (const u of us) { chipSet(u, 0, 0); const [lane, gone, , sums] = lots; assert.equal(sums.n, Math.round(near * u)); assert.ok(Math.abs(far(gone.rod.slice(0, gone.n)) / far(lane.rod) - Math.round(near * u) / near) < 1e-9, `${u}`); if (u === 1) gone.rod[gone.n - 1][1].forEach((v, i) => assert.ok(Math.abs(v - lane.rod.at(-1)[1][i]) < 1e-9)); }
  /* the hand: each try is what the source says of it; turned round, the first lesson seems gone, and then it comes back; and the hand in the picture stands where the push and the two leave it */
  const F = k => figure('two-memories-of-a-hand', k).value, at = tries => runEngine(twice, { tries }).values, end = ONE + OTHER; assert.ok(at(ONE - 1).slow > 3 * at(ONE - 1).quick && at(ONE - 1).back > 0.7);
  assert.ok(at(end).push === 0 && at(end).back < 0 && at(end).slow > 0.2 && at(end).quick < -0.4, 'it seems gone'); assert.ok(at(end + HIDDEN).back > 0.2 && Math.abs(at(end + HIDDEN).quick) < 0.001, 'and comes back'); for (let n = 0; n < end; n++) { const a = at(n), b = at(n + 1); assert.ok(Math.abs(b.quick - F('quick') * a.quick - F('learns') * (a.push - a.back)) < 1e-9 && Math.abs(b.slow - F('slow') * a.slow - F('learnsSlow') * (a.push - a.back)) < 1e-9, `${n}`); }
  const groups = [], spot = () => { const v = { x: 0, set(x, y, z) { Object.assign(v, { x, y, z }); }, setScalar() {} }; return v; }, node = () => ({ position: spot(), rotation: {}, scale: spot() }), handSet = CARDS.time.beyond({ T: any, ink: '', group: () => { const g = node(); groups.push(g); return g; }, mat: () => any, mesh: node, many: () => any }), offs = [];
  for (let k = 0; k <= 40; k++) { handSet(k / 40, 0, 0); offs.push([groups.at(-1).position.x, beyond(k / 40).off]); } const wide = offs[0][0]; assert.ok(wide > 5 && offs.every(([x, off]) => Math.abs(Math.abs(x) / wide - off) < 0.0051 && Math.abs(x) < 20) && offs.at(-1)[0] < 0, 'it ends on the side that it once pushed to'); const [, closer] = groups, big = u => { closer.scale.setScalar = v => { closer.s = v; }; handSet(u, 0, 0); return closer.s; }; assert.ok(big(0) === 1 && big(STOPS) === 1 && big(STOPS + 0.14) > 1.5 && big(1) === big(STOPS + 0.14), 'once it is let go one comes closer');
});

test('Compute: both threads in the hand and every part on the chip lie as the engines say, the straight ones are as long as the threads, and tries pass the idea while the words say so', () => {
  const { works, hand, chip } = CARDS.compute, at = [0, 0.25, 0.5, 0.75, 1], n = BOARD.length; assert.deepEqual([works.hand(0), works.chip(0)], [{ tries: 1, thread: 1 }, { swaps: 1, close: 1 }]);
  for (let i = 1; i < 5; i++) for (const [k, a, b] of [['hand', 'tries', 'thread'], ['chip', 'swaps', 'close']]) { const [p, q] = [at[i - 1], at[i]].map(works[k]); assert.ok(q[a] > p[a] && q[b] > p[b], `${k} ${i}`); }
  for (let u = 0; u <= 1; u += 0.01) { const { wire } = onBoard(works.hand(u).tries).values; if (u < 0.3) assert.ok(wire > 2, `far longer, ${u}`); if (u >= 0.78) assert.ok(wire < 1, `shorter, ${u}`); }
  /* the scenes themselves, with nothing to draw on: what is put is kept */
  const build = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { put: (i, p) => { m.all[i] = p; }, rod: (i, a, b) => { m.all[i] = [a, b]; }, all: [], done: () => {} }; made.push(m); return m; } }); return (u, dt) => { set(u, 0, dt); return made.map(m => m.all); }; };
  const long = ([a, b]) => Math.hypot(b[0] - a[0], b[2] - a[2]), threads = build(hand), block = build(chip);
  for (const u of at) {
    const [, ...both] = threads(u, 0), o = onBoard(works.hand(u).tries), rate = both.map((all, k) => { assert.equal(all.length, n); const thread = all.slice(0, n - 1).reduce((s, r) => s + long(r), 0); assert.ok(Math.abs(thread / 25 - [o.long.idea, o.long.found][k]) < 1e-9, `thread ${k}, ${u}`); return long(all[n - 1]) / thread; }); assert.ok(Math.abs(rate[0] - rate[1]) < 1e-9, 'one scale');
    const { at: places, values } = runEngine(placing, { tries: works.chip(u).swaps }), [parts] = block(u, 0), steps = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[2] - b[2])) / 5.6; assert.equal(new Set(places).size, PARTS); assert.equal(new Set(parts.map(String)).size, PARTS);
    assert.ok(Math.abs(WIRES.reduce((s, [a, b]) => s + steps(parts[a], parts[b]), 0) - values.wire) < 1e-9, `wires, ${u}`);
  }
  block(0, 0); const [end] = block(1, 0).map(a => a.map(p => [...p])); block(0, 0); let now; for (let k = 0; k < 72; k++) [now] = block(1, 1 / 60); now.forEach((p, i) => assert.ok(Math.hypot(p[0] - end[i][0], p[2] - end[i][2]) < 0.05, `part ${i} has come to its place`));
});

test('Trust: far more is tried and there is far more to try, what is lit is what was tried, and nearly all of it stays dark', () => {
  const { works, hand, chip, ai, beyond } = CARDS.trust, at = [0, 0.25, 0.5, 0.75, 1]; for (const k of ['hand', 'chip']) { const w = at.map(works[k]); const n = k === 'hand' ? 'all' : 'tries'; if (k === 'chip') assert.deepEqual(w[0], { [n]: 1 }); else assert.ok(w[0][n] > 10, 'even the shortest numbers are too much for a day'); for (let i = 1; i < 5; i++) assert.ok(w[i][n] > w[i - 1][n], `${k} ${i}`); }
  { const left = at.map(u => 1 - runEngine(exhaust, { bits: 35, machines: 1e4 * works.chip(u).tries }).values.day); left.forEach((d, i) => assert.ok(d > 0.9 && (!i || d < left[i - 1]), `and nearly all of it is left, ${i}`)); }
  /* the scenes themselves, with nothing to draw on: what is put is counted */
  const count = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }); const set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { size: [], put: (i, p, w) => { m.size[i] = w[0]; }, done: (n = m.size.length) => { m.size.length = n; } }; made.push(m); return m; } }); return u => { set(u, 0, 60); return made.map(m => m.size); }; };
  const block = count(hand), plate = count(chip), share = (bits, machines) => runEngine(exhaust, { bits, machines }).values.day;
  for (const [u, bits, machines] of [[0, 25, 1], [0.5, 31, Math.round(1e6 ** (6 / 11))], [1, 36, 1e6]]) { const [dark, lit] = block(u), now = share(bits, machines); assert.ok(Math.abs(lit.length - (dark.length + lit.length) * now) <= 0.5 && now < 0.1, `block ${u}`); assert.ok(Math.abs(works.hand(u).all * now - 1) < 1e-3, 'what is said is what the engine says'); assert.ok(Math.abs(works.hand(u).all * lit.length / (dark.length + lit.length) - 1) < 0.1, `and what is seen: the block is so many times what is lit, ${u}`); assert.ok([...dark, ...lit].every(w => w === lit[0]), 'pieces of one size'); }
  for (const k of ['day', 'dark']) assert.ok(word(`cards.trust.${k}`).split(' ').length <= 5, 'what is lit has a name, and what is dark');
  { const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const set = hand(h); for (let k = 0; k <= 11; k++) { set(k / 11, 0, 0); h.home.updateMatrixWorld(true); let low = 9; h.home.traverse(o => { if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { const m = new THREE.Matrix4(); o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); low = Math.min(low, m.elements[13] - m.elements[5] / 2); } }); assert.ok(low > -0.01 && low < 0.2, `it stands on the ground, ${k}: ${low}`); } }
  /* the hand builds it larger: the lit part grows, none of it goes dark again, and the dark outgrows it */
  { const all = []; let lay = null; const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }), set = hand({ T: any, ink: '', mat: () => any, group: () => ({ position: { set() {} } }), many: () => { const m = { at: [], put: (i, p) => { m.at[i] = String(p); }, done: n => { m.at.length = n; } }; (lay ??= []).push(m); return m; } }); for (let k = 0; k <= 11; k++) { set(k / 11, 0, 60); all.push(lay.map(m => [...m.at])); }
    all.forEach(([dark, lit], k) => { if (!k) return; const [was, had] = all[k - 1]; assert.ok(lit.length >= had.length && had.every(p => lit.includes(p)), `lit stays lit, ${k}`); assert.ok(dark.length > was.length && lit.length / dark.length <= had.length / was.length * 1.12, `${k}`); }); assert.ok(all[11][1].length > 4 * all[0][1].length && all[11][0].length > 20 * all[0][0].length); }
  for (const u of at) { const [dark, lit] = plate(u), now = share(35, 1e4 + 99e4 * u); assert.ok(Math.abs(lit.reduce((s, w) => s + w, 0) / dark[0] / 484 - now) < 1e-4 && now < 0.1, `plate ${u}`); }
  /* the aircraft, built with the real thing and with nothing to draw on: ever more of its parts are lit, none goes out again, and most are dark at the end */
  const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const set = beyond(h), many = [], c = new THREE.Color(), gold = new THREE.Color('#eeab3c'); h.home.traverse(m => m.isInstancedMesh && many.push(m));
  const lit = at.map(u => { set(u, 0, 0); return many.flatMap((m, k) => [...Array(m.count).keys()].filter(i => { m.getColorAt(i, c); return Math.hypot(c.r - gold.r, c.g - gold.g, c.b - gold.b) < 1e-3; }).map(i => `${k} ${i}`)); }), parts = many.reduce((n, m) => n + m.count, 0);
  assert.ok(parts > 100 && lit[0].length === 1); lit.forEach((l, i) => assert.ok(!i || (l.length > lit[i - 1].length && lit[i - 1].every(p => l.includes(p))), `aircraft ${i}`)); assert.ok(lit[4].length > parts / 6 && lit[4].length < parts / 3);
  /* the checkers: one more with every step, the first as soon as the hand moves; whoever is looked at is light and wears a tick, and the last one never is and does not */
  { const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const set = ai(h), many = [], m4 = new THREE.Matrix4(), size = (m, i) => { m.getMatrixAt(i, m4); return Math.hypot(...m4.elements.slice(0, 3)); }; h.home.traverse(m => m.isInstancedMesh && many.push(m)); const [box] = many, tick = many.find(m => m.geometry.type === 'ExtrudeGeometry'), hoods = many.find(m => m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.radiusTop === 1.9), light = i => { box.getColorAt(i, c); return c.r > 0.5; };
    for (const [u, all] of [[0, 2], [0.02, 3], [0.3, 3], [0.6, 4], [1, 5]]) { set(u, 0, 0); assert.equal(box.count, all, `machines, ${u}`); assert.equal(hoods.count, all - 1, 'each but the first looks at one'); for (let i = 0; i < all; i++) { assert.equal(light(i), i < all - 1, `light, ${u} ${i}`); assert.equal(size(tick, i) > 0.9, i < all - 1, `tick, ${u} ${i}`); } }
    set(0, 0, 0); for (let k = 0; k < 90; k++) set(1, 0, 1 / 60); assert.ok(box.count === 5 && light(3) && !light(4), 'and it comes to that where a hand has moved'); }
});

test('Build: as many pieces as the engine gives each machine, red where it says they are wrong, on steps as high as was asked for; the line grows, and then it breaks off', () => {
  const { works, hand, look } = CARDS.build, at = [...Array(21)].map((_, k) => k / 20), run = u => runEngine(line, evenly(works.hand(u).step)), all = at.map(run), work = all.map(o => o.values.works); assert.deepEqual(works.hand(0), { step: 1, last: 1 });
  work.forEach((n, k) => { assert.ok(!k || n <= work[k - 1], `${at[k]}`); assert.equal(works.hand(at[k]).last, all[k].made.filter(m => m.works).at(-1).parts / 8); if (k && n === 6) assert.ok(works.hand(at[k]).last > works.hand(at[k - 1]).last); });
  assert.deepEqual([0, look.show, 0.78, 1].map(u => run(u).values.works), [6, 6, 4, 3]); assert.ok(works.hand(1).last < works.hand(look.show).last / 2);
  for (const o of all) for (const m of o.made) assert.ok(m.parts < SIXTH || !m.works, 'one that was asked for more than the plan has never works');
  /* the scene itself, with nothing to draw on: what is put is counted */
  const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = hand({ T: any, ink: '', blend: () => 'grey', group: () => any, mat: () => any, mesh: () => any, many: (_, m, n) => { const e = { n, all: [], put: (i, p, size, r, col) => { e.all[i] = { p, size, col }; }, done: (k = n) => { e.all.length = k; } }; made.push(e); return e; } });
  for (const u of at) {
    set(u, 0, 0); const [{ all: pieces }, { all: steps }] = made, there = run(u).made.filter(m => !m.never), wrong = there.map(m => [...m.how].filter(([, w]) => w === 'wrong').length); assert.equal(steps.length, 6);
    const on = s => pieces.filter(p => Math.abs(p.p[0] - s.p[0]) < s.size[0] / 2); steps.forEach((s, i) => { const mine = on(s); assert.equal(mine.length, there[i]?.parts ?? 0, `${u} ${i}`); assert.equal(mine.filter(p => p.col !== 'grey').length, wrong[i] ?? 0, `${u} ${i} red`); assert.ok(Math.abs(s.size[1] - steps[0].size[1] - i * (steps[1].size[1] - steps[0].size[1])) < 1e-9); });
  }
});

test('Efficiency: one lamp while its words say one, then each takes less and all of them more, in the hand and on the chip', () => {
  const { hand, chip } = CARDS.efficiency.works, us = [...Array(101)].map((_, i) => i / 100);
  assert.deepEqual([hand(0), hand(0.28), chip(0)], [{ light: 1, total: 1 }, { light: 1, total: 1 }, { asked: 1, total: 1 }]); assert.ok(hand(0.45).light > 2);
  for (const f of [hand, chip]) { const at = us.map(f).map(({ light, asked = light, total }) => ({ asked, total })); at.slice(1).forEach((b, i) => { const a = at[i]; assert.ok(b.asked >= a.asked && b.total >= a.total - 1e-9 && b.total / b.asked <= a.total / a.asked + 1e-9, `${i}`); }); assert.ok(at[100].asked > 60 && at[100].total > 2); }
  for (const [u, n] of [[0.1, 1], [0.3, 4], [0.68, 16], [1, 64]]) assert.ok(Math.abs(chip(u).asked - n) < 1e-9, `${n} parts`);
  assert.ok(LIGHT > 1.33 && LIGHT < 1.35, 'light for each person against the energy it takes, 1800 to 2000');
});

test('Copy: the copy turns off by as much as its parts differ and is as thick as that costs; and on the chip the switches that are more alike are larger, and fewer have room', () => {
  const { works, hand, chip, look } = CARDS.copy, at = [0, 0.25, 0.5, 0.75, 1], energy = loose => runEngine(scribe, { loose }).values.energy; assert.deepEqual([works.hand(0), works.chip(0)], [{ alike: 1, energy: 1 }, { same: 1, room: 1 }]);
  for (const u of at) { const { alike, energy: e } = works.hand(u), c = works.chip(u); assert.ok(Math.abs(e - energy(0.5 / alike) / energy(0.5)) < 1e-9 && Math.abs(e - alike ** 2) < 1e-9 && Math.abs(c.room - c.same ** 2) < 1e-9, `${u}`); } assert.ok(works.hand(look.show).energy > 4 && works.chip(look.show).room > 4, 'it says something where nobody has moved it yet');
  /* the scenes themselves, with nothing to draw on: what is put is what is said */
  const put = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }), set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, blend: (a, b, t) => t, many: () => { const m = []; made.push(m); return { put: (i, p, size) => { m[i] = { p, size }; }, rod: (i, a, b, w) => { m[i] = { a, b, w }; }, done: (n = m.length) => { m.length = n; } }; } }); return u => { set(u, 0, 0); return made.map(m => [...m]); }; };
  const trees = put(hand), plate = put(chip), way = ({ a, b }) => { const d = b.map((x, k) => x - a[k]), l = Math.hypot(...d); return d.map(x => x / l); }, off = u => { const [first, copy] = trees(u); return first.reduce((s, e, i) => s + Math.hypot(...way(e).map((x, k) => x - way(copy[i])[k])), 0) / first.length; }, thin = trees(0)[1];
  for (const [i, u] of at.entries()) { const [first, copy] = trees(u); assert.equal(first.length, copy.length); copy.forEach((e, k) => assert.ok(Math.abs((e.w / thin[k].w) ** 2 / works.hand(u).energy - 1) < 1e-9, `as thick as it costs, ${u}`)); if (i) assert.ok(off(u) < off(at[i - 1]), `nearer, ${u}`); }
  assert.ok(off(0) / off(1) > 3.5, 'and about as much nearer as it says');
  const small = plate(0).at(-1).length - 1; for (const u of at) { const [all] = plate(u); assert.ok(Math.abs(small / (all.length - 1) / works.chip(u).room - 1) < 1e-9, `so many have room, ${u}`); }
  /* and what is said of the five: none at once, all of them after so many lessons, and in exact bodies at once */
  const five = (loose, n) => runEngine(scribe, { loose, one: n, two: n, three: n, four: n, five: n }).values.write; assert.deepEqual([five(0.01, 0), five(0.2, 0), five(0.2, 20)], [5, 0, 5]);
});

test('Fluid: the looser, the more work is done and the more energy it takes; what is red is what the engines say is turned away, what is gold is what is open, and a chip’s floor and bulk are its room and its power', () => {
  const { works, hand, chip, ai, look } = CARDS.fluid, at = [...new Set([0, 0.25, 0.5, look.show, 0.6, 0.75, 1])].sort((a, b) => a - b), lasts = u => runEngine(fluid, { world: 0, ...built([0], [1 - u]) }).values, near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, ${b}`);
  for (const k of ['hand', 'chip', 'ai']) { const w = at.map(u => Object.values(works[k](u))); assert.ok(w[0].every(v => v === 1), k); for (let i = 1; i < w.length; i++) assert.ok(w[i].every((v, n) => v > w[i - 1][n]), `${k} ${i}`); }
  const last = works.hand(1); assert.ok(last.done > 3 && last.energy > 6 * last.done, 'dear, for what it gains'); near(works.chip(1).room, 35, 1e-9, 'room'); near(works.chip(1).power, 14, 1e-9, 'power'); near(works.ai(1).fits, 100 / 59, 1e-9, 'fits');
  /* the scenes themselves, with nothing to draw on: what is put is kept */
  const build = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = scene({ T: any, ink: '', blend: (a, b, t) => t, group: () => any, mat: () => any, mesh: () => any, many: () => { const m = []; made.push(m); return { put: (i, p, size, r, col) => { m[i] = { p, size, col }; }, done: (n = m.length) => { m.length = n; } }; } }); return u => { set(u, 0, 0); return made; }; };
  const machine = build(hand), floor = build(chip), piles = build(ai), HOT = '#e0561f', AMBER = '#eeab3c', count = (all, col) => all.filter(b => b.col === col).length;
  /* a ball is red where the board under it is hard, and nowhere else; a cube never is; no more new work comes in a row than in the one after it, and none in the first; and wherever the hand is, the red is within two pieces of 48 of what the engine says */
  const board = u => {
    const [bars, , cubes, round] = machine(u), hard = b => { const at = bars.find(q => Math.abs(q.p[2] - b.p[2]) < 0.1 && Math.abs(q.p[0] - b.p[0]) < 2.2); return at.col <= 0.5; }, rows = {}; for (const b of round) { assert.equal(b.col === HOT, hard(b), `${u}`); rows[b.p[2]] = (rows[b.p[2]] ?? 0) + 1; }
    assert.ok(cubes.every(b => b.col !== HOT)); const each = Object.keys(rows).map(Number).sort((a, b) => a - b).map(z => rows[z]); assert.ok(each.every((n, k) => !k || n >= each[k - 1]) && cubes.filter(b => b.p[2] === Math.min(...cubes.map(q => q.p[2]))).length === 8);
    assert.ok(Math.abs(round.filter(b => b.col === HOT).length - 48 * lasts(u).away) < 2, `${u}`);
  };
  for (let k = 0; k <= 48; k++) board(k / 48); assert.ok(idleOf(WORLDS[0](1) - WORLDS[0](0), 1) < 0.1, 'the first work is the old work');
  for (const u of at) {
    const [bars, , cubes, round] = machine(u), red = round.filter(b => b.col === HOT); assert.equal(cubes.length + round.length, 48); near(red.length, 48 * lasts(u).away, 0.51, `turned away, as near as whole pieces go, ${u}`); near(bars.reduce((s, b) => s + b.col, 0) / bars.length, u, 1e-9, 'gold'); board(u);
    const [cells] = floor(u), { room, power } = runEngine(loosen, { open: u }).values, one = (1.85 * 0.86) ** 2, area = b => b.size[0] * b.size[2]; near(cells.reduce((s, b) => s + area(b), 0) / 9 / one, room, 1e-6, 'room'); near(cells.reduce((s, b) => s + area(b) * b.size[1], 0) / 9 / one / 5, power, 1e-6, 'power');
    const [blocks] = piles(u), { fits } = runEngine(loosen, { open: u }).values; assert.equal(count(blocks, HOT), 100 - Math.round(100 * fits)); assert.equal(count(blocks, AMBER), Math.round(100 * fits) - 59); assert.equal(blocks.length - count(blocks, HOT), 100, 'no part of the chip is lost');
  }
  for (const k of ['then', 'now']) assert.equal(WORK.reduce((s, w) => s + w[k], 0), 100);
  assert.equal(cardWords.fluid.kinds.length, WORK.length, 'each pile has its name');
});

test('Emergence: nobody flocks alone, one neighbour more and most do; a loop holds only where both hear each other well; digits grow evenly while whole sums jump; and each is seen as it is counted', () => {
  const { works, hand, chip, ai } = CARDS.emergence, at = [0, 0.25, 0.5, 0.75, 1], speed = sees => runEngine(flock, { sees }).values.speed;
  assert.deepEqual([works.hand(0), works.chip(0), works.ai(0)], [{ speed: 1 }, { left: 1 }, { digits: 1, sums: 1 }]); assert.ok(speed(0) < 0.1 && speed(3) < 0.5 && speed(4) > 0.7 && speed(7) > 0.85); for (let k = 1; k <= SEES; k++) assert.ok(speed(k) > speed(k - 1), `${k} neighbours`);
  assert.ok(works.hand(0.29).speed * speed(0) < 0.35 && works.hand(0.78).speed * speed(0) > 0.85, 'as the words beside it say');
  for (let i = 1; i < 5; i++) { const [a, b] = [at[i - 1], at[i]].map(u => ({ ...works.chip(u), ...works.ai(u) })); assert.ok(b.left > a.left && b.digits > a.digits && b.sums > a.sums && b.sums / a.sums > b.digits / a.digits); }
  const held = hears => runEngine(loop, { hears }).values.left; assert.ok(Math.abs(held(0) - Math.exp(-3)) < 1e-3 && held(2) > 0.9); for (const right of [0.45, 0.6, 0.9, 0.97]) { const { digits, sums, chance } = runEngine(marks, { right }).values; assert.ok(Math.abs(sums / SUMS - chance) <= 0.5 / SUMS + 1e-9 && Math.abs(digits - right) < 0.05, `${right}`); }
  /* the scenes themselves, with nothing to draw on: what is put is kept */
  const build = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = scene({ T: any, ink: '', blend: () => '', group: () => any, mat: () => any, mesh: () => any, many: () => { const all = []; made.push(all); return { put: (i, p, size, r, col) => { all[i] = { p, size, col }; }, rod: () => {}, aim: (i, a, b) => { all[i] = { a, b }; }, done: () => {} }; } }); return u => { set(u, 0, 0); return made; }; };
  const sky = build(hand); { const [birds] = sky(0.5), way = birds.map(({ a, b }) => b.map((x, c) => x - a[c])), first = runEngine(flock, { sees: 4 }).track[0]; assert.equal(birds.length, BIRDS); way.forEach((w, i) => w.forEach((x, c) => assert.ok(Math.abs(x - first.way[3 * i + c]) < 1e-9, `bird ${i}`))); }
  const gates = build(chip), sheet = build(ai); for (const u of at) { const [[low, high]] = gates(u); assert.ok(Math.abs((high.size[1] - low.size[1]) / 24 - works.chip(u).left * held(0)) < (u === 1 ? 0.003 : 1e-9), `levels ${u}`); const [tiles] = sheet(u), gold = tiles.filter(x => x.size[2] > 1); assert.equal(tiles.length, 5 * SUMS); assert.equal(gold.length / 5, works.ai(u).sums * runEngine(marks, { right: 0.45 }).values.sums, `sums ${u}`); }
});

test('Perfect: what is red on the wafer is what the engine says is late, as the words beside it count; and in the chip all take the voltage that the slowest needs to be in time', () => {
  const { works, hand, chip, look } = CARDS.perfect, at = [0, 0.25, 0.5, 0.75, 1], run = i => runEngine(wafer, i), late = clock => run({ clock }).values.late; for (const k of ['hand', 'chip']) assert.ok(Object.values(works[k](0)).every(v => v === 1), k);
  for (let i = 1; i < 5; i++) { const [a, b] = [at[i - 1], at[i]].map(u => ({ ...works.hand(u), ...works.chip(u) })); assert.ok(b.clock > a.clock && b.late > a.late && b.energy > a.energy, `${i}`); }
  assert.deepEqual([late(1), late(1 + 0.25 * look.show)], [3, 29], 'the page opens a tenth faster'); assert.ok(late(works.hand(0.78).clock) > 74, 'most of them');
  /* the scenes themselves, with nothing to draw on: what is put is kept */
  const build = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }); const set = scene({ T: any, ink: 'ink', blend: (a, b, t) => ({ t }), group: () => any, mat: () => any, mesh: () => any, many: () => { const m = { put: (i, p, size, r, col) => { m.all[i] = { p, size, col }; }, all: [], done: (n = m.all.length) => { m.all.length = n; } }; made.push(m); return m; } }); return (u, dt) => { set(u, 0, dt); return made.map(m => m.all); }; };
  const chips = build(hand), lanes = build(chip), red = all => all.filter(c => c.col.t === 1).length, none = all => all.filter(c => c.col.t === 0).length;
  for (const u of [0, 0.4, 1, 0, 0.7]) { const [all] = chips(u, 0), n = late(works.hand(u).clock); assert.deepEqual([red(all), none(all)], [n, 148 - n], `at once ${u}`); }
  chips(0, 0); let [now] = chips(1, 0.05); assert.equal(red(now), 3, 'gently'); for (let k = 0; k < 20; k++) [now] = chips(1, 0.05); assert.equal(red(now), late(works.hand(1).clock), 'and it ends');
  for (const u of at) { const [work, wait] = lanes(u, 0), { clock, energy } = works.chip(u), end = 38 / clock - 19, ends = work.map(b => b.p[0] + b.size[0] / 2); assert.equal(work.length, 14); assert.ok(Math.abs(Math.max(...ends) - end) < 1e-9, 'the slowest is just in time'); assert.equal(wait.length, 13, 'and all others wait'); for (const w of wait) assert.ok(Math.abs(w.p[0] + w.size[0] / 2 - end) < 1e-9); assert.ok(work.every(b => Math.abs(b.size[1] / 1.8 - energy) < 1e-9), 'as high as the energy'); }
});

test('Nature: the stones add any two numbers; what is blue is what the engine says is down, a digit stays blank until it is settled and never changes after, and the gates come to the same sum', () => {
  for (let a = 0; a <= LARGEST; a++) for (let b = 0; b <= LARGEST; b++) { const v = runEngine(topple, { a, b }).values, { shown } = setUp(a, b); assert.equal(v.sum, a + b, `${a} + ${b}`); assert.equal(v.shown, LINES + 1); assert.ok(shown.every(t => t <= LINES * EACH)); }
  assert.equal(runEngine(topple, { a: 4, b: 3 }).values.down, 0, 'where nothing is carried nothing falls'); assert.deepEqual(setUp(11, 5), { ...setUp(11, 5), digits: [0, 0, 0, 0, 1], shown: [2, 8, 14, 20, 24] }, 'from the right to the left'); assert.equal(runEngine(topple, { a: 11, b: 5, steps: 1 }).values.shown, 0, 'blank at first');
  const { works, hand, chip, beyond, look } = CARDS.nature, at = [0, 0.25, 0.5, 0.75, 1]; for (const k of ['hand', 'chip', 'beyond']) for (let i = 1; i < 5; i++) for (const n of Object.keys(works[k](0))) assert.ok(works[k](at[i])[n] > works[k](at[i - 1])[n], `${k} ${i}`);
  assert.ok(works.hand(0).long === 1 && look.show > 0.3 && look.show < 0.78); assert.equal(works.hand(0.78).long, works.hand(1).long, 'all are down from there on');
  /* the scenes themselves, with nothing to draw on: what is put is kept, and how far each digit is turned */
  const build = scene => { const made = [], groups = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), group = () => { const g = { position: { set: () => {} }, rotation: { x: null }, scale: any }; groups.push(g); return g; }; const set = scene({ T: any, ink: 'ink', blend: () => '', group, mat: () => any, mesh: () => any, many: () => { const m = { all: [], put: (i, p, size, r, col) => { m.all[i] = { p, size, r, col }; }, done: (n = m.all.length) => { m.all.length = n; } }; made.push(m); return m; } }); return u => { set(u, 0, 0); return { all: made[0].all, says: groups.filter(g => g.rotation.x !== null).map(g => g.rotation.x / Math.PI) }; }; };
  const stones = build(hand), gates = build(chip), rule = build(beyond), full = LINES * EACH;
  for (let k = 1; k <= full; k++) { const { all, says } = stones(0.78 * (k - 1) / (full - 1) + 1e-9), v = runEngine(topple, { a: 11, b: 5, steps: k }).values; assert.equal(all.length, full); assert.equal(all.filter(s => s.col !== 'ink').length, v.down, `${k} down`); assert.deepEqual(says.map(x => Number(x > 0.99)), setUp(11, 5).shown.map(t => Number(t <= k)), `${k} shown`); assert.equal(says.filter(x => x > 0.99).length, v.shown); for (let i = 1; i < full; i++) assert.ok(all[i - 1].r[2] >= all[i].r[2] - 1e-9 || all[i].r[2] > 1, 'each lies on the next'); }
  const ticks = follow(11, 5); for (const u of at) { const { all, says } = gates(u), k = works.chip(u).ticks; assert.equal(all.length, 45); says.forEach((x, p) => assert.equal(x, Number(ticks.slice(k).every(now => now.slice(p * 9, p * 9 + 9).every((g, j) => g === ticks[k][p * 9 + j]))), `${u} ${p}`)); } assert.equal(readsOf(ticks.at(-1)), 16); assert.ok([gates(0), gates(1), stones(1)].map(e => e.says.reduce((a, b) => a + b, 0)).every((n, i) => n === [0, 5, 5][i]));
  for (const u of at) assert.equal(rule(u).all.length, works.beyond(u).cells);
});

test('Nature, in the age of AI: five machines really run; three stop when the paper says, two are still running, and what is dark is what they wrote', () => {
  assert.deepEqual(checkEngine(tape, 'tape'), []); assert.deepEqual(STATES, [2, 3, 4, 5, 6]);
  const of = (machine, steps) => runEngine(tape, { machine, steps }), says = ['two', 'three', 'four'].map(k => figure('longest-that-stops', k).value);
  says.forEach((n, i) => { assert.ok(!of(i, n - 1).passes); assert.ok(of(i, n).passes && of(i, FAR).values.ran === n, `${i} stops at ${n}`); }); assert.deepEqual([3, 4].map(i => of(i, FAR).values.ran), [FAR, FAR]);
  assert.deepEqual([0, 1, 2].map(i => of(i, FAR).values.ones), [4, 5, 13], 'and it leaves as many signs as is known');
  const { works, ai } = CARDS.nature, all = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = ai({ T: any, ink: 'ink', blend: a => a, group: () => any, mat: () => any, mesh: () => any, many: () => { const m = []; all.push(m); return { put: (i, p, size, r, col) => { m[i] = { p, col }; }, done: () => {} }; } }); let was = 0;
  for (const u of [0, 0.2, 0.35, 0.5, 0.6, 0.9, 0.999]) { set(u, 0, 0); const [tiles, body] = all, n = works.ai(u).long; assert.ok(n > was); was = n;
    for (let i = 0; i < FIVE; i++) { const { ones, stopped, at } = tapeAt(i, n), row = tiles.slice(i * 27, i * 27 + 27); assert.equal(row.length, 27); assert.equal(row.filter(t => t.col === 'ink').length, ones.size, `${i} ${u}: all it wrote is in sight`); assert.equal(body[i * 3].col === '#3b74e6', !stopped); assert.ok(row.some((t, k) => Math.abs(t.p[0] - body[i * 3].p[0]) < 1e-6 && (t.col === 'ink') === ones.has(at)), 'it stands over its place'); } }
  assert.equal(all[1].filter((b, i) => i % 3 === 0 && b.col === '#3b74e6').length, 2, 'two still run');
});

test('Moore: a step for every two years up to the last chips known, each one higher; the blue ones are the line carried on; and on the chip every step is as large as the first, lifted by as many as the source says, one at first and all of them at last', () => {
  const { works, hand, chip } = CARDS.moore, most = figure('ideas-get-dearer', 'times').value, up = (which, a, b) => 2 ** (middleAt(which, b) - middleAt(which, a)); assert.deepEqual([works.hand(0), works.chip(0)], [{ switches: 1 }, { people: 1 }]);
  /* the scenes themselves, with nothing to draw on: what is put is what is said */
  const put = scene => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }), set = scene({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, many: () => { const m = []; made.push(m); return { put: (i, p, size) => { m[i] = { x: p[0], z: p[2], top: p[1] + size[1] / 2, size }; }, done: (n = m.length) => { m.length = n; } }; } }); return u => { set(u, 0, 0); return made; }; };
  const [built, blue] = put(hand)(1), tall = built.at(-1).top - built[0].top, at = i => (built[i].top - built[0].top) / tall * Math.log2(works.hand(1).switches); assert.equal(built.length, 26);
  built.forEach((s, i) => { const year = FIRST + 2 * i, now = works.hand(i / 25).switches; assert.ok(year <= LAST && Math.abs(now / up(0, FIRST, year) - 1) < 1e-9 && Math.abs(2 ** at(i) / now - 1) < 1e-9, `${year}`); assert.ok(!i || s.top > built[i - 1].top, `${year} goes up`); });
  const line = runEngine(foresee, { now: LAST, from: FIRST, which: 0 }).at, { top } = built[0]; blue.forEach((s, i) => { const year = 2023 + 2 * i; assert.ok(Math.abs((s.top - top) / tall * Math.log2(works.hand(1).switches) - Math.log2(line(year)) + middleAt(0, FIRST)) < 1e-9, `${year}`); assert.ok(s.top > (blue[i - 1] ?? built.at(-1)).top); });
  const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const lift = chip(h), all = []; h.home.traverse(m => m.isInstancedMesh && all.push(m)); const [steps, floors] = all, crew = all.find(m => m.geometry.type === 'LatheGeometry');
  const of = m => Array.from({ length: m.count }, (_, i) => { const a = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(); m.getMatrixAt(i, a); a.decompose(p, new THREE.Quaternion(), s); return { p, s }; }), near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-4, `${what}: ${a}, ${b}`);
  for (let k = 0; k < 5; k++) { lift(k / 4, 0, 0); const stones = of(steps), base = of(floors), men = of(crew); assert.equal(stones.length, k + 1);
    stones.forEach(({ p, s }, i) => { for (const c of 'xyz') near(s[c], stones[0].s[c], 'no step is larger'); if (i) near(p.y - stones[i - 1].p.y, stones[1].p.y - stones[0].p.y, 'nor higher over the last');
      const under = men.filter(m => Math.abs(m.p.x - p.x) < s.x / 2 && Math.abs(m.p.z - p.z) < s.z / 2 && m.p.y < p.y - s.y / 2 && m.p.y > base[i].p.y + base[i].s.y / 2); assert.equal(under.length, Math.round(most ** (i / 4)), `as many lift it as is said, ${i}`); if (i === k) assert.equal(works.chip(k / 4).people, under.length); });
    assert.equal(men.length, stones.reduce((n, _, i) => n + works.chip(i / 4).people, 0), 'and nobody stands idle'); }
  /* on the way: whoever is there stands under a step and never in it, none is there without its crew, the first is as large as ever, and the whole is seen from evenly further off */
  const heads = all.filter(m => m.geometry.type === 'SphereGeometry' && m.count === crew.count), seen = []; for (let j = 0; j <= 200; j++) { const u = j / 200; lift(u, 0, 0); h.home.updateMatrixWorld(true); const stones = of(steps), men = of(crew); near(stones[0].s.x, stones[0].s.y * 8.7 / 2.4, 'true in shape'); seen.push(h.home.children.map(g => g.scale.x).find(x => x !== 1) ?? 1);
    const want = CARDS.moore.works.chip(u).people, last = men.filter(m => Math.abs(m.p.x - stones.at(-1).p.x) < stones.at(-1).s.x / 2).length; assert.equal(men.length, stones.reduce((n, _, i) => n + works.chip(i / 4).people, 0), `each with its crew, ${u}`); assert.ok(last === want || stones.at(-1).s.x < stones[0].s.x, `${u}`);
    assert.equal(heads.length, 2); for (const m of heads.flatMap(of)) { const over = stones.find(({ p, s }) => Math.abs(m.p.x - p.x) < s.x / 2); assert.ok(over && m.p.y + m.s.y / 2 < over.p.y - over.s.y / 2, `no head in a step, ${u}`); } }
  for (let j = 1; j <= 200; j++) assert.ok(Math.abs(seen[j] / seen[j - 1] / (seen[1] / seen[0]) - 1) < 1e-9 && seen[j] < seen[j - 1], 'evenly');
  assert.equal(works.chip(1).people, most); assert.equal(against('moore', works.chip(1), 'So'), 'So: 18 times the researchers');
});

test('Body: one string bends every joint alike until it meets the stone, and none goes into it; what is pulled more is carried; the hand in the picture lies as the engine says, and the stone rises when it is carried; and what a chip fetches takes as many more beads than the work as the fact says', () => {
  const { works, hand, look } = CARDS.body, run = s => runEngine(pull, { pull: s }), at = [...Array(21)].map((_, i) => i / 20), carries = at.map(u => works.hand(u).carries), last = run(MOST).fingers;
  assert.equal(carries[0], 0); assert.ok(carries.every((c, i) => !i || c >= carries[i - 1] - 1e-9), `${carries}`); assert.ok(works.hand(0.3).carries < 1 && works.hand(0.78).carries > 1 && works.hand(look.show).carries > 2);
  for (const u of at) run(MOST * u).fingers.forEach(({ bent, points, a }, k) => {
    bent.forEach((b, j) => assert.ok(Math.abs(b - Math.min(MOST * u, last[k].bent[j])) < 1e-9, 'as much as is pulled, or as far as it was stopped'));
    /* no point of a finger lies in the stone */
    for (let l = 0; l < LINKS; l++) for (let n = 1; n <= 12; n++) { const [r, y] = [0, 1].map(m => points[l][m] + (points[l + 1][m] - points[l][m]) * n / 12), v = [r * Math.cos(a) / WIDE, y / HIGH, r * Math.sin(a)], far = Math.hypot(...v); assert.ok(far > stoneAt(...v.map(c => c / far)), `${u} ${k} ${l}`); }
    pointsOf(bent).forEach((p, j) => assert.deepEqual(p, points[j]));
  });
  assert.ok(new Set(last.map(f => f.bent.map(b => b.toFixed(2)).join())).size === FINGERS && run(MOST).values.touch >= FINGERS, 'no two fingers alike, and all of them touch');
  /* the scene itself, with nothing to draw on: where the fingers and the stone are */
  const made = [], groups = [], node = () => ({ position: { x: 0, y: 0, z: 0, set() {} }, rotation: {}, scale: {} }), any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'count' ? 0 : any), set: () => true, apply: () => any, construct: () => any }), stones = [];
  const set = hand({ T: any, ink: '', group: () => { const g = node(); groups.push(g); return g; }, mat: () => any, mesh: () => { const m = node(); stones.push(m); return m; }, many: () => { const m = []; made.push(m); return { put: (i, p) => { m[i] = p; }, rod: (i, a, b) => { m[i] = [a, b]; }, done() {} }; } });
  for (const u of at) { set(u, 0, 0); const [stone] = stones, [, palm] = groups, [skin] = made, { values, fingers } = run(MOST * u); assert.equal(stone.position.y, palm.position.y, 'it goes with the hand'); assert.equal(stone.position.y > 8.6 + 1e-9, values.carries > 1, `${u}`); assert.equal(skin.length, FINGERS * LINKS * 9);
    fingers.forEach(({ points, a }, k) => points.slice(1).forEach(([r, y], l) => { const q = skin[(k * LINKS + l) * 9 + 8], [r0, y0] = points[l], t = 8.5 / 9; assert.ok(Math.abs(q[0] / 8.2 - Math.cos(a) * (r0 + (r - r0) * t)) < 1e-9 && Math.abs(q[1] / 8.2 - y0 - (y - y0) * t) < 1e-9); })); }
  /* in the chip, beads that can be counted: one there for each number, and outside as many times that as the fact says, all alike; as many numbers stand there, apart from each other and from the beads, and the stone is out of reach of the glass */
  { const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const put = CARDS.body.chip(h), all = []; h.home.traverse(m => m.isMesh && all.push(m)); const pJ = k => figure('energy-moving-data', k).value, dear = pJ('outside') / (pJ('add') + pJ('multiply')), box = m => new THREE.Box3().setFromObject(m), many = all.filter(m => m.isInstancedMesh), [far, near] = many.filter(m => m.geometry === h.ball), tiles = many.filter(m => m.geometry === h.box).at(-1), glass = all.find(m => m.geometry.type === 'SphereGeometry' && m.material.opacity < 1), stone = all.find(m => m.geometry.type === 'IcosahedronGeometry');
    const each = m => [...Array(m.count).keys()].map(i => { const at = new THREE.Matrix4(); m.getMatrixAt(i, at); at.premultiply(m.matrixWorld); return { p: new THREE.Vector3().setFromMatrixPosition(at), s: new THREE.Vector3().setFromMatrixScale(at), box: new THREE.Box3(new THREE.Vector3(-0.5, -0.5, -0.5), new THREE.Vector3(0.5, 0.5, 0.5)).applyMatrix4(at) }; }), seen = new Set();
    for (const u of at) { put(u, 0, 0); h.home.updateMatrixWorld(true); const n = 1 + Math.round(5 * u), beads = [far, near].map(each), stand = each(tiles); seen.add(n); assert.ok(far.count === n * dear && near.count === n && stand.length === n, `${u}: ${far.count} and ${near.count}`); assert.ok(beads.flat().every(b => Math.abs(b.s.x - beads[1][0].s.x) < 1e-6), 'the very same beads'); assert.equal(new Set(beads.flat().map(b => b.p.toArray().map(v => v.toFixed(2)).join())).size, n * (dear + 1), 'none hides in another');
      assert.equal(works.chip(u).fetch, dear); assert.match(against('body', works.chip(u), word('cards.body.against.chip')), /^.{1,50}$/); h.home.children[0].rotation.y = 0; h.home.updateMatrixWorld(true); const flat = each(tiles).map(q => q.box).sort((a, b) => a.min.x - b.min.x), foot = Math.max(...each(far).map(b => b.p.z)) + 0.5; flat.forEach((b, i) => assert.ok(b.min.z > foot && (!i || b.min.x > flat[i - 1].max.x + 0.5), 'with air between them')); h.home.children[0].rotation.y = 0.42; }
    assert.equal(seen.size, 6); assert.ok(word('cards.body.guess').includes(`${dear} beads`), 'and so say its words'); h.home.updateMatrixWorld(true); assert.ok(box(stone).max.x < box(glass).min.x - 10, 'the chip touches nothing'); }
  /* and what its words say of ten fingers, in the question's own engine */
  const same = soft => runEngine(grip, { soft, squeeze: 0.24 }), [stiff, soft] = [0.025, 0.1].map(same); assert.equal(TEN, 10); assert.ok(stiff.values.hard === 5 && stiff.values.carried < 0.6 && soft.fingers.every(f => f.is === 'holds') && soft.values.carried > 1);
});

test('Whole: far steadier than a leg, then no better, then worse; a word is lost about as the square of the bits; and as many of the hundred tries are red as the engine says, soon after the hand has moved', () => {
  const { works, hand, chip, beyond } = CARDS.whole, at = [0, 0.25, 0.5, 0.75, 1], down = at.map(u => { const w = works.hand(u); return w.often ?? 1 / w.rarely; }), c = at.map(works.chip);
  /* a leg that is broken for good, in the question's own engine, with one that counts and is never wrong */
  down.forEach((d, k) => { const { whole } = runEngine(vote, { part: PLAIN, ...asInput(Array(7).fill(0), [...Array(k).keys()]) }).values, missed = PLAIN * 0.12; assert.ok(Math.abs((whole - missed) / (1 - 2 * missed) - d * PLAIN) < 1e-9, `${k} gone`); });
  assert.ok(down[0] < 0.05 && down[1] < 0.2 && down[2] > 0.7 && down[2] < 1 && down[3] > 3 && Math.abs(down[4] - 10) < 1e-9); assert.deepEqual(c[0], { flips: 1, lost: 1 }); for (const u of at) assert.ok(Object.values(works.hand(u)).every(v => v >= 1), 'said so that it is more, never less');
  for (let i = 1; i < 5; i++) assert.ok(c[i].flips > c[i - 1].flips && c[i].lost > c[i - 1].lost && c[i].lost > c[i].flips ** 1.7 && c[i].lost < c[i].flips ** 2, `${i}`);
  /* the word: none is red while the guards can still tell which it was, and one that they set right is as gold as they; with a second, two are red and the guards are grey */
  { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = chip({ T: any, blend: (a, b, t) => (t > 0.5 ? b : a), group: () => any, mat: () => any, mesh: () => any, many: (_, m, n) => { const e = { n, col: [], put: (i, p, s, r, col) => { e.col[i] = col; }, done: () => {} }; made.push(e); return e; } }), of = (n, col) => made.find(e => e.n === n).col.filter(c => c === col).length, [red, gold, grey] = ['#e0561f', '#eeab3c', '#a3a199'];
    for (const [u, bad, right] of [[0, 0, 0], [0.2, 0, 1], [0.5, 0, 1], [1, 2, 0]]) { set(u, 0, 0); assert.deepEqual([of(8, red), of(8, gold), of(4, bad ? grey : gold)], [bad, right, 4], `the word, ${u}`); } }
  /* the scenes themselves, with nothing to draw on: a mark that stands up is a try that went wrong */
  const scene = make => { const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), set = make({ T: any, ink: '', group: () => any, mat: () => any, mesh: () => any, blend: () => '', many: (_, m, n) => { const e = { n, high: [], put: (i, p, s) => { e.high[i] = s[1]; }, done: () => {} }; made.push(e); return e; } }); return { set, red: () => made.find(e => e.n === 100).high.filter(y => y > 1).length }; };
  for (const [make, says] of [[hand, u => (works.hand(u).often ?? 1 / works.hand(u).rarely) * PLAIN], [chip, u => works.chip(u).lost * atLeast(2, 12, 1 / 200)]]) {
    const still = scene(make), moved = scene(make); moved.set(0, 0, 0); for (const u of at) { still.set(u, 0, 0); assert.equal(still.red(), Math.round(100 * says(u)), `${u}`); }
    for (const u of [1, 0, 0.5]) { for (let k = 0; k < 72; k++) moved.set(u, 0, 1 / 60); assert.equal(moved.red(), Math.round(100 * says(u)), `after 1.2 s, ${u}`); }
  }
  /* the body, built with the real thing and with nothing to draw on: as many cells at every position, each in its place, and ever more on the ground, at the end more than it has */
  const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const set = beyond(h), many = [], m4 = new THREE.Matrix4(), where = (m, i) => { m.getMatrixAt(i, m4); return new THREE.Vector3().setFromMatrixPosition(m4); }; h.home.traverse(m => m.isInstancedMesh && many.push(m));
  const [cells, dead] = many, all = m => [...Array(m.count).keys()].map(i => where(m, i)); set(0, 0, 0); const first = all(cells); assert.equal(dead.count, 0); let before = 0;
  for (const u of at.slice(1)) { set(u, 0, 0); assert.equal(cells.count, first.length); assert.ok(all(cells).every((p, i) => p.distanceTo(first[i]) < 1e-6 && m4.getMaxScaleOnAxis() > 0.7), `body, ${u}`); const lie = all(dead).filter(p => p.y < 7).length; assert.ok(lie > before && lie > dead.count - 12, `ground, ${u}`); before = lie; } assert.ok(before > first.length);
  /* a new cell comes in pale and takes on the colour of the body: at every position a few are pale, and most are as warm as at the start */
  const tint = new THREE.Color(), pale = () => first.filter((_, i) => { cells.getColorAt(i, tint); return tint.b > 0.6; }).length; set(0, 0, 0); assert.equal(pale(), 0); for (const u of at.slice(1)) { set(u, 0, 0); assert.ok(pale() > first.length / 50 && pale() < first.length / 4, `pale, ${u}`); }
});

test('Humans: as many vases stand there as are made, sixty of them in the light, and the blue one is the nearest to the wish of all of them; and in the chip the blue plans are those that no other beats', () => {
  const { works, hand, chip, look } = CARDS.humans, at = [0, 0.25, 0.5, 0.75, 1], off = n => { const v = vaseAt(n); return Math.max(...NAMES.map(k => Math.abs(v[k] - MIDDLE[k]) / (k === 'high' ? 1.5 : 1))); };
  assert.deepEqual([works.hand(0), works.chip(0)], [{ made: 1, near: 1 }, { plans: 1, left: 1 }]); for (const n of [1, 60, 100, 600]) { const { one, off: o } = nearestOf(n); assert.ok(one < n && Math.abs(o - off(one)) < 1e-6 && Array.from({ length: n }, (_, k) => off(k)).every(x => x >= o - 1e-6), `${n}`); }
  /* the scenes themselves, built with the real thing and with nothing to draw on */
  const build = make => { const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const set = make(h), all = []; h.home.traverse(m => m.isMesh && all.push(m)); return { set, all }; };
  const vases = build(hand), crowd = vases.all.find(m => m.geometry.getAttribute('color')), ones = vases.all.filter(m => !m.isInstancedMesh && m !== crowd), each = crowd.geometry.index.count / 600, tint = crowd.geometry.getAttribute('color'), corners = tint.count / 600, bright = k => tint.getX(k * corners) + tint.getY(k * corners) > 1; assert.ok(Number.isInteger(each) && Number.isInteger(corners));
  assert.deepEqual([...Array(600).keys()].filter(bright), [...Array(LOOKS).keys()], 'the first sixty stand in the light');
  for (const u of [0.6, ...at]) { vases.set(u); const n = Math.round(works.hand(u).made * LOOKS), lit = ones.filter(m => m.visible); assert.equal(crowd.geometry.drawRange.count, n * each, `as many as are made, ${u}`); assert.equal(lit.length, 1); assert.ok(Math.abs(works.hand(u).near - nearestOf(LOOKS).off / nearestOf(n).off) < 1e-9);
    const mid = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.getCenter(new THREE.Vector3()); }, k = nearestOf(n).one, own = new THREE.Box3(); for (let j = 0; j < corners; j++) own.expandByPoint(new THREE.Vector3().fromBufferAttribute(crowd.geometry.getAttribute('position'), k * corners + j)); const c = own.getCenter(new THREE.Vector3()), b = mid(lit[0]); assert.ok(Math.hypot(b.x - c.x, b.z - c.z) < 1e-4, `the blue one stands where the nearest stands, ${u}`); }
  assert.ok(nearestOf(LOOKS).one < LOOKS && nearestOf(120).one >= LOOKS && nearestOf(Math.round(works.hand(look.show).made * LOOKS)).one >= LOOKS, 'from the middle words on it stands in the dark');
  const tiles = build(chip), [b] = tiles.all, blue = new THREE.Color('#3b74e6'), c = new THREE.Color();
  for (const u of at) { tiles.set(u); const n = Math.round(works.chip(u).plans * FEW), { left } = runEngine(plans, { made: n }); assert.equal(b.count, 7 * n); assert.deepEqual([...Array(n).keys()].filter(i => { b.getColorAt(7 * i, c); return Math.hypot(c.r - blue.r, c.g - blue.g, c.b - blue.b) < 1e-3; }), left, `${u}`); assert.ok(Math.abs(works.chip(u).left - left.length / runEngine(plans, { made: FEW }).values.left) < 1e-9); }
  /* a plan fills its square, and what is thrown away is worse than something that is kept */
  for (let i = 0; i < SHOWN; i++) { const p = planAt(i); assert.ok(Math.abs(p.at.reduce((s, [, , w, d]) => s + w * d, 0) - 1) < 1e-9 && p.road === roads(p.at) && p.heat === hottest(p.at)); }
  const { left, values } = runEngine(plans, { made: SHOWN }); for (let i = 0; i < SHOWN; i++) assert.equal(left.includes(i), !left.some(k => k !== i && planAt(k).road <= planAt(i).road && planAt(k).heat <= planAt(i).heat), `${i}`); assert.ok(values.left + values.beaten === SHOWN && values.shorter > 1 && values.cooler > 1);
  /* what the words say of a wish: strict, the one is still there; a little stricter, and it is gone */
  const said = halo => runEngine(looking, { made: ASKED, halo, yours: yoursFor() }); assert.ok(said(0.07).inside && !said(0.06).inside);
});

test('where the machines stand on a question: worked out by the law of the stack, each pays somewhere, and each leads to a place', () => {
  for (const [id, { sides }] of Object.entries(CARDS)) {
    if (!sides) continue; const w = cardWords[id].sides, scenes = ['hand', 'chip', 'ai', 'beyond']; for (const k of ['there', 'do', 'all']) assert.ok(w[k], `${id} ${k}`);
    for (const s of scenes) { assert.equal(typeof sides[s], 'function', `${id} ${s}`); assert.ok(has(sides.to[s]), sides.to[s]); for (const u of [0, 0.5, 1]) for (const k of ['name', 'side', 'now', 'says']) assert.ok(!/[{}]|NaN|undefined/.test(word(`cards.${id}.sides.${s}.${k}`, sides.works[s](u))), `${id} ${s} ${k}`); assert.match(w[s].now, /^≈/, 'a heat is a guess'); }
  }
  const { works } = CARDS.geometry.sides, few = ['hand', 'chip', 'ai', 'beyond'].map(s => works[s](0)), many = ['hand', 'chip', 'ai', 'beyond'].map(s => works[s](1));
  assert.equal(few[0].answers, 1); assert.equal(many[0].answers, 95);
  for (const i of [0, 1]) { assert.ok(few[i].warmest < few[2].warmest && many[i].warmest > many[2].warmest, 'close is cooler only while little is asked'); assert.ok(many[i].less > 10); }
  assert.ok(many[3].words > many[2].words && many[3].idle > 90 && many[3].room < 10, 'spread out: fast, and mostly waiting');
});

test('Fluid, far from chips: the foal stands on its legs from the first moment, never leaves the ground and becomes a horse, longer and deeper on legs hardly longer; the child lies, crawls, walks, always on the ground or on its books, and ends over the horse', () => {
  const h = createTools(THREE, class extends THREE.BoxGeometry {}); h.home = new THREE.Group(); const set = CARDS.fluid.beyond(h), [foal, kid] = h.home.children[0].children, box = o => new THREE.Box3().setFromObject(o, true), tall = o => { const b = box(o); return b.max.y - b.min.y; }, at = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
  const seen = at.map(u => { set(u, 0, 0); h.home.updateMatrixWorld(true); return { foal: box(foal), kid: box(kid), high: tall(kid), horse: tall(foal) }; });
  seen.forEach((s, i) => { assert.ok(Math.abs(s.foal.min.y) < 0.4, `the foal on its feet, ${at[i]}: ${s.foal.min.y}`); if (at[i] <= 0.6) assert.ok(Math.abs(s.kid.min.y) < 0.5, `the child on the ground, ${at[i]}: ${s.kid.min.y}`); });
  const [first, last] = [seen[0], seen.at(-1)], wide = b => b.max.x - b.min.x;
  const shape = u => { set(u, 0, 0); h.home.updateMatrixWorld(true); const [body, ...rest] = foal.children[0].children, b = box(body); return { deep: b.max.y - b.min.y, legs: b.min.y - box(foal).min.y, long: rest.length && b.max.x - b.min.x }; }, young = shape(0), old = shape(0.84), end = shape(1);
  assert.ok(young.legs > 1.6 * young.deep && old.legs < 1.15 * old.deep, `long legs, then a deep chest: ${JSON.stringify([young, old])}`); assert.ok(old.long / young.long > 1.6 && old.legs / young.legs < 1.35, 'the body grows far more than the legs'); assert.ok(Math.abs(end.deep / old.deep - 1) < 1e-6, 'full-grown at six years'); assert.ok(first.high < 0.4 * first.horse && seen[7].high > 1.8 * first.high, 'it lies, and later stands'); assert.ok(last.horse / first.horse > 1.3 && wide(last.foal) > 1.5 * wide(first.foal) && last.kid.max.y > last.foal.max.y && seen[7].kid.max.y < seen[7].foal.max.y, 'and is over the horse only in the end');
  assert.equal(cardWords.fluid.ages.length, 5, 'each age has its name');
});

test('Fluid, the machines: the kept one never changes and falls behind, the recast one lacks no more than came in the months a casting takes and its pile grows, the other two stand on the water; and each pays', () => {
  const { sides } = CARDS.fluid, { works } = sides, at = Array.from({ length: 97 }, (_, i) => i / 96), all = id => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id) }).values;
  /* the scenes themselves, with nothing to draw on: what is put is kept, and the last flat thing that is made is the top of the water */
  const build = scene => { const made = [], flat = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any }), xyz = () => { const v = { set: (x, y, z) => Object.assign(v, { x, y, z }) }; return v; };
    const set = scene({ T: any, ink: '', blend: a => a, group: () => any, mat: () => any, mesh: () => { const m = { material: {}, position: xyz(), scale: xyz() }; flat.push(m); return m; }, many: () => { const m = []; made.push(m); return { put: (i, p, size, r, col) => { m[i] = { p, size, col }; }, done: (n = m.length) => { m.length = n; } }; } }); return u => { set(u, 0, 0); return { water: flat.at(-1).position.y, all: made[0] }; }; };
  const [keep, again, flows, today] = ['hand', 'chip', 'ai', 'beyond'].map(k => build(sides[k])), first = JSON.stringify(keep(0).all), top = l => Math.max(...l.map(b => b.p[1] + b.size[1] / 2)), foot = l => Math.min(...l.map(b => b.p[1] - b.size[1] / 2)), still = m => [...LATER, ...LATER.map(l => ({ day: l.day + dayOf(0) }))].every(l => dayOf(m) >= l.day || dayOf(m) < l.day - COMES * (dayOf(1) - dayOf(0)));
  let before = null, late = 0;
  for (const u of at) {
    const months = monthsAt(u), k = works.hand(u), c = works.chip(u), { newer, price } = runEngine(cast, { months }).values, k_ = keep(u), c_ = again(u);
    assert.equal(k.newer, newer); assert.equal(JSON.stringify(k_.all), first, 'it is what it was on the first day'); assert.ok(k_.water >= top(k_.all), 'and under water');
    const inTheMaking = LATER.filter(l => l.day <= dayOf(months) && l.day > dayOf(months) - dayOf(0)).length; assert.equal(c.newer, inTheMaking); late = Math.max(late, c.newer); assert.equal(c.gone, (c.times - 1) * CHIPS); assert.equal(c.times, newer - c.newer + 1); assert.ok(Math.abs(c.money / (c.times * price) - 1) < 0.05);
    if (before) assert.ok(k_.water >= before.water && c_.all.length >= before.pile && c.gone >= before.gone && k.newer >= before.newer, 'nothing goes back'); before = { water: k_.water, pile: c_.all.length, gone: c.gone, newer: k.newer };
    /* a step of water for every better mind, and a layer of the pile for every casting: so what it lacks is how deep its newest layer lies */
    if (still(months)) { assert.ok(Math.abs(k_.water - FLOOR - STEP * newer) < 1e-9, `${months}`); assert.equal(c_.all.length, CHIPS * c.times); const newest = c_.all.slice(-CHIPS); assert.ok(newest.every(b => Math.abs((c_.water - (b.p[1] - 0.46 * STEP)) / STEP - c.newer) < 1e-9), `${months}`); assert.equal(new Set(newest.map(b => b.col)).size, 1); assert.ok(c_.all.slice(0, -CHIPS).every(b => b.col !== newest[0].col), 'the old ones are out of use'); }
    for (const [see, k] of [[flows, 'ai'], [today, 'beyond']]) { const { water, all } = see(u); assert.equal(works[k](u).newer, 0); assert.ok(water > foot(all) && water - foot(all) < 1, `${k} floats`); assert.equal(water, k_.water, 'one sea'); }
  }
  assert.ok(works.hand(1).newer >= 10 && works.hand(0).newer === 1 && late <= 2 && works.chip(1).gone >= 36, 'the one pays with its age, the other with its pile');
  assert.equal(flows(0).all.length, all('flows').share + 1); assert.ok(works.ai(0).chips === all('flows').share && works.ai(0).chips >= 50 * CHIPS && works.ai(0).idle > 90, 'with chips that wait'); assert.ok(works.beyond(0).words * 100 < works.hand(0).words && works.beyond(0).words * 5 < works.ai(0).words && works.beyond(0).waits > 80, 'with waiting');
});

test('Efficiency, the machines: asked for more, a word takes less and the whole takes more in three of them, and the fourth never changes; and the grains in a jar are together as much as it draws', () => {
  const { sides } = CARDS.efficiency, us = [0, 0.05, 0.2, 0.35, 0.5, 0.75, 0.9, 1], ids = { hand: 'today', chip: 'adds', ai: 'beneath', beyond: 'cast' }, law = (id, answers) => runEngine(wait, { answers, machine: MACHINES.findIndex(m => m.id === id) }).values, near = (a, b, tol, what) => assert.ok(Math.abs(a / b - 1) < tol, `${what}: ${a}, ${b}`);
  assert.deepEqual([sides.works.hand(0).answers, sides.works.hand(1).answers, STRETCH], [1, FITS, 1 / 4]);   // a quarter of a second, as the page says
  let one = null; for (const [scene, id] of Object.entries(ids)) {
    const said = us.map(sides.works[scene]); said.forEach(v => { const { energy, all } = law(id, v.answers); near(v.watts, energy * all, 0.05, `${id} watts`); near(v.joules, energy * v.per, 0.05, `${id} joules`); });
    for (const [i, answers] of us.map(u => sides.works[scene](u).answers).entries()) if (i) { const a = law(id, said[i - 1].answers), b = law(id, answers), [least, most] = [a, b].map(v => v.energy * v.all); if (id === 'cast') { near(b.energy, a.energy, 1e-9, 'cast'); near(b.all, a.all, 1e-9, 'cast'); } else if (answers > said[i - 1].answers) assert.ok(b.energy < a.energy && most > least, `${id} ${answers}`); }
    /* the jar itself, with nothing to draw on */
    const made = [], any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any }), set = sides[scene]({ T: any, group: () => any, mat: () => any, mesh: () => any, blend: () => any, many: () => { const m = []; made.push(m); return { put: (i, p, size) => { m[i] = { p, size }; }, rod: () => {}, done: (n = m.length) => { m.length = n; } }; } }), [grains] = made;
    for (const u of [0, 1]) { set(u, 0, 0); const { all, energy } = law(id, u ? FITS : 1), whole = grains.reduce((s, g) => s + g.size[0] ** 3, 0); one ??= whole / (energy * all); near(whole / (energy * all), one, 1e-6, `${id} grains`); assert.equal(grains.length, Math.ceil(all * STRETCH)); near(grains[0].size[0] ** 3, one * energy / STRETCH, 1e-6, `${id} grain`);
      const top = Math.max(...grains.map(g => g.p[1] + g.size[0] / 2)); assert.ok(top < 60 && grains.every(g => Math.hypot(g.p[0], g.p[2]) + g.size[0] / 2 < 13.01), `${id} in its jar`); }
    const still = JSON.stringify(grains); set(0.4, 0, 0); set(1, 5, 0); assert.equal(JSON.stringify(grains), still, 'the same hand, the same jar');
  }
});

const browser = await open().catch(() => null);
after(() => browser?.close());

const skip = browser ? false : 'no browser here';
const visit = async (server, hash, width = 1280, height = 800) => {
  const page = await browser.newPage({ viewport: { width, height } }), errors = [], until = (f, a) => page.waitForFunction(f, a, { timeout: 90000 }); page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.url.split('#')[0]}?batch=1${hash}`); await until(() => window.__lab?.ready && window.__lab.frames > 5); await page.evaluate(() => { window.__lab.stage.render = () => {}; });
  return { page, errors, until, press: q => page.evaluate(q => document.querySelector(q).click(), q), open: id => until(i => window.__lab.question.now() === i && window.__lab.question.whole() && window.__lab.dials.value('ask') === 1 && location.hash === (i === 'all' ? '#questions' : `#ask-${i}`), id) };
};
/* the names in the list that can be read: clear, and on the page if it is scrolled */
const read = page => page.evaluate(() => [...document.querySelectorAll('.ask-list li button')].filter(e => { let o = 1; for (let x = e; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o > 0.95 && getComputedStyle(e).visibility === 'visible' && e.getBoundingClientRect().height > 10; }).length);

test('perfect, what the machines do: nothing is off on paper and today, the rest misses the middle of the glass as far as the law says, and those that end outside it are as many as go wrong', () => {
  const { sides } = CARDS.perfect, { works } = sides, us = [0, 0.2, 0.4, 0.6, 0.8, 1], analog = again => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === 'analog'), again }).values;
  assert.deepEqual(us.map(u => works.ai(u).again), [1, 2, 3, 4, 5, 6]);
  for (const u of us) { const now = works.ai(u), law = analog(now.again); assert.ok(Math.abs(now.wrong - law.wrong) < 1e-9 && Math.abs(now.joules / now.per / law.energy - 1) < 0.05, 'the machine of the race, as it stands there'); assert.deepEqual([works.hand(u).wrong, works.beyond(u).wrong], [0, 0]); assert.ok(works.chip(u).wrong <= now.wrong && works.beyond(u).joules > 10 * now.joules); }
  const off = us.map(u => glass.missOf('ai', works.ai(u).again)); assert.ok(off.every((x, i) => !i || x < off[i - 1]) && off[0] > 1 && off[2] < 1, 'over the edge once, and back under it'); assert.equal(glass.missOf('hand', 1), 0); assert.ok(glass.missOf('chip', 1) < off[0]);
  const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, construct: () => any });
  for (const [scene, u] of [['hand', 0], ['beyond', 1], ...['chip', 'ai'].flatMap(k => us.map(u => [k, u]))]) {
    const columns = [], set = sides[scene]({ T: any, box: 'box', cyl: 'cyl', group: () => any, mat: () => any, mesh: () => any, blend: (a, b, t) => t, many: geo => ({ put: (i, p, size, r, red) => { if (geo === 'cyl') columns[i] = { top: p[1] + size[1] / 2, red }; }, done: () => {} }) }); set(u, 0, 0);
    const tops = columns.map(c => c.top), wide = Math.max(...tops) - Math.min(...tops), red = columns.filter(c => c.red > 0.5).length; assert.equal(columns.length, 10); assert.equal(red, Math.round(works[scene](u).wrong / 10), `${scene} ${u}`); assert.ok(columns.every(c => c.red > 0.5 === Math.abs(c.top - glass.SHELF - glass.HIGH) > glass.FAR), 'red is what ends outside the glass'); assert.ok(['hand', 'beyond'].includes(scene) ? wide < 1e-9 : wide > 1, `${scene}: ${wide}`);
  }
});
/* the row as the page shows it (kit/studio.js): the card's picture at a desk and on a phone, so wide and high, and how far down its middle stands */
const PAGES = { desk: [480, 780], phone: [350, 228] }, seenAs = (scene, i, u) => {
  const h = createTools(THREE, class extends THREE.BoxGeometry {}), home = h.home = new THREE.Group(), set = CARDS.perfect.sides[scene](h); set(u, 0, 0); home.position.x = i * 52; home.rotation.y = -0.42; home.updateMatrixWorld(true);
  const all = []; home.traverse(o => { if (!o.isMesh) return; for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) { const m = new THREE.Matrix4(), c = new THREE.Color(); if (o.isInstancedMesh) { o.getMatrixAt(k, m); o.getColorAt(k, c); } all.push({ is: o.geometry === h.cyl ? 'column' : o.isInstancedMesh ? 'bar' : o.material.transparent ? 'glass' : 'shelf', red: c.r - c.b > 0.3, m: m.premultiply(o.matrixWorld) }); } }); return all;
}, onPage = ([w, hi], m, points) => { const k = w / 208, far = hi / k / 2 / Math.tan(Math.PI / 20), c = new THREE.PerspectiveCamera(18, w / hi, far * 0.3, far * 4); c.position.set(78, 17 + Math.sin(0.2) * far, Math.cos(0.2) * far); c.lookAt(78, 17, 0); c.updateMatrixWorld(true); const all = points.map(p => new THREE.Vector3(...p).applyMatrix4(m).project(c)).map(p => [(p.x + 1) / 2 * w, hi * 0.52 - p.y * hi / 2]), xs = all.map(p => p[0]), ys = all.map(p => p[1]); return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), foot: Math.max(...ys) }; };
const CORNERS = [-0.5, 0.5].flatMap(x => [-0.5, 0.5].flatMap(y => [-0.5, 0.5].map(z => [x, y, z]))), RIM = y => [...Array(12)].map((_, k) => [Math.cos(k * Math.PI / 6) / 2, y, Math.sin(k * Math.PI / 6) / 2]);
test('perfect, what the machines do: as the eye sees it, at a desk and on a phone, a wrong column ends clear of the glass and a right one in it, at every step; all four stand at one height, and there is air at both sides', () => {
  for (const [name, size] of Object.entries(PAGES)) { const feet = [], edges = [];
    for (const [i, scene] of ['hand', 'chip', 'ai', 'beyond'].entries()) for (const u of [0, 0.2, 0.4, 0.6, 0.8, 1]) { const all = seenAs(scene, i, u), glass = onPage(size, all.find(o => o.is === 'glass').m, CORNERS);
      for (const c of all.filter(o => o.is === 'column')) { const end = onPage(size, c.m, RIM(0.5)), inside = Math.min(end.top - glass.top, glass.foot - end.foot), outside = Math.max(glass.top - end.foot, end.top - glass.foot); assert.ok((c.red ? outside : inside) > 2, `${name}, ${scene} ${u}: ${c.red ? 'wrong' : 'right'}, ${(c.red ? outside : inside).toFixed(1)} px clear`); feet.push(onPage(size, c.m, [[0, -0.5, 0]]).foot); }
      for (const o of all) { const b = onPage(size, o.m, CORNERS); edges.push(b.left, size[0] - b.right, b.top); } }
    assert.ok(Math.max(...feet) - Math.min(...feet) < 1, `${name}: nobody is lifted`); assert.ok(Math.min(...edges) > 6, `${name}: ${Math.min(...edges).toFixed(1)} px of air`); }
});
test('perfect, what the machines do: a bar of gold is what one more try costs, by the law of the race; they are all alike, as many as the joules under them, and each step of the hand lays down one', () => {
  const { works } = CARDS.perfect.sides, of = (id, again = 1) => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id), again }).values.energy, one = of('analog', 2) - of('analog', 1);
  for (const [i, scene] of ['hand', 'chip', 'ai', 'beyond'].entries()) for (const u of [0, 0.2, 0.4, 0.6, 0.8, 1]) { const { again, joules, per } = works[scene](u), tries = ['chip', 'ai'].includes(scene) ? again : 1, bars = seenAs(scene, i, u).filter(o => o.is === 'bar').map(o => { const p = new THREE.Vector3(), s = new THREE.Vector3(); o.m.decompose(p, new THREE.Quaternion(), s); return { y: p.y, s: s.toArray().map(v => v.toFixed(4)).join() }; });
    assert.equal(bars.length, Math.round(of(scene === 'beyond' ? 'today' : 'analog', tries) / one), `${scene} ${u}`); assert.ok(Math.abs(bars.length * one * per / joules - 1) < 0.04, 'the bill under it'); assert.equal(new Set(bars.map(b => b.s)).size, 1, 'all alike'); if (scene !== 'beyond') assert.equal(bars.length % glass.ROW, tries, 'on whole rows lie as many as there are tries'); }
});
test('fluid, what the machines do: on its first day a cast mind already lacks a better one, and its own words say why', () => {
  const { works } = CARDS.fluid.sides; assert.equal(works.hand(0).newer, 1); assert.ok(works.hand(0).late > 0); assert.match(cardWords.fluid.sides.hand.says, /\{late\}/);
});

test('what is still open, by hand: the words of every question stand there always, each is one press from every other, and all of them from each', { skip }, async () => {
  const server = await serve(), { page, errors, until, press, open: opened } = await visit(server, '#package-stack');
  try {
    await press('.ways [data-way="asks"]'); await opened('all'); assert.equal(await read(page), 17); assert.equal(await page.evaluate(() => document.querySelectorAll('.ask-card').length), 17);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.ask-card')].map(c => [c.dataset.ask, c.textContent])), await page.evaluate(() => [...document.querySelectorAll('.ask-list li button')].map(b => [b.dataset.ask, b.getAttribute('aria-label')])), 'a card says its question whole');
    assert.ok(await page.evaluate(() => document.querySelector('.form').hidden), 'one page, and not one to look at and one to read');
    await until(() => [...document.querySelectorAll('.ask-card canvas')].every(c => c.width > 200));   // the picture of each is drawn
    await press('.ask-card[data-ask="geometry"]'); await opened('geometry');
    for (const id of IDS) { await press(`.ask-list [data-ask="${id}"]`); await opened(id); assert.equal(await read(page), 17, id); assert.deepEqual(await page.evaluate(() => [document.querySelector('.worlds h1').textContent, document.querySelectorAll('.ask-list [aria-current]').length, document.querySelector('.ask-list [aria-current]').dataset.ask]), [word(`questions.${id}.ask`), 1, id]); }
    /* Back is one question less; the bar leads to all of them, and Escape too, where one came from there */
    await page.goBack(); await opened(IDS.at(-2)); await press('.ways [data-way="asks"]'); await opened('all'); await press('.ask-list [data-ask="trust"]'); await opened('trust'); await page.keyboard.press('Escape'); await opened('all');
    /* and where one was before all this */
    assert.match(await page.textContent('.ask-back'), /Package/); await press('.ask-back'); await until(() => location.hash === '#package-stack' && !window.__lab.question.now() && window.__lab.dials.value('ask') === 0);
    /* a machine that tries a way out is there at once */
    await press('.ways [data-way="asks"]'); await opened('all'); await press('.ask-tried button'); await until(() => location.hash === '#stack-adds' && window.__lab.dials.value('ask') === 0); await page.goBack(); await opened('all');
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

test('the page of every question: one picture that changes with what is told, one hand moves it, something to try takes its place; and older links still lead here', { skip }, async () => {
  const server = await serve(), { page, errors, until, press, open: opened } = await visit(server, '#ask-geometry-read', 1200, 760);
  try {
    await opened('geometry'); await until(() => window.__lab.question.worlds.now().ready);
    const now = () => page.evaluate(() => window.__lab.question.worlds.now()), to = async scene => { await page.evaluate(s => { const p = document.querySelector('.ask-pane'), e = p.querySelector(`section[data-scene=${s}]`); p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight * 0.38; }, scene); await until(k => window.__lab.question.worlds.now().scene === k, scene); }, shown = () => page.evaluate(() => [...document.querySelectorAll('.worlds-fig canvas')].filter(c => c.clientHeight).length);
    for (const s of ['chip', 'try', 'ai', 'beyond', 'sides']) { await to(s); assert.equal(await shown(), 1, `${s}: one picture`); if (['chip', 'ai', 'beyond'].includes(s)) await until(t => document.querySelector('.worlds-hand span').textContent === t, word(`cards.geometry.does.${s}`)); }   // and the hand is called by what it does there
    const says = await page.textContent('.worlds-side .now'); await page.evaluate(() => { const p = document.querySelector('.worlds-hand input'); p.value = 1000; p.dispatchEvent(new Event('input')); }); await until(t => document.querySelector('.worlds-side .now').textContent !== t, says); await until(() => window.__lab.question.worlds.now().u > 0.99);
    const text = await page.innerText('.worlds'); for (const w of ['≈ 35', '≈ 120', '1.66', 'Bassett']) assert.ok(text.includes(w), w);
    /* a small thing somebody was stuck on, a thing on the small stack, and a name under it lead on, and Back is the line one had read to */
    const far = await page.evaluate(() => { const p = document.querySelector('.ask-pane'); p.scrollTop = 420; return p.scrollTop; }); await page.waitForTimeout(300);
    for (const [what, there] of [['.worlds-stuck button', () => window.__lab.close()?.stuck], ['.worlds-stack button', () => window.__lab.close()], ['.worlds-meets button', () => window.__lab.question.now()]]) { await press(what); await until(`(${there})() && window.__lab.question.now() !== 'geometry'`); await until(() => !window.__lab.question.now() || window.__lab.question.whole()); await page.waitForTimeout(500); await page.goBack(); await opened('geometry'); await until(y => Math.abs(document.querySelector('.ask-pane').scrollTop - y) < 3, far); }
    for (const id of IDS) {
      await page.evaluate(i => window.__lab.question.show(i), id); await opened(id); await until(() => document.querySelector('.worlds-hand span').textContent); const t = await page.innerText('.worlds'); assert.doesNotMatch(t, /[{}]|undefined|NaN/, id); assert.ok(t.split(/\s+/).length > 200, `${id} has little to say`); assert.equal((await now()).scene, 'hand');
      await to('try'); await until(() => document.querySelector('.ask-reads b')); assert.ok(await page.evaluate(() => document.querySelector('.ask-verdict').textContent.length > 8 && document.querySelector('.ask-pane').scrollWidth <= document.querySelector('.ask-pane').clientWidth), id);
    }
    /* the way back stays in sight, also beside the last of them */
    await page.evaluate(() => window.__lab.question.show('humans')); await opened('humans'); assert.ok(await page.evaluate(() => { const l = document.querySelector('.ask-list'), b = document.querySelector('.ask-back').getBoundingClientRect(); return l.scrollTop > 0 && b.top >= l.getBoundingClientRect().top && document.elementFromPoint(b.x + 20, b.y + b.height / 2).closest('.ask-back'); }));
    await page.goto(`${server.url.split('#')[0]}?batch=1#questions-gate`); await until(() => window.__lab?.ready); await opened('all'); assert.match(await page.textContent('.ask-back'), /Gate/);
    assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

test('on a phone the list is the page with all the pictures, and one line leads back to it from every question', { skip }, async () => {
  const server = await serve(), { page, errors, press, open: opened } = await visit(server, '#questions', 390, 844);
  try {
    await opened('all'); await press('.ask-card[data-ask="whole"]'); await opened('whole'); assert.ok(await page.evaluate(() => { const r = document.querySelector('.ask-up').getBoundingClientRect(); return r.height > 24 && r.top > 0 && r.top < 200 && document.querySelector('.worlds h1').getBoundingClientRect().top > r.top; }));
    await press('.ask-up'); await opened('all'); assert.equal(await page.evaluate(() => document.querySelector('.ask-pane').scrollWidth - document.querySelector('.ask-pane').clientWidth), 0); assert.deepEqual(errors, []);
  } finally { await page.close(); server.close(); }
});

test('on a phone no sentence under the picture of a question covers the first one of its text, however far one pulls; and at a desk what one tries stays beside its heading as long as that stands on the page', { skip }, async () => {
  const server = await serve(), page = await browser.newPage({ viewport: { width: 390, height: 844 } }), to = async q => { await page.goto('about:blank'); await page.goto(`${server.url}?batch=1#ask-${q}-read`); await page.waitForFunction(() => window.__lab?.ready && window.__lab.question.worlds.now().ready, null, { timeout: 120000 }); await page.evaluate(() => { window.__lab.stage.render = () => {}; }); };
  try {
    for (const q of ['fluid', 'perfect', 'time']) {
      await to(q); for (const v of [0, 0.25, 0.5, 1]) {
        const over = await page.evaluate(async v => {
          const e = document.querySelector('.worlds-hand input'), l = window.__lab, n = l.frames; e.value = v * 1000; e.dispatchEvent(new Event('input')); while (l.frames < n + 20) await new Promise(r => setTimeout(r, 20));
          const box = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }; return Math.max(...[...document.querySelectorAll('.worlds-fig > p')].filter(p => p.textContent && p.getClientRects().length).map(p => box(p).bottom)) - box(document.querySelector('.worlds-text .worlds-stands')).top;
        }, v); assert.ok(over < 0, `${q} at ${v}: ${Math.round(over)} px of it`);
      }
    }
    const at = (s, off) => page.evaluate(async ([s, off]) => { const p = document.querySelector('.ask-pane'), l = window.__lab; p.scrollTop += p.querySelector(`section[data-scene=${s}]`).getBoundingClientRect().top - p.getBoundingClientRect().top + off; const n = l.frames; while (l.frames < n + 4) await new Promise(r => setTimeout(r, 20)); return l.question.worlds.now().scene; }, [s, off]);
    assert.equal(await at('try', -0.78 * await page.evaluate(() => document.querySelector('.ask-pane').clientHeight)), 'try', 'on a phone its picture is there as soon as the task can be read');
    await page.setViewportSize({ width: 1440, height: 900 }); await to('fluid');
    assert.equal(await at('try', -400), 'try', 'its words can be read, half way down'); assert.equal(await at('try', -4), 'try'); assert.equal(await at('try', 60), 'ai');
  } finally { await page.close(); server.close(); }
});
