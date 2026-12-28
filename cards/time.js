/* Rings that turn at speeds of their own, the outer one ever faster, and the one within it carries what was learned of it; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine, defaults } from '../engines/contract.js';
import today, { FITS, todayAt } from '../engines/today.js';
import turning from '../engines/turning.js';
import { TAU, mix, S, C, INK, PALE, WHITE, WOOD, AMBER, BLUE, CU, GLOW, slab, orb, rods, balls } from './tools.js';

/* the hand turns the world from very slowly to thirty times that, and a lesson lasts as long as ever; and it makes the sums of today's machine up to six times as quick, and nothing else in it.
   The machine writes for as many as it can: there its sums take longest, so quicker ones help it most */
const STEPS = 20, SLOWEST = 0.04, FASTEST = 1.2, pace = u => mix(SLOWEST, FASTEST, u * u), quick = u => 1 + 5 * u;   // steps in a second of the picture; turns in a hundred steps
const learned = u => runEngine(turning, { pace: pace(u) }).values, FIRST = learned(0).behind;
const full = { ...defaults(today), answers: FITS }, wordsWith = by => { const { n, part } = todayAt(full, 1, { sums: 1 / by }); return n / Object.values(part).reduce((a, b) => a + b, 0); }, WORDS = wordsWith(1);
const works = {
  hand: u => ({ pace: pace(u) / SLOWEST, behind: learned(u).behind / FIRST }),
  chip: u => ({ sums: quick(u), words: wordsWith(quick(u)) / WORDS })
};

export default {
  works,
  look: { field: ['#16244a', '#2c3f70'], dark: true, night: true, zoom: 0.84, up: 3, tilt: 0.12, turn: 0.2, key: 2.6, rim: ['#9db8ff', 2.4], show: 0.5 },
  /* the two outer rings lie in one plane, so that one sees how far behind the world the lesson is; and what of the lesson is lost has gone from its colour */
  hand: h => {
    const g = h.group(), rings = [[5, 1.5, INK], [8.6, 1.3, '#6c717b'], [12.4, 1.2, CU], [16.4, 1.15, WOOD], [20.4, 1.3, BLUE]].map(([R, w, c], i) => { const e = h.group(g); h.mesh(new h.T.TorusGeometry(R, w * 0.62, 14, 90), h.mat(c, { rough: 0.45, metal: i === 2 ? 0.5 : 0.1 }), e); const b = h.mesh(new h.T.SphereGeometry(w * 1.5, 20, 16), h.mat(c, { rough: 0.4 }), e); b.position.x = R; return { e, b }; }); let a = 0, late = null; g.position.y = 23.3; g.scale.setScalar(0.95);
    h.mesh(new h.T.CylinderGeometry(0.45, 0.9, 24, 16), h.mat(INK), g).position.y = -12.5; h.mesh(new h.T.CylinderGeometry(6, 6.8, 1.4, 40), h.mat(INK), g).position.y = -23.8; h.mesh(new h.T.SphereGeometry(2.5, 28, 20), h.mat(AMBER, { rough: 0.45 }), g);
    return (u, t, dt) => {
      const { behind, left } = learned(u), to = behind * TAU / 360, on = Math.min(0.1, dt) * STEPS * pace(u) / 100 * TAU; a += on;
      late = late === null || !dt ? to : to > late ? Math.min(to, late + on) : Math.max(to, late - Math.min(0.1, dt) * 1.2);   // a lesson never turns back: while the world hurries off, it waits
      rings[3].b.material.color.copy(h.blend(WOOD, BLUE, left));
      rings.forEach(({ e }, i) => { if (i < 3) e.rotation.set(0.5 + i * 0.17, 0.35 * i, t * [2.6, 1.1, 0.45][i], 'YXZ'); else e.rotation.set(-1.1 + 0.07 * S(t * 0.13), 0.62 + 0.22 * S(t * 0.09), (i === 4 ? a : a - late), 'YXZ'); });
    };
  },
  /* one swings for a sum, one for a fetch, one for a new chip; only the first gets quicker */
  chip: h => { const g = h.group(), top = 33, L = [5, 12, 25], at = [0, 0, 0], bob = [AMBER, WOOD, BLUE].map((c, i) => orb(h, g, 0, 0, 0, [2.2, 3, 4.2][i], c, { rough: 0.4 })), w = rods(h, g, 3, PALE); slab(h, g, 0, top + 0.8, 0, 38, 1.6, 4, h.ink); for (const x of [-18, 18]) slab(h, g, x, top / 2, 0, 1.6, top, 3, h.ink); return (u, t, dt) => { L.forEach((l, i) => { at[i] += Math.min(0.1, dt) * 4 / Math.sqrt(l) * (i ? 1 : works.chip(u).sums); const x = [-11, 0, 11][i], q = 0.42 * C(at[i]), z = S(q) * l; bob[i].position.set(x, top - C(q) * l, z); w.rod(i, [x, top, 0], [x, top - C(q) * l, z], 0.4); }); w.done(); }; },
  ai: h => { const g = h.group(), post = slab(h, g, 0, 9, 0, 1.6, 18, 1.6, PALE), sign = h.group(g), sun = orb(h, g, 0, 0, 0, 4.2, AMBER, { glow: GLOW, rough: 0.5 }), n = 26, tr = balls(h, g, n), A = 2.6, at = v => { const a = A - v * 2.3; return [C(a) * 19, 16 + S(a) * 13, -3]; }; slab(h, sign, 6, 0, 0, 13, 4.2, 1, WHITE); const tip = h.mesh(new h.T.ConeGeometry(3.6, 5, 4).rotateZ(-Math.PI / 2), h.mat(WHITE), sign); tip.position.x = 15; sign.position.set(0, 16, 0); sign.rotation.z = A; return u => { const p = at(u); sun.position.set(...p); const k = Math.round(u * n); for (let i = 0; i < k; i++) tr.put(i, at(i / n), [0.9, 0.9, 0.9], null, AMBER); tr.done(k); }; },
  beyond: h => { const g = h.group(), m = 5, n = 54, b = balls(h, g, m * n), cols = [AMBER, '#f2dfb0', CU, '#9db8ff', BLUE]; let a = 0; return (u, t, dt) => { a += Math.min(0.1, dt) * mix(0.35, 1.7, u); for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * 42, f = [2.6, 1.35, 0.7, 0.34, 0.16][k]; b.put(k * n + i, [x, 5.5 + k * 7, 3 - k * 1.5 + 0], [1.6 + k * 0.2, 1.6 + k * 0.2, 1.6 + k * 0.2], null, cols[k]); const y = S(x * f * 0.75 - a * f * 2.6) * (0.9 + k * 0.62); b.put(k * n + i, [x, 5.5 + k * 7 + y, 3 - k * 1.5], [1.7, 1.7, 1.7], null, cols[k]); } b.done(); }; }
};
