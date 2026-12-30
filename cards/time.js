/* A world that goes round, ever faster, and an arrow that points at where it was; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine, defaults } from '../engines/contract.js';
import today, { FITS, todayAt } from '../engines/today.js';
import turning from '../engines/turning.js';
import { TAU, mix, ss, rnd, S, C, PALE, WHITE, WOOD, AMBER, BLUE, HOT, CU, GLOW, slab, orb, rods, balls } from './tools.js';

/* the hand turns the world from very slowly to thirty times that, and a lesson lasts as long as ever; and it makes the sums of today's machine up to six times as quick, and nothing else in it.
   The machine writes for as many as it can: there its sums take longest, so quicker ones help it most */
const ARC = 36, PALER = '#5a678f', STEPS = 20, SLOWEST = 0.04, FASTEST = 1.2, pace = u => mix(SLOWEST, FASTEST, u * u), quick = u => 1 + 5 * u;   // steps in a second of the picture; turns in a hundred steps
const learned = u => runEngine(turning, { pace: pace(u) }).values, FIRST = learned(0).behind;
const full = { ...defaults(today), answers: FITS }, wordsWith = by => { const { n, part } = todayAt(full, 1, { sums: 1 / by }); return n / Object.values(part).reduce((a, b) => a + b, 0); }, WORDS = wordsWith(1);
const works = {
  hand: u => ({ pace: pace(u) / SLOWEST, behind: learned(u).behind / FIRST }),
  chip: u => ({ sums: quick(u), words: wordsWith(quick(u)) / WORDS })
};

export default {
  works,
  look: { field: ['#16244a', '#2c3f70'], dark: true, night: true, zoom: 0.84, up: 3, tilt: 0.12, turn: 0.2, key: 2.6, rim: ['#9db8ff', 2.4], show: 0.5 },
  /* the world goes round, and the arrow in the middle is what was learned of it: it points at where the world was. What lies between the two is red, and as long as the engine says. The pale one at its
     tip is the world as it was learned, and fades as the lesson does */
  hand: h => {
    const g = h.group(), R = 16.5, START = 0.35, on = (a, r = R) => [C(a) * r, S(a) * r, 0], pole = h.mat(PALER, { rough: 0.5 }), wheel = h.group(g), arrow = h.group(wheel), way = rods(h, wheel, ARC, HOT, { glow: HOT, rough: 0.5 }); let a = 0, late = null;
    wheel.position.y = 20; wheel.rotation.x = -0.62; h.mesh(new h.T.TorusGeometry(R, 0.22, 10, 120), h.mat('#7f8fc0', { rough: 0.6 }), wheel);
    h.mesh(new h.T.CylinderGeometry(0.6, 0.9, 19, 16), pole, g).position.set(0, 9.5, -0.8); h.mesh(new h.T.CylinderGeometry(5.4, 6, 1.2, 40), pole, g).position.set(0, 0.6, -0.8); h.mesh(new h.T.SphereGeometry(1.7, 24, 18), h.mat(AMBER, { rough: 0.45 }), wheel);
    slab(h, arrow, 4.4, 0, 0, 8.8, 1.3, 1, WHITE); const tip = h.mesh(new h.T.ConeGeometry(2.1, 4, 28).rotateZ(-Math.PI / 2), h.mat(WHITE), arrow); tip.position.x = 10.6;
    const world = h.group(wheel), land = h.mat('#ffffff', { rough: 0.6 }), ball = new h.T.SphereGeometry(4.3, 72, 48), was = h.mesh(new h.T.SphereGeometry(4.1, 40, 28), h.mat('#dfe6ff', { see: 0.3 }), wheel); land.vertexColors = true;
    { const p = ball.getAttribute('position'), c = [], sea = new h.T.Color(BLUE), dry = new h.T.Color('#9ccf86'), ice = new h.T.Color('#f4f7ff'); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v / 4.3), k = S(2.6 * x + 1.1) * C(2.3 * y - 0.4) + S(3.1 * z + 1.7 * y) * 0.8 + 0.35 * S(6 * x - 5 * z + 2), t = Math.abs(y) > 0.9 ? ice : k > 0.42 ? dry : sea; c.push(t.r, t.g, t.b); } ball.setAttribute('color', new h.T.Float32BufferAttribute(c, 3)); }
    h.mesh(ball, land, world); world.rotation.set(0.5, 0, -0.4);
    return (u, t, dt) => {
      const { behind, left } = learned(u), to = behind * TAU / 360, gone = Math.min(0.1, dt) * STEPS * pace(u) / 100 * TAU; a += gone;
      late = late === null || !dt ? to : to > late ? Math.min(to, late + gone) : Math.max(to, late - Math.min(0.1, dt) * 1.2);   // a lesson never turns back: while the world hurries off, it waits
      const here = START - a, there = here + late; world.position.set(...on(here)); was.position.set(...on(there)); was.material.opacity = 0.45 * left; arrow.rotation.z = there;
      for (let i = 0; i < ARC; i++) way.rod(i, on(mix(there, here, i / ARC)), on(mix(there, here, (i + 1) / ARC)), 1.1); way.done();
    };
  },
  /* one swings for a sum, one for a fetch, one for a new chip; only the first gets quicker */
  chip: h => { const g = h.group(), top = 33, L = [5, 12, 25], at = [0, 0, 0], bob = [AMBER, WOOD, BLUE].map((c, i) => orb(h, g, 0, 0, 0, [2.2, 3, 4.2][i], c, { rough: 0.4 })), w = rods(h, g, 3, PALE); slab(h, g, 0, top + 0.8, 0, 38, 1.6, 4, h.ink); for (const x of [-18, 18]) slab(h, g, x, top / 2, 0, 1.6, top, 3, h.ink); return (u, t, dt) => { L.forEach((l, i) => { at[i] += Math.min(0.1, dt) * 4 / Math.sqrt(l) * (i ? 1 : works.chip(u).sums); const x = [-11, 0, 11][i], q = 0.42 * C(at[i]), z = S(q) * l; bob[i].position.set(x, top - C(q) * l, z); w.rod(i, [x, top, 0], [x, top - C(q) * l, z], 0.4); }); w.done(); }; },
  ai: h => { const g = h.group(), post = slab(h, g, 0, 9, 0, 1.6, 18, 1.6, PALE), sign = h.group(g), sun = orb(h, g, 0, 0, 0, 4.2, AMBER, { glow: GLOW, rough: 0.5 }), n = 26, tr = balls(h, g, n), A = 2.6, at = v => { const a = A - v * 2.3; return [C(a) * 17, 16 + S(a) * 13, -3]; }; slab(h, sign, 6, 0, 0, 13, 4.2, 1, WHITE); const tip = h.mesh(new h.T.ConeGeometry(3.6, 5, 4).rotateZ(-Math.PI / 2), h.mat(WHITE), sign); tip.position.x = 15; sign.position.set(0, 16, 0); sign.rotation.z = A; return u => { const p = at(u); sun.position.set(...p); const k = Math.round(u * n); for (let i = 0; i < k; i++) tr.put(i, at(i / n), [0.9, 0.9, 0.9], null, AMBER); tr.done(k); }; },
  /* a wing beats, a flower opens, a tree grows: the hand lets time pass, and each has gone another way in it */
  beyond: h => {
    const g = h.group(), r = rnd(12), B = [], grow = (d, p, a, b, l) => { const id = B.length; B.push({ p, a, b, l, d, late: r() }); if (d < 5) for (const s of [-1, 1]) grow(d + 1, id, a + s * (0.3 + r() * 0.25), b + (r() - 0.5) * 1.6, l * (0.72 + r() * 0.1)); }; grow(0, null, 0, 0.2, 8.4);
    const wood = rods(h, g, B.length, CU), ends = B.map((e, i) => [e, i]).filter(([e]) => e.d > 3), leaves = balls(h, g, ends.length), stem = rods(h, g, 3, '#8fbf7f'), petals = balls(h, g, 27), wings = balls(h, g, 5), F = [[6, 0, 8.5], [11, -1, 6.2], [16, 1, 9.5]]; let a = 0.6;
    return (u, t, dt) => {
      a += Math.min(0.1, dt) * mix(2, 5, u); const tall = mix(0.42, 1.02, ss(0, 1, u)), at = [], w = 1.9 * tall; B.forEach((e, i) => { const p = e.p === null ? [-9, 0, -5] : at[e.p], l = e.l * tall, q = [p[0] + S(e.a) * C(e.b * 0.7) * l, p[1] + C(e.a * 0.8) * l, p[2] + S(e.b) * Math.abs(S(e.a)) * l * 0.9]; at.push(q); wood.rod(i, p, q, w * 0.66 ** e.d); }); wood.done();
      ends.forEach(([e, i], k) => { const s = (2.2 + e.late * 1.6) * tall; leaves.put(k, at[i], [s, s, s], null, ['#8fbf7f', '#7fb07a', '#a8cf92'][k % 3]); }); leaves.done();
      F.forEach(([x, z, y], f) => { const open = 0.25 + 0.75 * ss(0.05 + f * 0.12, 0.6 + f * 0.12, u), head = [x, y, z]; stem.rod(f, [x, 0, z], head, 0.45); petals.put(f * 9 + 8, [x, y + 0.5, z], [1.9, 1.9, 1.9], null, AMBER); for (let k = 0; k < 8; k++) { const q = k / 8 * TAU, o = open * 1.2; petals.put(f * 9 + k, [x + C(q) * 2.1 * S(o), y + 0.4 + 2.1 * C(o), z + S(q) * 2.1 * S(o)], [1.5, 2.9, 0.7], [0, TAU / 4 - q, 0].map((v, j) => (j ? v : o)), ['#f7f1ff', '#e9b7c4', '#c9d4ff'][f], 'YXZ'); } }); stem.done(); petals.done();
      const X = 14, Y = 21, Z = 5, beat = 0.25 + 0.95 * (0.5 + 0.5 * C(a)); wings.put(0, [X, Y, Z], [0.8, 0.8, 4.2], null, h.ink); for (const [k, s] of [[1, -1], [2, 1]]) { wings.put(k, [X + s * 2.3 * C(beat), Y + 2.3 * S(beat), Z - 0.9], [4.8, 0.35, 4.2], [0, 0, s * beat], '#ffb35c'); wings.put(k + 2, [X + s * 1.7 * C(beat), Y + 1.7 * S(beat), Z + 1.9], [3.4, 0.35, 3], [0, 0, s * beat], '#f28a3a'); } wings.done();
    };
  }
};
