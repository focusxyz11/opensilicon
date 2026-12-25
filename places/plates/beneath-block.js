/* The Block of the machine whose adders lie on a chip of their own beneath the memory (places/stack/beneath.js). How much of the room
   the controls take is the engine's (engines/data/beneath.js), with as many ways as the visitor made. */

import { mix, smooth, createBalls } from '../stack/parts.js';
import { controls, MOST } from '../../engines/data/beneath.js';
import { visitorsOwn } from '../../kit/visit.js';

const shareNow = () => controls(visitorsOwn().ways ?? MOST);

/* Block: what lies under one bank. Numbers fall through the ways at the back, and each of them runs forward past row after row of
   adders. Every row writes another answer: read once, used by all. At the right each row's result leaves */
export function blocks(stage, group, b) {
  const y = 0.7, share = shareNow(), back = -20, front = 19.5, line = back + (front - back) * share, NX = 16, w = 84 / NX, cx = i => -46 + (i + 0.5) * w, ROWS = Math.max(3, Math.round((front - line - 1) / 4.7)), d = (front - line - 1.4) / ROWS, cz = r => line + 1.4 + (r + 0.5) * d, high = 6.2;
  b.add('board', -48, 48, 0, y, -20.5, 20.5);
  const lanes = Math.max(1, Math.round((line - back) / 3.6)), feet = [], ways = [];
  for (let i = 0; i < NX; i++) for (let k = 0; k < lanes; k++) { const z0 = back + 0.3 + k * (line - back - 0.3) / lanes, z1 = z0 + (line - back - 0.3) / lanes - 0.6; feet.push(b.add('contact', cx(i) - w / 2 + 0.3, cx(i) + w / 2 - 0.3, y, y + 1.5, z0, z1)); for (const s of [-1, 1]) { const p = [cx(i) + s * w / 4.4, (z0 + z1) / 2]; ways.push(p); b.add('copper', p[0] - 0.24, p[0] + 0.24, y + 1.5, y + high, p[1] - 0.24, p[1] + 0.24); } }
  const rows = Array.from({ length: ROWS }, (_, r) => Array.from({ length: NX }, (_, i) => b.add('wait', cx(i) - w / 2 + 0.45, cx(i) + w / 2 - 0.45, y, y + 2.5, cz(r) - d / 2 + 0.35, cz(r) + d / 2 - 0.55)));
  for (let r = 0; r < ROWS; r++) b.add('copper', 38, 48, y, y + 0.24, cz(r) - 0.25, cz(r) + 0.15);
  b.done();
  const T = 5.4, FALL = 1.1, WAVES = 3, run = createBalls(stage, group, NX * WAVES + ROWS, 'moves'), PASS = 0.62, mine = [ROWS - 1, 6];
  return {
    update(t) {
      let n = 0;
      const lit = rows.map(() => 0);
      for (let k = 0; k < WAVES; k++) {
        const u = ((t / T + k / WAVES) % 1) * T, down = u / FALL, on = (u - FALL) / PASS;
        for (let i = 0; i < NX; i++) {
          const p = ways[(i * lanes + k % lanes) * 2 + (k % 2)];
          if (down < 1) run.put(n++, p[0], mix(y + high + 3, y + 1.9, smooth(0, 1, down)), p[1], 0.62 * smooth(0, 0.2, down));
          else { const f = on, z = f < ROWS ? mix(p[1], cz(ROWS - 1) + 0.6, Math.min(1, f / ROWS)) : 0; run.put(n++, mix(p[0], cx(i), Math.min(1, f * 1.6)), y + 3.1, z, f < ROWS ? 0.62 * smooth(ROWS, ROWS - 0.4, f) : 0); }
        }
        const along = Math.min(1, on / ROWS), zNow = mix(line, cz(ROWS - 1) + 0.6, along);
        if (on > 0 && on < ROWS + 0.6) rows.forEach((_, r) => { lit[r] = Math.max(lit[r], smooth(-d * 0.7, 0, zNow - cz(r)) * (1 - smooth(d * 0.9, d * 2, zNow - cz(r) + (on > ROWS ? (on - ROWS) * d * 3 : 0)))); });
      }
      rows.forEach((l, r) => l.forEach(c => b.tint(c, 'wait', 'work', lit[r])));
      for (let r = 0; r < ROWS; r++) { const u = (t / T * WAVES + 0.25 * r) % 1; run.put(n++, mix(39, 47.4, u), y + 0.8, cz(r) - 0.05, 0.75 * smooth(0, 0.2, u) * smooth(1, 0.8, u)); }
      run.send(); b.send();
    },
    spots: [
      { id: 'ways', name: 'ways', boxes: [[-46, 38, y + 1.5, y + high, back, line - 0.6]], at: [cx(3), y + high, back + 2] },
      { id: 'controls', name: 'controls', boxes: [[-46, 38, y, y + 1.5, back, line - 0.6]], at: [cx(13), y + 1.6, line - 1.4] },
      { id: 'adders', name: 'adders', boxes: rows.map((_, r) => [-46, 38, y, y + 2.5, cz(r) - d / 2, cz(r) + d / 2]), at: [cx(3), y + 2.5, cz(ROWS - 1)], down: true },
      { id: 'answer', name: 'answer', boxes: rows.map((_, r) => [38, 48, y, y + 1.6, cz(r) - 0.8, cz(r) + 0.8]), at: [43, y + 1, cz(ROWS - 1)], down: true },
      { id: 'gate', boxes: [[cx(mine[1]) - w / 2 + 0.45, cx(mine[1]) + w / 2 - 0.45, y, y + 2.5, cz(mine[0]) - d / 2 + 0.35, cz(mine[0]) + d / 2 - 0.55]], at: [cx(mine[1]), y + 2.5, cz(mine[0])], door: true }
    ],
    door: { at: [cx(mine[1]), y + 2.5, cz(mine[0])], wide: 4.4 }
  };
}
