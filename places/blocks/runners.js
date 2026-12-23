/* Numbers on their way to be added, while heat is followed over the blocks: small warm runners from memory on the
   chip and from its edge to the logic in the middle of the view, a corner and two runs each, as a wire would go. How
   many come from the edge follows what the visitor pulled; how many there are of all is drawn. */

import { BLOCKS } from '../chip/blocks.js';
import { DIE } from '../chip/size.js';

const NEAR = 14, FAR = 12, half = DIE.side / 2;
export function createRunners(group, kit, y) {
  const look = kit.copy('copper'), mesh = kit.mesh(group, (NEAR + FAR) * 2, look, false);
  look.transparent = true;
  mesh.renderOrder = 2;
  mesh.visible = false;
  kit.warm(mesh, i => (i < NEAR * 2 ? 0.62 : 1));
  const mid = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], far = b => Math.hypot(...mid(b));
  const from = [
    ...BLOCKS.filter(b => b[4] === 'memory' && b[5] === 2 && far(b) > 9e5 && far(b) < 9e6).sort((a, b) => far(a) - far(b)).filter((_, i, l) => i % Math.max(1, Math.floor(l.length / NEAR)) === 0).slice(0, NEAR).map(mid),
    ...BLOCKS.filter(b => b[4] === 'io').filter((_, i) => i % 2 === 0).slice(0, FAR).map(b => [Math.sign(b[0]) * half, mid(b)[1]])
  ];
  let clock = 0;
  return {
    update({ show, span, dt, job }) {
      mesh.visible = show > 0.01;
      if (!mesh.visible) return;
      clock += dt;
      look.opacity = show;
      const w = span * 0.0032, long = span * 0.03, h = span * 0.003, busy = job.away > 0 ? Math.max(2, Math.round(FAR * Math.sqrt(job.away / 100))) : 0;
      from.forEach(([x, z], i) => {
        if (i >= NEAR + busy) { kit.set(mesh, i * 2, null); kit.set(mesh, i * 2 + 1, null); return; }
        /* along x to the middle, then along z: the runner's head at `at`, its tail behind it */
        const a = Math.abs(x), b = Math.abs(z), all = a + b, at = ((clock * (0.16 + 0.05 * ((i * 7) % 5) / 5) + (i * 0.381) % 1) % 1) * (all + long), tail = Math.max(0, at - long), head = Math.min(at, all);
        const on = (lo, hi, from, to) => [Math.max(lo, from), Math.min(hi, to)];
        const [p, q] = on(0, a, tail, head), [r, s] = on(a, all, tail, head), sx = Math.sign(x), sz = Math.sign(z);
        kit.set(mesh, i * 2, q > p ? [Math.min(sx * (a - p), sx * (a - q)), Math.max(sx * (a - p), sx * (a - q)), y, y + h, z - w, z + w] : null);
        kit.set(mesh, i * 2 + 1, s > r ? [-w, w, y, y + h, Math.min(sz * (all - r), sz * (all - s)), Math.max(sz * (all - r), sz * (all - s))] : null);
      });
      kit.sent(mesh);
    }
  };
}
