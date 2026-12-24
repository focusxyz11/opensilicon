/* The package, joined: the lab's own plate of it (places/stack/upper.js), piece by piece: a sheet of silicon that only carries
   wires, the chip, its stacks of memory, and the board under it all. What is finished here is what the lab shows. */

import { pack } from '../stack/upper.js';
import { createBuilder } from '../stack/parts.js';
import { stepsOf } from './way.js';

export const WAY = stepsOf([['sheet', 1.2], ['chip', 1.4], ['memory', 2.2], ['board', 1.1], ['joined', 1.6]]);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createJoin(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group), tones = [];
  scene.add(group);
  const plate = pack(stage, group, { ...b, add(tone, ...box) { const i = b.add(tone, ...box); tones[i] = tone; return i; } });
  const home = tones.map((_, i) => [...b.box(i)]), balls = group.children.filter(m => m.isInstancedMesh).at(-1);
  /* which step brings a box, when within it, and from where: the roads grow outward, chip and memory come from above, the board from below */
  const comes = home.map((q, i) => {
    const x = (q[0] + q[1]) / 2, z = (q[4] + q[5]) / 2, tone = tones[i];
    if (tone === 'board') return { step: 3, at: 0.1, long: 0.7, from: -16 };
    if (tone === 'silicon') return null;
    if (tone === 'copper') return { step: 0, at: 0.25 + 0.3 * ((z + 16) / 32), long: 0.3, draws: true };
    if (tone === 'memory' || tone === 'contact') { const n = (x > 0 ? 3 : 0) + Math.round(z / 11.4) + 1; return { step: 2, at: n * 0.12, long: 0.36, from: 30 }; }
    return { step: 1, at: 0.08, long: 0.7, from: 30 };
  });
  group.visible = false;
  let clock = 0;
  const whose = home.map((q, i) => { const c = comes[i], x = (q[0] + q[1]) / 2, z = (q[4] + q[5]) / 2; if (!c) return 'silicon'; if (c.step === 3) return 'board'; if (c.draws) return `road ${(x > 0 ? 3 : 0) + Math.round(z / 11.4) + 1}`; return c.step === 1 ? 'chip' : x > 0 && Math.round(z / 11.4) < 0 ? 'blank' : `memory ${(x > 0 ? 3 : 0) + Math.round(z / 11.4) + 1}`; });
  return {
    group, way: WAY, round: () => 0,
    things() { const all = {}; home.forEach((_, k) => { const q = b.box(k); if (q) (all[whose[k]] ??= []).push(q); }); return Object.entries(all).map(([k, boxes]) => { const [id, n] = k.split(' '); return { id, n: n === undefined ? undefined : Number(n), boxes, entire: id === 'board' || id === 'silicon' }; }); },
    update({ i, p }, { dt = 0 } = {}) {
      clock += dt;
      const on = k => (i > k ? 1 : i === k ? p : 0), live = i === 4 ? smooth(0, 0.3, p) : 0;
      plate.update(clock, { busy: live * 0.12, made: 0, road: 1, dt });
      balls.visible = live > 0.5;
      home.forEach((q, k) => {
        const c = comes[k]; if (!c) return;
        const u = smooth(c.at, c.at + c.long, on(c.step));
        if (u <= 0) { b.set(k, null); return; }
        if (c.draws) { const mid = q[0] > 0 ? q[0] : q[1], far = q[0] > 0 ? q[1] : q[0], x = mid + (far - mid) * u; b.set(k, [Math.min(mid, x), Math.max(mid, x), q[2], q[3], q[4], q[5]]); return; }
        const dy = c.from * (1 - u) ** 1.4; b.set(k, [q[0], q[1], q[2] + dy, q[3] + dy, q[4], q[5]]);
      });
      b.send();
      return { high: 24, broad: 112, mid: 2, deep: 46, tilt: 0.62, turn: 0.4 };
    }
  };
}
