/* The Atom of physics that adds (places/stack/analog.js): silicon as everywhere, and through it a current goes that is counted. In every moment as many electrons come in from the left; heat shakes the atoms, and
   whoever is knocked about too much turns round. The others drop out at the right and roll into a row, one row for each moment, so that one sees what nobody can say: how many it will be this time.
   Each electron draws its own lot, so the rows are as uneven as such lots are; how many come, and that half of them get through, is ours. A bar lies over them where every row would end if nothing shook. */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';
import { latticeOf, sticks } from './atom.js';

export const COME = 26, SHARE = 0.5;   // in a moment; of them, those that get through
const MOMENT = 10, EACH = 0.3, CROSS = 2.7, ROLL = 2.4, ROWS = [9.6, 13.1, 16.6, 20.1], PITCH = 4.1, FIRST = -43.6, OUT = 33, FACE = 4.2, R = 1.35, LINE = 0.62 + 2 * R + 0.2, START = 48 * MOMENT + 2.65;   // s for a moment, from one electron to the next, through the crystal, and into its row; where the rows lie; START: a moment with rows that lie there, unlike each other
const lot = (m, i, k) => { const v = Math.sin((m * 26 + i) * 12.9898 + k * 78.233 + 4.7) * 43758.5453; return v - Math.floor(v); };
/* who gets through in the m-th moment: for each its place in the row, or -1 */
export const through = m => { let n = 0; return Array.from({ length: COME }, (_, i) => (lot(m, i, 0) < SHARE ? n++ : -1)); };

export function atom(stage, group, b) {
  b.add('board', -48.6, 48.6, 0, 0.5, -20.8, 22);
  for (const z of ROWS) b.add('spacer', FIRST - 2.2, 44, 0.5, 0.62, z - 1.45, z + 1.45);
  const end = FIRST + (COME * SHARE - 0.5) * PITCH;
  b.add('dark', end - 0.3, end + 0.3, LINE, LINE + 0.4, ROWS[0] - 2.1, ROWS[3] + 2.1);   // it lies over the rows, so that no ball hides it
  for (const z of [ROWS[0] - 2.1, ROWS[3] + 1.7]) b.add('dark', end - 0.3, end + 0.3, 0.5, LINE, z, z + 0.4);
  b.done();
  const atoms = latticeOf(([x, y, z]) => x > -46.5 && x < 30.5 && y < 12.6 && z > -20 && z < 1.6), balls = createBalls(stage, group, atoms.length, 'silicon', 0.05), run = createBalls(stage, group, 5 * COME, 'electron', 0.4);
  sticks(stage, group, atoms);
  const known = new Map(), rowOf = m => { if (!known.has(m)) { if (known.size > 8) known.clear(); known.set(m, through(m)); } return known.get(m); };
  /* the way of one through the crystal: from knock to knock */
  const at = (m, i, x) => { const k = (x + 50) / 9, a = Math.floor(k), u = smooth(0, 1, k - a), q = (n, j) => lot(m, i, n * 2 + j + 3); return [3 + 8.4 * mix(q(a, 0), q(a + 1, 0), u), FACE + 2.4 * (mix(q(a, 1), q(a + 1, 1), u) - 0.3)]; };
  const plain = atoms.reduce((p, q) => (Math.hypot(q[0] + 30, q[1] - 12, q[2] + 8) < Math.hypot(p[0] + 30, p[1] - 12, p[2] + 8) ? q : p));
  return {
    update(t, { still } = {}) {
      const s = START + (still ? 0 : t), now = Math.floor(s / MOMENT);
      atoms.forEach((p, i) => { const w = 2.2 + 1.6 * chance(i, 1), h = still ? 0 : 0.34; balls.put(i, p[0] + h * Math.sin(s * w + i), p[1] + h * Math.sin(s * w * 0.83 + i * 2.3), p[2] + h * Math.sin(s * w * 1.13 + i * 4.1), 1.75); });
      for (let j = 0; j < 5; j++) {
        const m = now - j, row = rowOf(m), z = ROWS[m % 4], over = s - (m + 4) * MOMENT;   // over: since when its row is wanted for the next
        row.forEach((n, i) => {
          const u = s - m * MOMENT - i * EACH, k = j * COME + i; let x, y, d = FACE, r = 1.3;
          if (u <= 0) return run.put(k, 0, 0, 0, 0);
          if (n < 0) {   // it turns round somewhere on the way
            const far = mix(-24, 24, lot(m, i, 1)), v = u / (1.7 * CROSS * (far + 49) / (OUT + 49)), p = v < 1 ? 1 - (1 - v) ** 2 : 1 - (v - 1) ** 2 * 0.6;
            x = mix(-49, far, Math.max(0, p)); [y, d] = at(m, i, x); r *= smooth(0, 0.08, v) * (v < 1 ? 1 : smooth(0, 0.2, p));
          } else if (u < CROSS) { x = mix(-49, OUT, u / CROSS); [y, d] = at(m, i, x); r *= smooth(0, 0.06, u / CROSS); } else {
            /* down at the right end of its row, and along it to where the last one lies */
            const v = Math.min(1, (u - CROSS) / ROLL), [y0, d0] = at(m, i, OUT), slot = FIRST + n * PITCH, f = smooth(0, 0.42, v), g = Math.max(0, (v - 0.3) / 0.7), going = 1 - (1 - g) ** 2;
            x = v < 0.3 ? mix(OUT, 40, Math.sin(v / 0.3 * Math.PI / 2)) : mix(40, slot, going); y = mix(y0, 0.62 + R, f * f); d = mix(d0, z, f); r = mix(1.3, R, f) * smooth(3.1 + n * 0.02, 2.7 + n * 0.02, over);
          }
          run.put(k, x, y, d, r);
        });
      }
      balls.send(); run.send();
    },
    spots: [
      { id: 'silicon', name: 'silicon', balls: atoms.map(p => [...p, 1.75]), at: [plain[0], plain[1] + 1.6, plain[2]] },
      { id: 'crowd', name: 'crowd', boxes: [[-49, OUT, 1.8, 13.4, FACE - 1.4, FACE + 3]], at: [OUT - 1, 6, FACE + 0.8] },   // clear of the ground, or that would stand forward too
      { id: 'counted', name: 'counted', boxes: [[FIRST - 2.2, 44, 0.5, LINE + 0.5, ROWS[0] - 2.2, ROWS[3] + 2.2]], at: [-20, 1.4, ROWS[3] + 1.7], down: true }
    ],
    door: null
  };
}
