/* The Block as an idea: lanes of a road, a waiting room, places for adders. What waits is grey, what moves orange, what
   works blue. It plays the engine's course beat by beat (engines/waiting.js) and adds nothing. One of its adders is the one
   looked at Larger than life: all this lies round it, and the view only draws back (adder.js) */

import { createBuilder, createBalls, middle, TONES, mix, smooth } from '../stack/parts.js';
import waiting, { MOST, ROOM, ROWS, START, beat, pairs } from '../../engines/waiting.js';
import { runEngine } from '../../engines/contract.js';
import { styleAt } from '../../kit/styles.js';
import { weightsAt } from '../../kit/levels.js';
import { part, word } from '../../words/index.js';

const BEAT = 1.6, GAP = 1.05; // drawn: seconds a beat takes, and how far apart the rows are
const OURS = 2, FROM = [2, 3, 1, 4, 0, 5]; // the adder looked at before; and all, as they are asked
const zOf = i => (i - 2.5) * 1.2, ROAD = [-8, -3.2], ROOMS = [-1.1, -2.3], WORK = [0.9, 3.2], END = 6.6, HALF = 0.45, R = 0.21, LINE = 0.028, MANY = 240;
const PALE = { floor: '#dfe4e8', open: '#e8eef4', mark: '#d8dde1', idle: '#bcc0c3' };   // paper, as it looks in this light
const seatOf = k => [ROOMS[Math.floor(k / MOST)], 0.11, zOf(FROM[k % MOST])];

/* how tall it is against its width, as it is seen; and how it lies round that adder, whose board is `bed` [middle x, z, width, depth]:
   n times as large, where its own middle is, and how that board fits. near, deep: how far apart the rows stand, there and here */
export const FLAT = 0.44, BROAD = 15.8;
export function round(bed, near = 1, deep = 1) { const n = bed[2] / (WORK[1] - WORK[0]); return { n, x: bed[0] - n * (WORK[0] + WORK[1]) / 2, z: bed[1] * near - n * deep * zOf(OURS), fits: 2 * HALF * n * deep / bed[3] }; }

export function createWaiting(stage, kit, bed, K, up) {
  const { THREE } = stage, group = new THREE.Group(), U = K * round(bed).n, b = createBuilder(stage, kit, group, PALE), six = f => [...Array(MOST).keys()].map(f);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, fog: false }));
  sheet.position.y = -0.08; sheet.renderOrder = 1;   // over the city, in the sky's own colour however the light is set
  stage.scene.add(group.add(sheet));
  /* the line of ink round a solid is the same box, a little larger, seen from inside */
  const across = i => [zOf(i) - HALF, zOf(i) + HALF], lanes = six(() => b.add('open')), adders = six(() => b.add('idle')), room = b.add('open');
  for (let k = 0; k < ROOM; k++) { const [x, , z] = seatOf(k); b.add('mark', x - 0.15, x + 0.15, 0, 0.112, z - 0.38, z + 0.38); }
  b.done();
  const inks = kit.copy('oxide'), hull = kit.mesh(group, room + 1, inks, false), tint = new THREE.Color(), [faint, dark, hot, cold] = ['#cfc9be', '#55565b', TONES.moves, '#a7a49c'].map(c => new THREE.Color(c));
  inks.side = THREE.BackSide;
  const balls = createBalls(stage, group, MANY, 'wait', 0), rims = createBalls(stage, group, MANY, 'wait', 0);
  balls.mesh.material.color.set('#fff'); rims.mesh.material = new THREE.MeshBasicMaterial({ color: dark, side: THREE.BackSide });

  /* what the hand set, at first as in today's machine; the beat now and the last few; u: how far it has gone */
  let set = { lanes: [OURS], adders: [0, 1, 2, 3, 4] }, now = START, past = [now, now, now, now], u = 0, law = null, due = true, flows = 1, pace = 1;
  const is = (what, i) => (set[what].includes(i) ? 1 : 0), ease = { lanes: six(i => is('lanes', i)), adders: six(i => is('adders', i)), lit: six(() => 0) };
  const next = () => { past = [now, ...past.slice(0, 3)]; now = beat(now, set.lanes, FROM.filter(i => is('adders', i)), pace); };
  for (let k = 0; k < 37; k++) next();
  const flip = (what, i) => { const l = set[what], rest = l.filter(x => x !== i); if (rest.length) set = { ...set, [what]: rest.length < l.length ? rest : [...l, i] }; law = null; due = true; };

  /* t: 0 with the one adder close by, to 1 here */
  function update({ t, level, dt, still, held, near, deep, pace: speed = 1 }) {
    if (speed !== pace) { pace = speed; law = null; due = true; }
    group.visible = t > 0;
    if (!group.visible) return;
    const { x, z } = round(bed, near, deep), grown = smooth(0.05, 0.5, t), soft = s => (still ? 1 : 1 - Math.exp(-dt / s)), to = (k, i, v) => (ease[k][i] += (v - ease[k][i]) * soft(0.2));
    group.position.set(x * K, up, z * K); group.scale.set(U, U, U * deep); balls.mesh.scale.z = rims.mesh.scale.z = 1 / deep;   // they stay round
    if (still) { for (let k = 0; due && k < 17; k++) next(); due = false; u = 0.999; }
    else if (!held) for (u += dt / BEAT; u >= 1; u--) next();
    sheet.material.opacity = smooth(0, 0.03, t); group.traverseAncestors(a => a.background && sheet.material.color.copy(a.background).multiplyScalar(1 / styleAt(weightsAt(level)).exposure));
    for (const c of [inks.color, inks.userData.side]) c.set('#fff');
    const put = (i, box, ink) => { const l = LINE * grown; b.set(i, box); kit.set(hull, i, box.map((v, k) => v + (k % 2 ? l : -l) / (k > 3 ? deep : 1))); hull.setColorAt(i, tint.copy(faint).lerp(dark, ink)); };
    six(i => {
      const open = to('lanes', i, is('lanes', i)), here = Math.max(to('adders', i, is('adders', i)), i === OURS ? 1 - t : 0), lit = to('lit', i, i in (u > 0.35 ? now : past[0]).left ? 1 : 0);
      put(lanes[i], [...ROAD, 0, mix(0.012, 0.07, open), ...across(i)], open); b.tint(lanes[i], 'floor', 'open', open);
      put(adders[i], [...WORK, 0, mix(0.012, mix(0.32, 0.46, lit), here) * grown + 0.004, ...across(i)], here); b.tint(adders[i], here < 0.5 ? 'floor' : 'idle', here < 0.5 ? 'idle' : 'work', here < 0.5 ? here * 2 : lit);
    });
    put(room, [-3, -0.45, 0, 0.1, across(0)[0], across(5)[1]], 1);
    kit.sent(hull); hull.instanceColor.needsUpdate = true;

    let n = 0;
    const big = R * smooth(0.45, 0.8, t), ball = (px, py, pz, r, warm) => { if (n === MANY || r < 0.01) return; const p = [px, py + R, pz * deep]; balls.put(n, ...p, r); rims.put(n, ...p, r * 1.13); balls.mesh.setColorAt(n++, tint.copy(cold).lerp(hot, warm)); };
    const pair = (p, q, v, warm, r = big) => { const [px, py, pz] = p.map((a, k) => mix(a, q[k], v) + (k === 1 ? Math.sin(Math.PI * v) * 0.5 : 0)); ball(px, py, pz - 0.25, r, warm); ball(px, py, pz + 0.25, r, warm); };
    flows += ((now.row - past[0].row) / ROWS - flows) * soft(0.4);
    for (const { lane = 0, ahead = 0, seat, by, since = 1 } of pairs(past[0], now, u, six(i => i).filter(i => ease.lanes[i] > 0.02))) {
      const px = ROAD[1] - 0.35 - ahead * GAP, door = [px, 0.07, zOf(lane)];
      if (by !== undefined) { if (since < 0.42) pair(seatOf(seat), [WORK[0], 0, zOf(by)], smooth(0, 0.42, since), Math.min(1, since * 8), big * smooth(0.42, 0.3, since)); }
      else if (seat !== undefined) pair(door, seatOf(seat), smooth(0, 0.5, since), 1 - smooth(0.4, 0.9, since));
      else pair(door, door, 0, flows, big * ease.lanes[lane] * smooth(ROAD[0], ROAD[0] + 0.7, px));
    }
    [now, ...past.slice(0, 3)].forEach((p, age) => p.done.forEach(by => { const px = WORK[1] - R + (age + u) * 1.3; ball(px, 0, zOf(by), big * smooth(WORK[1] - R, WORK[1] + R, px) * smooth(END, END - 0.6, px), 1); }));
    balls.mesh.count = rims.mesh.count = n; if (n) balls.mesh.instanceColor.needsUpdate = true;
    balls.send(); rims.send(); b.send();
  }

  const placed = (...p) => group.localToWorld(new THREE.Vector3(...p)).toArray();
  function telling() {
    const [come, adders] = [set.lanes.length, set.adders.length], { values: v, waits } = law ??= runEngine(waiting, { come, adders, pace }), of = x => `${Math.round(x)}%`;
    return { on: Object.keys(now.left).length >= adders, text: word(`blocks.waiting.${waits}`, { come, adders, idle: of(v.idle), stopped: of(v.stopped) }) };
  }
  const labels = () => Object.entries({ road: ROAD, room: ROOMS, adders: WORK }).map(([id, [p, q]]) => ({ id, text: word(`blocks.labels.${id}`), at: placed((p + q) / 2, 0, zOf(0) - 0.7) }));
<<<<<<< HEAD
  const lies = (x0, x1, y0, y1, z0, z1) => { const p = placed(x0, y0, z0), q = placed(x1, y1, z1); return p.flatMap((v, k) => [v, q[k]]); }, boxOf = (k, tall = 0) => { const [x0, x1, , y1, z0, z1] = b.box(k); return lies(x0, x1, 0, Math.max(y1, tall), z0, z1); }, FULL = 0.65;   // as high as what lies on it
  /* where its things lie (kit/things.js): all the lanes, open or not, all the places for adders, and where answers leave */
  const spots = () => [['lanes', 'road', lanes.map(k => boxOf(k, FULL))], ['room', 'room', [boxOf(room, FULL)]], ['adders', 'adders', adders.map(k => boxOf(k))], ['out', null, set.adders.map(i => lies(WORK[1] + 0.05, END, 0, 2 * R, ...across(i)))]].map(([id, name, boxes]) => ({ id, name, boxes, at: middle(boxes) }));
=======
  const lies = (x0, x1, y0, y1, z0, z1) => { const p = placed(x0, y0, z0), q = placed(x1, y1, z1); return p.flatMap((v, k) => [v, q[k]]); }, boxOf = k => { const [x0, x1, , y1, z0, z1] = b.box(k); return lies(x0, x1, 0, y1, z0, z1); };
  /* where its things lie (kit/things.js), each from the first row to the last and as high as what lies on it: they are looked at together, for each is nothing without the next */
  const spots = () => [['lanes', 'road', ROAD], ['room', 'room', [-3, -0.45]], ['adders', 'adders', WORK], ['out', null, [WORK[1] + 0.05, END]]].map(([id, name, xs]) => { const boxes = [lies(...xs, 0, 0.65, across(0)[0], across(MOST - 1)[1])]; return { id, name, boxes, at: middle(boxes) }; });
>>>>>>> claude/crew-c-block
  function pick(o, d, v) {
    const t = (up + 0.1 * U - o[1]) / d[1], { x: px, z } = group.worldToLocal(new THREE.Vector3(...o.map((p, k) => p + d[k] * t))), i = Math.round(z / 1.2 + 2.5);
    if (!(i in lanes) || px < ROAD[0] || px > END) return null;
    const what = px < ROAD[1] ? 'lanes' : px > WORK[0] - 0.1 && px < WORK[1] + 0.1 ? 'adders' : null, said = part('blocks', what ?? (px < WORK[0] ? 'room' : 'out'), v);
    if (!what) return { ...said, boxes: [] };
    return { ...said, boxes: [boxOf((what === 'lanes' ? lanes : adders)[i])], proud: 0.01 * U, act: is(what, i) && set[what].length === 1 ? null : { digit: [what, i] } };
  }
  return { update, telling, labels, spots, pick, flip };
}
