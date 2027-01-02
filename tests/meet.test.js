/* One wire on which currents meet (engines/meet.js, places/meet): the sum is really added up, a reading is off by as much as the law says, few numbers are dear and many are dim, and what
   the picture shows is what the engine worked out. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import meet, { LARGEST, MEETS, NUMBERS, STEPS, TREMBLES, USUAL, offOf, reading, sharesAt, stepOf } from '../engines/meet.js';
import { figure } from '../engines/data/facts.js';
import { checkEngine, runEngine } from '../engines/contract.js';
import { createMeet, reachOf, view } from '../places/meet/index.js';
import { createAdder } from '../places/blocks/adder.js';
import { createHand } from '../places/queue/hand.js';
import { createBoxes } from '../kit/boxes.js';
import { FOV } from '../kit/stage.js';
import { styleAt } from '../kit/styles.js';
import { meetNumbers, valuesAt } from '../lab/numbers.js';
import { find } from '../lab/atlas.js';
import { thingsAt } from '../lab/things.js';
import * as THREE from '../kit/vendor/three.min.js';
import { RoundedBoxGeometry } from '../kit/vendor/three-extras.js';

const at = n => runEngine(meet, { meet: n }).values, V = valuesAt({ supply: 0.7, alive: 240, heat: 100, passes: true, reads: '1' }), HERE = find('blocks/larger~analog').at;
const stageOf = () => ({ THREE, RoundedBoxGeometry, scene: new THREE.Scene() }), STATE = { zoom: HERE.zoom, level: 2, made: HERE.made, style: styleAt({ larger: 1 }), heat: 0, dt: 1 / 30, still: false, held: false, room: [255, 172, 1270, 595], unit: 800, small: false, size: [1440, 900], set: { meet: 512 }, pull() {} };
const make = (more = {}) => { const s = stageOf(), a = createMeet(s, createBoxes(s)); a.update({ ...STATE, ...more }); return a; };

test('a reading is the sum of what each number lets through, on one of the door’s marks, and it is off by what the law says', () => {
  assert.deepEqual(checkEngine(meet, 'meet'), []); assert.equal(MEETS.at(-1), figure('sums-in-flash', 'meet').value);
  assert.ok(NUMBERS.every(v => Number.isInteger(v) && v >= 1 && v <= LARGEST));
  const q = reading(16, 3); assert.ok(Math.abs(q.sum - [...Array(16).keys()].reduce((s, i) => s + sharesAt(i, 3), 0)) < 1e-9); assert.equal(q.meant, NUMBERS.slice(0, 16).reduce((a, b) => a + b, 0)); assert.equal(q.read / stepOf(16) % 1, 0);
  for (const n of MEETS) {
    const all = [...Array(600).keys()].map(r => { const q = reading(n, r); return (q.read - q.meant) / USUAL; }), mean = all.reduce((a, b) => a + b) / 600, off = Math.sqrt(all.reduce((s, v) => s + v * v, 0) / 600);
    assert.ok(Math.abs(mean) < 0.2 * at(n).off, `${n}: it leans to neither side`); assert.ok(Math.abs(off / at(n).off - 1) < 0.1, `${n}: ${off} and not ${at(n).off}`);
  }
  /* each trembles by itself */
  const one = [...Array(2000).keys()].map(r => (sharesAt(7, r) - NUMBERS[7]) / USUAL); assert.ok(Math.abs(Math.sqrt(one.reduce((s, v) => s + v * v, 0) / 2000) / TREMBLES - 1) < 0.06);
});

test('the more meet, the cheaper each is and the more numbers the sum is off by; and no number of them is both cheap and sharp', () => {
  MEETS.slice(1).forEach((n, i) => { const [a, b] = [at(MEETS[i]), at(n)]; assert.ok(b.takes < a.takes && b.off > a.off && b.part < a.part && b.door < a.door); });
  assert.ok(at(4).takes > 1 && at(4).off < 1 && at(512).takes < 0.5 && at(512).off > 5); assert.equal(MEETS.some(n => meet.run({ meet: n }).passes), false);
  assert.equal(stepOf(512) * STEPS, 512 * LARGEST);
});

test('the turn on the page can be done: with four one sees that a number is missing, with 512 not', () => {
  const gone = (n, i) => { const m = o => [...Array(16).keys()].reduce((s, r) => s + reading(n, r, o).read, 0) / 16; return (m(new Set()) - m(new Set([i]))) / USUAL / at(n).off; };
  assert.ok(gone(4, 1) > 1.5); assert.ok(gone(512, 1) < 0.3);
});

test('what is seen first is no lucky sample: the first sixteen beads lie as far off as the law says, few or many', () => {
  for (const n of MEETS) { const far = [...Array(16).keys()].map(k => reading(n, 1 + k)).map(q => q.sum - q.meant), rms = Math.hypot(...far) / 4 / USUAL; assert.ok(Math.abs(rms / at(n).off - 1) < 0.25, `${n}: ${rms.toFixed(2)} for ${at(n).off.toFixed(2)}`); }
});

test('the row ends where the sum ends, what is taken out counts in what is said, and a heap stays on the board', () => {
  for (const n of [4, 64, 512]) { const a = make({ level: 3, set: { meet: n } }), { came, n: m } = a.now(), end = [...Array(m).keys()].reduce((s, i) => s + sharesAt(i, a.now().round), 0); assert.ok(Math.abs(end - came.sum) < 1e-9); }
  const a = make({ set: { meet: 4 } }), said = () => a.telling().text; assert.match(said(), /^4 meet: \d+ of 16 beads too far off$/); for (let i = 0; i < 4; i++) a.flip(i); a.update({ ...STATE, set: { meet: 4 } });
  assert.match(said(), /^0 of 4 meet: 0 of 16 beads too far off$/); assert.equal(a.values().meetsOff, meetNumbers(4, 4).meetsOff);
  const box = a.spots().find(s => s.id === 'reads').boxes[0], door = a.spots().find(s => s.id === 'meant').boxes[0]; assert.ok(box[5] < door[5] + 2e5, 'no bead runs off its board');
  assert.ok(Math.abs(Math.hypot(at(512).off, 1) - at(512).off) < 0.1, 'and among 512 one more or less is not heard');
});

test('how far off is said in whole and half numbers, and drawn as long as so many of them; a number taken out moves the line to the sum that is left, so that fewer are not worse', () => {
  assert.deepEqual(MEETS.map(n => meetNumbers(n).meetsOff), ['less than one number', '≈ one number', ...['1½', '2', '2½', '4', '5½', '7½'].map(v => `≈ ${v} numbers`)]);
  for (const n of MEETS) { const a = make({ set: { meet: n } }), [x0, x1] = a.spots().find(s => s.id === 'one').boxes[0]; assert.ok(Math.abs((x1 - x0) / 6.4e5 - at(n).off * USUAL / reachOf(n) * 7.5) < 1e-6, `${n}`); }
  for (const level of [2, 3]) for (const n of [4, 64, 512]) {
    const a = make({ level, set: { meet: n } }), line = () => a.spots().find(s => s.id === 'meant').boxes, names = () => a.labels().filter(l => l.id === 'meant').map(l => l.text); assert.equal(line().length, 1); assert.deepEqual(names(), ['the right sum']);
    a.flip(1); for (let i = 0; i < 60; i++) a.update({ ...STATE, level, held: true, set: { meet: n } });
    const [left, all] = line().map(q => (q[0] + q[1]) / 2 / 6.4e5), { heap } = a.now(), mid = heap.reduce((s, q) => s + q.x, 0) / 16; assert.equal(all, 0); assert.ok(Math.abs(left + NUMBERS[1] / reachOf(n) * 7.5) < 1e-3); assert.deepEqual(names(), [`with all ${n}`, 'without it']);
    assert.ok(Math.abs(mid - left) < 0.9 * at(n).off * USUAL / reachOf(n) * 7.5, 'the beads lie about the sum that is left'); if (n === 4) assert.ok(Math.abs(mid - left) < Math.abs(mid), 'and with few one sees it');
    assert.ok(offOf(n, 1) < offOf(n)); a.flip(1); for (let i = 0; i < 60; i++) a.update({ ...STATE, level, held: true, set: { meet: n } }); assert.equal(line().length, 1);
  }
});

test('few or many, the beads lie on what was read, a click takes a number out, and the names and stories say what is there', () => {
  for (const level of [2, 3]) for (const n of MEETS) {
    const a = make({ level, set: { meet: n } }), now = a.now(); assert.equal(now.n, n); assert.equal(now.heap.length, 16);
    now.heap.forEach((q, k) => assert.ok(Math.abs(q.x - (reading(n, now.round - k).read - now.came.meant) / reachOf(n) * 7.5) < 1e-9));
    assert.deepEqual(a.spots().map(s => s.id).sort(), thingsAt(`blocks/${level === 2 ? 'larger' : 'idea'}~analog`).slice().sort());
    for (const s of a.spots()) { const hit = a.pick([s.at[0], s.at[1] + 9e7, s.at[2]], [0, -1, 0], V); assert.ok(hit, `${level} ${n} ${s.id}`); assert.doesNotMatch(hit.name + hit.line, /[{}]/); }
    assert.ok(a.telling().text.startsWith(`${n} meet: ${now.heap.filter(q => q.wrong).length} of 16 beads too far off`)); assert.equal(a.values().meetsOff, meetNumbers(n).meetsOff);
  }
  const a = make({ set: { meet: 4 } }), s = a.spots().find(s => s.id === 'piece'), was = a.now().came.sum; a.pick([s.at[0], s.at[1] + 9e7, s.at[2]], [0, -1, 0], V).act.do(); a.update({ ...STATE, set: { meet: 4 } });
  assert.equal(a.now().out.length, 1); assert.ok(a.now().came.sum < was); assert.match(a.telling().text, /^3 of 4 meet/); assert.equal(a.values().meet, '3 of 4'); a.labels().find(l => l.is === 'does').do(); assert.equal(a.now().out.length, 0); assert.ok(!('meet' in a.values()), 'all are back, and the slider says its own number');
});

test('a bead is red if it misses by more than one number, and the line counts them: few with few on the wire, most with many; taken out, a number is no mistake', () => {
  const wrong = (n, out) => [...Array(600).keys()].filter(r => reading(n, r, out).wrong).length / 600, all = MEETS.map(n => wrong(n)); for (const r of [1, 2, 3]) { const q = reading(64, r); assert.equal(q.wrong, Math.abs(q.read - q.meant) > USUAL); }
  assert.ok(all[0] < 0.2 && all.at(-1) > 0.8 && all.slice(0, 7).every((w, i) => i === 0 || w > all[i - 1]), all.join(' ')); assert.ok(wrong(4, new Set([1])) < 0.2, 'judged by the sum that is left');
  /* as many lie there as are counted, also while one comes and one goes */
  const a = make({ set: { meet: 64 } }), red = new THREE.Color(), lying = () => { const m = a.group.children.filter(c => c.isInstancedMesh && c.count === 17)[0], m4 = new THREE.Matrix4(); return Array.from({ length: 17 }, (_, k) => { m.getMatrixAt(k, m4); m.getColorAt(k, red); return m4.elements[0] > 1 ? red.r > red.b : null; }).filter(v => v !== null); };
  for (let i = 0; i < 9; i++) { a.after(1); a.update({ ...STATE, held: true, set: { meet: 64 } }); const { u } = a.now(); if (u > 4.7 && u < 5.5) continue; const l = lying(); assert.equal(l.length, 16, `${u}`); assert.ok(a.telling().text.startsWith(`64 meet: ${l.filter(Boolean).length} of 16`)); }
  /* a number that was clicked away stays away when the slider moves, and comes back with it if it lay beyond */
  a.flip(1); a.flip(50); a.update({ ...STATE, set: { meet: 64 } }); assert.equal(a.values().meet, '62 of 64'); a.update({ ...STATE, set: { meet: 32 } }); assert.equal(a.values().meet, '31 of 32'); a.update({ ...STATE, set: { meet: 128 } }); assert.equal(a.values().meet, '127 of 128');
});

test('time goes round by round, and stands still under a hand, under a question and with less motion', () => {
  const a = make(), { round, u } = a.now(); a.after(8); assert.equal(a.now().round, round + 1);
  const v = a.now().u; a.update({ ...STATE, held: true }); assert.equal(a.now().u, v); const b = make({ still: true }), w = b.now().u; b.update({ ...STATE, still: true }); assert.equal(b.now().u, w); assert.ok(u > 0);
});

test('it is there in its own machine only, and all of it stands clear of the words', () => {
  const a = make(); assert.ok(a.holds(HERE.zoom, 2, HERE.made) && a.holds(HERE.zoom, 3, HERE.made) && !a.holds(HERE.zoom, 2, 0)); assert.equal(a.update({ ...STATE, made: 0 }), null);
  const s = stageOf(), adder = createAdder(s, createBoxes(s)), hand = createHand(s), step = { level: 3, dt: 1 / 30, still: false, held: false, wide: 900, deep: 1, heat: 0, pace: 1 };
  adder.update({ ...step, made: HERE.made }); assert.equal(hand.holds(HERE.zoom, 3, HERE.made), false); assert.ok(s.scene.children.every(c => !c.visible)); adder.update({ ...step, made: 0 }); assert.ok(hand.holds(HERE.zoom, 3, 0));
  for (const [W, room] of [[1440, [255, 172, 1270, 595]], [1100, [255, 130, 930, 370]], [390, [36, 142, 372, 520]]]) for (const t of [0, 1]) { const v = view(room, 800, t); assert.ok(v.at[0] - v.wide / 2 >= room[0] - 1 && v.at[0] + v.wide / 2 <= room[2] + 1 && v.wide > 0.36 * W, `${W}: ${v.wide.toFixed(0)} wide`); }
});

test('turned as far as it goes, its bars stay clear of the words, and each name stands at its own bar and on no other', () => {
  for (const [size, room, turns] of [[[1440, 900], [255, 172, 1270, 596], 0.4], [[390, 844], [36, 142, 372, 540], 0.25]]) for (const n of MEETS) for (const round of [-0.7, 0, 0.7]) for (const down of [-0.12, 0, 0.45]) {
    const s = stageOf(), eye = new THREE.PerspectiveCamera(FOV, size[0] / size[1], 1, 2); let last = null; s.seen = () => last;
    const a = createMeet(s, createBoxes(s)), small = size[0] < 900, state = { ...STATE, still: true, size, room, small, unit: Math.min(size[1] / 1.12, size[0] / 1.624), set: { meet: n } };
    /* as kit/app.js and kit/stage.js do it */
    for (let i = 0; i < 4; i++) {
      const v = a.update(state), [x, y, z] = v.center, tilt = v.tilt + down * v.turns, turn = v.turn + round * v.turns, far = v.span / (2 * Math.tan(FOV * Math.PI / 360)) * 1.12 * Math.max(1, 1.45 / eye.aspect); assert.equal(v.turns, turns); last = { tilt, turn };
      eye.position.set(x + far * Math.cos(tilt) * Math.sin(turn), y + far * Math.sin(tilt), z + far * Math.cos(tilt) * Math.cos(turn)); eye.lookAt(x, y, z); eye.near = far * 0.08; eye.far = far * 12; eye.setViewOffset(...size, ...v.aside.map((q, k) => -q * size[k]), ...size); eye.updateProjectionMatrix(); eye.updateMatrixWorld(); a.labels();
    }
    const where = `${size[0]}, ${n} meet, turned ${round}, ${down}`, px = (...p) => { const q = new THREE.Vector3(...p).project(eye); return [(q.x + 1) / 2 * size[0], (1 - q.y) / 2 * size[1]]; };
    const named = Object.fromEntries(a.labels().map(l => { const [x, y] = px(...l.at), wide = l.text.length * 3.55 + 7, mid = x + (l.beside ? l.text.length * 3.5 + 14 : 0); return [l.id, [mid - wide, mid + wide, y - 10, y + 10]]; }));
    const bars = Object.fromEntries(a.spots().filter(q => ['price', 'adder'].includes(q.id)).map(({ id, boxes: [b] }) => [id, Array.from({ length: 41 }, (_, k) => b[0] + (b[1] - b[0]) * k / 40).map(x => [px(x, b[3], b[4]), px(x, b[2], b[5])])])), on = (bar, b) => bar.some(([p, q]) => p[0] > b[0] && p[0] < b[1] && q[1] > b[2] && p[1] < b[3]);
    for (const [id, other] of [['price', 'adder'], ['adder', 'price']]) {
      assert.ok(bars[id].flat().every(([x, y]) => y < room[3] - 4 && x > 0), `${where}: the bar of ${id} runs under the words`); assert.ok(named[id][3] < room[3] && named[id][1] < size[0] - 4, `${where}: no room for ${id}`);
      assert.ok(!on(bars[other], named[id]), `${where}: ${id} lies on the other bar`); const end = bars[id].at(-1)[0], [x0, x1, y0, y1] = named[id]; assert.ok(Math.hypot(Math.max(x0 - end[0], 0, end[0] - x1), Math.max(y0 - end[1], 0, end[1] - y1)) < 24, `${where}: ${id} is far from its bar`); if (!round && !down) assert.ok(x0 > end[0] - 8, `${where}: ${id} hides the end of its bar`);
    }
    const [p, q] = [named.price, named.adder]; assert.ok(p[0] > q[1] || p[1] < q[0] || p[2] > q[3] - 1 || p[3] < q[2] + 1, `${where}: the two names lie on each other`);
  }
});
