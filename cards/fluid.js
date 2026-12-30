/* A machine cast in one piece, that comes loose slab by slab, and before it the work of twelve years; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import fluid, { asInput, idleOf, WORLDS, YEARS } from '../engines/fluid.js';
import loosen, { WORK } from '../engines/loosen.js';
import sides from './fluid-sides.js';
import { clamp, mix, ss, S, INK, PALE, WHITE, AMBER, BLUE, HOT, slab, orb, rods, boxes } from './tools.js';

/* the hand says how much of it is left open: of the machine of the question's own picture, built once, while the work drifts away from it; of a chip, by what was measured; and of a chip cast for the work of 2016 */
const lasts = open => { const { away, energy } = runEngine(fluid, { world: 0, ...asInput([0], [1 - open]) }).values; return { done: 1 - away, energy }; }, chipOf = open => runEngine(loosen, { open }).values;
const CAST = lasts(0), works = { hand: u => { const { done, energy } = lasts(u); return { done: done / CAST.done, energy: energy / CAST.energy }; }, chip: u => { const { room, power } = chipOf(u); return { room, power }; }, ai: u => ({ fits: chipOf(u).fits / chipOf(0).fits }) };

/* the work that is turned away, year by year, in lanes: counted on, so that all of it together is what the engine says */
const LANES = 16, STEPS = 20;
const turnedAway = open => { let sum = 0, before = 0; return Array.from({ length: YEARS }, (_, y) => { for (let n = 0; n < STEPS; n++) sum += idleOf(WORLDS[0](y + (n + 0.5) / STEPS) - WORLDS[0](0), 1 - open) / STEPS; const now = Math.round(sum * LANES), row = now - before; before = now; return row; }); };

export default {
  works, sides,
  look: { field: ['#1f5f63', '#3b8285'], dark: true, zoom: 0.96, up: -13, tilt: 0.26, turn: 0.4, key: 2.2, show: 5 / 9 },
  /* every slab is for the kinds of work in its lane; a row is a year, the first one at its foot. What is loose is gold, and bends to whatever comes; what is cast does what it was made for, and is of no use once that has gone */
  hand: h => {
    const g = h.group(), seg = 12, s = 2.2, x = i => (i - (LANES - 1) / 2) * s, m = h.many(h.box, h.mat(WHITE, { rough: 0.6 }), LANES * seg, g), jobs = boxes(h, g, LANES * YEARS); g.position.set(0, 0, -4); g.scale.setScalar(0.9);
    return (u, t) => {
      let c = 0; for (let i = 0; i < LANES; i++) { const free = clamp(u * LANES - i); for (let k = 0; k < seg; k++) { const y = (k + 0.5) * 1.5, sway = free * (k / seg) ** 1.6 * (2.2 + 1.8 * S(t * 1.1 + i * 0.55) + 0.7 * S(t * 1.9 + i * 0.9)); m.put(c++, [x(i), y, -10 + sway], [s * mix(1.01, 0.66, free), 1.53, mix(6, 2.2, free)], [free * sway * 0.04, 0, 0], h.blend(INK, AMBER, free)); } } m.done();
      c = 0; turnedAway(u).forEach((away, y) => { for (let i = 0; i < LANES; i++) { const no = i >= LANES - away; jobs.put(c++, [x(i), no ? 0.7 : 0.35, -4 + y * s], [s * 0.86, no ? 1.4 : 0.7, s * 0.86], null, no ? HOT : PALE); } }); jobs.done();
    };
  },
  /* nine pieces of work on one floor. Wired for good each is one dark block; left open it is the same work in many small gold ones: as much floor as it takes room, and as much in all as it takes power */
  chip: h => {
    const g = h.group(), side = 6, s = 1.85, plot = side * s + 1.1, high = 5, cells = Array.from({ length: side * side }, (_, i) => [i % side - 2.5, Math.floor(i / side) - 2.5]).sort((a, b) => Math.hypot(a[0] + 0.5, a[1] - 0.5) - Math.hypot(b[0] + 0.5, b[1] - 0.5)), b = boxes(h, g, 9 * side * side);
    slab(h, g, 0, 0.6, 0, 3 * plot + 0.6, 1.2, 3 * plot + 0.6, '#8fa9a8'); g.rotation.y = 0.2; g.scale.setScalar(0.92);
    return u => {
      let c = 0; for (let i = 0; i < 9; i++) { const open = clamp(u * 9 - i), { room, power } = chipOf(open), H = high * power / room, col = h.blend(INK, AMBER, ss(0, 0.15, open)); for (let k = 0; k < room - 1e-9; k++) { const w = s * 0.86 * Math.sqrt(Math.min(1, room - k)), [x, z] = cells[k]; b.put(c++, [(i % 3 - 1) * plot + x * s, 1.2 + H / 2, (Math.floor(i / 3) - 1) * plot + z * s], [w, H, w], null, col); } } b.done(c);
    };
  },
  /* a hundredth of the chip, or of the work, is a block. Dark: cast, and of use. Pale: cast, and its work has gone. Red: work that nobody does. What is open is gold, and goes where the work is */
  ai: h => {
    const g = h.group(), s = 2.05, b = boxes(h, g, 160), at = (p, k) => [(p - (WORK.length - 1) / 2) * 8.2 + (k % 3 - 1) * s, (Math.floor(k / 6) + 0.5) * s, (Math.floor(k / 3) % 2 - 0.5) * s];
    return u => {
      let c = 0, gone = Math.round(100 * (chipOf(u).fits - chipOf(0).fits)), came = gone; const put = (p, k, col) => b.put(c++, at(p, k), [s * 0.93, s * 0.93, s * 0.93], null, col);
      WORK.forEach(({ then, now }, p) => { const same = Math.min(then, now), idle = then - same, off = Math.min(idle, gone); gone -= off; for (let k = 0; k < then - off; k++) put(p, k, k < same ? INK : PALE); });
      WORK.forEach(({ then, now }, p) => { for (let k = then; k < now; k++) put(p, k, came-- > 0 ? AMBER : HOT); }); b.done(c);
    };
  },
  /* the foal has one step to take and stands on it from the start; the child has a stair, and each step is there only once it is climbed */
  beyond: h => {
    const g = h.group(), f = h.group(g), m = h.mat('#b98252', { rough: 0.8 }), cap = (r, l) => new h.T.CapsuleGeometry(r, l, 8, 20), bd = h.mesh(cap(3.2, 7).rotateZ(Math.PI / 2), m, f), nk = h.mesh(cap(1.5, 5), m, f), hd = h.mesh(cap(1.35, 3), m, f), legs = rods(h, f, 8, '#a87345'), ear = h.mesh(new h.T.ConeGeometry(0.7, 2, 8), m, f), tail = h.mesh(cap(0.5, 4), h.mat('#6f4a2f'), f);
    bd.position.y = 14; nk.position.set(6, 18.4, 0); nk.rotation.z = -0.62; hd.position.set(9.3, 20.8, 0); hd.rotation.z = -1.95; ear.position.set(7.6, 23.2, 0); tail.position.set(-7.4, 13, 0); tail.rotation.z = -0.35; f.position.set(-13, 0.9, 0); f.scale.setScalar(0.88);
    slab(h, g, -13, 0.45, 0, 17, 0.9, 9, WHITE); const n = 7, wide = 2.8, rise = 2.6, x = i => 2 + i * wide, top = i => 0.9 + i * rise, st = boxes(h, g, n), kid = h.group(g); orb(h, kid, 0, 6.8, 0, 1.75, '#f3d3b4'); h.mesh(new h.T.ConeGeometry(2.3, 5.6, 24), h.mat(BLUE), kid).position.y = 2.8; kid.scale.setScalar(0.72);
    return (u, t) => {
      [[-3.6, 1.6], [-3.6, -1.6], [3.6, 1.6], [3.6, -1.6]].forEach(([x, z], i) => { const q = S(t * 2.4 + i * 2) * 0.9; legs.rod(i * 2, [x, 12.6, z], [x + q, 6.6, z], 1.7); legs.rod(i * 2 + 1, [x + q, 6.6, z], [x + q * 0.3, 0.3, z], 1.2); }); legs.done();
      const k = u * (n - 1), i = Math.min(n - 2, Math.floor(k)), up = ss(0.4, 0.7, k - i), over = ss(0.65, 0.95, k - i); let c = 0; for (let j = 0; j < n; j++) { const H = top(j) * (j <= i ? 1 : j === i + 1 ? up : 0); if (H > 0.02) st.put(c++, [x(j), H / 2, 0], [wide - 0.1, H, 9], null, j % 2 ? PALE : WHITE); } st.done(c);
      kid.position.set(mix(x(i), x(i + 1), over), mix(top(i), top(i + 1), up), 0);
    };
  }
};
