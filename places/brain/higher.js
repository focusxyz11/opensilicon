/* Two plates of the lab with a pile that grows: memory that adds, whose stacks of eight chips get higher by two for each piece more, and the chips of
   contacts of places/brain/sums.js, which do it themselves. As high as the engine has it (engines/mix.js); and the memory turns red as it gets warm */

import { mix, smooth } from '../stack/parts.js';
import { LOWEST, HIGHEST, MOST_WARM, ROOM } from '../../engines/warm.js';

export const FOOT = 2.8, TALL = 1.64;   // where the first chip lies on that plate, and two of them
export const higher = build => (stage, group, b) => {
  const memory = [], more = [];
  const p = build(stage, group, { ...b,
    add(tone, ...q) { const n = b.add(tone, ...q); if (tone === 'memory') memory.push(n); return n; },
    done() {
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) for (let f = 0; f < 2 * (HIGHEST - LOWEST); f++) {
        const cz = k * 11.4, x0 = s < 0 ? -41.6 : 26.4, x1 = x0 + 15.2, y = FOOT + (8 + f) * TALL / 2;
        for (const q of [0, 1]) { const z = cz - 4.4 + q * 4.4; for (const [tone, z0, z1] of [['memory', z + 1.45, z + 4.35], ['work', z, z + 1.4]]) { const box = [x0 + 0.3, x1 - 0.3, y, y + 0.6, z0, z1], n = b.add(tone, ...box); more.push({ n, box, f: f / 2 }); if (tone === 'memory') memory.push(n); } }
      }
      return b.done();
    } });
  const spots = p.spots.map(s => ({ ...s })), first = p.spots;
  let stands = LOWEST, was = -1, red = 0, seen = -1;
  return { ...p, spots, update(t, state) {
    p.update(t, state);
    const { piled = LOWEST, hottest = ROOM, still, dt = 0 } = state;
    if (Math.abs(piled - stands) > 1e-3) stands += Math.sign(piled - stands) * Math.min(Math.abs(piled - stands), still ? 9 : Math.max(dt, 0.004) * 2.6);
    if (stands !== was) {
      was = stands;
      for (const { n, box, f } of more) { const k = smooth(0, 0.5, stands - LOWEST - f), up = (1 - k) * 5; b.set(n, k > 0.01 ? [box[0], box[1], box[2] + up, box[3] + up, box[4], box[5]] : null); }
      const up = (stands - LOWEST) * TALL; spots.forEach((s, i) => { if (s.id === 'memory') { s.at = [first[i].at[0], first[i].at[1] + up, first[i].at[2]]; s.boxes = first[i].boxes.map(q => [q[0], q[1], q[2], q[3] + up, q[4], q[5]]); } });
    }
    red += (smooth(ROOM + 40, MOST_WARM, hottest) - red) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.35));
    if (Math.abs(red - seen) > 4e-3) { seen = red; for (const n of memory) b.tint(n, 'memory', 'warm', red); }
    b.send();
  } };
};
