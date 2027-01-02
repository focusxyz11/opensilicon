/* The Block of physics that adds, looked into: one wire on which currents meet, and the door that reads it. Two ways of drawing the same sum (engines/meet.js), and one hand on both: how many
   numbers meet.
   Larger than life: every number is a cream piece at its wire and lets through as much as it is long. What comes in switches all of them on at once; the currents run together and fill the bar
   in front, the end of the sum, seen close. There the door reads it: a bead falls on the mark it takes it for, and lies there for some rounds; red, if it is more than one number off. The line is
   where all should be, and the cream pieces beside it, each as long as one number, show how far off they are. Under it, what a sum takes here and by an adder.
   Idea: the pieces lie end to end, each a little longer or shorter every time. Where they end is the sum, and the beads fall from there.
   By hand: a number is taken out by a click and put back. The line goes to the sum that is left, and where it stood a pale one stays: whether the beads tell the two apart depends on how many
   there are. The slider then says how many are left.
   Nothing is played but the time a current takes. Cyan is electrons, cream remembers, blue is read. */

import { TONES, chance, createBuilder, createBalls, middle, mix, smooth, within } from '../stack/parts.js';
import meet, { LARGEST, MEETS, NUMBERS, STEPS, USUAL, offOf, reading, sharesAt, stepOf } from '../../engines/meet.js';
import { MACHINES, PLACES } from '../../lab/atlas.js';
import { meetNumbers } from '../../lab/numbers.js';
import { FOV } from '../../kit/stage.js';
import { first, onLevel } from '../../kit/touch.js';
import { labelsOf, part, word } from '../../words/index.js';

const K = 6.4e5, UP = 5e5, HERE = PLACES.find(p => p.id === 'blocks').zoom, MADE = MACHINES.findIndex(m => m.id === 'analog');
const TONED = { bed: '#cdcac2', door: '#bdbab1', lane: '#b5b2a9', dull: '#c3bfb3', mark: '#8b887f', ink: '#33363d', paper: '#ffffff', faint: '#ece8de', read: '#8fa9e6', wrong: '#eb9f80', adder: '#9d9a92' };
const HALF = 7.5, LEFT = -HALF, FIELD = 5.6, TRUNK = 0.55, DOOR = [1.75, 4.55], FILL = [2.0, 2.45], ONE = [2.5, 2.66], MARKS = [2.74, 3.06], BEADS = 3.24, CHAIN = [1.75, 2.55], COST = [5.0, 5.7], FRONT = 5.98, BACK = TRUNK - 0.3 - FIELD;
const GRID = [[4, 1], [8, 1], [8, 2], [8, 4], [16, 4], [16, 8], [32, 8], [32, 16]], MOST = MEETS.at(-1), ROWS = 16, COLS = 32, KEPT = 16, RULE = 168, BALLS = 150, ONES = Math.ceil(offOf(MOST));
const T = 7, FLOW = [0.3, 2.1], PACE = 9.5, FULL = [0.9, 4.6], FALL = [4.7, 5.5], SHIFT = [0.3, 1.7];   // drawn: seconds of a round, and of what happens in it
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/* how far to either side of the sum the picture reaches, in what a 1 lets through: with more on the wire one looks from a little further off, and no more than a little */
export const reachOf = n => 42 * (122 / 42) ** (Math.log2(n / MEETS[0]) / Math.log2(MOST / MEETS[0]));

/* turned: how far a hand has turned it, [round, down], and how high the page is. However it is turned, all of it stays in its room: it gives way, and is drawn a little smaller where it has to */
const TURNS = [0.4, 0.25], AFAR = 1 / (2 * Math.tan(FOV * Math.PI / 360));   // TURNS: so much of a drag it is turned by, at a desk and on a phone; AFAR: from how many pages away it is seen (kit/stage.js)
export function view([x0, y0, x1, y1], unit, t = 0, [round, down, page] = [0, 0, unit * 1.12]) {
  const hand = x1 - x0 < 420; if (hand) { y0 += 110 * t; } y1 -= mix(16, 0, t); const room = Math.max(60, x1 - x0), high = Math.max(20, (y1 - y0) * 0.94), back = mix(BACK, 1.1, t), front = mix(FRONT, 5.1, t), long = 2 * HALF * 1.03, ratio = (front - back) / long;
  const wide = Math.min(room, Math.max(high / ratio / 0.62, Math.min(460, high / ratio / 0.35))), stretch = Math.max(high / wide / ratio < 0.57 ? 0.7 : 1, Math.min(mix(1.5, hand ? 2.2 : 1.9, t), high / wide / ratio / 0.94)), flat = Math.max(0.5, Math.min(0.94, high / wide / ratio / stretch));
  const tilt = Math.asin(flat), mid = (back + front) / 2, [su, cu, st, ct] = [Math.sin(round), Math.cos(round), Math.sin(tilt + down), Math.cos(tilt + down)], foot = mix(DOOR[1], front, t), ends = [[LEFT, back], [HALF, back], [LEFT, foot], [HALF, foot], [LEFT, front], [mix(4.9, HALF, t), front]];
  /* where its corners fall, in pixels from its middle, and how far that reaches: [left, right, top, foot] */
  const reach = px => { const all = ends.map(([x, z]) => { const r = (z - mid) * stretch, near = 1 / (1 - ct * (x * su + r * cu) * px / (AFAR * page)); return [(x * cu - r * su) * px * near, (st * (x * su + r * cu) + 0.15 * ct) * px * near]; }); return [0, 1].flatMap(k => [Math.min(...all.map(q => q[k])), Math.max(...all.map(q => q[k]))]); };
  const px = wide / (long * 1.02), [l, r, o, u] = reach(px), less = Math.min(1, room / (r - l), (y1 - y0) / (u - o)), q = reach(px * less), into = (a, b, from, to) => Math.max(from - a, Math.min(to - b, (from + to) / 2));
  return { span: K * unit / (px * less), center: [0, UP + 0.15 * K, mid * stretch * K], tilt, turn: 0, wide: wide * less, stretch, at: [into(q[0], q[1], x0, x1), into(q[2], q[3], y0, y1)] };
}

export function createMeet(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, TONED);
  scene.add(group);
  group.visible = false;
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false })), ground = new THREE.Mesh(veil.geometry, new THREE.ShadowMaterial({ opacity: 0.12 }));
  for (const [m, y] of [[veil, -0.12], [ground, -0.1]]) { m.rotation.x = -Math.PI / 2; m.position.y = y * K; m.scale.setScalar(4000 * K); group.add(m); }
  ground.receiveShadow = true;
  const at = box => box && box.map(v => v * K), CUT = [LEFT, HALF, -1, 9, -99, 99], cut = box => at(within(box, CUT));
  const bed = b.add('bed'), door = b.add('door'), trunk = [b.add('copper'), b.add('copper')], branches = list(COLS, () => b.add('copper')), lanes = list(ROWS, () => b.add('lane')), pieces = list(MOST, () => b.add('memory')), fill = b.add('electron'), ones = list(ONES, () => [b.add('memory'), b.add('dull')]), rule = b.add('mark'), marks = list(RULE, () => b.add('mark')), meant = b.add('ink'), all_ = b.add('mark'), end = b.add('ink'), costs = [b.add('work'), b.add('adder')];
  b.done();
  /* at Idea a line of ink goes round what lies there: the same box, a little larger, seen from inside */
  const inks = kit.copy('oxide'), hull = kit.mesh(group, MOST, inks, false), ink = new THREE.Color(TONED.ink); inks.side = THREE.BackSide; for (let i = 0; i < MOST; i++) hull.setColorAt(i, ink);
  const balls = createBalls(stage, group, BALLS, 'electron', 0.35), beads = createBalls(stage, group, KEPT + 1, 'work', 0.12), tone = new THREE.Color(), [strong, soft, hot, warm] = ['#3b74e6', TONED.read, TONES.moves, TONED.wrong].map(c => new THREE.Color(c));
  beads.mesh.material.color.set('#fff'); beads.mesh.material.emissive.set('#000'); for (let k = 0; k <= KEPT; k++) beads.mesh.setColorAt(k, soft);

  let n = MOST, round = KEPT, u = 5.8, by_ = 0, level_ = 2, small = false, low = false, stretch = 1, fresh = true, half = reachOf(n), R = 0.15, costing = [1, 1], stands = false, moving = false, law = null, fell = 0, far = 0, scale = 80, heap = [], late = null, came = null, back = BACK, turned = [0, 0], tilt = 1;
  const out = new Set(), eased = { x0: new Float32Array(MOST), x1: new Float32Array(MOST), z0: new Float32Array(MOST), z1: new Float32Array(MOST), up: new Float32Array(MOST) }, rests = list(KEPT + 1, () => [0, 0]);
  const grid = () => { const [cols, rows] = GRID[MEETS.indexOf(n)], cw = (2 * HALF - 1.1) / cols, deep = Math.min(2.9, FIELD / rows); return { cols, rows, cw, deep, wire: Math.min(0.2, cw * 0.13), x: c => LEFT + 0.75 + (c + 0.86) * cw, z: r => TRUNK - 0.35 - (r + 0.5) * deep }; };
  const judge = () => (law ??= meet.run({ meet: n }).values), total = () => reading(n, 0).meant, gone_ = () => [...out].reduce((a, i) => a + NUMBERS[i], 0), X = v => (v - total_) / half * HALF;
  let total_ = total();
  /* the last readings, the newest first, each where it fell; where two would lie on each other the later lies in front. late: the one that goes as the newest comes */
  function read() {
    const all = list(KEPT + 1, k => reading(n, round - k, out)), down = []; came = all[0];
    for (const q of [...all.slice(1, -1), all[0], all[KEPT]]) { const x = (q.read - total_) / reachOf(n) * HALF; let row = 0; while (down.some(d => d.row === row && Math.abs(d.x - x) < 2 * R)) row++; down.push({ x, row, wrong: q.wrong }); }
    late = down.pop(); heap = [down.pop(), ...down];
  }
  const rows = () => Math.max(...heap.map(q => q.row)), pitch = () => Math.min(2 * R / stretch, (DOOR[1] - 0.1 - R / stretch - BEADS) / Math.max(1, rows()));   // a high heap is pressed together: it stays on the board
  const changed = () => { law = null; total_ = total(); came = null; };
  const flip = i => { if (!out.delete(i)) out.add(i); changed(); };
  function step(dt) { u += dt; if (u > T) { u -= T; round++; came = null; const last = rests.pop(); rests.unshift(last); rests[0] = [NaN, 0]; } }

  /* state: places/own.js */
  const adds = () => (small ? 3.6 : 5.2);   // how long an adder's sum is drawn: on a phone shorter, so that the name of the longer bar stands behind its end
  function update({ zoom, level, made, style, dt, still, held, room, unit, set, small: narrow, size, wider = 1 }) {
    const by = made === MADE && Math.abs(zoom - HERE) < 0.004 ? smooth(1.25, 1.9, level) : 0;
    by_ = by; level_ = level; small = narrow; if (R !== (small ? 0.19 : 0.15)) { R = small ? 0.19 : 0.15; came = null; }
    group.visible = by > 0;
    if (!by) { fresh = true; return null; }
    const want = MEETS.includes(set.meet) ? set.meet : MOST;
    if (want !== n) { n = want; out.forEach(i => i >= n && out.delete(i)); changed(); }
    const t = smooth(2.05, 2.95, level), v = view(room, unit, t, [...turned, size[1]]); tilt = v.tilt;
    stretch = v.stretch; low = !small && v.wide < 440; group.position.set(0, UP, 0); group.scale.set(1, 1, stretch);
    for (const m of [balls.mesh, beads.mesh]) m.scale.z = 1 / stretch;
    veil.material.color.setRGB(...style.sky, THREE.SRGBColorSpace); veil.material.opacity = smooth(1.3, 1.68, level);
    moving = !still && !held && (level > 2.95 || (level > 1.95 && level < 2.05));
    if (still && !stands) { u = 5.8; stands = true; } else if (moving) { stands = false; step(Math.min(dt, 0.1)); }
    if (!came) read();
    const ease = fresh || still ? 1 : 1 - Math.exp(-dt / 0.16);
    half += (reachOf(n) - half) * ease; fell += (gone_() - fell) * ease; far += (offOf(n, out.size) - far) * ease; scale = v.wide / (2 * HALF * 1.03);

    /* where each number lies: at its wire, or in its place in the row of them all */
    const g = grid(), flat = smooth(0.1, 0.75, t), gone = 1 - smooth(0, 0.35, t), shift = smooth(...SHIFT, u), tall = Math.min(0.42, 0.16 + g.deep * 0.16);
    let from = 0, inked = 0; const px = 2 * HALF * 1.05 / v.wide, point = Math.max(0.022, 0.9 * px), gap = Math.max(0.012, 0.55 * px);   // a line is never thinner than a point of the screen, or it comes out torn
    const to = (k, i, x) => (eased[k][i] += (x - eased[k][i]) * ease);
    for (let i = 0; i < MOST; i++) {
      const here = i < n, c = i % g.cols, r = Math.floor(i / g.cols), x1 = here ? g.x(c) - g.wire / 2 : HALF * (c / g.cols * 2 - 1), long = here ? NUMBERS[i] / LARGEST * g.cw * 0.7 : 0, z = here ? g.z(r) : BACK, d = here ? Math.min(0.62, g.deep * 0.33) : 0;
      let box = [to('x0', i, x1 - long), to('x1', i, x1), to('z0', i, z - d), to('z1', i, z + d)];
      const off = to('up', i, out.has(i) ? 1 : 0);
      if (!here) { b.set(pieces[i], fresh || t > 0 || box[1] - box[0] < 0.01 ? null : at([box[0], box[1], 0.02, 0.1, box[2], box[3]])); if (t > 0) kit.set(hull, i, null); continue; }
      if (t > 0) {
        const share = mix(sharesAt(i, round - 1), sharesAt(i, round), shift), a = X(from + Math.min(0, share)), e = X(from + Math.max(0.05, share)); from += share * (1 - off);   // a small one may tremble below nothing: then the row goes back by that
        const lift = off * 0.98; box = [mix(box[0], a, flat), mix(box[1], e, flat), mix(box[2], CHAIN[0] - lift, flat), mix(box[3], CHAIN[1] - lift, flat)];
      }
      const q = [box[0] + gap * flat, box[1] - gap * flat, 0.02, mix(mix(tall, 0.1, off), 0.14, t) + 0.5 * Math.sin(Math.PI * flat) * (t < 1 ? 1 : 0), box[2], box[3]], seen = cut(q);
      b.set(pieces[i], seen);
      if (off > 0.5) b.tint(pieces[i], 'dull', 'faint', t); else b.tint(pieces[i], 'memory', 'paper', 0.9 * t);
      if (t > 0) { const l = point * smooth(0.6, 1, t); if (seen && l > 0.002) { inked++; kit.set(hull, i, at([q[0] - l, q[1] + l, -0.05, q[3] - 0.03, q[4] - l / stretch, q[5] + l / stretch].map((v, k) => (k === 0 ? (v < LEFT ? LEFT + 0.03 : v) : k === 1 ? Math.min(HALF, v) : v)))); } else kit.set(hull, i, null); }
    }
    hull.visible = t > 0.6; if (hull.visible) { kit.sent(hull); hull.instanceColor.needsUpdate = true; }

    /* what is only at Larger than life sinks away on the way to the idea */
    const h = v => 0.02 + v * gone, there = gone > 0.02, busy = smooth(0.05, 0.3, u) * smooth(3.4, 3, u) * gone;
    back += (g.z(g.rows - 1) - g.deep * 0.55 - back) * ease; b.set(bed, there ? at([LEFT, HALF, -0.08, 0.02 * gone, back, TRUNK + 0.45]) : null);
    b.set(door, there ? at([LEFT, HALF, -0.08, 0.02 * gone, ...DOOR]) : null);
    b.set(trunk[0], there ? at([LEFT + 0.1, g.x(g.cols - 1) + 0.1, 0.02, h(0.14), TRUNK - 0.12, TRUNK + 0.12]) : null);
    b.set(trunk[1], there ? at([LEFT + 0.1, LEFT + 0.34, 0.02, h(0.14), TRUNK - 0.12, FILL[1]]) : null);
    branches.forEach((q, c) => b.set(q, there && c < g.cols ? at([g.x(c) - g.wire / 2, g.x(c) + g.wire / 2, 0.02, h(0.14), g.z(g.rows - 1) - g.deep * 0.33, TRUNK]) : null)); for (const q of branches) b.tint(q, 'copper', 'bed', 0.5 * smooth(16, 32, g.cols));
    lanes.forEach((q, r) => { const z = g.z(r) + g.deep * 0.42, w = Math.min(0.045, g.deep * 0.1); b.set(q, there && r < g.rows && g.rows < 16 ? at([LEFT + 0.35, HALF, h(0.03), h(0.08), z - w, z + w]) : null); b.tint(q, 'lane', 'work', busy); });
    const come = smooth(...FULL, u), arrives = X(came.sum * mix(come, 1, t));
    b.set(fill, there && arrives > LEFT + 0.36 ? cut([Math.max(LEFT + 0.34, X(0)), arrives, 0.02, h(0.2), ...FILL]) : null);
    /* as far as a reading is off, in numbers of usual size, from the line on; the last one goes on pale */
    const left = X(total_ - fell), long = USUAL / half * HALF, seam = Math.min(0.03, long * 0.08);
    ones.forEach(([q, pale], k) => { const a = left + k * long + seam, e = left + (k + 1) * long - seam, to = Math.min(e, left + far * long); b.set(q, there && to > a ? cut([a, to, 0.02, h(0.12), ...ONE]) : null); b.set(pale, there && k < far && e - Math.max(a, to) > 0.01 ? cut([Math.max(a, to), e, 0.02, h(0.06), ...ONE]) : null); });

    /* the door's marks: always as many, from nothing to the largest sum, so the more there are on the wire the further apart. Too close to be told apart, only every eighth is drawn, or every sixteenth */
    const apart = stepOf(n) / half * HALF, every = [1, 8, 16, 32].find(k => k * apart > 0.17 || (k === 1 && apart > 0.085)) ?? 64, a0 = every * Math.max(0, Math.ceil((total_ - half) / stepOf(n) / every)), flush = [0.02, 0.05], thin = Math.min(0.028, every * apart * 0.2);
    b.set(rule, cut([X(0), X(n * LARGEST), ...flush, MARKS[1] - 0.03, MARKS[1]]));
    b.tint(rule, 'mark', 'ink', 0.6 * t);
    marks.forEach((q, k) => { const i = a0 + k * every, x = X(i * stepOf(n)); b.set(q, i <= STEPS && x < HALF - 0.02 ? at([x - thin, x + thin, ...flush, ...MARKS]) : null); b.tint(q, 'mark', 'ink', 0.6 * t); });
    const line = (x, w, high) => (Math.abs(x) < HALF ? at([x - w, x + w, 0.02, high, mix(DOOR[0] - 0.3, CHAIN[0] - 0.3, t), DOOR[1] - 0.1]) : null);
    b.set(meant, line(left, Math.max(0.028, 0.65 * px), mix(0.26, 0.17, t))); b.set(all_, fell > 0.01 ? line(0, Math.max(0.02, 0.65 * px), 0.1) : null);
    { const x = X(from); b.set(end, t > 0.9 && Math.abs(x) < HALF ? at([x - 0.014, x + 0.014, 0.02, 0.06, CHAIN[1], MARKS[0]]) : null); }
    /* what a sum takes, here and by an adder */
    const { takes } = judge(), wide = adds(); costing[0] += (takes - costing[0]) * ease;
    [costing[0], 1].forEach((v, k) => b.set(costs[k], there ? at([LEFT, LEFT + v * wide, 0.0, h(0.12), COST[k] - 0.14, COST[k] + 0.14]) : null));
    b.send();

    /* the readings. The newest falls from where the sum has ended */
    const fall = smooth(...FALL, u), up = pitch();
    [...heap, late].forEach((q, k) => {
      const p = rests[k]; let x = q.x, z = BEADS + q.row * up;
      if (k === 0) { const sx = mix(Math.max(LEFT, Math.min(HALF, X(came.sum))), q.x, smooth(0.3, 1, fall)); x = sx; z = mix(mix(FILL[1], CHAIN[1], t), z, fall); p[0] = x; p[1] = z; }
      else if (Number.isNaN(p[0]) || fresh) { p[0] = x; p[1] = z; } else { p[0] += (x - p[0]) * ease; p[1] += (z - p[1]) * ease; }
      const r = (k === 0 ? smooth(0, 0.15, fall) : k === KEPT ? 1 - fall : 1) * (Math.abs(p[0]) > HALF - R ? 0 : 1);
      beads.put(k, p[0] * K, (0.05 + R * 0.7) * K, p[1] * stretch * K, R * r * K); beads.mesh.setColorAt(k, tone.copy(q.wrong ? warm : soft).lerp(q.wrong ? hot : strong, k === 0 ? 1 : k === 1 ? 1 - fall : 0));
    });
    beads.send(); beads.mesh.instanceColor.needsUpdate = true;
    /* the currents */
    balls.mesh.visible = there;
    if (there) for (let k = 0; k < BALLS; k++) {
      let i = Math.floor(chance(k, 3) * n); for (let j = 1; j < 9 && chance(k, j + 9) * LARGEST > NUMBERS[i]; j++) i = Math.floor(chance(k, j + 30) * n);
      const c = i % g.cols, r = Math.floor(i / g.cols), z0 = g.z(r), s = (u - mix(...FLOW, chance(k, 5))) * PACE, x0 = g.x(c), one_ = TRUNK - z0, two = x0 - LEFT - 0.22, three = FILL[0] + 0.1 - TRUNK, on = s > 0 && s < one_ + two + three && !out.has(i), side = (chance(k, 8) - 0.5) * g.wire * 0.5;
      const p = !on ? [0, 0] : s < one_ ? [x0 + side, z0 + s] : s < one_ + two ? [x0 - (s - one_), TRUNK + side] : [LEFT + 0.22 + side, TRUNK + s - one_ - two];
      balls.put(k, p[0] * K, 0.26 * K, p[1] * stretch * K, on ? Math.max(0.062, Math.min(0.105, g.wire * 0.7)) * smooth(0, 0.4, s) * gone * K : 0);
    }
    balls.send(); fresh = false;
    return { by, span: v.span / wider, center: v.center, tilt: v.tilt, turn: v.turn, aside: [v.at[0] / size[0] - 0.5, v.at[1] / size[1] - 0.5], alone: 1, bent: true, turns: TURNS[+small] };
  }
  const holds = (zoom, level, made) => made === MADE && Math.abs(zoom - HERE) < 0.004 && level > 1.35, idea = () => level_ > 2.5;

  const say = (id, more) => word(`analog.meets.${id}`, more), fillOf = () => meetNumbers(n, out.size);
  const wrong = () => [u < FALL[1] ? late : heap[0], ...heap.slice(1)].filter(q => q.wrong).length;   // of the beads that lie there
  const telling = () => ({ on: moving && u > FALL[0], text: say(out.size ? 'out' : 'all', { ...fillOf(), wrong: String(wrong()), beads: String(KEPT) }) });

  const lies = box => { const q = at(box); return [q[0], q[1], q[2] + UP, q[3] + UP, q[4] * stretch, q[5] * stretch]; };
  const pieceBox = i => { const q = b.box(pieces[i]); return q && [q[0], q[1], q[2] + UP, q[3] + UP, q[4] * stretch, q[5] * stretch]; };
  /* the number that stands for all: in the front row, or the last one whole in the picture */
  const mine = () => { if (!idea()) return Math.min(1, n - 1); let far = n - 1; for (let i = n - 1; i >= 0; i--) { const q = b.box(pieces[i]); if (q && !out.has(i) && NUMBERS[i] > 3) { far = i; if (q[1] < (small ? -3.2 : -1.4) * K) break; } } return far; };
  const things = () => {
    const g = grid(), all = { piece: [pieceBox(mine())].filter(Boolean), reads: [lies([...spread(), 0.02, 0.3, BEADS - R, BEADS + rows() * pitch() + R])], scale: [lies([Math.max(LEFT, X(0)), Math.min(HALF, X(n * LARGEST)), 0.02, 0.06, ...MARKS])], meant: lines().map(x => lies([x - 0.05, x + 0.05, 0.02, 0.2, FILL[0] - 0.1, DOOR[1] - 0.1])) };
    return idea() ? all : { ...all, wire: [lies([LEFT + 0.1, g.x(g.cols - 1) + 0.1, 0.02, 0.2, TRUNK - 0.14, TRUNK + 0.14]), lies([LEFT + 0.1, LEFT + 0.34, 0.02, 0.2, TRUNK, FILL[1]])], one: [lies([lines()[0], oneEnds(), 0.02, 0.14, ONE[0] - 0.05, ONE[1] + 0.05])], price: [lies([LEFT, LEFT + judge().takes * adds(), 0, 0.14, COST[0] - 0.16, COST[0] + 0.16])], adder: [lies([LEFT, LEFT + adds(), 0, 0.14, COST[1] - 0.16, COST[1] + 0.16])] };
  };
  /* the sum that is left, if it is in the picture, and that of all */
  const lines = () => (out.size ? [X(total_ - fell), 0].filter(x => x > LEFT) : [0]), oneEnds = () => Math.min(HALF, Math.max(LEFT + 0.1, X(total_ - fell) + far * USUAL / half * HALF));
  const spread = () => { const xs = heap.map(q => q.x); return [Math.max(LEFT, Math.min(...xs) - R), Math.min(HALF, Math.max(...xs) + R)]; };
  const take = i => ({ says: () => say(out.has(i) ? 'back' : 'take'), do: () => flip(i) });
  const spots = () => Object.entries(things()).map(([id, boxes]) => ({ id, name: id, boxes, at: middle(boxes.slice(0, 1)), fill: { ...fillOf(), k: String(NUMBERS[mine()]) }, act: id === 'piece' ? take(mine()) : null }));
  function pick(o, d, v) {
    if (by_ < 1) return null;
    const give = (id, boxes, act = null, more = {}) => ({ ...part('blocks', id, { ...v, ...fillOf(), k: String(NUMBERS[mine()]), ...more }, 'analog'), boxes, proud: 0.02 * K, act });
    const all = things(), hit = first(o, d, list(n, pieceBox)); if (hit) return give('piece', [pieceBox(hit.i)], { do: () => flip(hit.i) }, { k: String(NUMBERS[hit.i]) });
    for (const id of ['one', 'meant', 'reads', 'scale', 'wire', 'price', 'adder']) if (all[id] && first(o, d, all[id])) return give(id, all[id]);
    /* a finger beside a number, and a mouse where they are many and small, mean the nearest one */
    const g = grid(), p = (small || n > 100) && !idea() && onLevel(o, d, UP), [x, z] = p ? [p[0] / K, p[2] / K / stretch] : [99, 99], near = list(n, i => { const q = b.box(pieces[i]); return q ? Math.hypot(Math.max(q[0] / K - x, 0, x - q[1] / K) / g.cw, Math.max(q[4] / K - z, 0, z - q[5] / K) / g.deep) : 9; }), i = near.indexOf(Math.min(...near));
    return near[i] < 0.6 ? give('piece', [pieceBox(i)], { do: () => flip(i) }, { k: String(NUMBERS[i]) }) : null;
  }
  /* the line's name, or both lines': each on its own side, for they may stand close */
  const sums = (z, l) => {
    if (!out.size) return [l('meant', 0, z, { on: !idea() })];
    const s = say(out.size === 1 ? 'withoutIt' : 'without', { s: String(out.size) }), all = say('with', { meets: String(n) }), wide = t => (t.length * 3.5 + 10) / scale, x = X(total_ - gone_());
    return [l('meant', wide(all), z, { text: all, on: true }), ...(x > LEFT + 2 * wide(s) ? [l('meant', x - wide(s), z, { text: s, on: true })] : [])];
  };
  /* a name lies level, and what it stands beside may not: how far it has to go up (-) or down, in px, so that what runs along over it or under it, so many units away, does not run through it */
  const clear = (dz, text) => { const lie = Math.sin(tilt + turned[1]), off = dz * scale * stretch * lie / Math.cos(turned[0]), falls = lie * Math.tan(turned[0]), long = text.length * 7 + 26; return dz > 0 ? Math.min(0, off + Math.min(0, falls * long) - 18) : Math.max(0, off + Math.max(0, falls * long) + 18); };
  const moved = (l, px) => { const q = px / (scale * Math.sin(tilt + turned[1])) * K; return { ...l, at: [l.at[0] + q * Math.sin(turned[0]), l.at[1], l.at[2] + q * Math.cos(turned[0])] }; };
  function labels() {
    { const eye = stage.seen?.(); turned = eye && by_ === 1 ? [eye.turn ?? 0, (eye.tilt ?? tilt) - tilt] : [0, 0]; }   // as the page has just set it: the next picture goes by it
    if (by_ < 1 || (level_ > 2.02 && level_ < 2.98)) return [];
    const names = labelsOf('blocks', 'analog'), l = (id, x, z, more) => ({ id, text: names[id], at: [x * K, UP + 0.2 * K, z * stretch * K], w: 1, ...more }), i = mine(), p = pieceBox(i), again = out.size ? [l('back', HALF - 1.3, idea() ? CHAIN[0] - 0.4 : back - 0.45, { text: say('backAll'), is: 'does', do: () => { out.clear(); changed(); }, on: true })] : [];
    const own = [...(p && !(small && (out.size || (idea() && p[0] + p[1] > -6.4 * K))) ? [{ id: 'piece', text: names.piece, at: [(p[0] + p[1]) / 2, p[3], (p[4] + p[5]) / 2], w: 1 }] : []), ...sums(idea() ? (out.size ? DOOR[1] + 0.25 : CHAIN[0] - 0.3) : (TRUNK + DOOR[0]) / 2 + 0.12, l), ...again], free = spread()[1] + 0.3, beads_ = free < 0.25 && free > (small ? -4.4 : -2.8) ? 0.25 : free;   // no name lies on the line
    /* on a phone the beads have their name on the side where there is room for it, for the next name under them is the cost's */
    const named = () => { const [from, to] = spread(), wide = names.reads.length * 7 / scale + 0.5; return to + wide < HALF ? [l('reads', to + 0.1, BEADS + 0.55, { beside: true, on: true })] : from - wide > LEFT ? [l('reads', from - wide, BEADS + 0.55, { beside: true, on: true })] : []; };
    if (idea() || low) return [...own, l('reads', beads_, BEADS + 0.5, { beside: true, on: true })];
    const one = names.one.replace('{off}', fillOf().meetsOff), dear = costing[0] > 1, ends = LEFT + costing[0] * adds() + 0.15, costs_ = [moved(l('price', small ? Math.min(LEFT + 9.3, ends) : ends, COST[0], { beside: true, on: true }), dear ? 0 : clear(COST[1] - COST[0], names.price)), moved(l('adder', LEFT + adds() + 0.15, COST[1], { beside: true, on: true }), dear ? clear(COST[0] - COST[1], names.adder) : 0)];
    return [...own, ...(small ? named() : [moved(l('one', oneEnds() + 0.1, (ONE[0] + ONE[1]) / 2, { text: one, beside: true, on: true }), clear(BEADS - R - ONE[1], one) / 2), l('reads', beads_, BEADS + 0.6, { beside: true, on: true })]), ...costs_];
  }
  const place = { group, update, holds, pick, labels, bars: () => [], telling, spots, values: () => ({ ...fillOf(), ...(out.size && { meet: say('left', fillOf()) }) }),
    /* for the look check and the tests */
    after(s) { for (let k = 0; k < s; k += 0.05) step(0.05); }, flip, now: () => ({ n, round, u, out: [...out], heap, came, ...judge() }) };
  group.name = 'meet'; group.userData.place = place;
  return place;
}
