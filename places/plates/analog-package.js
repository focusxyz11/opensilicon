/* The Package of physics that adds: one of its eight pieces, cut open. Floor over floor of numbers with thin tubes through all of them, and over it, lifted a little, the chip with the doors; copper on copper between them.
   At the right a corner is cut out of both, and there one sees how it works: numbers go down along the tubes, one floor adds, and a sum comes back up. One floor at a time, for all of them share the same doors. */

import { createBalls, mix, smooth } from '../stack/parts.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const SHEETS = 14, WHOLE = 2, EACH = 0.62, TREAD = 2.3, L = -37.6, R = 37, B = -17, F = 17, FOOT = 1.6, LIFT = 2.3, LOOP = 7.6, ON = L + 3 * TREAD, FIELD = [(R - ON) / 5, (F - B) / 3], CUT = [ON + 3 * FIELD[0], B + 2 * FIELD[1]];     // floors that are drawn, for many more, and how many of them lie under the cut; how high one is; every four of them end a step sooner; s for one sum. From where all of them lie, and the chip on them; a field of it: the corner that is cut out is two of them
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
