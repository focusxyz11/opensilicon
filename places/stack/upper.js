/* The upper four plates: what the machine does, the machine, one of its packages, and the chip in it. Each is a function
   that builds a plate and gives { update(t, state), spots, door }. t: seconds; state.busy: how much of the chip works
   (engines/wait.js), 0 to 1; state.set: what a hand has set (lab/sliders.js). spots: named parts, to point at. door: the part that is the next
   layer down, [x, y, z] and how wide it is. */

import { chance, wayOf, createBalls, works } from './parts.js';
import { BLOCKS } from '../chip/blocks.js';
import { DIE } from '../chip/size.js';

/* the plates of the Mind, the Machine and the Package, which a hand changes */
export { mind } from '../plates/mind.js';
export { machine } from '../plates/machine.js';
export { pack } from '../plates/package.js';

/* Chip: a strip across the same city of blocks that stands at Real (places/chip/blocks.js) */
export function chip(stage, group, b) {
  const s = 96 / DIE.side, deep = 20.5, near = [], spots = { logic: [], memory: [], io: [] }, base = 1.2;
  b.add('dark', -49, 49, 0, base, -21, 21);
  const list = BLOCKS.filter(k => k[5] <= 2 && Math.min(k[1] - k[0], k[3] - k[2]) * s > 1.1 && k[3] * s > -deep && k[2] * s < deep);
  const work = [];
  list.forEach((k, i) => {
    const x0 = k[0] * s, x1 = k[1] * s, z0 = Math.max(-deep, k[2] * s), z1 = Math.min(deep, k[3] * s);
    if (z1 - z0 < 0.8) return;
    const y0 = base + k[5] * 0.9, h = 0.5 + 0.5 * chance(i, 4) + (k[4] === 'logic' ? 0.25 : 0), box = [x0, x1, y0, y0 + h + (k[5] === 0 ? 0.4 : 0), z0, z1];
    const n = b.add({ logic: 'wait', memory: 'memory', io: 'contact', other: 'spacer' }[k[4]], ...box);
    if (k[4] === 'logic') { if (k[5] > 0) work.push(n); near.push(box); }
    if (spots[k[4]]) spots[k[4]].push(box);
  });
  b.done();
  const big = near.filter(k => k[1] - k[0] > 5 && k[5] - k[4] > 5 && k[1] - k[0] < 16).sort((a, c) => Math.hypot(a[0] + a[1], a[4] + a[5] - 8) - Math.hypot(c[0] + c[1], c[4] + c[5] - 8))[0], cx = (big[0] + big[1]) / 2, cz = (big[4] + big[5]) / 2;
  /* where a name is put: the middle of the largest box near a place */
  const on = (l, x, z) => { const k = l.filter(q => q[1] - q[0] > 2.5).sort((a, c) => Math.hypot((a[0] + a[1]) / 2 - x, (a[4] + a[5]) / 2 - z) - Math.hypot((c[0] + c[1]) / 2 - x, (c[4] + c[5]) / 2 - z))[0]; return [(k[0] + k[1]) / 2, k[3], (k[4] + k[5]) / 2]; };
  const n = 46, run = createBalls(stage, group, n, 'moves'), ways = Array.from({ length: n }, (_, i) => { const x = i % 2 ? 48 : -48, z = (chance(i, 1) - 0.5) * 38, to = [(chance(i, 2) - 0.5) * 70, (chance(i, 3) - 0.5) * 34], y = base + 3.6; return wayOf([[x, y, z], [to[0], y, z], [to[0], y, to[1]]]); });
  return {
    update(t, { busy }) {
      for (let i = 0; i < n; i++) { const w = ways[i], p = w.at((t * 11 / w.long + chance(i, 7)) % 1); run.put(i, p[0], p[1], p[2], 0.36); }
      run.send();
      work.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, busy)));
      b.send();
    },
    spots: [
      { id: 'logic', name: 'logic', boxes: spots.logic, at: on(spots.logic, -20, 14) },
      { id: 'memory', name: 'memory', boxes: spots.memory, at: on(spots.memory, 28, 12) },
      { id: 'io', name: 'io', boxes: spots.io, at: on(spots.io, 46, -4) },
      { id: 'blocks', boxes: [big], at: [cx, big[3], cz], door: true }
    ],
    door: { at: [cx, big[3], cz], wide: big[1] - big[0] }
  };
}
