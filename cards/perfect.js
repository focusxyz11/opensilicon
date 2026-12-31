/* A wafer whose chips are all a little different, run faster and faster; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import wafer, { HELPS } from '../engines/wafer.js';
import sides from './perfect-sides.js';
import { clamp, mix, ss, rnd, S, C, INK, PALE, WHITE, AMBER, BLUE, HOT, slab, rods, boxes } from './tools.js';

/* the hand runs the clock from the speed it was drawn for to a quarter more. In the wafer nothing else changes, and the slow ones are late. In the chip all get as much more voltage as the slowest of them
   needs to be in time, and no more: the parts there are the copies of one whole row, straight across the same wafer */
const ACROSS = 7, clock = u => 1 + 0.25 * u, at = (clock, volts = 1) => runEngine(wafer, { clock, volts }), row = copies => copies.filter(k => k.j === ACROSS), ROW = row(at(1).copies);
const SLOWEST = Math.max(...ROW.map(k => k.time)), pushed = clock => at(clock, (SLOWEST * clock) ** (1 / HELPS)), late = u => at(clock(u)).values.late, energy = u => pushed(clock(u)).values.energy, FIRST = { late: late(0), energy: energy(0) };
const works = { hand: u => ({ clock: clock(u), late: late(u) / FIRST.late }), chip: u => ({ clock: clock(u), energy: energy(u) / FIRST.energy }) };

export default {
  works, sides,
  look: { field: ['#aeb7bd', '#cdd3d5'], zoom: 0.88, up: 1.5, tilt: 0.12, turn: 0.1, show: 0.4 },
  /* the copies lie as they do in the question's own picture, and the slower one came out, the darker it is. It is late or it is not, as the engine says: that it turns red and stands out takes it a moment */
  hand: h => {
    const g = h.group(), s = 2.56, { copies, across } = at(1), n = copies.length, mid = (across - 1) / 2, first = Math.min(...copies.map(k => k.time)), last = Math.max(...copies.map(k => k.time)), own = copies.map(k => h.blend('#8b939d', INK, ss(first, mix(first, last, 0.75), k.time))); let red = null; g.position.y = 19.4; g.scale.setScalar(0.92); g.rotation.set(-0.32, 0.25, 0);
    h.mesh(new h.T.CylinderGeometry(19.6, 19.6, 0.9, 96), h.mat(PALE, { rough: 0.35, metal: 0.35 }), g).rotation.x = Math.PI / 2;
    const m = h.many(h.box, h.mat(WHITE, { rough: 0.4 }), n, g);
    return (u, t, dt) => { const { copies: now, tick } = at(clock(u)), to = now.map(k => Number(k.time > tick)); red = red && dt ? red.map((r, i) => r + clamp(to[i] - r, -dt / 0.35, dt / 0.35)) : to; now.forEach((k, i) => { const v = ss(0, 1, red[i]); m.put(i, [(k.i - mid) * s, (mid - k.j) * s, 1 + v * 0.45], [s * 0.86, s * 0.86, 1 + v * 0.9], null, h.blend(own[i], HOT, v)); }); m.done(); };
  },
  /* a lane is as long as the tick, up to the blue gate: its part works, and then it waits, pale. What works is as high as the energy it takes. The board leans, so that one sees all of them */
  chip: h => { const g = h.group(), n = ROW.length, long = 38, wide = 2.6, lean = 0.74, z = i => (i - (n - 1) / 2) * wide, b = boxes(h, g, n), w = boxes(h, g, n), gate = slab(h, g, 0, 2.6, 0, 0.7, 3.6, n * wide, BLUE); g.position.y = (n * wide / 2 + 0.6) * S(lean) + 4; g.rotation.x = lean; g.scale.setScalar(0.9); slab(h, g, 0.5, 0.4, 0, 42, 0.8, n * wide + 1.2, PALE); return u => { const { copies, tick } = pushed(clock(u)), { energy } = works.chip(u), hi = 1.8 * energy, warm = h.blend(h.ink, AMBER, ss(0.9, 2, energy)), end = tick * long - 19; let c = 0; row(copies).forEach((k, i) => { const l = k.time * long, rest = end + 19 - l; b.put(i, [l / 2 - 19, 0.8 + hi / 2, z(i)], [l, hi, 1.8], null, warm); if (rest > 0.05) w.put(c++, [end - rest / 2, 1.2, z(i)], [rest, 0.8, 1.8], null, '#a8c1f2'); }); b.done(); w.done(c); gate.position.x = end + 0.35; }; },
  ai: h => { const g = h.group(), L = [], r = rnd(7); g.scale.setScalar(0.8); g.position.z = -5; for (let x = 0; x < 9; x++) for (let z = 0; z < 4; z++) L.push([(x - 4) * 4.6, (z - 1.5) * 8.4, r()]); const b = boxes(h, g, L.length * 2), up = L.map(() => 0); return (u, t) => { L.forEach(([x, z, q], i) => { const f = ss(q - 0.02, q + 0.06, u * 0.62); b.put(i, [x, 6.5, z], [3.4, 13, 5.6], null, h.blend(h.ink, HOT, f)); b.put(L.length + i, [x, 6.5, z + 2.95], [2.2, 10, 0.3], null, h.blend('#8fb4ff', '#ffd0b0', f)); }); b.done(); }; },
  beyond: h => { const g = h.group(), n = 27, d = boxes(h, g, n), c = rods(h, g, 4 * (n - 1) + 2 * n, h.ink), hy = x => 11 + 17 * (x / 15) ** 2 * (Math.abs(x) < 15 ? 1 : 0) + (Math.abs(x) >= 15 ? 17 - (Math.abs(x) - 15) * 2.4 : 0); for (const x of [-15, 15]) for (const z of [-4.6, 4.6]) slab(h, g, x, 14.5, z, 1.7, 29, 1.7, '#8b5a4a'); return (u, t) => { const A = u * u * 0.62, w = i => { const x = (i - 13) * 1.62, k = C(x / 21 * Math.PI) ; return [x, 9 + k * A * 5 * S(t * 2.1), S(x * 0.3) * A * S(t * 2.1 + 0.6)]; }; for (let i = 0; i < n; i++) { const [x, y, a] = w(i); d.put(i, [x, y, 0], [1.5, 0.9, 9], [a, 0, 0], h.blend(PALE, HOT, Math.abs(a) * 1.3)); } d.done(); let k = 0; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const [x, y, a] = w(i), z = s * 4.5 * C(a), yy = y - s * 4.5 * S(a) * 1; if (i) { const [x0] = w(i - 1); c.rod(k++, [x0, hy(x0), s * 4.6], [x, hy(x), s * 4.6], 0.42); } c.rod(k++, [x, yy, z], [x, Math.max(yy, hy(x)), s * 4.6], 0.16); } c.done(k); }; }
};
