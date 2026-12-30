/* A thread past every pin, made shorter by blind changes, beside the one an idea lays; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import { BOARD, SLIM, onBoard } from '../engines/tries.js';
import placing, { ACROSS, DEEP, PARTS, WIRES } from '../engines/placing.js';
import { TAU, mix, ss, rnd, S, C, INK, WHITE, WOOD, AMBER, BLUE, slab, rods, boxes, balls } from './tools.js';

/* the hand pays for tries, from one to five thousand, every step so many times more. In the hand they are turns of the thread, on the chip swaps of two parts; both are kept only if they shorten */
const END = 5000, tries = u => Math.round(END ** u), thread = u => onBoard(tries(u)), put = u => runEngine(placing, { tries: tries(u) }), FIRST = thread(0).long.found;
const works = { hand: u => ({ tries: tries(u), thread: FIRST / thread(u).long.found }), chip: u => { const { first, wire } = put(u).values; return { swaps: tries(u), close: first / wire }; } };
const FAMILY = [WHITE, AMBER, '#c4643c', '#8fb0c9', '#6b5a86'];

export default {
  works,
  look: { field: ['#28503f', '#3d6b57'], dark: true, zoom: 1, up: -4, tilt: 0.3, turn: 0.25, key: 2.6, show: 0.55 },
  /* low on the pins lies the idea's thread, and high on them the one that trying found. In front both are pulled straight, on one scale */
  hand: h => {
    const g = h.group(), n = BOARD.length, high = 25, at = ([x, z]) => [(x - SLIM / 2) * high, (z - 0.5) * high - 2.5], P = BOARD.map(at), { idea, long } = thread(0), per = 37 / FIRST, front = 15.2, left = -18.5;
    slab(h, g, 0, 0.8, 0.8, 41, 1.6, 35, WOOD); const pins = rods(h, g, n, INK, { rough: 0.4, metal: 0.4 }), one = rods(h, g, n, AMBER, { rough: 0.6 }), found = rods(h, g, n, BLUE, { rough: 0.6 });
    P.forEach(([x, z], i) => pins.put(i, [x, 4.6, z], [0.6, 7, 0.6])); pins.done();
    idea.slice(1).forEach((k, j) => { const [a, b] = [P[idea[j]], P[k]]; one.rod(j, [a[0], 2, a[1]], [b[0], 2, b[1]], 0.7); }); one.rod(n - 1, [left, 2.2, front], [left + long.idea * per, 2.2, front], 1.2); one.done();
    g.rotation.x = 0.34; g.position.set(0, 6.6, 0); g.scale.setScalar(0.87);
    return u => { const { found: o, long } = thread(u); o.slice(1).forEach((k, j) => { const [a, b] = [P[o[j]], P[k]]; found.rod(j, [a[0], 7, a[1]], [b[0], 7, b[1]], 0.5); }); found.rod(n - 1, [left, 2.2, front - 2.2], [left + long.found * per, 2.2, front - 2.2], 1.2); found.done(); };
  },
  /* the parts lie where swapping has put them, one colour to a family, and every wire goes along and then across. When the hand moves they slide to their places */
  chip: h => {
    const g = h.group(), step = 5.6, b = boxes(h, g, PARTS), w = rods(h, g, WIRES.length * 2, BLUE), to = p => [(p % ACROSS - (ACROSS - 1) / 2) * step, (Math.floor(p / ACROSS) - (DEEP - 1) / 2) * step]; let now = null;
    slab(h, g, 0, 0.6, 0, ACROSS * step + 2, 1.2, DEEP * step + 2, INK); g.rotation.x = 0.42; g.position.set(0, 7, 0); g.scale.setScalar(0.87);
    return (u, t, dt) => {
      const goal = put(u).at.map(to), k = dt ? 1 - Math.exp(-dt / 0.13) : 1; now = now ? now.map(([x, z], i) => [mix(x, goal[i][0], k), mix(z, goal[i][1], k)]) : goal;
      now.forEach(([x, z], i) => b.put(i, [x, 2.1, z], [3.9, 1.8, 3.9], null, FAMILY[Math.floor(i / (PARTS / FAMILY.length))])); b.done();
      WIRES.forEach(([p, q], i) => { const a = now[p], c = now[q], s = (i % 5 - 2) * 0.55, z = a[1] + s, x = c[0] + s; w.rod(2 * i, [a[0] + s, 3.9, z], [x, 3.9, z], 0.34); w.rod(2 * i + 1, [x, 3.9, z], [x, 3.9, c[1] + s], 0.34); }); w.done();
    };
  },
  /* every move leads to more moves; at last one line of them stands out, down to the king */
  ai: h => {
    const g = h.group(), b = boxes(h, g, 64), N = [{ at: [0, 9.6, 0], a: 0, wide: TAU, d: 0 }], r = rnd(14), best = new Set();
    slab(h, g, 0, 0.6, 0, 27, 1.2, 27, h.ink); for (let i = 0; i < 64; i++) b.put(i, [(i % 8 - 3.5) * 3.1, 1.5, (Math.floor(i / 8) - 3.5) * 3.1], [3, 0.8, 3], null, (i + Math.floor(i / 8)) % 2 ? '#5a4636' : '#efe2c4'); b.done();
    const king = h.mesh(new h.T.LatheGeometry([[0, 0], [1.9, 0], [1.5, 1], [0.8, 2], [0.7, 5], [1.5, 5.8], [1.1, 7], [0, 7.4]].map(p => new h.T.Vector2(...p)), 24), h.mat(WHITE, { rough: 0.4 }), g); king.position.set(0, 1.9, 0);
    for (let d = 1, from = 0; d <= 4; d++) { const end = N.length; for (let k = from; k < end; k++) for (let j = 0; j < 3; j++) { const p = N[k], a = p.a + (j - 1) * p.wide / 3 + (r() - 0.5) * 0.12, far = [0, 6, 10.5, 14.5, 18][d] * (0.94 + 0.1 * r()); N.push({ at: [C(a) * far, 9.6 + [0, 5, 10.5, 16, 21][d], S(a) * far * 0.8], a, wide: p.wide / 3, d, k }); } from = end; }
    for (let i = N.length - 23; i > 0; i = N[i].k) best.add(i);
    const w = rods(h, g, N.length, BLUE), e = balls(h, g, N.length), way = rods(h, g, 4, AMBER);
    return u => { const now = u * 3.2 + 1.1, seen = ss(0.8, 1, u); let c = 0, m = 0, v = 0; N.forEach(({ at, d, k }, i) => { const f = ss(d - 0.8, d + 0.1, now); if (!i || f <= 0) return; const p = N[k].at, q = p.map((x, j) => mix(x, at[j], f)), on = best.has(i) && seen > 0; if (on) way.rod(v++, p, q, 0.4 + 0.3 * seen); else w.rod(m++, p, q, 0.5 * 0.8 ** d); e.put(c++, q, Array(3).fill((1.6 + (on ? 0.6 * seen : 0)) * 0.84 ** d), null, on ? h.blend(WHITE, AMBER, seen) : WHITE); }); w.done(m); e.done(c); way.done(v); };
  },
  /* a tank of fish. Each copy is a little different, and those that glide better leave more copies */
  beyond: h => {
    const g = h.group(), n = 20, r = rnd(31), b = balls(h, g, n * 3), P = [...Array(n)].map(() => [r(), r(), r(), r()]); slab(h, g, 0, 0.7, 0, 42, 1.4, 15, INK);
    const glass = slab(h, g, 0, 17, 0, 41, 31, 13.5, '#9fd0dc', { see: 0.16, rough: 0.2 }); glass.castShadow = glass.receiveShadow = false;
    return (u, t) => { let c = 0; const k = ss(0, 1, u); for (let i = 0; i < n; i++) { const [a, d, e, f] = P[i], x = (i % 5 - 2) * 7.7 + (Math.floor(i / 5) % 2 - 0.5) * 1.4, y = 6 + Math.floor(i / 5) * 7.2, z = (e - 0.5) * 5, L = mix(2.2 + a * 4.2, 5.4, k), H = mix(1.8 + d * 4.4, 2.1, k), tail = mix(e * 3.2, 2, k), up = mix((f - 0.5) * 1.6, 0, k), dx = S(t * 0.7 + i) * 0.4, q = h.blend(['#e8dcc4', '#c9d8c0', '#e0b48a'][i % 3], '#9fc4dd', k); b.put(c++, [x + dx, y, z], [L, H, H * 0.62], [0, 0, up], q); b.put(c++, [x + dx - L * 0.52 * C(up), y - L * 0.52 * S(up), z], [tail * 0.6, tail * 1.25, 0.5], [0, 0, up], q); b.put(c++, [x + dx + L * 0.3 * C(up), y + L * 0.3 * S(up) + H * 0.12, z + H * 0.27], [0.6, 0.6, 0.6], null, '#1f232b'); } b.done(c); };
  }
};
