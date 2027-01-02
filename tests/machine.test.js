/* The machine at true size: what is published is taken from the facts, everything lies inside the box and nothing lies in
   anything else, the bare chip is the point all is measured from, the way in only ever goes nearer, and its heat is the
   engine's. And on its plate: packages that share a word meet as long as the engine says, and alone nothing crosses. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOX, BOARD, TOP, LID, FLOOR, BACK, LYING, ROUND, roomIn, NEAR, FAR, LONG, WIDE, HIGH, COUNT, MODULES, OPEN, SWITCHES, SUPPLIES, PAIRS, PROCESSORS, STICKS, CARDS, MAIN, PACKAGE, HEART, LOOSE, OUTLINES, SHARE, WAY, cooler, own, wayAt, poseIn, fitIn, castOf, cornersOf, between } from '../places/machine/size.js';
import { build, inBox } from '../places/machine/build.js';
import { packageOf, moreAt } from '../places/cooled/parts.js';
import { BALL, CUTS, HERE, ballsFor, createCooled, heapAt, onWay, wayOf } from '../places/cooled/index.js';
import { heatsAt } from '../places/machine/index.js';
import { figure } from '../engines/data/facts.js';
import cooling, { MOST, PACKAGES, REST } from '../engines/cooling.js';
import { runEngine } from '../engines/contract.js';
import { FITS } from '../engines/today.js';
import { waitAt } from '../lab/numbers.js';
import { find } from '../lab/atlas.js';
import { ENGLISH } from '../words/index.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { createBuilder } from '../places/stack/parts.js';
import { leanTo, pieceOf } from '../kit/near.js';
import { machine, beatOf, TEAM } from '../places/plates/machine.js';
import { SHARES } from '../engines/share.js';

const F = (id, k) => figure(id, k).value, near = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-6, `${why}: ${a}, not ${b}`);
const apart = (a, b) => [0, 2, 4].some(k => a[k + 1] <= b[k] + 1e-6 || b[k + 1] <= a[k] + 1e-6);

test('every size that is published is the published one', () => {
  near(BOX[1] - BOX[0], F('dgx-h100-box', 'long'), 'long'); near(BOX[5] - BOX[4], F('dgx-h100-box', 'wide'), 'wide'); near(BOX[3] - BOX[2], F('dgx-h100-box', 'high'), 'high');
  assert.deepEqual([LONG, WIDE, HIGH], [897.1, 482.3, 356]);
  near(BOARD[1] - BOARD[0], F('hgx-h100-board', 'long'), 'the board'); near(BOARD[5] - BOARD[4], F('hgx-h100-board', 'wide'), 'the board'); near(TOP - BOARD[2], F('hgx-h100-board', 'high'), 'the board with its coolers');
  near(PACKAGE.chip[0] * PACKAGE.chip[1], F('nvidia-h100', 'die'), 'the chip');
  assert.deepEqual([MODULES.length, SUPPLIES.length, PAIRS.length * 2, PROCESSORS.length, STICKS.length, SWITCHES.length], [F('nvidia-dgx-h100', 'packages'), F('dgx-h100-box', 'supplies'), F('dgx-h100-box', 'fans'), F('dgx-h100-box', 'processors'), F('dgx-h100-box', 'sticks'), COUNT.between]);
  for (const m of MODULES) { const b = own(m); near(b[1] - b[0], F('hgx-h100-board', 'moduleLong'), 'a module'); near(b[5] - b[4], F('hgx-h100-board', 'moduleWide'), 'a module'); }
});

test('everything lies in the box, and no thing runs into another', () => {
  const things = { ...Object.fromEntries(MODULES.map((m, i) => [`module ${i}`, own(m)])), ...Object.fromEntries(MODULES.map((m, i) => [`cooler ${i}`, cooler(m)])), board: BOARD, main: MAIN };
  for (const [name, l] of Object.entries({ between: SWITCHES, supply: SUPPLIES, fans: PAIRS, processor: PROCESSORS, stick: STICKS, card: CARDS })) l.forEach((b, i) => { things[`${name} ${i}`] = b; });
  const list = Object.entries(things);
  for (const [name, b] of list) assert.ok(inBox(b) && b[0] < b[1] && b[2] < b[3] && b[4] < b[5], `${name} lies in the box`);
  list.forEach(([n, a], i) => list.slice(i + 1).forEach(([m, b]) => assert.ok(apart(a, b), `${n} runs into ${m}`)));
  const all = build();
  assert.ok(all.length > 800 && all.length < 3000, `${all.length} boxes`);
  for (const p of all) assert.ok(inBox(p.box) && p.box[0] < p.box[1] && p.box[2] < p.box[3] && p.box[4] < p.box[5], `a ${p.look} at ${p.box.map(Math.round)}`);
  assert.ok(LOOSE.at[0] - Math.hypot(LOOSE.size[0], LOOSE.size[1]) / 2 > BOX[1], 'the loose cooler lies clear of it');
  /* the air goes front to back: fans, then the switches, then the packages; the supplies at the very bottom, at the back */
  assert.ok(PAIRS.every(f => SWITCHES.every(s => f[0] > s[1])) && SWITCHES.every(s => MODULES.every(m => s[0] > own(m)[1])));
  assert.ok(SUPPLIES.every(s => s[3] < MAIN[2] && s[1] < 0) && MAIN[3] < BOARD[2] && TOP < LID && NEAR > FAR);
});

test('the bare chip lies at the origin, by the side one sees in from', () => {
  const [, die] = packageOf(0, 0).filter(p => p[0] === 'substrate' || p[0] === 'die').map(p => p[1]), b = packageOf(0, 0)[0][1];
  assert.deepEqual([die[0] + die[1], die[3], die[4] + die[5]], [0, 0, 0]);
  near(b[1] - b[0], 55, 'its board'); near(b[2], -2.7, 'its underside');
  assert.deepEqual([MODULES[OPEN].x, MODULES[OPEN].z], [0, 0]);
  assert.ok(MODULES.every(m => m.z <= MODULES[OPEN].z), 'no package lies nearer');
  assert.ok(!build().some(p => p.cooler === OPEN), 'and nothing lies on it');
});

test('the whole box fits the room the words leave, and the way in only goes nearer', () => {
  const around = cornersOf(BOX);
  for (const [W, H, room] of [[1440, 900, [255, 172, 1270, 610]], [390, 844, [36, 142, 372, 490]], [820, 1100, [36, 142, 802, 700]], [1440, 900, [700, 160, 1200, 760]]]) {
    const lens = H / 2 / Math.tan(13 * Math.PI / 180), pose = poseIn(room), f = fitIn(around, pose, room, lens), c = castOf(around, pose, f.d, lens), on = [c[0] + f.at[0], c[2] + f.at[1], c[1] + f.at[0], c[3] + f.at[1]];
    assert.ok(on[0] >= room[0] - 1 && on[1] >= room[1] - 1 && on[2] <= room[2] + 1 && on[3] <= room[3] + 1, `${W}x${H}: it stands in its room, ${on.map(Math.round)}`);
    assert.ok(on[2] - on[0] > 0.98 * (room[2] - room[0]) || on[3] - on[1] > 0.98 * (room[3] - room[1]), 'and fills it');
    const a = { span: f.d / 2.4, center: HEART, ...pose, aside: [f.at[0] / W - 0.5, f.at[1] / H - 0.5] }, z = { span: WAY.span, center: [0, 0, 0], tilt: WAY.tilt, turn: WAY.turn, aside: [0, 0] };
    let last = null;
    for (let i = 0; i <= 200; i++) {
      const v = between(a, z, wayAt(WAY.from + i * (WAY.to - WAY.from) / 200));
      if (last) { assert.ok(v.span < last.span, 'nearer at every step'); assert.ok(Math.hypot(...v.center.map((q, k) => q - last.center[k])) < 0.04 * v.span && Math.abs(v.tilt - last.tilt) + Math.abs(v.turn - last.turn) < 0.03, 'and no step is a jump'); }
      last = v;
    }
    assert.deepEqual([last.center, last.tilt, last.turn], [[0, 0, 0], WAY.tilt, WAY.turn]); near(last.span, WAY.span, 'it ends at the package');
  }
  assert.equal(find('machine/real').at.zoom, WAY.from, 'it stands where the atlas says');
});

test('all it draws ends as warm air, and a bare chip is too hot in no time', () => {
  const at = each => runEngine(cooling, { each }).values, full = at(MOST), less = at(MOST / 2);
  near(full.all, F('nvidia-dgx-h100', 'power'), 'at the most, all it may draw');
  assert.ok(full.warmer > 16 && full.warmer < 17, `${full.warmer} °C warmer`);
  assert.ok(full.lasts < 0.1 && less.lasts < 0.1 && less.lasts > full.lasts, 'well under a second, and the shorter the more it draws');
  assert.ok(full.warmer > less.warmer);
});

test('the colours are the engine\'s: what a thing draws, against the most a package can', () => {
  near(Object.values(SHARE).reduce((n, [s]) => n + s, 0), 1, 'the rest is shared out whole');
  const h = heatsAt(MOST), shared = Object.entries(SHARE).reduce((n, [k, [, many]]) => n + h[k] * many, 0) * MOST;
  assert.equal(h.package, 1, 'nothing is hotter than a package at its most');
  assert.ok(Math.abs(shared - REST) < 1, 'all the rest of the box is in the colours');
  assert.ok(Math.abs(shared + PACKAGES * MOST - 1000 * F('nvidia-dgx-h100', 'power')) < 1);
  const each = n => { const w = waitAt(n); return Math.min(MOST, w.all * w.energy / w.share); }, one = heatsAt(each(1)), many = heatsAt(each(FITS));
  assert.ok(many.package > one.package && many.air > one.air && many.between === one.between, 'more answers: the packages and the air are warmer, the rest is as it was');
  for (const k of Object.keys(SHARE)) assert.ok(one[k] < one.package, `${k} makes less than a package, one by one`);
  const more = [1, 10, 40, FITS].map(n => moreAt(each(n)));
  assert.ok(Math.abs(more[0]) < 1e-9 && Math.abs(more[3] - 1) < 1e-9 && more.every((v, i) => !i || v > more[i - 1]), 'and unasked the coolers warm by what the packages draw more, never by themselves');
});

test('what can be pointed at has words, and is lit as a whole', () => {
  assert.deepEqual([...new Set(['cooler', 'loose', ...Object.keys(OUTLINES), ...Object.keys(CUTS)])].sort(), Object.keys(ENGLISH.machine.parts).sort());
  for (const [k, l] of Object.entries(OUTLINES)) assert.ok(l.length > 0 && l.length <= 24, `${k}: ${l.length} boxes`);
});

test('what is looked at closely is whole, in the middle of its free room, and seen from the side where it lies open', () => {
  for (const [W, H, given] of [[1440, 900, [255, 172, 1270, 554]], [1280, 720, [255, 172, 1110, 374]], [390, 844, [36, 142, 372, 440]]]) {
    const unit = Math.min(H / 1.12, W / 1.624), lens = H / 2 / Math.tan(13 * Math.PI / 180), small = W < 900, room = small ? given : roomIn(given, H), free = small ? [10, 60, W - 10, H * 0.43] : [92, 96, W - (W > 1240 ? 430 : 340) - 104, H - 70];
    for (const [id, l] of Object.entries({ ...OUTLINES, loose: [LYING] })) {
      const pose = { ...poseIn(room), ...ROUND[id] }, eye = { span: fitIn(cornersOf(BOX), pose, room, lens).d * unit / lens, ...pose }, all = l.reduce((a, b) => a.map((v, k) => (k % 2 ? Math.max : Math.min)(v, b[k])));
      const v = leanTo(eye, pieceOf(l, [], [0, 2, 4].map(k => (all[k] + all[k + 1]) / 2), id !== 'package'), free, W, H, unit), c = castOf(l.flatMap(cornersOf).map(p => p.map((q, k) => q - v.center[k] + HEART[k])), v, v.span * lens / unit, lens), at = [(free[0] + free[2]) / 2, (free[1] + free[3]) / 2];
      assert.ok(at[0] + c[0] > free[0] && at[0] + c[1] < free[2] && at[1] + c[2] > free[1] && at[1] + c[3] < free[3], `${id} on ${W}: ${c.map(Math.round)}`);
    }
  }
  assert.ok(ROUND.supply.turn < 0 && SUPPLIES.every(b => b[0] - BACK < 3), 'the supplies from the back, where all six are seen');
  assert.ok(LYING[0] > BOX[1] && LYING[2] > FLOOR, 'the loose one is lit without the box or the ground');
});

test('a low window: the box is larger there, and an ordinary one keeps its room', () => {
  const wide = (room, H) => { const pose = poseIn(room), lens = H / 2 / Math.tan(13 * Math.PI / 180), c = castOf(cornersOf(BOX), pose, fitIn(cornersOf(BOX), pose, room, lens).d, lens); return c[1] - c[0]; }, room = [255, 172, 1110, 374];
  assert.ok(wide(roomIn(room, 720), 720) > 420, `${wide(roomIn(room, 720), 720)}`); assert.deepEqual(roomIn(room, 900), room); assert.deepEqual(roomIn(room, 720, 0), room, 'while one reads, too');
});

test('packages that share a word: a meeting takes as long whoever shares, and the work between two gets shorter', () => {
  const parts = SHARES.slice(1).map(share => { const w = waitAt(1, 0, { share }), beat = beatOf(share); return { meet: beat * w.talks / 100, work: beat * (1 - w.talks / 100), beat }; });
  parts.forEach((p, i) => { near(p.meet, parts[0].meet, 'a meeting'); assert.ok(!i || p.work < parts[i - 1].work, 'less to do each'); });
  assert.ok(parts.at(-1).beat > 3 && parts[0].beat < 8, 'calm, and never long to wait for'); assert.equal(beatOf(1), Infinity);
  assert.deepEqual([...TEAM].sort(), [0, 1, 2, 3, 4, 5, 6, 7]); assert.ok(TEAM[0] === 5, 'the open one is always among them');
});

test('whatever stands on the plate of the Machine has a name: nothing lies there that says nothing', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, b = createBuilder(stage, createBoxes(stage), new THREE.Group()), all = [], add = b.add, plate = machine(stage, new THREE.Group(), { ...b, add: (tone, ...box) => { if (box.length && !['board', 'copper'].includes(tone)) all.push(box); return add(tone, ...box); } });
  const named = plate.spots.flatMap(s => s.boxes), nameless = all.filter(q => !named.some(n => [0, 4].every(k => (q[k] + q[k + 1]) / 2 >= n[k] && (q[k] + q[k + 1]) / 2 <= n[k + 1])));
  assert.ok(all.length > 100); assert.deepEqual(nameless, []);
});

test('on the plate: alone nothing crosses, together they work and then meet, and nothing jumps', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, group = new THREE.Group(), plate = machine(stage, group, createBuilder(stage, createBoxes(stage), group)), [boxes, told, read] = group.children, dt = 1 / 60;
  const size = m => { let most = 0; for (let i = 0; i < m.count; i++) most = Math.max(most, m.instanceMatrix.array[i * 16]); return most; };
  let t = 0;
  const run = (state, s) => { const seen = []; let was = null; for (const end = t + s; t < end; t += dt) { plate.update(t, { dt, ...state }); const c = [...boxes.instanceColor.array]; if (was) c.forEach((v, i) => assert.ok(Math.abs(v - was[i]) < 0.12, 'no colour flashes')); was = c; seen.push([size(told), size(read)]); } return seen; };
  assert.ok(run({ set: { share: 1 } }, 3).every(([a, b]) => a === 0 && b > 0), 'each reads its own memory, and tells nobody');
  for (const share of SHARES.slice(1)) {
    const seen = run({ set: { share } }, 0.5 + 2 * beatOf(share)).slice(30), talk = seen.filter(([a]) => a > 0.1).length / seen.length;
    assert.ok(Math.abs(talk - waitAt(1, 0, { share }).talks / 100) < 0.07, `${share}: ${talk}`); assert.ok(seen.some(([a, b]) => a > 0.3 && b < 0.1), 'who meets does nothing else');
  }
  assert.ok(run({ set: { share: 8 }, which: 1 }, 3).slice(-60).every(([a, b]) => a < 1e-3 && b < 1e-3), 'in another machine nothing is shared, and where the memory adds nothing is brought');
  plate.update(t, { set: { share: 2 }, still: true }); assert.ok(size(told) > 0.3, 'who has asked for stillness sees them meet');
});

test('cut open: a ball is always as many watts, as many leave as come, and none gets away while the cooler is off', () => {
  const [side, , under, top] = CUTS.cooler[0], [c0, c1] = CUTS.chip[0], n = ballsFor(MOST);
  assert.equal(n * BALL, MOST); assert.ok(HERE !== OPEN && MODULES[HERE].z === MODULES[OPEN].z, 'the one beside the bare one, in the same row');
  for (let k = 0; k < n; k++) {
    const way = wayOf(k), heat = way.findIndex(p => p[1] > 0);
    way.forEach((p, i) => assert.ok(!i || p[2] > way[i - 1][2], 'one way, and never back'));
    assert.ok(way.slice(0, heat).every(p => p[1] < 0) && way[heat][0] > c0 && way[heat][0] < c1, 'power comes from below, into the chip');
    assert.ok(way.slice(heat).every((p, i, l) => !i || p[1] >= l[i - 1][1]) && way.at(-1)[0] < side && way.at(-1)[1] < top, 'heat rises, and goes out at the back');
    for (let s = 0.005; s < 1; s += 0.005) { const a = onWay(way, s - 0.005), b = onWay(way, s); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 9, `ball ${k} jumps at ${s.toFixed(3)}`); }
    const [x, y] = heapAt(k); assert.ok(x > c0 - 2 && x < c1 + 2 && y > under, 'the heap lies on the chip');
  }
  const stage = { THREE, scene: new THREE.Scene(), RoundedBoxGeometry, camera: { fov: 26 } }, body = new THREE.Group(), cut = createCooled(stage, createBoxes(stage), body, []), [balls] = body.children[0].children.filter(m => m.isInstancedMesh), m4 = new THREE.Matrix4(), v = new THREE.Vector3();
  const where = () => Array.from({ length: n }, (_, k) => { balls.getMatrixAt(k, m4); v.setFromMatrixPosition(m4); return { x: v.x, y: v.y, r: m4.elements[0] }; }).filter(b => b.r > 0.5), run = (s, off, watts = 460, still = false) => { for (let t = 0; t < s; t += 1 / 30) cut.update({ level: 1, dt: 1 / 30, still, style: null, watts, off, warmth: 0.8, close: null }); return where(); };
  const now = run(20, false), out = l => l.filter(b => b.y > under).length;
  assert.ok(now.length > 38 && now.length <= 46, `${now.length} of 46 are on their way`); assert.ok(run(4, false, 380).length < now.length, 'fewer when less is asked for');
  const stuck = run(25, true); assert.equal(out(stuck), 46, 'all lie on the chip'); assert.ok(stuck.every(b => b.x > c0 - 3 && b.x < c1 + 3 && b.y < 35));
  const again = run(40, false); assert.ok(out(again) > 15 && out(again) < 32, `${out(again)} are heat again, the others power`);
  assert.equal(run(0.1, true, 460, true).filter(b => b.y > under && b.y < 35 && b.x > c0 - 3 && b.x < c1 + 3).length, 46, 'and without any motion it is seen at once');
});
