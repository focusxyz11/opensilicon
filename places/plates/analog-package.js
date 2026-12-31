/* The Machine and the Package of physics that adds: a package of today beside eight pieces that hold the mind, and one of the pieces, cut open. The mind they hold: places/plates/analog-top.js. */

import { createBalls, mix, smooth, wayOf } from '../stack/parts.js';
import { CHIPS, FULL } from '../../engines/analog.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const FLOORS = 6;
/* the mind lies in as many floors on both plates, so that nothing of it changes on its way down: the k-th of them in a pile from y0 to y1 */
export const floorOf = ([x0, x1, y0, y1, z0, z1], k) => { const each = (y1 - y0) / (FLOORS - 0.22); return [x0, x1, y0 + k * each, y0 + (k + 0.78) * each, z0, z1]; };

/* where things stand on the Machine, for that plate and for the small one at the foot of the mind: a package of today at the left, with a chip as large as a piece and five stacks, and the eight at the right */
export const HALF = [6, 7], CHIP = [-32.5, 0], PACK = [-47.4, -17.6, -13.4, 13.4], STACKS = [[-42.7, 8], [-42.7, 0], [-42.7, -8], [-22.3, 8.4], [-22.3, -8.4]], pieceAt = i => [-6 + (i % 4) * 15, i < 4 ? -11 : 11];

/* Machine: a package of today for what is new with every word, and eight pieces that hold the mind and add. A word goes out to one of them, back to the big chip, out to the next: one thing at a time, and only where it is something works.
   The memory beside the big chip holds nothing but what the answers have said: as much of it is filled as they take */
const GO = 1.5, ASKS = 0.8, THINKS = 1, TURN = 2 * GO + ASKS + THINKS;   // s: there, or back; in the piece; in the big chip
const OPEN = pieceAt(7);   // the one that leads on: its name lies on nobody's way
export function machine(stage, group, b) {
  const y = 0.8, low = y + 0.5, HIGH = 4.2, on = y + 0.9, side = 3.3, deep = 3.6, LEVELS = 8, bodyOf = i => { const [x, z] = pieceAt(i); return [x - HALF[0], x + HALF[0], low, low + HIGH, z - HALF[1], z + HALF[1]]; };
  b.add('board', -48.6, 48.6, 0, y, -20.4, 20.4); b.add('dark', PACK[0], PACK[1], y, on, PACK[2], PACK[3]); b.add('silicon', PACK[0] + 1, PACK[1] - 1, on, on + 0.3, PACK[2] + 0.9, PACK[3] - 0.9);
  b.add('copper', PACK[1], pieceAt(3)[0] + 0.8, y, y + 0.22, -0.8, 0.8); for (let i = 0; i < CHIPS; i++) { const [x, z] = pieceAt(i), s = Math.sign(z); b.add('copper', x - 0.8, x + 0.8, y, y + 0.22, ...(s < 0 ? [-HALF[1], -0.8] : [0.8, HALF[1]])); }
  b.add('contact', CHIP[0] - HALF[0], CHIP[0] + HALF[0], on + 0.3, on + 1.1, -HALF[1], HALF[1]); const core = b.add('wait', CHIP[0] - HALF[0] + 0.5, CHIP[0] + HALF[0] - 0.5, on + 1.1, on + 1.8, -HALF[1] + 0.5, HALF[1] - 0.5);
  /* the memory: pale where it is empty. What is said goes in from the top of the first stack, where one sees it */
  const each = 0.62, foot = on + 0.7, room = STACKS.flatMap(([x, z]) => { b.add('contact', x - side - 0.2, x + side + 0.2, on + 0.3, foot, z - deep - 0.2, z + deep + 0.2); return list(LEVELS, k => [x - side, x + side, foot + (LEVELS - 1 - k) * each, foot + (LEVELS - 1 - k + 0.78) * each, z - deep, z + deep]); }); room.forEach(q => b.add('spacer', ...q)); const full = room.map(() => b.add('memory'));
  const lidOf = (q, at) => [q[0] + 1.3, q[1] - 1.3, at, at + 0.5, q[4] + 1.3, q[5] - 1.3], pieces = list(CHIPS, i => { const q = bodyOf(i); b.add('dark', q[0] - 0.4, q[1] + 0.4, y, low, q[4] - 0.4, q[5] + 0.4); return { floors: list(FLOORS, k => b.add('memory', ...floorOf(q, k))), lid: b.add('wait', ...lidOf(q, q[3])), lit: 0 }; });
  b.done();
  const ball = createBalls(stage, group, 1, 'moves'), /* over the copper, and so high that the pieces in front do not hide it */ ways = list(CHIPS, i => { const [x, z] = pieceAt(i), h = low + HIGH - 0.3, s = Math.sign(z); return wayOf([[CHIP[0] + 2, h, 0], [x, h, 0], [x, low + HIGH + 1.7, s * 4.6], [x, low + HIGH + 1.4, s * 8.4]]); }), order = [4, 0, 5, 1, 6, 2, 7, 3];
  let come = 1, asked = 0, lit = 0, said = -1, was = 1;
  return {
    update(t, { set: { answers = 1 } = {}, dt = 0, still } = {}) {
      const soft = k => (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / k)); if (asked) asked--; else come = 1; const here = smooth(0.9, 0.98, come);
      if (here !== was) { pieces.forEach((q, i) => { const p = bodyOf(i), top = p[3] + 3.4 * (1 - here); q.floors.forEach((n, k) => b.set(n, here ? floorOf(p, k) : null)); b.set(q.lid, here ? lidOf(p, top) : null); }); was = here; }   // nothing is in them before the mind is; then each gets its lid
      const u = still ? THINKS + 0.62 * GO : t % TURN, who = order[still ? 2 : Math.floor(t / TURN) % CHIPS], out = u - THINKS, back = u - THINKS - GO - ASKS, p = back > 0 ? 1 - smooth(0, GO, back) : smooth(0, GO, out);
      ball.put(0, ...ways[who].at(p), here * 1.25 * smooth(0, 0.05, p) * smooth(1, 0.96, p)); ball.send();
      lit += ((u < THINKS || u > TURN - 0.15 || still ? 1 : 0) - lit) * soft(0.22); b.tint(core, 'wait', 'work', lit * here);
      pieces.forEach((q, i) => { q.lit += ((i === who && (still || (u > THINKS + GO - 0.12 && u < THINKS + GO + ASKS)) ? 1 : 0) - q.lit) * soft(0.2); b.tint(q.lid, 'wait', 'work', q.lit); });   // its numbers keep their colour: they stay what they are, whatever is asked of them
      if (Math.abs(answers - said) > 1e-3) { said = said < 0 || still ? answers : said + (answers - said) * soft(0.2); const much = room.length * Math.min(1, said / FULL); full.forEach((n, i) => { const f = Math.max(0, Math.min(1, much - i)), q = room[i]; b.set(n, f > 0.004 ? [q[0] - 0.05, mix(q[0], q[1] + 0.05, f), q[2], q[3] + 0.04, q[4] - 0.05, q[5] + 0.05] : null); }); }
      b.send();
    },
    /* an eighth of the mind into each piece, a part of every floor of it (places/lands/) */
    holds(f) { come = f; asked = 1; return { layers: false, places: list(CHIPS, i => { const q = bodyOf(i); return { over: [q[0], q[1], y + 9, y + 9 + HIGH, q[4], q[5]], in: q.map((v, k) => v + (k % 2 ? 0.03 : -0.03)) }; }) }; },
    spots: [
      { id: 'pieces', name: 'pieces', boxes: list(CHIPS, i => { const q = bodyOf(i); return [q[0] - 0.4, q[1] + 0.4, y, q[3] + 0.5, q[4] - 0.4, q[5] + 0.4]; }), at: [pieceAt(2)[0], low + HIGH + 0.5, pieceAt(2)[1] - 5] },
      { id: 'rest', name: 'rest', boxes: [[PACK[0], PACK[1], y, foot + LEVELS * each, PACK[2], PACK[3]]], at: [CHIP[0], on + 1.8, -5] },
      { id: 'said', name: 'said', boxes: STACKS.map(([x, z]) => [x - side - 0.2, x + side + 0.2, on + 0.3, foot + LEVELS * each, z - deep - 0.2, z + deep + 0.2]), at: [STACKS[0][0], on + 0.6, STACKS[0][1] + deep], down: true },
      { id: 'way', name: 'way', boxes: [[PACK[1], pieceAt(3)[0] + 0.8, y, y + 0.6, -1.2, 1.2]], at: [-14.6, low + HIGH + 1.4, 0] },
      { id: 'piece', boxes: [[OPEN[0] - HALF[0] - 0.4, OPEN[0] + HALF[0] + 0.4, y, low + HIGH + 0.6, OPEN[1] - HALF[1] - 0.4, OPEN[1] + HALF[1] + 0.4]], at: [OPEN[0], low + HIGH + 0.5, OPEN[1]], door: true, down: true }
    ],
    door: { at: [OPEN[0], low + HIGH + 0.5, OPEN[1]], wide: 2 * HALF[0] }
  };
}

const SHEETS = 14, WHOLE = 2, EACH = 0.62, TREAD = 2.3, L = -37.6, R = 37, B = -17, F = 17, FOOT = 1.6, LIFT = 2.3, LOOP = 7.6, ON = L + 3 * TREAD, FIELD = [(R - ON) / 5, (F - B) / 3], CUT = [ON + 3 * FIELD[0], B + 2 * FIELD[1]];     // floors that are drawn, for many more, and how many of them lie under the cut; how high one is; every four of them end a step sooner; s for one sum. From where all of them lie, and the chip on them; a field of it: the corner that is cut out is two of them
/* Package: one of the pieces, cut open. Floor over floor of numbers with thin tubes through all of them, and over it, lifted a little, the chip with the doors; copper on copper between them. At the right a corner
   is cut out of both, and there one sees how it works: numbers go down along the tubes, one floor adds, and a sum comes back up. One floor at a time, for all of them share the same doors */
export function package_(stage, group, b) {
  const top = FOOT + SHEETS * EACH, under = top + LIFT, over = under + 0.75, leftOf = k => L + TREAD * Math.min(3, Math.floor(k / 4)), floors = [], between = [];
  /* whatever has the corner cut out of it is two boxes */
  const cut = (x0, y0, y1, o = 0) => [[x0 + o, R - o, y0, y1, B + o, CUT[1] - o], [x0 + o, CUT[0] - o, y0, y1, CUT[1] - o, F - o]], add = (tone, ...q) => cut(...q).map(p => b.add(tone, ...p));
  b.add('board', -46, 46, 0, 1.1, -20, 20); b.add('contact', L - 0.6, R + 0.6, 1.1, FOOT, B - 0.6, F + 0.6);
  for (let k = 0; k < SHEETS; k++) { const y = FOOT + k * EACH; const all = k < WHOLE; floors.push(all ? [b.add('memory', leftOf(k), R, y + 0.18, y + EACH, B, F)] : add('memory', leftOf(k), y + 0.18, y + EACH)); if (all) between.push(b.add('spacer', leftOf(k) + 0.1, R - 0.1, y, y + 0.18, B + 0.1, F - 0.1)); else between.push(...add('spacer', leftOf(k), y, y + 0.18, 0.1)); }
  /* the tubes, cut open where the corner is gone */
  const cutAt = FOOT + WHOLE * EACH, xs = list(8, i => CUT[0] + 2 + i * 3.25), zs = list(3, i => CUT[1] + 2.4 + i * 3.4);
  xs.forEach(x => b.add('contact', x - 0.4, x + 0.4, cutAt, top + 0.06, CUT[1] - 0.3, CUT[1] + 0.25)); zs.forEach(z => { b.add('contact', CUT[0] - 0.3, CUT[0] + 0.25, cutAt, top + 0.06, z - 0.4, z + 0.4); xs.forEach(x => b.add('contact', x - 0.4, x + 0.4, cutAt, cutAt + 0.1, z - 0.4, z + 0.4)); });
  /* the joint: a patch on each side, face to face */
  const x0 = ON + 1.7, pads = []; for (let i = 0; x0 + i * 3.9 < R - 1; i++) for (let k = 0; k < 6; k++) { const x = x0 + i * 3.9, z = F - 1.8 - k * 5.4; if (z > B + 1 && (x < CUT[0] - 1 || z < CUT[1] - 0.6)) pads.push([x, z]); }
  for (const [x, z] of pads) { b.add('copper', x - 0.8, x + 0.8, top, top + 0.35, z - 0.8, z + 0.8); b.add('copper', x - 0.8, x + 0.8, under - 0.35, under, z - 0.8, z + 0.8); }
  /* the doors: a thin chip, all fields from above */
  const xl = ON, [w, d] = FIELD; add('dark', xl, under, over); const ins = [], outs = [], DOOR = 1.3;
  for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) if (i < 3 || k < 2) {   // a field, and its doors at two sides: here numbers go in, there sums come out
    const q = [xl + i * w + 0.5, xl + (i + 1) * w - 0.5, over, over + 0.35, B + k * d + 0.5, B + (k + 1) * d - 0.5]; b.add('spacer', q[0] + DOOR + 0.3, q[1], q[2], q[3], q[4], q[5] - DOOR - 0.3);
    ins.push(b.add('wait', q[0], q[0] + DOOR, q[2], q[3] + 0.15, q[4], q[5] - DOOR - 0.3)); outs.push(b.add('wait', q[0] + DOOR + 0.3, q[1], q[2], q[3] + 0.15, q[5] - DOOR, q[5]));
  }
  b.done(); between.forEach(n => b.tint(n, 'memory', 'contact', 0.45));   // little apart from the floors, or so many lines would tire the eyes
  const run = createBalls(stage, group, 4, 'moves'), comes = [1, 3, 5].map(i => xs[i]), zAt = CUT[1] + 1.35, lit = list(SHEETS, () => 0);
  return {
    update(t, { dt = 0, still } = {}) {
      const soft = 1 - Math.exp(-Math.max(dt, 0.004) / 0.2), n = still ? 0 : Math.floor(t / LOOP), u = still ? 0.5 : t / LOOP % 1, k = WHOLE + (n * 5 + 5) % (SHEETS - WHOLE), to = FOOT + (k + 0.62) * EACH, from = over + 0.4;
      const down = smooth(0.04, 0.36, u), up = smooth(0.56, 0.84, u), adds = smooth(0.35, 0.42, u) * (1 - smooth(0.62, 0.72, u));
      comes.forEach((x, i) => run.put(i, x, mix(from, to, down), zAt, 0.85 * smooth(0, 0.05, u) * (still ? 1 : 1 - smooth(0.37, 0.43, u))));   // three of very many
      run.put(3, xs[6], mix(to, from, up), zAt, still ? 0 : 1.05 * smooth(0.5, 0.56, u) * (1 - smooth(0.86, 0.92, u))); run.send();
      floors.forEach((f, i) => { const is = i === k ? adds : 0; lit[i] = still ? is : lit[i] + (is - lit[i]) * soft; f.forEach(q => b.tint(q, 'memory', 'work', 0.9 * lit[i])); });
      const open = smooth(0.01, 0.05, u) * (1 - smooth(0.14, 0.24, u)), reads = smooth(0.8, 0.86, u) * (1 - smooth(0.92, 0.99, u)); ins.forEach(n => b.tint(n, 'wait', 'work', still ? 1 : open)); outs.forEach(n => b.tint(n, 'wait', 'work', still ? 0 : reads));
      b.send();
    },
    spots: [
      { id: 'doors', name: 'doors', boxes: cut(xl, under, over + 0.5), at: [xl + 4.4 * w, over + 0.5, B + 5] },
      { id: 'floors', name: 'floors', boxes: cut(L, FOOT, top), at: [L + 2, FOOT + 4 * EACH, 6] },
      { id: 'joint', name: 'joint', boxes: cut(xl, top, under), at: [CUT[0] - 4, top + 0.4, F], down: true },
      { id: 'die', boxes: [[xl + w, xl + 3 * w, over, over + 0.4, B + d, B + 2 * d]], at: [xl + 2 * w, over + 0.4, 0], door: true, down: true }
    ],
    door: { at: [xl + 2 * w, over + 0.3, 0], wide: 2 * w }
  };
}
