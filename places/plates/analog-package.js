/* The Package of physics that adds: one of its eight pieces, cut open. Floor over floor of numbers with thin tubes through all of them, and over it, lifted a little, the chip with the doors; copper on copper between them.
   At the right a corner is cut out of both, and there one sees how it works: numbers go down along the tubes, one floor adds, and a sum comes back up. One floor at a time, for all of them share the same doors. */

import { createBalls, mix, smooth } from '../stack/parts.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const SHEETS = 16, EACH = 0.8, TREAD = 2.3, L = -37, R = 37, B = -17, F = 17, CUT = [11, 3], FOOT = 1.7, LIFT = 3.6, LOOP = 7.6;   // floors that are drawn, for many more; how high one is; every four of them end a step sooner; where the corner is cut out; s for one sum
export function package_(stage, group, b) {
  const top = FOOT + SHEETS * EACH, under = top + LIFT, over = under + 1.1, leftOf = k => L + TREAD * Math.floor(k / 4), floors = [];
  /* whatever has the corner cut out of it is two boxes */
  const cut = (x0, y0, y1, o = 0) => [[x0 + o, R - o, y0, y1, B + o, CUT[1] - o], [x0 + o, CUT[0] - o, y0, y1, CUT[1] - o, F - o]], add = (tone, ...q) => cut(...q).map(p => b.add(tone, ...p));
  b.add('board', -46, 46, 0, 1.1, -20, 20); b.add('contact', L - 0.6, R + 0.6, 1.1, FOOT, B - 0.6, F + 0.6);
  for (let k = 0; k < SHEETS; k++) { const y = FOOT + k * EACH; add('spacer', leftOf(k), y, y + 0.24, 0.12); floors.push(add('memory', leftOf(k), y + 0.24, y + EACH)); }
  /* the tubes, cut open where the corner is gone */
  const xs = list(8, i => CUT[0] + 1.9 + i * 3.2), zs = list(4, i => CUT[1] + 2 + i * 3.4);
  xs.forEach(x => b.add('contact', x - 0.42, x + 0.42, FOOT, top + 0.06, CUT[1] - 0.3, CUT[1] + 0.28)); zs.forEach(z => b.add('contact', CUT[0] - 0.3, CUT[0] + 0.28, FOOT, top + 0.06, z - 0.42, z + 0.42));
  /* the joint: a patch on each side, face to face */
  const x0 = leftOf(SHEETS - 1) + 1.6, pads = []; for (let i = 0; x0 + i * 3.9 < R - 1; i++) for (let k = 0; k < 6; k++) { const x = x0 + i * 3.9, z = F - 1.8 - k * 5.4; if (z > B + 1 && (x < CUT[0] - 1 || z < CUT[1] - 0.6)) pads.push([x, z]); }
  for (const [x, z] of pads) { b.add('copper', x - 0.8, x + 0.8, top, top + 0.45, z - 0.8, z + 0.8); b.add('copper', x - 0.8, x + 0.8, under - 0.45, under, z - 0.8, z + 0.8); }
  /* the doors: a thin chip, all fields from above */
  const xl = leftOf(SHEETS - 1); add('dark', xl, under, over); const fields = [];
  { const n = 6, m = 3, w = (R - xl) / n, d = (F - B) / m; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const q = [xl + i * w + 0.5, xl + (i + 1) * w - 0.5, over, over + 0.45, B + k * d + 0.5, B + (k + 1) * d - 0.5]; if (q[1] > CUT[0] && q[5] > CUT[1]) { if (q[0] > CUT[0] - 3 && q[4] > CUT[1] - 3) continue; if (q[4] < CUT[1] - 1) q[5] = Math.min(q[5], CUT[1] - 0.5); else q[1] = CUT[0] - 0.5; } fields.push(b.add('wait', ...q)); } }
  b.done();
  const run = createBalls(stage, group, 4, 'moves'), comes = [1, 3, 5].map(i => xs[i]), zAt = CUT[1] + 1.35, lit = list(SHEETS, () => 0);
  return {
    update(t, { dt = 0, still } = {}) {
      const soft = 1 - Math.exp(-Math.max(dt, 0.004) / 0.2), n = still ? 0 : Math.floor(t / LOOP), u = still ? 0.5 : t / LOOP % 1, k = (n * 7 + 6) % SHEETS, to = FOOT + (k + 0.62) * EACH, from = over + 0.4;
      const down = smooth(0.04, 0.36, u), up = smooth(0.56, 0.84, u), adds = smooth(0.35, 0.42, u) * (1 - smooth(0.62, 0.72, u));
      comes.forEach((x, i) => run.put(i, x, mix(from, to, down), zAt, 0.85 * smooth(0, 0.05, u) * (still ? 1 : 1 - smooth(0.37, 0.43, u))));   // three of very many
      run.put(3, xs[6], mix(to, from, up), zAt, still ? 0 : 1.05 * smooth(0.5, 0.56, u) * (1 - smooth(0.86, 0.92, u))); run.send();
      floors.forEach((f, i) => { const is = i === k ? adds : 0; lit[i] = still ? is : lit[i] + (is - lit[i]) * soft; f.forEach(q => b.tint(q, 'memory', 'work', 0.9 * lit[i])); });
      const works = Math.max(smooth(0.02, 0.06, u) * (1 - smooth(0.14, 0.24, u)), smooth(0.78, 0.84, u) * (1 - smooth(0.92, 1, u))); fields.forEach(f => b.tint(f, 'wait', 'work', still ? 0 : 0.35 * works));
      b.send();
    },
    spots: [
      { id: 'doors', name: 'doors', boxes: cut(xl, under, over + 0.5), at: [xl + 6, over + 0.5, B + 3] },
      { id: 'floors', name: 'floors', boxes: cut(L, FOOT, top), at: [L + 2, FOOT + 4 * EACH, 6] },
      { id: 'joint', name: 'joint', boxes: cut(xl, top, under), at: [CUT[0] - 4, top + 0.4, F], down: true },
      { id: 'die', boxes: [[xl + 14, xl + 44, over, over + 0.5, B + 1, B + 1 + 13.2]], at: [xl + 28, over + 0.5, -7], door: true, down: true }
    ],
    door: { at: [xl + 28, over + 0.4, -7], wide: 30 }
  };
}
