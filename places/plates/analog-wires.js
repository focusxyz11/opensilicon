/* The Chip and the Block of physics that adds (places/stack/analog.js): fields of numbers that are read one floor at a time, and a few wires of such a floor, in which currents meet. */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Chip: six fields. Each is a pile of floors with doors at two of its sides, and one of its floors is drawn out and adds. Now and then one field, never two, puts its floor back and draws out
   another. The field in front keeps its own: there it goes on down */
export function chip(stage, group, b) {
  const y = 0.9, FLOORS = 5, OUT = 6.4, HIGH = 1.05, UP = 1.5, WIDE = 19.4, DEEP = 14, mine = 5, turns = [0, 4, 2, 3, 1], EACH = 3.4;
  const fields = list(6, i => ({ x: -43.3 + (i % 3) * 32.5, z: -20.3 + Math.floor(i / 3) * 20.8 })), floor = (q, f, out) => [q.x + out * OUT, q.x + WIDE + out * OUT, y + f * UP, y + f * UP + HIGH, q.z, q.z + DEEP], doors = [];
  b.add('silicon', -48.8, 48.8, 0, y, -20.8, 20.8);
  for (const q of fields) {
    list(2, k => doors.push([q.x - 5, q.x - 0.7, y, y + 1.7, q.z + k * 7.1, q.z + k * 7.1 + 6.7]));
    list(3, k => doors.push([q.x + k * 6.6, q.x + k * 6.6 + 6.2, y, y + 1.7, q.z + DEEP + 0.7, q.z + DEEP + 5.2]));
    q.floors = list(FLOORS, f => b.add('memory', ...floor(q, f, 0)));
  }
  doors.forEach(q => b.add('dark', ...q));
  b.done();
  /* the floor that field i has drawn out after so many turns, never the top one, or the whole field would look like one floor; and how far each is out at t */
  const which = (i, n) => (i + 1 + n * 3) % (FLOORS - 1), start = 2, m = fields[mine], part = [m.x + WIDE + 0.5, m.x + WIDE + OUT - 0.5, y + start * UP, y + start * UP + HIGH, m.z + 9.2, m.z + 12];
  const outs = (i, t) => {
    const out = list(FLOORS, () => 0), j = turns.indexOf(i);
    if (j < 0) { out[start] = 1; return out; }
    const s = t / EACH - j - 0.4, n = Math.max(-1, Math.floor(s / turns.length)), u = (s - n * turns.length) * (s < 0 ? 0 : 1);
    out[which(i, n + 1)] = 1 - (n >= 0 ? 1 - smooth(0.45, 0.85, u) : 0);
    if (n >= 0) out[which(i, n)] = 1 - smooth(0, 0.4, u);
    return out;
  };
  let now = [];
  return {
    update(t, { still }) {
      now = fields.map((q, i) => { const out = outs(i, still ? 0 : t); q.floors.forEach((n, f) => { b.set(n, floor(q, f, out[f])); b.tint(n, 'memory', 'work', 0.8 * out[f]); }); return floor(q, out.indexOf(Math.max(...out)), Math.max(...out)); });
      b.send();
    },
    spots: [
      { id: 'fields', name: 'fields', boxes: fields.map(q => [q.x, q.x + WIDE, y, y + FLOORS * UP, q.z, q.z + DEEP]), at: [fields[0].x + 8, y + FLOORS * UP - 0.4, fields[0].z + 6] },
      { id: 'floor', name: 'floor', boxes: fields.map((q, i) => floor(q, i === mine ? start : which(i, 0), 1)), now: () => now, at: [fields[2].x + WIDE + 3.4, y + start * UP + HIGH, fields[2].z + 5] },
      { id: 'readers', name: 'readers', boxes: doors, at: [fields[4].x + 9.6, y + 1.7, fields[4].z + DEEP + 3] },
      { id: 'part', boxes: [part], at: [(part[0] + part[1]) / 2, part[3], (part[4] + part[5]) / 2 + 1], door: true, down: true }
    ],
    door: { at: [(part[0] + part[1]) / 2, part[3], (part[4] + part[5]) / 2], wide: 5.6 }
  };
}

/* Block: five rows over three wires. What comes in stands at the left as a bar, long for a large number, and as long as it runs into its row there is a voltage on it. Then every number under the
   row gives a current, much through a thick one, and in the wire the currents become one. In front it falls into a cup: each time that is full it counts one more. The counts of the
   last rounds stand beside this one, against a line where all of them should be: nothing that comes in has changed, and they are never quite the same */
const COMES = [1, 0.44, 0.8, 0.28, 0.62], NUMBERS = [[0.3, 0.95, 0.5], [0.95, 0.35, 0.25], [0.55, 0.22, 0.9], [0.8, 1, 0.35], [0.25, 0.6, 1]];
export function blocks(stage, group, b) {
  const y = 0.7, low = 4.2, top = low + 0.8, high = 7, IN = -33.6, END = 10.6, wx = j => -19.6 + j * 27, rz = i => -17.4 + i * 5.9, thick = w => 0.9 + 3.3 * w, px = j => wx(j) - 9, HALF = 3.6, COUNT = 7.2, STEP = 0.72, PAST = 4;
  const ON = 1.7, LONG = 5, PACE = 8, T = 12.4, FALL = 0.45, wires = list(3, j => ({ j, all: COMES.reduce((s, c, i) => s + c * NUMBERS[i][j], 0) }));
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  const rows = COMES.map((_, i) => b.add('wait', IN, 41, high, high + 0.9, rz(i) - 0.5, rz(i) + 0.5)), bars = COMES.map((_, i) => b.add('work', IN - 1, IN, high - 0.4, high + 1.3, rz(i) - 1.2, rz(i) + 1.2)), kept = [], cups = [], counts = [], lines = [];
  COMES.forEach((_, i) => b.add('spacer', -48.2, IN, high, high + 0.25, rz(i) - 0.5, rz(i) + 0.5));
  const post = (i, j) => { const h = thick(NUMBERS[i][j]) / 2; return [px(j) - h, px(j) + h, low, high, rz(i) - h, rz(i) + h]; };
  for (const { j } of wires) {
    b.add('copper', wx(j) - HALF, wx(j) + HALF, low, top, -20.2, END);
    for (const z of [-19.4, END - 1.2]) b.add('spacer', wx(j) - 2.4, wx(j) + 2.4, y, low, z, z + 1);
    COMES.forEach((_, i) => { const q = post(i, j), h = Math.max(0.9, (q[5] - q[4]) / 2); kept.push(b.add('memory', ...q)); b.add('copper', q[1], wx(j) - HALF, low, top, rz(i) - h * 0.8, rz(i) + h * 0.8); });
    /* its door: a cup, cut open in front, the counts, and the line */
    const x0 = wx(j) - 4, x1 = wx(j) + 4, z0 = END + 0.5, z1 = END + 6.5;
    b.add('dark', x0, x1, y, y + 0.4, z0, z1); b.add('dark', x0, x0 + 0.5, y, low - 0.3, z0, z1); b.add('dark', x1 - 0.5, x1, y, low - 0.3, z0, z1); b.add('dark', x0, x1, y, low - 0.3, z0, z0 + 0.5);
    cups.push({ n: b.add('electron', x0 + 0.5, x1 - 0.5, y + 0.1, y + 0.3, z0 + 0.5, z1 - 0.2), box: f => [x0 + 0.5, x1 - 0.5, y + 0.1, y + 0.34 + f * 2.6, z0 + 0.5, z1 - 0.2] });
    counts.push(list(PAST, k => b.add('moves', x1 + 1 + k * 2.4, x1 + 2.9 + k * 2.4, y, y + 0.1, z0 + 2.6, z0 + 4.6)));
    lines.push(b.add('dark', x1 + 0.5, x1 + 1 + PAST * 2.4, y, y + 0.2, z0 + 4.65, z0 + 4.85));
  }
  b.done();
  /* the electrons of a round, each with its row, its wire and its moment */
  const each = [];
  for (const { j } of wires) COMES.forEach((c, i) => { const n = Math.round(c * NUMBERS[i][j] * 32); list(n, k => each.push({ i, j, at: ON + (k + 0.3 + 0.4 * chance(k, i * 3 + j)) / n * c * LONG, s: 2 * chance(k * 1.7 + i, j + 5) - 1 })); });
  const run = createBalls(stage, group, each.length, 'electron', 0.4), R = 0.66, much = wires.map(w => Math.round(COUNT * w.all / 1.55)), said = (j, n) => much[j] + [0, 1, -1, 0, -1, 1, 1, -1][(((n * 3 + j * 2) % 8) + 8) % 8], bar = (j, k, h) => { const x = wx(j) + 5 + k * 2.4; return [x, x + 1.9, y, y + Math.max(0.05, h * STEP), END + 3.1, END + 5.1]; };
  const lane = (q, z) => wx(q.j) + q.s * (0.3 + 2.5 * smooth(rz(0) - 2, END + 3, z)), flow = (q, u) => {
    const w = thick(NUMBERS[q.i][q.j]) / 2, z = rz(q.i), over = top + R * 0.8;
    if (u < FALL) return [px(q.j) + q.s * w * 0.6, mix(high, over, (u / FALL) ** 1.4), z + w + 0.25];
    const far = (u - FALL) * PACE, side = wx(q.j) - px(q.j), turn = side - 1;
    if (far < side + 2) { const p = far / (side + 2), x = mix(px(q.j) + q.s * w * 0.6, lane(q, z + 2), smooth(0, 1.02, p)), k = smooth(0, 0.35, p), zz = mix(z + w + 0.25, z + q.s * w * 0.5, k); return [x, over, zz + 2.2 * smooth(turn / (side + 2) - 0.25, 1.02, p)]; }
    const on = z + q.s * w * 0.5 + 2.2 + far - side - 2;
    if (on < END) return [lane(q, on), over, on];
    const d = (on - END) / PACE; return [lane(q, END), over - 24 * d * d, on, d];
  };
  /* what of a round's current has come to the end of a wire, 0 to 1 */
  const come = (j, u) => COMES.reduce((s, c, i) => s + NUMBERS[i][j] * Math.max(0, Math.min(c * LONG, u - ON - FALL - (wx(j) - px(j) + 2 + END - rz(i) - 2.2) / PACE)), 0) / (wires[j].all * LONG);
  return {
    /* it begins in the midst of a round, with the wires full: so it stands in the pile, where it waits, and so it is first seen */
    update(t, { still }) {
      const at = 3 * T + ON + 2.9 + (still ? 0 : t), n = Math.floor(at / T), u = at - n * T;
      COMES.forEach((c, i) => {
        const left = 1 - Math.max(0, Math.min(1, (u - ON) / (c * LONG))), x1 = IN - 15 * (1 - smooth(0, 1.4, u)), x0 = Math.max(-48.4, x1 - 14.6 * c * left);
        b.set(bars[i], x1 - x0 > 0.05 ? [x0, x1, high - 0.4, high + 1.3, rz(i) - 1.2, rz(i) + 1.2] : [IN - 0.05, IN, high + 0.1, high + 0.2, rz(i) - 0.1, rz(i) + 0.1]);
        b.tint(rows[i], 'wait', 'work', 0.75 * smooth(ON - 0.1, ON + 0.12, u) * smooth(ON + c * LONG + 0.25, ON + c * LONG, u));
      });
      each.forEach((q, k) => { const s = u - q.at, p = s > 0 && s < 6 ? flow(q, s) : null, r = p ? R * smooth(0, 0.12, s) * (p[3] ? smooth(0.36, 0.28, p[3]) : 1) : 0; run.put(k, ...(r ? p.slice(0, 3) : [0, -1, 0]), r); });
      run.send();
      for (const { j } of wires) {
        const c = come(j, u) * said(j, n), full = Math.min(said(j, n), Math.floor(c + 1e-6)), f = c - full, go = smooth(0.2, 1.3, u);
        b.set(cups[j].n, cups[j].box(f < 0.88 ? f / 0.88 : smooth(1, 0.88, f)));
        /* the counts of before move on by one place, and the oldest goes */
        counts[j].forEach((c_, k) => { if (!k) { b.set(c_, u < 1.3 ? bar(j, go, said(j, n - 1)) : bar(j, 0, full + (full < said(j, n) ? smooth(0.88, 1, f) : 0))); b.tint(c_, 'moves', 'board', u < 1.3 ? 0.55 * go : 0); } else { b.set(c_, bar(j, k + (u < 1.3 ? go * (k < PAST - 1 ? 1 : 0) : 0), said(j, n - k - (u < 1.3 ? 1 : 0)) * (u < 1.3 && k === PAST - 1 ? 1 - go : 1))); b.tint(c_, 'moves', 'board', 0.55); } });
        b.set(lines[j], [wx(j) + 4.5, wx(j) + 5 + PAST * 2.4, y + much[j] * STEP - 0.1, y + much[j] * STEP + 0.1, END + 5.15, END + 5.35]);
      }
      b.send();
    },
    spots: [
      { id: 'comes', name: 'comes', boxes: COMES.map((c, i) => [IN - 14.6 * c, IN, high - 0.4, high + 1.3, rz(i) - 1.2, rz(i) + 1.2]).concat(COMES.map((_, i) => [IN, 41, high, high + 0.9, rz(i) - 0.6, rz(i) + 0.6])), at: [-47, high, rz(4)] },
      { id: 'kept', name: 'kept', boxes: COMES.flatMap((_, i) => wires.map(({ j }) => post(i, j)).filter((_, j) => !(i === 3 && j === 1))), at: [px(1), high - 0.6, rz(0)] },
      { id: 'wire', name: 'wire', boxes: wires.map(({ j }) => [wx(j) - HALF, wx(j) + HALF, low, top + 1, -20.2, END]), at: [wx(2) + 1, top, -19] },
      { id: 'reader', name: 'reader', boxes: wires.flatMap(({ j }) => [[wx(j) - 4, wx(j) + 4, y, low - 0.3, END + 0.5, END + 6.5], [wx(j) + 4.8, wx(j) + 14.4, y, y + 7.5, END + 3, END + 5.4]]), at: [wx(2) + 12, y + 6.4, END + 4] },
      { id: 'cell', boxes: [post(3, 1)], at: [px(1), high - 1, rz(3) + 1.9], door: true, down: true }
    ],
    door: { at: [px(1) + 1.9, top + 0.1, rz(3)], wide: 11.6 }
  };
}
