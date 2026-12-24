/* The machine, put together: the lab's own plate of it (places/stack/upper.js), piece by piece. Every box of that plate comes
   down to where it stands there, so what is finished here is what the lab shows. The packages under the coolers are drawn here
   only: once their coolers are on, nobody sees them again. */

import { machine } from '../stack/upper.js';
import { createBuilder } from '../stack/parts.js';
import { stepsOf } from './way.js';

export const WAY = stepsOf([['board', 0.8], ['packages', 2], ['coolers', 1.6], ['between', 1.2], ['power', 1.3], ['on', 1.6]]);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const OPEN = [-10, 9.6];   // the package that stays open there

export function createBox(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group), tones = [];
  scene.add(group);
  const down = (tone, ...box) => { const i = b.add(tone, ...box); tones[i] = tone; return i; };
  const plate = machine(stage, group, { ...b, add: down, done() {
    /* the open package once more, on each of the other seven places */
    const mine = tones.map((_, i) => b.box(i)).map((q, i) => [q, tones[i]]).filter(([q, tone]) => ['silicon', 'work', 'memory'].includes(tone));
    for (const x of [-25, -10, 5, 20]) for (const z of [-9.6, 9.6]) if (x !== OPEN[0] || z !== OPEN[1]) for (const [q, tone] of mine) down(tone === 'work' ? 'wait' : tone, q[0] + x - OPEN[0], q[1] + x - OPEN[0], q[2], q[3], q[4] + z - OPEN[1], q[5] + z - OPEN[1]);
    b.done();
  } });
  const home = tones.map((_, i) => [...b.box(i)]), balls = group.children.filter(m => m.isInstancedMesh).at(-1);
  /* which step brings a box, when within it, and from where: the coolers and the packages from above, the switches and the supplies along the board */
  const comes = home.map((q, i) => {
    const x = (q[0] + q[1]) / 2, z = (q[4] + q[5]) / 2, tone = tones[i];
    if (i === 0 || tone === 'copper') return null;
    if (x < -34) return { step: 4, at: (z + 20) / 40 * 0.55, from: [-34, 0] };
    if (x > 40) return { step: 4, at: 0.35 + (z + 20) / 40 * 0.3, from: [30, 0] };
    if (x > 29) return { step: 3, at: (z + 20) / 40 * 0.5, from: [0, 26] };
    const spot = ([-25, -10, 5, 20].findIndex(c => Math.abs(c - x) < 7) + (z > 0 ? 4 : 0)) / 8;
    return tone === 'contact' || tone === 'spacer' ? { step: 2, at: spot * 0.6, from: [0, 30] } : { step: 1, at: spot * 0.66, from: [0, 30] };
  });
  group.visible = false;
  let clock = 0;
  /* which thing a box belongs to, and which one of its kind: eight packages, eight coolers */
  const whose = home.map((q, i) => { const c = comes[i], x = (q[0] + q[1]) / 2, z = (q[4] + q[5]) / 2; if (!c) return i === 0 ? 'board' : 'road'; return c.step === 4 ? (x < 0 ? 'supply' : 'port') : c.step === 3 ? 'between' : `${c.step === 2 ? 'cooler' : 'package'} ${[-25, -10, 5, 20].findIndex(c => Math.abs(c - x) < 7) + (z > 0 ? 4 : 0)}`; });
  return {
    group, way: WAY, round: () => 0,
    things() { const all = {}; home.forEach((_, k) => { const q = b.box(k); if (q) (all[whose[k]] ??= []).push(q); }); return Object.entries(all).map(([k, boxes]) => { const [id, n] = k.split(' '); return { id, n: n === undefined ? undefined : Number(n), boxes, entire: id === 'board' }; }); },
    update({ i, p }, { dt = 0 } = {}) {
      clock += dt;
      const on = k => (i > k ? 1 : i === k ? p : 0), live = i === 5 ? smooth(0, 0.3, p) : 0;
      /* in the last step the lab's own machine runs; before it nothing moves but what is put in */
      if (live > 0) plate.update(clock, {}); else b.tint(tones.indexOf('work'), 'wait');
      balls.visible = live > 0.5;
      home.forEach((q, k) => {
        const c = comes[k]; if (!c) return;
        const u = smooth(c.at, c.at + 0.32, on(c.step));
        if (u <= 0) { b.set(k, null); return; }
        const far = (1 - u) ** 1.4, dx = c.from[0] * far, dy = c.from[1] * far, s = smooth(0, 0.25, u), mx = (q[0] + q[1]) / 2 + dx, mz = (q[4] + q[5]) / 2, hx = (q[1] - q[0]) / 2 * s, hz = (q[5] - q[4]) / 2 * s;
        b.set(k, [mx - hx, mx + hx, q[2] + dy, q[2] + dy + (q[3] - q[2]) * s, mz - hz, mz + hz]);
      });
      b.send();
      return { high: 26, broad: 116, mid: 4, deep: 46, tilt: 0.6, turn: 0.42 };
    }
  };
}
