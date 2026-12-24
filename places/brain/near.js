/* Today's Package with a hand on how far its memory stands from its chip. It is the lab's own plate (places/stack/upper.js); only what
   lies beside the chip is moved toward it, and what is on its way has less far to go. */

import { mix } from '../stack/parts.js';

const CHIP = 16.3, GAP = 9.3;   // the chip's edge on that plate, and how much of the road can go
export const nearer = build => (stage, group, b) => {
  const moved = [];
  const wrap = { ...b, add(tone, ...box) {
    const n = b.add(tone, ...box);
    if (box.length && (tone === 'memory' || tone === 'contact') && Math.min(Math.abs(box[0]), Math.abs(box[1])) > 25) moved.push({ n, box, road: false });
    if (tone === 'copper') moved.push({ n, box, road: true });
    return n;
  } };
  const p = build(stage, group, wrap), balls = group.children.find(c => c.isInstancedMesh && c.geometry.type === 'SphereGeometry');
  /* what is moved keeps its name and can still be pointed at */
  const spots = p.spots.map(s => ({ ...s })), first = p.spots, along = (v, by) => [v[0] + by, v[1] + by, ...v.slice(2)];
  let now = 1, was = 1;
  return { ...p, spots, update(t, state) {
    const want = state.far ?? 1;
    now += (want - now) * (state.still ? 1 : 1 - Math.exp(-Math.max(state.dt, 0.004) / 0.25));
    if (Math.abs(now - was) > 1e-3) {
      was = now;
      for (const { n, box, road } of moved) { const side = box[0] < 0 ? -1 : 1, by = -side * GAP * (1 - now), c = [...box]; if (road) c[side < 0 ? 0 : 1] += by; else { c[0] += by; c[1] += by; } b.set(n, c); }
      spots.forEach((s, i) => { const f = first[i], by = x => -Math.sign(x) * GAP * (1 - now); if (s.id === 'memory' || s.id === 'blank') { s.at = [f.at[0] + by(f.at[0]), ...f.at.slice(1)]; s.boxes = f.boxes.map(q => along(q, by(q[0]))); } else if (s.id === 'road') { s.at = [f.at[0] + by(f.at[0]) / 2, ...f.at.slice(1)]; s.boxes = f.boxes.map(q => (q[0] < 0 ? [q[0] + by(q[0]), ...q.slice(1)] : [q[0], q[1] + by(q[0]), ...q.slice(2)])); } });
    }
    p.update(t, state);
    if (now < 0.999) { const m = balls.instanceMatrix.array; for (let i = 0; i < balls.count; i++) { const x = m[i * 16 + 12], side = Math.sign(x); m[i * 16 + 12] = side * (CHIP + (Math.abs(x) - CHIP) * mix(0.1, 1, now)); } }
  } };
};
