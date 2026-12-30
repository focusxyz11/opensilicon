/* The package at true size: what is another package's or drawn says so, everything on it lies where it belongs and touches
   nothing it should not, it can be cut and taken apart, and the way down to the chip has no cut in it. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';
import { createBoxes } from '../kit/boxes.js';
import { styleAt } from '../kit/styles.js';
import { weightsAt } from '../kit/levels.js';
import { CHIP, NEAR, STACK, FLOORS, PLACES, UNDER, BOARD, FLOOR, TOP, ROAD_LONG, missing } from '../places/package/size.js';
import { restAt, standsIn } from '../places/lift/index.js';
import { createPackage, wayAt, FRAMES } from '../places/package/index.js';
import { DIE, VIEW } from '../places/chip/size.js';
import { focusAt, poseAt } from '../places/chip/index.js';
import { figure } from '../engines/data/facts.js';
import { ROAD } from '../engines/today.js';
import { STACKS } from '../engines/pack.js';
import { pack } from '../places/plates/package.js';
import { createBuilder } from '../places/stack/parts.js';
import { PLACES as ATLAS } from '../lab/atlas.js';
import { valuesAt } from '../lab/numbers.js';

const V = valuesAt({ supply: 0.8, alive: 200, heat: 44, passes: true, reads: '0', least: 0.6, most: 0.67 }), LAST = ATLAS.find(p => p.id === 'chip').zoom;
const made = () => { const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), place = createPackage(stage, kit); const at = (zoom, level = 0, more = {}) => { const style = styleAt(weightsAt(level)); kit.applyStyle(style, 0); return place.update({ zoom, level, style, heat: 0, dt: 0.05, still: true, small: false, away: 0, unit: 800, set: { road: ROAD }, values: V, ...more }); }; return { place, at }; };
const down = (x, z) => [[x, 1e8, z], [0, -1, 0]], front = (x, y) => [[x, y, 1e8], [0, 0, -1]];   // a ray from above, and one from the front

test('everything stands on the silicon, side by side, at true size', () => {
  assert.ok(Math.abs(CHIP.wide * CHIP.deep / 1e12 - figure('nvidia-h100', 'die').value) < 1e-6, "the chip's own area");
  assert.equal(PLACES.length, figure('silicon-under-both', 'places').value);
  assert.equal(PLACES.filter(p => !p.blank).length, figure('silicon-under-both', 'stacks').value);
  for (const p of PLACES) {
    assert.ok(Math.abs(Math.abs(p.x) - STACK.side / 2 - CHIP.wide / 2 - NEAR) < 1, 'as near to the chip as can be');
    assert.ok(Math.abs(p.x) + STACK.side / 2 < UNDER.wide / 2 && Math.abs(p.z) + STACK.side / 2 < UNDER.deep / 2);
  }
  assert.ok(CHIP.deep < UNDER.deep && UNDER.wide < BOARD.side && FLOOR < -CHIP.thick && BOARD.top < FLOOR);
  assert.equal(FLOORS.length, 1 + figure('a100-package', 'chips').value);
  FLOORS.forEach(([a, b], i) => assert.ok(b > a && (!i || a > FLOORS[i - 1][1])));
  assert.equal(Math.round((TOP + CHIP.thick) / 1e3), figure('memory-thin', 'stack').value, 'as high as the standard allows, the topmost chip being thicker');
  assert.ok(FLOORS.at(-1)[1] - FLOORS.at(-1)[0] >= STACK.thin);
  assert.ok(ROAD_LONG > 50 * NEAR, 'nearly all of the road lies under the two');
  const src = readFileSync(new URL('../places/package/size.js', import.meta.url), 'utf8');
  for (const name of ['SMALL', 'LARGE', 'UNDER', 'BOARD', 'PLACES']) assert.match(src.split('\n').find(l => l.startsWith(`export const ${name} `)) + src, /drawn/, name);
});

test('a stack can be taken off and put back, and what is left is said', () => {
  const { place, at } = made(), p = PLACES[5], faces = PLACES.map((q, i) => i).filter(i => !PLACES[i].blank);
  at(0);
  const on = place.pick(...down(p.x, p.z), V);
  assert.equal(on.key, 'memory');
  on.act.do(); at(0);
  const off = place.pick(...down(p.x, p.z), V);
  assert.ok(off.boxes[0][3] > on.boxes[0][3] + 1e6, 'it stands higher');
  assert.match(off.line, /^What is left: 4 stacks, 64 GB, and, of the road, 1\.8 of 2\.3 TB/);
  place.pick(...down(PLACES[0].x, PLACES[0].z), V).act.do(); at(0);
  assert.match(place.pick(...down(p.x, p.z), V).line, /48 GB.*too little/i);
  off.act.do(); at(0);
  assert.equal(place.pick(...down(p.x, p.z), V).boxes[0][3], on.boxes[0][3]);
  assert.equal(place.pick(...down(0, 0), V).act.go, 'chip/real');
  /* and by the hand: it stays under it, wherever it goes; let go over its place it is in again, and over another empty one it goes in there */
  const q = PLACES[1], over = (i, x = 0, z = 0) => { const [o, d] = down(PLACES[i].x + x, PLACES[i].z + z); return { o, d }; }, { tilt, turn } = FRAMES.real, eye = [Math.cos(tilt) * Math.sin(turn), Math.sin(tilt), Math.cos(tilt) * Math.cos(turn)], name = i => place.pick([0, 1, 2].map(k => [PLACES[i].x, 0, PLACES[i].z][k] + eye[k] * 1e8), eye.map(v => -v), V).key, rests = () => { for (let k = 0; k < 40; k++) at(0, 0, { still: false, dt: 0.05 }); };
  let hold = place.grab(over(1));
  hold(over(1, -2e7, 1e7)); at(0);
  const held = place.spots().find(s => s.id === 'memory').boxes[faces.indexOf(1)];
  assert.ok(Math.abs((held[0] + held[1]) / 2 - q.x + 2e7) < 1 && Math.abs((held[4] + held[5]) / 2 - q.z - 1e7) < 1 && held[3] > on.boxes[0][3] + 1e6, 'under the hand');
  assert.equal(name(1), 'memoryOff'); hold(over(1, -1e6)); rests(); assert.equal(name(1), 'memory', 'near its place it goes in');
  hold = place.grab(over(1)); hold({ ...over(0) }); rests();
  assert.deepEqual([name(0), name(1)], ['memory', 'memoryOff'], 'any stack fits any empty place');
  assert.equal(place.grab({ o: [0, 1e8, 0], d: [0, -1, 0] }), null);
});

test('what the hand takes off is off in the machine, said once; and what is set elsewhere is seen here', () => {
  const { place, at } = made(), set = { road: ROAD, stacks: STACKS }, said = [], see = (zoom = 0, level = 0) => at(zoom, level, { set, pull: (k, v) => { said.push(`${k} ${v}`); set[k] = v; } });
  const stacks = PLACES.map((p, i) => i).filter(i => !PLACES[i].blank), up = () => { see(); return stacks.filter(i => place.pick(...down(PLACES[i].x, PLACES[i].z), V).key === 'memoryOff'); }, click = i => place.pick(...down(PLACES[i].x, PLACES[i].z), V).act.do();
  see(); click(4); for (let k = 0; k < 5; k++) see();
  assert.deepEqual(said, ['stacks 4'], 'once, and not in every picture');
  { const b = PLACES[3], { tilt, turn } = FRAMES.real, d = [Math.cos(tilt) * Math.sin(turn), Math.sin(tilt), Math.cos(tilt) * Math.cos(turn)]; place.pick([b.x, 0, b.z].map((v, k) => v + d[k] * 1e8), d.map(v => -v), V).act.do(); } see(); assert.equal(said.length, 1, 'the blank holds nothing');
  /* by the hand: only when it is really off */
  const [o, d] = down(PLACES[0].x, PLACES[0].z), hold = place.grab({ o, d }), to = x => { hold({ o: [o[0] - x, o[1], o[2]], d }); see(); };
  to(1e6); assert.equal(set.stacks, 4);
  for (let k = 5; k < 12; k++) to(k * 3e6);
  assert.deepEqual(said, ['stacks 4', 'stacks 3']);
  /* gone into the chip, to the cut, and away: they stay off, and the plate on the stack misses the same */
  for (const [z, l] of [[LAST / 2, 0], [LAST, 0], [0, 1], [-1, 0]]) { see(z, l); for (const s of z < 0 || z === LAST ? [] : place.spots()) assert.ok(s.boxes.flat().every(Number.isFinite), s.id); }
  assert.deepEqual(up(), [0, 4]); assert.deepEqual(missing(3).sort(), [0, 4]);
  for (let n = 0; n <= STACKS; n++) { set.stacks = n; assert.equal(up().length, STACKS - n); if (n === 3) assert.deepEqual(up(), [0, 4], 'the ones the hand chose'); if (n && n < 3) assert.ok([0, 4].every(i => up().includes(i))); }
  assert.equal(said.length, 2, 'what comes from elsewhere is not said back');
});

test('the plate on the stack misses a stack too: its road is empty, and without room for the mind nothing runs', () => {
  const stage = { THREE, RoundedBoxGeometry, scene: new THREE.Scene() }, kit = createBoxes(stage), group = new THREE.Group(), plate = pack(stage, group, createBuilder(stage, kit, group)), balls = group.children.find(c => c.geometry.type === 'SphereGeometry'), m = new THREE.Matrix4();
  const runs = stacks => { plate.update(3, { busy: 0.4, still: true, set: { stacks } }); let n = 0; for (let i = 0; i < balls.count; i++) { balls.getMatrixAt(i, m); if (m.elements[0] > 0.01) n++; } return n; }, spot = id => plate.spots.find(s => s.id === id);
  const all = runs(STACKS), one = runs(STACKS - 1);
  assert.ok(Math.abs(one / all - (STACKS - 1) / STACKS) < 0.05, `${one} of ${all}`);
  assert.equal(spot('memory').boxes.length, STACKS - 1); assert.equal(spot('road').boxes.length, STACKS - 1);
  for (let n = 0; n < STACKS - 1; n++) { assert.equal(runs(n), 0); for (const id of ['memory', 'road']) { assert.ok(spot(id).boxes.length); assert.equal(!!spot(id).name, n > 0); } }
  assert.equal(runs(undefined), all, 'and where nobody says how many, all are there');
});

test('at the cut each thin chip is there, its way to the chip lights up, and the stack opens where it is asked to', () => {
  const { place, at } = made(), x = -CHIP.wide / 2 - NEAR - 0.1e6, mid = f => (FLOORS[f][0] + FLOORS[f][1]) / 2;
  at(0, 1);
  const seen = FLOORS.slice(1).map((_, i) => place.pick(...front(x, mid(i + 1)), V));
  for (const s of seen) { assert.match(s.key, /thin|topmost/); assert.equal(s.boxes.length, 5, 'the chip, down, along, and up'); for (const b of s.boxes) assert.ok(b[0] < b[1] && b[2] < b[3]); }
  assert.ok(seen.at(-1).boxes[1][3] > seen[0].boxes[1][3], 'the higher it lies, the longer the way');
  seen[6].act.do(); at(0, 1);
  assert.match(place.labels().find(l => l.id === 'left' && l.w > 0).text, /60 GB.*too little/);
  assert.equal(place.pick(...front(x, mid(2)), V).key, 'thin');
  assert.equal(place.pick(...front(0, -CHIP.thick / 2), V).id, 'chip');
  /* the wider the road, the more layers of wire, down to the most the slider asks for */
  const wires = road => { at(0, 1, { set: { road } }); at(0, 1, { set: { road } }); let n = 0; for (let y = FLOOR; y > FLOOR - UNDER.thick; y -= 1e3) if (place.pick(...front(-CHIP.wide / 2 - NEAR / 2, y), V)?.id === 'road') n++; return n; };
  const few = wires(ROAD), many = wires(22);
  assert.ok(few > 0 && many > 3 * few, `${few}, then ${many}`);
});

test('a stack pulled apart at the cut is a look, and says if: the machine keeps what it holds, and who goes on finds it closed', () => {
  const { place, at } = made(), said = () => place.labels().find(l => l.id === 'left' && l.w > 0)?.text, set = { road: ROAD, stacks: STACKS }, pulled = [], see = (level = 1, more = {}) => { at(0, level, { set, pull: (...a) => pulled.push(a), ...more }); }, open = () => { place.pick(...front(-CHIP.wide / 2 - NEAR - 0.1e6, (FLOORS[5][0] + FLOORS[5][1]) / 2), V).act.do(); see(); assert.match(said(), /^If every stack ended here: 40 GB/); };
  see(); open(); assert.equal(place.values().holds, '80 GB'); assert.deepEqual(pulled, []);
  see(0); see(); assert.equal(said(), undefined, 'another level');
  open(); see(1, { into: 0.4 }); see(); assert.equal(said(), undefined, 'gone to the stack');
  for (const [k, v] of [['road', 12], ['stacks', 4], ['answers', 9], ['road', ROAD]]) { open(); set[k] = v; see(); assert.equal(said(), undefined, `the machine has changed: ${k}`); set.stacks = STACKS; see(); }
});

test('a stack that is off rests near by, in the free room of the page, and hides nothing; on a small page the package lies in the middle of that room', () => {
  for (const [W, H] of [[1440, 900], [1100, 800], [390, 844]]) {
    const small = W < 900, unit = Math.min(H / 1.12, W / 1.624), room = small ? [36, 142, W - 18, 350] : [255, 172, W - 170, H - 346], { at } = made(), v = at(0, 0, { small, size: [W, H], unit, room, wider: 1.05 });
    const span = v.span * 1.05, center = [v.center[0], v.center[1] - v.span * 0.085 * Math.max(1, 1.6 * H / W), v.center[2]], eye = { ...v, span, center, aside: [0, 0.015] }, on = p => { const q = p.map((c, k) => c - center[k]), u = q[0] * Math.sin(v.turn) + q[2] * Math.cos(v.turn), far = 2.43 * Math.max(1, 1.45 * H / W) * span, k = unit / span * far / (far - u * Math.cos(v.tilt) - q[1] * Math.sin(v.tilt)); return [W / 2 + (q[0] * Math.cos(v.turn) - q[2] * Math.sin(v.turn)) * k, H * 0.515 - (q[1] * Math.cos(v.tilt) - u * Math.sin(v.tilt)) * k]; };
    if (small) { const [x, y] = on([0, BOARD.top, 0]); assert.ok(Math.abs(x - (room[0] + room[2]) / 2) < 2 && Math.abs(y - (room[1] + room[3]) / 2) < 2, `${x}, ${y}`); }
    /* every stack, lifted by the hand and let go at many spots: it is seen whole, stays where it was let go if it hides nothing there, and the place goes on */
    const { place, at: go } = made(), see = (more = {}) => { for (let n = 0; n < 2; n++) go(0, 0, { small, size: [W, H], unit, room, wider: 1.05, set: { road: ROAD }, ...more }); }, taken = standsIn({ size: [W, H], unit, room, small, away: 0, wider: 1.05 }, FRAMES.real, [0, 0, 0]).page.taken;
    const near = 2.43 * Math.max(1, 1.45 * H / W) * span, dir = [Math.cos(v.tilt) * Math.sin(v.turn), Math.sin(v.tilt), Math.cos(v.tilt) * Math.cos(v.turn)], cam = center.map((c, k) => c + dir[k] * near), ray = p => { const d = p.map((c, k) => c - cam[k]), l = Math.hypot(...d); return { o: cam, d: d.map(c => c / l) }; };
    see();
    for (const i of [2, 1, 0, 5, 4, 3]) for (const x of [-40, -20, 0, 20, 40]) for (const z of [-40, -13, 13, 40]) {
      const p = PLACES[i], hold = place.grab(ray([p.x, TOP, p.z])); assert.ok(hold, `${W}: stack ${i} can be taken`);
      for (const f of [0.3, 0.7, 1]) { hold(ray([p.x + (x * 1e6 - p.x) * f, 8e6, p.z + (z * 1e6 - p.z) * f])); see(); place.spots(); place.labels(); }
      see({ dt: 1 });
      const box = () => place.spots().find(s => s.id === (i === 3 ? 'blank' : 'memory')).boxes[i === 3 ? 0 : [0, 1, 2, 4, 5].indexOf(i)], b = box(), mid = [(b[0] + b[1]) / 2, (b[4] + b[5]) / 2];
      assert.ok(b.every(Number.isFinite)); assert.ok(b[1] - b[0] > STACK.side - 1 && b[5] - b[4] > STACK.side - 1, 'whole');
      place.labels(); place.bars(); place.pick(...Object.values(ray([mid[0], 8e6, mid[1]])), V);
      if (b[3] > 5e6) { const [px, py] = on([mid[0], 8e6, mid[1]]); assert.ok(px > 0 && px < W && py > 40 && !taken.some(r => px > r[0] && px < r[2] && py > r[1] && py < r[3]), `${W}: ${i} at ${x}, ${z} rests at ${px}, ${py}`); }
      const again = place.pick(...Object.values(ray([mid[0], b[3], mid[1]])), V); if (b[3] > 5e6) { assert.match(again.key, /memoryOff|blank/); again.act.do(); see(); }
      assert.ok(box()[3] < 1e6, 'back in');
    }
    /* what hides nothing stays under the hand; from the chip it goes to its nearest side */
    const stands = PLACES.filter(p => !p.blank).map(p => [p.x, p.z]), of = (p, page = null) => restAt(p, { stands }, eye, page), moved = p => Math.hypot(of(p)[0] - p[0], of(p)[1] - p[1]);
    for (const p of [[-34e6, 22e6], [-36e6, 0], [36e6, 10e6], [0, -20e6], [21e6, -6e6]]) assert.ok(moved(p) === 0, `${W}: ${p}`);
    assert.ok(moved([4e6, 10e6]) > 0 && moved([4e6, 10e6]) < 30e6, `${moved([4e6, 10e6])}`);
    const set_ = { road: ROAD, stacks: STACKS };
    /* the blank is named, and no stack that is off is taken for it: whichever goes, and however many, the blank is what one sees where its name points. Under a hand that holds one before it, it has no name */
    const names = () => place.labels().find(l => l.id === 'blank'), meets = l => [0, 1, 2, 3].map(k => { const { o, d } = ray([l.at[0], l.at[1] - 1e4, l.at[2] - k * 1.1e6]); return place.pick(o, d, V)?.key; });
    if (!small) for (const which of [[0], [1], [2], [4], [5], [4, 5], [5, 4], [2, 5, 1, 4, 0]]) {
      for (const i of which) { const { o, d } = ray([PLACES[i].x, TOP, PLACES[i].z]); place.pick(o, d, V).act.do(); see({ dt: 1 }); see({ dt: 1 }); const l = names(); assert.ok(l.w > 0.99, `${W}: ${which}, the blank has its name`); assert.deepEqual(meets(l), Array(4).fill('blank'), `${W}: ${which}`); }
      set_.stacks = 4; see({ set: set_ }); set_.stacks = STACKS; see({ set: set_, dt: 1 }); see({ set: set_, dt: 1 });
    }
    if (!small) { const p = PLACES[5], b = PLACES[3], hold = place.grab(ray([p.x, TOP, p.z])), to = q => { for (let n = 0; n < 12; n++) { hold(ray(q)); see({ dt: 0.1 }); } return names().w; }; assert.ok(to([b.x, TOP, b.z]) < 0.01, 'covered, it has none'); assert.ok(to([p.x + 20e6, TOP, p.z]) > 0.99, 'and in sight again, it has'); }
  }
});

test('the way down to the chip is one movement: no cut, and it ends where the chip begins', () => {
  const { place, at } = made();
  let last = at(0);
  assert.ok(Math.abs(last.span / FRAMES.real.span - 1) < 1e-9);
  for (let z = 0.001; z < LAST; z += 0.001) {
    const v = at(z);
    assert.ok(Math.abs(Math.log(v.span / last.span)) < 0.03 && Math.abs(v.tilt - last.tilt) + Math.abs(v.turn - last.turn) < 0.03, z.toFixed(3));
    assert.ok(v.alone <= last.alone + 1e-9 && last.alone - v.alone < 0.09, 'its neighbours come in little by little');
    last = v;
  }
  const end = wayAt(LAST), pose = poseAt(LAST);
  assert.deepEqual([end.alone, end.turns, end.sinks], [0, 1, 1]);
  assert.ok(Math.abs(last.span / VIEW.chip - 1) < 0.01 && Math.abs(last.tilt - pose.tilt) < 0.01 && Math.abs(last.turn - pose.turn) < 0.01 && Math.abs(last.center[1] - focusAt(VIEW.chip)) < DIE.thick);
  assert.equal(at(LAST), null, 'from there on it is the chip that is looked at');
  assert.equal(place.group.visible, false);
});

test('at the cut the chip at the foot of the stack is a thing of its own, and of the wires through the memory one group stands forward', () => {
  const { place, at } = made(); at(0, 1); place.group.updateMatrixWorld(true);
  const all = place.spots(), of = id => all.find(s => s.id === id), [b] = of('base').boxes, hit = place.pick([(b[0] + b[1]) / 2 + 1, (b[2] + b[3]) / 2, 9e7], [0, 0, -1], {});
  assert.deepEqual([of('base').boxes.length, hit.key, hit.id], [1, 'base', 'base']);
  assert.equal(new Set(of('through').boxes.map(q => q[0])).size, 4);
});
