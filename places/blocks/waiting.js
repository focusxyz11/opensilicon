/* The block as an idea: a road with up to six lanes, a waiting room, and places for six adders. What waits is grey: pairs
   that stand on the road or in the room, and adders with nothing to do. What moves is orange, what works is blue. It plays
   the engine's course beat by beat (engines/waiting.js) and adds nothing to it.
   One of its adders is the one that is looked at Larger than life: this picture lies round it, as much larger as a place
   for an adder is smaller than that one's board, and the view only draws back from it (places/blocks/adder.js). */

import { createBuilder, createBalls, mix, smooth } from '../stack/parts.js';
import waiting, { MOST, ROOM, ROWS, START, beat, stands } from '../../engines/waiting.js';
import { runEngine } from '../../engines/contract.js';
import { INK } from '../../kit/styles.js';
import { part, word } from '../../words/index.js';

const BEAT = 1.5, GAP = 1.05, SEEN = 6;             // drawn: seconds a beat takes, how far apart the rows are, and how many are in sight
const OURS = 2, FROM = [2, 3, 1, 4, 0, 5];           // the place of the adder looked at before; who is asked first, from the middle out
const zOf = i => (i - 2.5) * 1.2, DOOR = -3.2, ROAD = -8, ROOMS = [-1.1, -2.3], WORK = [0.9, 3.2], END = 6.6, HALF = 0.45, TALL = 0.42;
const TONES = { floor: '#dfe4e8', board: '#e8eef4', mark: '#cfd2d3', idle: '#bcc0c3', ink: '#5b5c60', faint: '#d3cec3', door: '#ffffff' };
const slot = k => [ROOMS[Math.floor(k / MOST)], zOf(FROM[k % MOST])];

/* how it lies on the page, as the adder's own view does. It is `many` times as large as the adder: board is [middle x, middle z, width, depth] of its bed */
const BROAD = END - ROAD + 1.2, FLAT = 0.44, TILT = 0.98;
const manyOf = board => board[2] / (WORK[1] - WORK[0]), origin = (board, many, near, deep) => [board[0] - many * (WORK[0] + WORK[1]) / 2, board[1] * near - many * deep * zOf(OURS)];
export function view([x0, y0, x1, y1], { most, least, middle, unit }, board, near, K) {
  y0 += 26;
  const high = Math.max(1, y1 - y0), wide = Math.max(least, Math.min(x1 - x0, most, high / (FLAT * 0.9))), deep = Math.max(0.9, Math.min(1.6, high / (wide * FLAT))), many = manyOf(board), [x, z] = origin(board, many, near, deep);
  return { span: BROAD * many * K * unit / wide, lies: many * deep * 2 * HALF / board[3], center: [(x + many * (ROAD + END) / 2) * K, 5e5, z * K], tilt: TILT, turn: 0, wide, deep, at: [wide > x1 - x0 ? (x0 + x1) / 2 : Math.max(x0 + wide / 2, Math.min(x1 - wide / 2, middle)), (y0 + y1) / 2] };
}

export function createWaiting(stage, kit, board, K, float) {
  const { THREE, scene } = stage, group = new THREE.Group(), many = manyOf(board), U = K * many, b = createBuilder(stage, kit, group, TONES);
  scene.add(group);
  /* the sheet it all lies on: exactly the sky, so it has no edge */
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(400 * U, 400 * U), new THREE.MeshBasicMaterial({ transparent: true, fog: false }));
  sheet.rotation.x = -Math.PI / 2; sheet.renderOrder = -1;
  group.add(sheet);
  /* a solid is a box with a thin line of ink round it: the same box, a little larger, seen from inside */
  const boxes = [], solid = (tone, ...box) => { boxes.push(box); return b.add(tone, ...box.map(v => v * U)); };
  const lanes = [], adders = [], ways = [], marks = [];
  for (let i = 0; i < MOST; i++) {
    const z = zOf(i);
    lanes.push(solid('board', ROAD, DOOR, 0, 0.05, z - HALF, z + HALF));
    adders.push(solid('idle', ...WORK, 0, TALL, z - HALF, z + HALF));
    ways.push(solid('mark', WORK[1], END, 0, 0.02, z - 0.02, z + 0.02));
  }
  const room = solid('board', DOOR + 0.2, ROOMS[0] + 0.65, 0, 0.1, zOf(0) - HALF, zOf(5) + HALF);
  for (let k = 0; k < ROOM; k++) { const [x, z] = slot(k); marks.push(solid('mark', x - 0.05, x + 0.05, 0, 0.115, z - 0.28, z + 0.28)); }
  b.done();
  const inks = kit.copy('oxide'), hull = kit.mesh(group, boxes.length, inks, false), colour = new THREE.Color(), tone = Object.fromEntries(['ink', 'faint', 'floor'].map(k => [k, new THREE.Color(TONES[k])]));
  inks.side = THREE.BackSide;
  /* the numbers, each a ball with its own line */
  const MANY = 200, balls = createBalls(stage, group, MANY, 'wait', 0), rims = createBalls(stage, group, MANY, 'wait', 0), hot = new THREE.Color('#f0642f'), cold = new THREE.Color('#a7a49c');
  balls.mesh.material.color.set('#ffffff'); balls.mesh.castShadow = rims.mesh.castShadow = false;
  rims.mesh.material = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, fog: false });

  /* what the hand set, the beat now and how far it has gone, who sits where in the room, who works, and what has left */
  let set = { lanes: [OURS], adders: [0, 1, 2, 3, 4] }, now = null, before = START, u = 0, seats = [], taking = [], gone = [], drawn = null, deep = 1, scale = 1, still_ = '', flows = 0;
  const open = lanes.map((_, i) => (set.lanes.includes(i) ? 1 : 0)), there = adders.map((_, i) => (set.adders.includes(i) ? 1 : 0)), lit = adders.map(() => 0);
  const law = () => (drawn ??= (r => ({ ...r.values, waits: r.waits }))(runEngine(waiting, { come: set.lanes.length, adders: set.adders.length })));
  /* one beat on: those who sat down last are taken first, so the ones that wait lie as one heap, which grows back to the road */
  function next() {
    before = now ?? START;
    now = beat({ ...before, passed: before.passed }, set.lanes, set.adders.length);
    const free = FROM.filter(i => set.adders.includes(i));
    gone = [...gone.filter(g => g.age < 3).map(g => ({ ...g, age: g.age + 1 })), ...taking.map(t => ({ i: t.i, age: 0 }))];
    taking = []; seats = seats.map(s => ({ k: s.k }));
    for (let n = 0; n < now.taken; n++) { const s = seats.reduce((a, c) => (c.k > a.k ? c : a)); seats.splice(seats.indexOf(s), 1); taking.push({ k: s.k, i: free[n] }); }
    for (const c of now.came) { let k = 0; while (seats.some(s => s.k === k)) k++; seats.push({ k, ...c, at: (c.row - before.row) / ROWS }); }
  }
  for (let k = 0; k < 6; k++) next();
  function flip(what, i) {
    const list = set[what], has = list.includes(i);
    if (has && list.length === 1) return;
    set = { ...set, [what]: has ? list.filter(x => x !== i) : [...list, i].sort() }; drawn = null;
  }

  /* t: 0 with the one adder close by, to 1 here; near: how far apart that one's rows stand */
  function update({ t, dt, still, held, deep: d, near }) {
    group.visible = t > 0;
    if (!group.visible) return;
    deep = d;
    const [x, z] = origin(board, many, near, deep);
    group.position.set(x * K, float, z * K); group.scale.z = deep;
    if (still) { const as = JSON.stringify(set); if (as !== still_) { still_ = as; for (let k = 0; k < 40; k++) next(); } u = 0.999; }
    else if (!held) for (u += dt / BEAT; u >= 1; u--) next();
    const ease = still ? 1 : 1 - Math.exp(-dt / 0.2), grown = smooth(0.1, 0.55, t), to = (l, i, v) => (l[i] += (v - l[i]) * ease);
    sheet.material.opacity = smooth(0, 0.3, t); group.traverseAncestors(a => a.background && sheet.material.color.copy(a.background)); sheet.position.y = -0.03 * U;
    const put = (i, box, ink, by = 0.028) => { b.set(i, box && box.map(v => v * U)); kit.set(hull, i, box && ink > 0.01 ? box.map((v, k) => (v + (k % 2 ? by : -by) / (k > 3 ? deep : 1)) * U) : null); hull.setColorAt(i, colour.copy(tone.floor).lerp(tone.faint, Math.min(1, ink * 2)).lerp(tone.ink, Math.max(0, ink * 2 - 1))); };
    for (let i = 0; i < MOST; i++) {
      const o = to(open, i, set.lanes.includes(i) ? 1 : 0), is = Math.max(to(there, i, set.adders.includes(i) ? 1 : 0), i === OURS ? 1 - t : 0), z0 = zOf(i) - HALF, z1 = zOf(i) + HALF;
      const works = to(lit, i, taking.some(q => q.i === i) && u > 0.3 || gone.some(g => g.i === i && !g.age) && u < 0.3 ? 1 : 0);
      put(lanes[i], [ROAD, DOOR, 0, mix(0.012, 0.07, o), z0, z1], grown * mix(0.5, 1, o)); b.tint(lanes[i], 'floor', 'board', o);
      put(adders[i], [...WORK, 0, mix(0.012, TALL, is) * (i === OURS ? smooth(0.05, 0.5, t) : grown) + 0.004, z0, z1], (i === OURS ? smooth(0.1, 0.4, t) : grown) * mix(0.5, 1, is)); b.tint(adders[i], is < 0.5 ? 'floor' : 'idle', is < 0.5 ? 'idle' : 'work', is < 0.5 ? is * 2 : works);
      put(ways[i], is > 0.02 ? [WORK[1], mix(WORK[1], END, is * grown), 0, 0.02, zOf(i) - 0.02, zOf(i) + 0.02] : null, 0);
    }
    put(room, boxes[room].map((v, k) => (k === 3 ? v * grown : v)), grown);
    marks.forEach(m => put(m, grown > 0.9 ? boxes[m] : null, 0));
    kit.sent(hull); hull.instanceColor.needsUpdate = true;
    inks.color.set('#ffffff'); inks.userData.side.set('#ffffff');

    /* the numbers: on the road, coming in, waiting, taken, and what comes out of an adder */
    let n = 0;
    const R = 0.21, ball = (px, py, pz, r, warm) => { if (n >= MANY || r < 0.01) return; balls.put(n, px * U, py * U, pz * U, r * U); rims.put(n, px * U, py * U, pz * U, (r + 0.028) * U); balls.mesh.setColorAt(n++, colour.copy(cold).lerp(hot, warm)); };
    const pair = (px, py, pz, r, warm) => { ball(px, py + R, pz - 0.23, r, warm); ball(px, py + R, pz + 0.23, r, warm); }, big = R * smooth(0.45, 0.8, t);
    const gone_ = now.row - before.row, road = before.row + Math.min(gone_, u * ROWS), moved = gone_ / ROWS;
    flows += (moved - flows) * (still ? 1 : 1 - Math.exp(-dt / 0.35));
    for (const lane of FROM) if (open[lane] > 0.02) for (let row = before.row; row < road + SEEN; row++) {
      if (!stands(lane, row) || (row === before.row && before.passed.includes(lane)) || now.came.some(c => c.lane === lane && c.row === row && (c.row - before.row) / ROWS <= u)) continue;
      const px = DOOR - 0.35 - (row - road) * GAP;
      pair(px, 0.07, zOf(lane), big * open[lane] * smooth(ROAD, ROAD + 0.7, px), flows);
    }
    const fly = (a, c, v) => [mix(a[0], c[0], v), Math.sin(Math.PI * v) * 0.55 + 0.1, mix(a[1], c[1], v)];
    for (const s of seats) { const v = s.at === undefined ? 1 : smooth(0, 0.5, u - s.at); if (s.at === undefined || u >= s.at) { const p = fly([DOOR - 0.35, zOf(s.lane ?? 0)], slot(s.k), v); pair(...(v < 1 ? p : [slot(s.k)[0], 0.115, slot(s.k)[1]]), big, s.at === undefined ? 0 : 1 - smooth(0.5, 0.9, u - s.at)); } }
    for (const q of taking) { const v = smooth(0, 0.42, u); if (v < 1) pair(...fly(slot(q.k), [WORK[0] + 0.3, zOf(q.i)], v), big, Math.min(1, v * 4)); }
    for (const g of gone) { const way = (g.age + u) * GAP * ROWS * 0.62, px = WORK[1] - 0.2 + way; ball(px, 0.02 + R, zOf(g.i), big * smooth(END, END - 0.6, px), 1); }
    balls.mesh.count = rims.mesh.count = n;
    balls.send(); rims.send(); if (balls.mesh.instanceColor) balls.mesh.instanceColor.needsUpdate = true;
    b.send();
  }

  const placed = (px, py, pz) => [group.position.x + px * U, group.position.y + py * U, group.position.z + pz * U * deep], share = v => `${Math.round(v)}%`;
  /* what is set, and which of the two waits, by the engine */
  function telling() {
    const { idle, stopped, waits } = law();
    return { on: now.taken === set.adders.length && !now.stopped, text: word(`blocks.waiting.${waits}`, { come: set.lanes.length, adders: set.adders.length, idle: share(idle), stopped: share(stopped) }) };
  }
  const labels = () => [['lanes', (ROAD + DOOR) / 2], ['room', (ROOMS[0] + ROOMS[1]) / 2], ['adders', (WORK[0] + WORK[1]) / 2]].map(([id, px]) => ({ id, text: word(`blocks.labels.${id}`), at: placed(px, 0.1, zOf(0) - HALF) }));
  function pick(o, d, v) {
    const t = (group.position.y + 0.1 * U - o[1]) / d[1], px = (o[0] + d[0] * t - group.position.x) / U, pz = (o[2] + d[2] * t - group.position.z) / U / deep, i = Math.round(pz / 1.2 + 2.5);
    if (i < 0 || i >= MOST || px < ROAD || px > END) return null;
    const lit_ = (x0, x1, y1) => { const p = placed(x0, 0, zOf(i) - HALF), q = placed(x1, y1, zOf(i) + HALF); return [[p[0], q[0], p[1], q[1], p[2], q[2]]]; };
    const one = (what, x0, x1, tall) => { const list = set[what], has = list.includes(i), last = has && list.length === 1; return { ...part('blocks', `${what}${last ? 'Last' : has ? '' : 'None'}`, v), boxes: lit_(x0, x1, has ? tall : 0.02), proud: 0.01 * U, act: last ? null : { digit: [what, i] } }; };
    if (px < DOOR) return one('lanes', ROAD, DOOR, 0.07);
    if (px < WORK[0] - 0.2) return { ...part('blocks', 'room', v), boxes: [] };
    return px < WORK[1] + 0.1 ? one('adders', ...WORK, TALL) : { ...part('blocks', 'out', v), boxes: [] };
  }
  return { group, update, telling, labels, pick, flip, now: () => set };
}
