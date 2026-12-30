/* The Block as an idea: numbers come in gusts, wait, are used, and none gets lost; whichever is less sets the pace and the
   other one waits; and the picture plays that course, and only what the hand has set. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import waiting, { MOST, ROOM, ROWS, BEATS, START, beat, course, pairs, stands } from '../engines/waiting.js';
import { runEngine, checkEngine } from '../engines/contract.js';
import { view, createAdder, createIdea } from '../places/blocks/adder.js';
import { POSE } from '../places/fold/state.js';
import { createBoxes } from '../kit/boxes.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { drive } from '../places/queue/index.js';
import { createHand } from '../places/queue/hand.js';

const all = [1, 2, 3, 4, 5, 6], at = (come, adders) => runEngine(waiting, { come, adders }), of = (come, adders) => at(come, adders).values;

test('nothing gets lost: what came was used, or waits; and the room never holds more than it can', () => {
  assert.deepEqual(checkEngine(waiting, 'waiting'), []);
  for (const come of all) for (const adders of all) {
    let came = 0, used = 0, row = 0;
    for (const b of course(come, adders, 1, 600)) {
      came += b.came.length; used += b.taken.length;
      assert.equal(came, used + b.seats.length);
      assert.ok(b.seats.length <= ROOM && new Set(b.seats).size === b.seats.length && b.taken.length <= adders);
      if (b.stopped) assert.equal(b.seats.length, ROOM, 'the road stops only when there is no room');
      assert.equal(b.stopped, b.row - row < ROWS); row = b.row;
    }
  }
});

test('on average one pair a beat comes down each lane, in gusts, and the same every time', () => {
  const thick = [];
  for (let g = 0; g < 200; g++) { let n = 0; for (let r = 0; r < 8; r++) for (let l = 0; l < MOST; l++) n += stands(l, g * 8 + r) ? 1 : 0; thick.push(n / 48); }
  assert.ok(Math.abs(thick.reduce((a, b) => a + b) / 200 - 0.5) < 0.02);
  assert.ok(thick.some(x => x > 0.8) && thick.some(x => x < 0.2), 'gusts and lulls');
  assert.deepEqual(course(3, 3, 1, 50), course(3, 3, 1, 50));
});

test('whichever is less sets the pace, the other one waits, and at equal numbers both do', () => {
  for (const come of all) for (const adders of all) {
    const v = of(come, adders), { waits } = at(come, adders);
    assert.ok(v.done <= Math.min(come, adders) * 1.02 && v.done > Math.min(come, adders) * 0.8, `${come}, ${adders}: ${v.done}`);
    assert.ok(v.idle > 0.5 || v.stopped > 0.5, `${come} and ${adders}: one of the two always waits`);
    if (come === adders) { assert.ok(v.idle > 1 && v.stopped > 1, `${come} each: ${v.idle}, ${v.stopped}`); assert.ok(['both', 'little'].includes(waits)); }
    if (come < MOST) { const more = of(come + 1, adders); assert.ok(more.idle < v.idle + 1e-9 && more.stopped >= v.stopped && more.full >= v.full, 'more numbers: the adders wait less, the road more'); }
    if (adders < MOST) { const more = of(come, adders + 1); assert.ok(more.idle >= v.idle && more.stopped <= v.stopped, 'more adders: the other way round'); }
  }
  assert.equal(at(1, 5).waits, 'adders'); assert.equal(at(5, 1).waits, 'road');
  assert.ok(BEATS >= 1000);
  /* the dare: it can be come close to in more ways than one, and never without a wait */
  const near = all.flatMap(c => all.filter(a => at(c, a).waits === 'little')); assert.ok(near.length > 1 && near.length < 8, String(near.length));
});

test('at every moment of a beat the picture has each pair once, where the course says', () => {
  const lanes = [0, 1, 2, 3];
  let was = START, now = beat(was, lanes, [2, 3]);
  for (let k = 0; k < 200; k++) {
    for (const u of [0, 0.3, 0.6, 0.999]) {
      const list = pairs(was, now, u, lanes), inside = list.filter(p => p.seat !== undefined && p.by === undefined), late = list.filter(p => p.seat === undefined && p.ahead < 0);
      assert.ok(inside.length <= now.seats.length); assert.equal(late.length, 0, 'none runs past the door');
      assert.equal(list.filter(p => p.by !== undefined).length, now.taken.length);
      if (u === 0.999) assert.equal(inside.length, now.seats.length);
    }
    was = now; now = beat(was, lanes, [2, 3]);
  }
});

test('a lane that is jammed fills up and stands; none turns back or runs into the next; and a free road stays as it is', () => {
  for (const [lanes, by, jammed] of [[[0, 1, 2, 3, 4, 5], [0], true], [[0, 1, 2], [0, 1, 2, 3], false]]) {
    let was = START, now = beat(was, lanes, by); const at = lanes.map(() => new Map());
    for (let k = 0; k < 120; k++) {
      for (let u = 0; u < 1; u += 0.1) {
        const all = pairs(was, now, u, lanes);
        for (const l of lanes) {
          const road = all.filter(p => p.lane === l && p.ahead !== undefined), old = new Map(at[l]);
          drive(at[l], road, 0.1 * ROWS, jammed ? 1 + now.stopped : 0);
          const xs = [...at[l].values()]; xs.forEach((x, i) => assert.ok(x > -1e-9 && (!i || x >= xs[i - 1] + 1 - 1e-9))); for (const [r, x] of at[l]) assert.ok(x <= (old.get(r) ?? 1e9) + 1e-9);
          if (jammed && k > 30) assert.ok(xs.filter(x => x < 5).length >= 4, `lane ${l} in beat ${k}`); if (!jammed) road.forEach(p => assert.ok(Math.abs(at[l].get(p.row) - p.ahead) < 1e-9));
        }
      }
      was = now; now = beat(was, lanes, by);
    }
  }
});

const STEP = { level: 3, pace: 1, dt: 1 / 30, still: false, held: false, wide: 900, deep: 1, heat: 0 };
const make = () => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, a = createAdder(stage, createBoxes(stage)); a.update(STEP); return a; };
const run = (a, n, more) => { for (let i = 0; i < n; i++) a.update({ ...STEP, ...more }); }, set = a => [a.telling().text, ...createIdea({ THREE }).labels().map(l => l.text)].join(' · ');

test('a hand opens lanes and puts adders down, the last of each stays, and nothing it set changes by itself', () => {
  for (const still of [false, true]) {
    const a = make(), first = set(a);
    run(a, 900, { still }); assert.equal(set(a), first);
    assert.match(first, /adders wait.*road, stopped 0%.*adders, idle 80%.*1\.0 sums/, 'at first the adders wait, as in the machine of today');
    for (const i of [0, 1, 3, 4, 5]) a.flip('lanes', i);
    for (const i of [0, 1, 2, 3, 4]) a.flip('adders', i);
    assert.match(set(a), /road waits.*road, stopped 98%.*adders, idle 0%.*1\.0 sums/, 'the last adder stays, and does no more');
    const mine = set(a); run(a, 900, { still }); assert.equal(set(a), mine);
    a.flip('adders', 4); assert.equal(set(a), mine);
  }
});

test('the one adder and this are one picture: the view only draws back, and all of it stands clear of the words', () => {
  const how = { most: 914, least: 0, middle: 720, unit: 800 }, room = [255, 172, 1270, 595], a = make();
  a.update({ ...STEP, level: 2 });
  let last = view(room, how); const first = last.span;
  for (let level = 2.02; level <= 3.001; level += 0.02) {
    a.update({ ...STEP, level: Math.min(3, level) });
    const v = view(room, how);
    assert.ok(v.span >= last.span && v.span < last.span * 1.12 && Math.abs(v.tilt - last.tilt) < 0.02, `${level}`);
    if (level > 2.06 && level < 2.94) assert.equal(a.labels().length, 0, 'no name stands while it goes');
    last = v;
  }
  assert.ok(last.span > 4 * first);
  const mine = createIdea({ THREE }); assert.ok(mine.holds(0.25, 3) && !mine.holds(0.25, 2) && !mine.holds(0.86, 3)); assert.deepEqual(mine.labels().map(l => l.id), ['road', 'room', 'adders', 'out']);
  a.update({ ...STEP, level: 2 }); assert.ok(a.labels().some(l => l.id === 'answer'), 'and back');
});

test('wherever a hand rests on the way there, nothing is drawn beyond the room the words leave it', () => {
  for (const [how, room] of [[{ most: 390, least: 0, middle: 195, unit: 760 }, [36, 142, 372, 440]], [{ most: 914, least: 0, middle: 720, unit: 800 }, [255, 172, 1270, 595]]]) {
    const a = make(); a.update({ ...STEP, level: 2 }); view(room, how);
    for (let level = 2.05; level < 2.97; level += 0.05) {
      a.update({ ...STEP, level }); const v = view(room, how); a.update({ ...STEP, level, deep: v.deep });
      const { group, box, mesh } = POSE.blocks, wide = [Infinity, -Infinity], high = [Infinity, -Infinity], at = (x, z) => { const p = group.localToWorld(new THREE.Vector3(x, 0, z)); return [v.at[0] + (p.x - v.center[0]) * how.unit / v.span, v.at[1] + (p.z - v.center[2]) * how.unit / v.span * Math.sin(v.tilt)]; };
      group.updateMatrixWorld(true);
      for (let i = 0; i < mesh.count; i++) { const b = box(i); if (b[1] - b[0] < 1e-6 || b[5] - b[4] < 1e-6 || b[3] < 0) continue; for (const [x, z] of [[b[0], b[4]], [b[1], b[5]]]) { const [px, py] = at(x, z); wide[0] = Math.min(wide[0], px); wide[1] = Math.max(wide[1], px); high[0] = Math.min(high[0], py); high[1] = Math.max(high[1], py); } }
      assert.ok(wide[0] > room[0] - 60 && wide[1] < room[2] + 60 && high[0] > room[1] - 25 && high[1] < room[3] + 25, `${level.toFixed(2)}: from ${wide.map(Math.round)} and ${high.map(Math.round)}, in a room of ${room}`);
    }
  }
});

test('at a lower voltage a sum takes longer and the road does not notice: so whoever waited may not be the one who waits now', () => {
  for (const pace of [1, 0.5, 0.3, 0.1]) {
    const all = course(6, 3, pace, 2000), done = all.reduce((n, b) => n + b.done.length, 0);
    assert.ok(Math.abs(done / 2000 - 3 * pace) < 0.04, `${pace}: three adders that never wait do ${done / 2000} sums a beat`);
    let came = 0, used = 0; for (const b of all) { came += b.came.length; used += b.taken.length; assert.equal(came, used + b.seats.length); }
  }
  const at = pace => runEngine(waiting, { come: 1, adders: 5, pace });
  assert.equal(at(1).waits, 'adders'); assert.equal(at(0.09).waits, 'road');
  const make = pace => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, a = createAdder(stage, createBoxes(stage)); for (let i = 0; i < 900; i++) a.update({ level: 3, pace, dt: 1 / 60, still: false, held: false, wide: 900, deep: 1, heat: 0 }); return a.telling().text; };
  assert.match(make(1), /the adders wait/); assert.match(make(0.09), /the road waits/);
});

test('by the arrow keys too: what stands forward is counted up and down, a lane, an adder or a number', () => {
  const a = make(), keys = createHand({ THREE }), says = () => set(a), press = (held, dx, dy = 0) => held({ dx: 14 * dx, dy: 14 * dy });
  keys.update({ close: null }); assert.equal(keys.grab({}), null, 'nothing is held that does not stand forward');
  keys.update({ close: 'lanes' }); let held = keys.grab({}), was = says();
  for (let i = 0; i < 9; i++) press(held, 1); assert.match(says(), /4\.\d sums/, 'every lane is open, and five adders cannot keep up');
  for (let i = 0; i < 9; i++) press(held, -1); assert.equal(says(), was, 'and the last lane stays');
  keys.update({ close: 'adders' }); held = keys.grab({}); for (let i = 0; i < 9; i++) press(held, 0, -1); assert.match(says(), /idle [01]%/);
  /* a digit is worth what its place is: held, it is added or taken away, and the carry runs from there */
  a.update({ ...STEP, level: 2 }); a.show(256, 0, 60); keys.update({ close: 'digit' }); const [x, , z] = keys.spots().find(s => s.id === 'digit').at; held = keys.grab({ o: [x, 1e6, z], d: [0, -1, 0] });
  press(held, 1); run(a, 400, { level: 2 }); assert.match(a.telling().text, /^512 /); press(held, 0, 1); press(held, 0, 1); press(held, -1); run(a, 400, { level: 2 }); assert.match(a.telling().text, /^0 /, 'and never below none');
});
