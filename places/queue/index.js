/* The Block as an idea: lanes of a road, a waiting room, places for adders. What waits is grey, what moves orange, what
   works blue. It plays the engine's course beat by beat (engines/waiting.js) and adds nothing. One of its adders is the one
   looked at Larger than life: all this lies round it, and the view only draws back (adder.js) */

import { createBuilder, createBalls, middle, TONES, mix, smooth } from '../stack/parts.js';
import waiting, { MOST, ROOM, ROWS, START, beat, pairs, stands, closest } from '../../engines/waiting.js';
import { runEngine } from '../../engines/contract.js';
import { styleAt } from '../../kit/styles.js';
import { weightsAt } from '../../kit/levels.js';
import { part, word } from '../../words/index.js';
import { POSE } from '../fold/state.js';

const BEAT = 1.6, GAP = 1.05; // drawn: seconds a beat takes, and how far apart the rows are
const OURS = 2, FROM = [2, 3, 1, 4, 0, 5]; // the adder looked at before; and all, as they are asked
export const LINE = 0.028;
const zOf = i => (i - 2.5) * 1.2, ROAD = [-8, -3.2], ROOMS = [-1.1, -2.3], WORK = [0.9, 3.2], END = 6.6, HALF = 0.45, R = 0.21, MANY = 240;
const PALE = { floor: '#dfe4e8', open: '#e8eef4', mark: '#d8dde1', idle: '#bcc0c3' };   // paper, as it looks in this light
const seatOf = k => [ROOMS[Math.floor(k / MOST)], 0.11, zOf(FROM[k % MOST])];

/* where a picture of the Block stands on the page, this and the adder: in the room [x0, y0, x1, y1] that the words leave it, near `middle`, `most` wide and at
   least `least`. The narrower, the further apart its rows may stand (tall: at most), for a finger. Gives the camera's span, the middle of
   the picture on the page (at), and deep, how far apart the rows stand.
   unit: how many pixels a span is (kit/app.js); flat: how tall it is against its width, as it is seen; broad: how broad */
export function lay([x0, y0, x1, y1], { most, least, middle, unit }, flat, broad, tall = 1.7) {
  const high = Math.max(1, y1 - y0), wide = Math.max(least, Math.min(x1 - x0, most, high / (flat * 0.85))), deep = Math.max(0.85, Math.min(mix(tall, 1.7 - 0.58 * smooth(340, 700, wide), smooth(340, 460, wide)), high / (wide * flat)));
  return { span: broad * unit / wide, wide, deep, at: [wide > x1 - x0 ? (x0 + x1) / 2 : Math.max(x0 + wide / 2, Math.min(x1 - wide / 2, middle)), (y0 + y1) / 2] };
}

/* how tall it is against its width, as it is seen; and how it lies round that adder, whose board is `bed` [middle x, z, width, depth]:
   n times as large, where its own middle is, and how that board fits. near, deep: how far apart the rows stand, there and here */
export const FLAT = 0.44, BROAD = 15.8;
export function round(bed, near = 1, deep = 1) { const n = bed[2] / (WORK[1] - WORK[0]); return { n, x: bed[0] - n * (WORK[0] + WORK[1]) / 2, z: bed[1] * near - n * deep * zOf(OURS), fits: 2 * HALF * n * deep / bed[3] }; }

/* on the way here from the one adder no more is drawn than has room where that stood: else what lies round it is as large as the page, and behind its words, for as long as
   a hand rests there. The piece of the world that is: [x0, x1, z0, z1]. one, all: how the picture lies on the page, there and here (lay), and longer: how much longer that adder is than its board; px: half as much of the world as a pixel is */
export function paneOf([x, , z], tilt, px, one, longer, all, room, t) { const w = mix(one.wide * 1.06, all.wide, t) * px, h = Math.min(mix(one.wide * one.deep * 0.33 / longer, all.wide * FLAT * all.deep * 1.1, t), room[3] - room[1]) * px / Math.sin(tilt); return [Math.max(x - w, x + (room[0] - 20 - mix(one.at[0], all.at[0], t)) * 2 * px), x + w, z - h, z + h]; }

/* on a road that is jammed each pair still goes on until it is close behind the next one, so a lane there is full of pairs that stand.
   Where it stops for a moment only, it stops as it is. `lane`: how far each was from the door, by its row; road: its pairs, the next one
   first; step: how far one can go now; jam: 2 while it stands, 1 between two times, 0 on any other road. Gives how many of those in sight went on, 0 to 1, or null with none */
const SIGHT = 4.8;
export function drive(lane, road, step, jam) {
  let front = -1, seen = 0, went = 0; const was = new Map(lane); lane.clear();
  for (const { row, ahead } of road) {
    const from = was.get(row) ?? ahead, to = Math.max(front + 1, Math.min(ahead, jam > 1 && from > SIGHT ? SIGHT : jam || from < ahead - 0.01 ? from - step : from));
    lane.set(row, front = to);
    if (to < SIGHT) { seen++; if (from - to > step / 2) went++; }
  }
  return seen ? went / seen : null;
}

export function createWaiting(stage, kit, bed, K, up) {
  const { THREE } = stage, group = new THREE.Group(), U = K * round(bed).n, b = createBuilder(stage, kit, group, PALE), six = f => [...Array(MOST).keys()].map(f);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, fog: false }));
  sheet.position.y = -0.08; sheet.renderOrder = 1;   // over the city, in the sky's own colour however the light is set
  stage.scene.add(group.add(sheet));
  /* the line of ink round a solid is the same box, a little larger, seen from inside */
  const across = i => [zOf(i) - HALF, zOf(i) + HALF], lanes = six(() => b.add('open')), adders = six(() => b.add('idle')), room = b.add('open'), marks = []; let cut = false;   // cut: only a piece of it is drawn
  for (let k = 0; k < ROOM; k++) { const [x, , z] = seatOf(k); const box = [x - 0.15, x + 0.15, 0, 0.112, z - 0.38, z + 0.38]; marks.push([b.add('mark', ...box), box]); }
  const mesh = b.done();
  const inks = kit.copy('oxide'), hull = kit.mesh(group, room + 1, inks, false), tint = new THREE.Color(), [faint, dark, hot, cold] = ['#cfc9be', '#55565b', TONES.moves, '#a7a49c'].map(c => new THREE.Color(c));
  inks.side = THREE.BackSide;
  const balls = createBalls(stage, group, MANY, 'wait', 0), rims = createBalls(stage, group, MANY, 'wait', 0);
  balls.mesh.material.color.set('#fff'); rims.mesh.material = new THREE.MeshBasicMaterial({ color: dark, side: THREE.BackSide });
  POSE.blocks = { group, box: b.box, mesh, hull, balls: balls.mesh, rims: rims.mesh };   // the lanes, the adders, the room and its seats, in this order

  /* what the hand set, at first as in today's machine; the beat now and the last few; u: how far it has gone */
  let set = { lanes: [OURS], adders: [0, 1, 2, 3, 4] }, now = START, past = [now, now, now, now], u = 0, law = null, due = true, jammed = false, pace = 1, narrow = false;
  const is = (what, i) => (set[what].includes(i) ? 1 : 0), ease = { lanes: six(i => is('lanes', i)), adders: six(i => is('adders', i)), lit: six(() => 0), warm: six(() => 1) }, road = six(() => new Map());
  /* when a jam is let go the road goes on where the next numbers come closest behind each other, so that those who stood at the door go in and do not wait there for nothing */
  const letGo = () => { const row = closest(now.row, set.lanes); road.forEach((was, i) => { const xs = [...was.values()]; was.clear(); for (let r = row, n = 0; n < xs.length; r++) if (stands(i, r)) was.set(r, xs[n++]); }); now = { ...now, row, passed: [] }; };
  const next = () => { if (jammed && !crowded()) { jammed = false; letGo(); } past = [now, ...past.slice(0, 3)]; now = beat(now, set.lanes, FROM.filter(i => is('adders', i)), pace); now.asked = set.adders; };
  for (let k = 0; k < 37; k++) next();
  const flip = (what, i) => { const l = set[what], rest = l.filter(x => x !== i); if (rest.length) set = { ...set, [what]: rest.length < l.length ? rest : [...l, i] }; law = null; due = true; };

  /* one more lane or adder, or one fewer: by the arrow keys, or by a hand that draws (hand.js) */
  const more = (by, what) => { const next = six(i => i).filter(i => is(what, i) !== (by > 0 ? 1 : 0)); if (next.length) flip(what, by > 0 ? next[0] : next.at(-1)); };

  /* t: 0 with the one adder close by, to 1 here; pane: what is drawn of it on the way, [x0, x1, z0, z1], or null: all */
  function update({ t, level, dt, still, held, near, deep, wide = 900, pace: speed = 1, pane = null }) {
    narrow = wide < 640;
    if (speed !== pace) { pace = speed; law = null; due = true; }
    group.visible = t > 0;
    if (!group.visible) return;
    const { x, z } = round(bed, near, deep), grown = smooth(0.05, 0.5, t), soft = s => (still ? 1 : 1 - Math.exp(-dt / s)), to = (k, i, v) => (ease[k][i] += (v - ease[k][i]) * soft(0.2));
    group.position.set(x * K, up, z * K); group.scale.set(U, U, U * deep); balls.mesh.scale.z = rims.mesh.scale.z = 1 / deep;   // they stay round
    if (still) { for (let k = 0; due && k < 17; k++) next(); due = false; u = 0.999; }
    else if (!held) for (u += dt / BEAT; u >= 1; u--) next();
    sheet.material.opacity = smooth(0, 0.03, t); group.traverseAncestors(a => a.background && sheet.material.color.copy(a.background).multiplyScalar(1 / styleAt(weightsAt(level)).exposure));
    for (const c of [inks.color, inks.userData.side]) c.set('#fff');
    const own = pane && t < 1 && [...pane.slice(0, 2).map(v => (v - x * K) / U), ...pane.slice(2).map(v => (v - z * K) / U / deep)], within = q => { const c = own ? [Math.max(q[0], own[0]), Math.min(q[1], own[1]), q[2], q[3], Math.max(q[4], own[2]), Math.min(q[5], own[3])] : q; return c[0] < c[1] && c[4] < c[5] ? c : [q[0], q[0], -1, -1, q[4], q[4]]; };
    const put = (i, whole, ink) => { const box = within(whole), l = box[1] > box[0] ? LINE * grown : 0; b.set(i, box); kit.set(hull, i, box.map((v, k) => v + (k % 2 ? l : -l) / (k > 3 ? deep : 1))); hull.setColorAt(i, tint.copy(faint).lerp(dark, ink)); };
    six(i => {
      const then = u > 0.35 ? now : past[0], open = to('lanes', i, is('lanes', i)), here = Math.max(to('adders', i, is('adders', i)), i === OURS ? 1 - t : 0), lit = to('lit', i, is('adders', i) && (then.asked?.includes(i) ? i in then.left : then.seats.length) ? 1 : 0);   // one just put down has work as soon as anyone waits
      put(lanes[i], [...ROAD, 0, mix(0.012, 0.07, open), ...across(i)], open); b.tint(lanes[i], 'floor', 'open', open);
      put(adders[i], [...WORK, 0, mix(0.012, mix(0.32, 0.46, lit), here) * grown + 0.004, ...across(i)], here); b.tint(adders[i], here < 0.5 ? 'floor' : 'idle', here < 0.5 ? 'idle' : 'work', here < 0.5 ? here * 2 : lit * smooth(0.5, 1, here));
    });
    put(room, [-3, -0.45, 0, 0.1, across(0)[0], across(5)[1]], 1);
    if (own || cut) { marks.forEach(([i, box]) => b.set(i, within(box))); cut = !!own; }
    kit.sent(hull); hull.instanceColor.needsUpdate = true;

    let n = 0;
    const big = R * smooth(0.45, 0.8, t), ball = (px, py, pz, r, warm) => { if (n === MANY || r < 0.01 || (own && (px - r < own[0] || px + r > own[1] || pz - r < own[2] || pz + r > own[3]))) return; const p = [px, py + R, pz * deep]; balls.put(n, ...p, r); rims.put(n, ...p, r * 1.13); balls.mesh.setColorAt(n++, tint.copy(cold).lerp(hot, warm)); };
    const pair = (p, q, v, warm, r = big) => { const [px, py, pz] = p.map((a, k) => mix(a, q[k], v) + (k === 1 ? Math.sin(Math.PI * v) * 0.5 : 0)); ball(px, py, pz - 0.25, r, warm); ball(px, py, pz + 0.25, r, warm); };
    const all = pairs(past[0], now, u, six(i => i).filter(i => ease.lanes[i] > 0.02)), jam = crowded() ? 1 + now.stopped : 0, step = still ? 99 : held ? 0 : dt / BEAT * ROWS;
    jammed ||= jam > 0;
    six(i => { const went = drive(road[i], all.filter(p => p.lane === i && p.ahead !== undefined), step, jam); if (still) ease.warm[i] = jam ? 0 : 1; else if (step && went !== null) ease.warm[i] += (went - ease.warm[i]) * soft(1.6); });
    for (const { lane = 0, row, seat, by, since = 1 } of all) {
      const px = ROAD[1] - 0.35 - (road[lane].get(row) ?? 0) * GAP, door = [px, 0.07, zOf(lane)];
      if (by !== undefined) { if (since < 0.42) pair(seatOf(seat), [WORK[0], 0, zOf(by)], smooth(0, 0.42, since), Math.min(1, since * 8), big * smooth(0.42, 0.3, since)); }
      else if (seat !== undefined) pair(door, seatOf(seat), smooth(0, 0.5, since), 1 - smooth(0.4, 0.9, since));
      else pair(door, door, 0, smooth(0.35, 0.85, ease.warm[lane]), big * ease.lanes[lane] * smooth(ROAD[0] - 0.3, ROAD[0] + 0.25, px));
    }
    [now, ...past.slice(0, 3)].forEach((p, age) => p.done.forEach(by => { const px = WORK[1] - R + (age + u) * 1.3; ball(px, 0, zOf(by), big * smooth(WORK[1] - R, WORK[1] + R, px) * smooth(END, END - 0.6, px), 1); }));
    balls.mesh.count = rims.mesh.count = n; if (n) balls.mesh.instanceColor.needsUpdate = true;
    balls.send(); rims.send(); b.send();
  }

  const placed = (...p) => group.localToWorld(new THREE.Vector3(...p)).toArray();
  function telling() {
    const { waits } = judge();
    return { on: Object.keys(now.left).length >= set.adders.length, text: word(`blocks.waiting.${waits}`) };
  }
  const judge = () => (law ??= runEngine(waiting, { come: set.lanes.length, adders: set.adders.length, pace }));
  const crowded = () => judge().values.stopped > 40;   // stopped so often that its lanes fill up
  /* each name says how its thing does: how long the road stops, how long an adder stands idle, and what comes of it; shorter where they stand close */
  function labels() {
    const { idle, stopped, done } = judge().values, much = { road: `${Math.round(stopped)}%`, adders: `${Math.round(idle)}%`, out: done.toFixed(1) };
    return Object.entries({ road: ROAD, room: ROOMS, adders: WORK, out: [WORK[1], END + 1] }).map(([id, [p, q]]) => ({ id, w: 1, text: word(`blocks.waiting.${narrow ? 'near' : 'at'}.${id}`, { much: much[id] ?? '' }), at: placed((p + q) / 2, 0, zOf(0) - 0.7) }));
  }
  const lies = (x0, x1, y0, y1, z0, z1) => { const p = placed(x0, y0, z0), q = placed(x1, y1, z1); return p.flatMap((v, k) => [v, q[k]]); }, boxOf = k => { const [x0, x1, , y1, z0, z1] = b.box(k); return lies(x0, x1, 0, y1, z0, z1); };
  /* where its things lie (kit/things.js), each from the first row to the last and as high as what lies on it: they are looked at together, for each is nothing without the next */
  const spots = () => [['lanes', 'road', ROAD], ['room', 'room', [-3, -0.45]], ['adders', 'adders', WORK], ['out', 'out', [WORK[1] + 0.05, END]]].map(([id, name, xs]) => { const boxes = [lies(...xs, 0, 0.65, across(0)[0], across(MOST - 1)[1])]; return { id, name, boxes, at: middle(boxes) }; });
  function pick(o, d, v) {
    const t = (up + 0.1 * U - o[1]) / d[1], { x: px, z } = group.worldToLocal(new THREE.Vector3(...o.map((p, k) => p + d[k] * t))), i = Math.round(z / 1.2 + 2.5);
    if (!(i in lanes) || px < ROAD[0] || px > END) return null;
    const what = px < ROAD[1] ? 'lanes' : px > WORK[0] - 0.1 && px < WORK[1] + 0.1 ? 'adders' : null, said = part('blocks', what ?? (px < WORK[0] ? 'room' : 'out'), v);
    if (!what) return { ...said, boxes: [] };
    return { ...said, boxes: [boxOf((what === 'lanes' ? lanes : adders)[i])], proud: 0.01 * U, act: is(what, i) && set[what].length === 1 ? null : { digit: [what, i] } };
  }
  return { update, telling, labels, spots, pick, flip, more };
}
