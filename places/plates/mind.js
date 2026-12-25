/* The plate of the Mind: words in a row, each with its layers of sums behind it. The last one looks back at all the others, some more
   than others, and the next word comes out of it. What it has learned lies in those layers: with coarser numbers (set.bits) each
   gets as much thinner, and all that lies on them comes down. The air between keeps a little more, to tell them apart */

import { mix, smooth } from '../stack/parts.js';
import { createCaller } from './caller.js';
import { BITS } from '../../engines/fine.js';

/* OUT: the next word comes out a little further than the others, clear of the frame of the layer below */
export function mind(stage, group, b) {
  const { THREE } = stage, N = 8, OUT = 3, step = 11.6, x = i => (i - (N - 1) / 2) * step, floors = 6, tiles = [], words = [], air = k => mix(0.12, 0.55, k), level = (f, k) => air(k) - 0.05 + f * (k + air(k)), topAt = k => level(floors, k) - air(k) + 0.25, thickAt = y => (y - topAt(0)) / (topAt(1) - topAt(0));
  for (let i = 0; i < N; i++) {
    words.push(b.add('memory', x(i) - 4.6, x(i) + 4.6, 0, 2.2, 10.5, 17.5));
    for (let f = 0; f < floors; f++) tiles.push(b.add('wait', x(i) - 4.2, x(i) + 4.2, level(f, 1), level(f, 1) + 1, -14, 5));
  }
  /* the machine it all runs on, small, at the foot of the word that is being worked out: the plate below, seen from here */
  const own = 0.11, at = [x(N - 1), 0, 7.8], put = (tone, x0, x1, y1, z0, z1, y0 = 0) => b.add(tone, at[0] + x0 * own, at[0] + x1 * own, y0, y1, at[2] + z0 * own, at[2] + z1 * own);
  put('board', -47, 47, 0.16, -20, 20);
  for (const cx of [-25, -10, 5, 20]) for (const cz of [-9.6, 9.6]) if (cx === -10 && cz > 0) { put('memory', cx - 5.4, cx + 5.4, 0.4, cz - 4.6, cz + 4.6, 0.16); put('work', cx - 1.9, cx + 1.9, 0.5, cz - 4.6, cz + 4.6, 0.16); } else put('spacer', cx - 5.6, cx + 5.6, 0.95, cz - 5.6, cz + 5.6, 0.16);
  put('dark', -45.5, -35, 0.7, -19.4, 19.4, 0.16);
  put('contact', 30, 37, 0.55, -17, 17, 0.16);
  /* how much the last word looks at each of the others: drawn */
  const look = [0.15, 0.95, 0.35, 0.1, 0.12, 0.55, 0.8], top = topAt(1), arcs = look.map((w, i) => {
    const high = top + 3.2 + (N - 1 - i) * 1.15, p = (u, y) => new THREE.Vector3(mix(x(N - 1), x(i), u), y, -4.5), curve = new THREE.CubicBezierCurve3(p(0, top), p(0.12, high), p(0.88, high), p(1, top));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.13 + 0.5 * w, 10), new THREE.MeshStandardMaterial({ color: '#f0642f', emissive: '#f0642f', emissiveIntensity: 0.3, roughness: 0.7, transparent: true }));
    m.castShadow = false;
    group.add(m);
    return m;
  });
  const caller = createCaller(b, [x(N - 1) + 4.6, 0, 14 + OUT]);   // whoever they are for, beside the plate (lab/needs.js)
  b.done();
  let hand = null;   // how thick a hand holds them
  let thick = 1, now = top;   // how thick a layer is, and how high all of them lie
  function lie(k) {
    now = topAt(k);
    tiles.forEach((n, i) => { const c = b.box(n), y = level(i % floors, k); b.set(n, [c[0], c[1], y, y + k, c[4], c[5]]); });
    for (const m of arcs) m.position.y = now - top;
  }
  return {
    update(t, { set: { bits = 16 } = {}, need = null, dt = 0, still } = {}) {
      const to = hand ?? bits / 16;
      if (thick !== to) { thick += (to - thick) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / (hand === null ? 0.24 : 0.05))); if (Math.abs(to - thick) < 1e-3) thick = to; lie(thick); }
      const u = (t / 3.4) % 1, out = smooth(0.72, 0.8, u) * (1 - smooth(0.97, 1, u));
      arcs.forEach((m, i) => { const at = 0.06 + 0.07 * i, on = smooth(at, at + 0.06, u) * (1 - smooth(0.62, 0.72, u)); m.material.opacity = 0.2 + 0.8 * on; });
      for (let f = 0; f < floors; f++) { const at = 0.1 + f * 0.1; b.tint(tiles[(N - 1) * floors + f], 'wait', 'work', smooth(at, at + 0.07, u) * (1 - smooth(0.9, 1, u))); }
      const i = N - 1, y = (now - 0.5) * (1 - smooth(0.7, 0.84, u));
      b.set(words[i], out > 0.01 ? [x(i) - 4.6, x(i) + 4.6, y, y + 2.2, 10.5 + OUT, 17.5 + OUT] : null);
      caller.update(need, u, still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.5));
      b.send();
    },
    /* the layers are pressed down by a hand on top of them, as far as numbers can be made coarser */
    grip: { k: 'bits', way: 'up', ends: [topAt(1 / 8), topAt(1)], at: () => [x(3), now, 2], to: y => { const k = thickAt(y); return BITS.reduce((a, b) => (Math.abs(Math.log2(b / 16 / k)) < Math.abs(Math.log2(a / 16 / k)) ? b : a)); }, hold: y => { hand = y === null ? null : thickAt(y); } },
    words: Array.from({ length: N }, (_, i) => [x(i), 2.2, 14 + (i === N - 1 ? OUT : 0)]),
    spots: [
      { id: 'words', boxes: [[x(0) - 4.6, x(N - 2) + 4.6, 0, 2.2, 10.5, 17.5]], at: [x(1), 2.2, 17] },
      { id: 'layers', name: 'layers', get boxes() { return [[x(0) - 4.2, x(N - 2) + 4.2, 0, now, -14, 5]]; }, get at() { return [x(3), now, 2]; } },
      { id: 'looks', name: 'looks', get boxes() { return [[x(0), x(N - 1), now + 2, now + 11, -5.5, -3.5]]; }, get at() { return [x(3), now + 7, -4.5]; } },
      { id: 'next', name: 'next', get boxes() { return [[x(N - 1) - 4.6, x(N - 1) + 4.6, 0, Math.max(2.2, now - 0.5), 10.5 + OUT, 17.5 + OUT]]; }, at: [x(N - 1), 2.2, 17 + OUT], down: true },
      { id: 'machine', boxes: [[at[0] - 5.2, at[0] + 5.2, 0, 1, at[2] - 2.3, at[2] + 2.3]], at: [at[0], 0.9, at[2]], door: true }
    ],
    beside: [caller.name],
    door: { at: [at[0], 0.1, at[2]], wide: 100 * own }
  };
}
