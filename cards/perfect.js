/* A wafer whose chips are all a little different, run faster and faster; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { clamp, mix, ss, rnd, S, C, INK, PALE, WHITE, BLUE, HOT, slab, rods, boxes } from './tools.js';

export default {
  look: { field: ['#aeb7bd', '#cdd3d5'], zoom: 0.88, up: 1.5, tilt: 0.12, turn: 0.1, show: 0.5 },
  hand: h => {
    const g = h.group(), r = rnd(5), at = []; g.position.y = 21; g.rotation.set(-0.32, 0.25, 0);
    h.mesh(new h.T.CylinderGeometry(19.6, 19.6, 0.9, 96), h.mat(PALE, { rough: 0.35, metal: 0.35 }), g).rotation.x = Math.PI / 2;
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (Math.hypot(x * 2.8, y * 2.8) < 17.6) at.push([x * 2.8, y * 2.8, clamp(0.2 + 0.75 * r() + 0.012 * Math.hypot(x, y) ** 1.6)]);
    const m = h.many(h.box, h.mat(WHITE, { rough: 0.4 }), at.length, g);
    return u => { at.forEach(([x, y, slow], i) => { const late = ss(slow - 0.06, slow + 0.03, 0.1 + u * 0.75); m.put(i, [x, y, 1 + late * 0.9], [2.05, 2.05, 1 + late], null, h.blend(INK, HOT, late)); }); m.done(); };
  },
  chip: h => { const g = h.group(), n = 11, r = rnd(4), sp = [...Array(n)].map(() => 0.74 + r() * 0.34), b = boxes(h, g, n * 2); slab(h, g, 11, 5, 0, 0.7, 10, 34, BLUE, { see: 0.35 }); return u => { for (let i = 0; i < n; i++) { const z = (i - 5) * 3, d = sp[i] * mix(38, 25, u), late = ss(0.4, -0.4, -19 + d - 11); b.put(i, [0, 0.5, z], [40, 1, 2.3], null, PALE); b.put(n + i, [-20 + d / 2 + 0.5, 1.9, z], [d, 1.8, 1.7], null, h.blend(h.ink, HOT, late)); } b.done(); }; },
  ai: h => { const g = h.group(), L = [], r = rnd(7); for (let x = 0; x < 9; x++) for (let z = 0; z < 4; z++) L.push([(x - 4) * 4.6, (z - 1.5) * 8.4, r()]); const b = boxes(h, g, L.length * 2), up = L.map(() => 0); return (u, t) => { L.forEach(([x, z, q], i) => { const f = ss(q - 0.02, q + 0.06, u * 0.62); b.put(i, [x, 6.5, z], [3.4, 13, 5.6], null, h.blend(h.ink, HOT, f)); b.put(L.length + i, [x, 6.5, z + 2.95], [2.2, 10, 0.3], null, h.blend('#8fb4ff', '#ffd0b0', f)); }); b.done(); }; },
  beyond: h => { const g = h.group(), n = 27, d = boxes(h, g, n), c = rods(h, g, 4 * (n - 1) + 2 * n, h.ink), hy = x => 11 + 17 * (x / 15) ** 2 * (Math.abs(x) < 15 ? 1 : 0) + (Math.abs(x) >= 15 ? 17 - (Math.abs(x) - 15) * 2.4 : 0); for (const x of [-15, 15]) for (const z of [-4.6, 4.6]) slab(h, g, x, 14.5, z, 1.7, 29, 1.7, '#8b5a4a'); return (u, t) => { const A = u * u * 0.62, w = i => { const x = (i - 13) * 1.62, k = C(x / 21 * Math.PI) ; return [x, 9 + k * A * 5 * S(t * 2.1), S(x * 0.3) * A * S(t * 2.1 + 0.6)]; }; for (let i = 0; i < n; i++) { const [x, y, a] = w(i); d.put(i, [x, y, 0], [1.5, 0.9, 9], [a, 0, 0], h.blend(PALE, HOT, Math.abs(a) * 1.3)); } d.done(); let k = 0; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const [x, y, a] = w(i), z = s * 4.5 * C(a), yy = y - s * 4.5 * S(a) * 1; if (i) { const [x0] = w(i - 1); c.rod(k++, [x0, hy(x0), s * 4.6], [x, hy(x), s * 4.6], 0.42); } c.rod(k++, [x, yy, z], [x, Math.max(yy, hy(x)), s * 4.6], 0.16); } c.done(k); }; }
};
