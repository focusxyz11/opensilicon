/* A world that goes round, ever faster, and an arrow that points at where it was; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine, defaults } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import turning from '../engines/turning.js';
import twice, { HIDDEN, ONE, OTHER } from '../engines/twice.js';
import { word } from '../words/index.js';
import { TAU, clamp, mix, ss, S, C, PALE, WHITE, AMBER, BLUE, HOT, CU, GLOW, slab, orb, rods, boxes, balls, sign, hang } from './tools.js';

/* the hand turns the world from very slowly to thirty times that, and a lesson lasts as long as ever. In the chip it lets one number come, tick by tick; far from chips it goes through the tries of a hand */
const ARC = 36, PALER = '#5a678f', STEPS = 20, SLOWEST = 0.04, FASTEST = 1.2, pace = u => mix(SLOWEST, FASTEST, u * u);   // steps in a second of the picture; turns in a hundred steps
const learned = u => runEngine(turning, { pace: pace(u) }).values, FIRST = learned(0).behind;
export const TICKS = figure('shared-memory-measured', 'near').value, ticks = u => Math.round(TICKS * clamp(u));   // a number from the near half of the memory that all cores share, in the time of a sum each
/* pushed one way, then the other, then no more. At first most happens, and so it does once it is let go: there the hand goes slowly */
export const STOPS = 0.64; const TURNS = 0.48, triesAt = u => (u < TURNS ? ONE * (u / TURNS) ** 2 : u < STOPS ? ONE + OTHER * (u - TURNS) / (STOPS - TURNS) : ONE + OTHER + HIDDEN * ((u - STOPS) / (1 - STOPS)) ** 2.4), remembered = u => runEngine(twice, { tries: triesAt(clamp(u)) }).values;
const works = {
  hand: u => ({ pace: pace(u) / SLOWEST, behind: learned(u).behind / FIRST }),
  chip: u => ({ ticks: Math.max(1, ticks(u)) }),
  beyond: u => { const { push, back } = remembered(u); return { off: Math.round(Math.abs(push - back) * 100) / 100 }; }
};

export default {
  works,
  look: { field: ['#16244a', '#2c3f70'], dark: true, night: true, zoom: 0.84, up: 3, tilt: 0.12, turn: 0.2, key: 2.6, rim: ['#9db8ff', 2.4], show: 0.45 },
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
  /* one number goes the long way from the memory to the adder. For every tick that it is under way lies a cube there: a sum that the adder could have done */
  chip: h => {
    const g = h.group(), W = k => word(`cards.time.${k}`), way = [[15.6, -3], [15.6, 6], [7, 6], [7, -3], [-1, -3], [-1, 6], [-5.4, 6]].map(([x, z]) => [x, 2.1, z]), long = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[2] - way[i][2])), all = long.reduce((a, b) => a + b, 0), WIDE = 5, one = 2.1, X = -12, Z = 0, names = ['sums', 'number'].map(k => sign(h, g, W(k), [0, 0, 0], 2.9));
    g.position.set(0, 4.6, -4); g.scale.setScalar(0.9);
    slab(h, g, 0, 0.8, 0, 40, 1.6, 20, h.ink); const lane = rods(h, g, long.length, CU), gone = h.many(h.cyl, h.mat(BLUE, { glow: BLUE, rough: 0.5 }), long.length, g), store = boxes(h, g, 24, { rough: 0.5 }), sums = boxes(h, g, TICKS, { rough: 0.55 }), one_ = slab(h, g, 0, 0, 0, 3, 3, 3, WHITE, { glow: '#8fb0ff', rough: 0.4 });
    for (let i = 0; i < 24; i++) store.put(i, [12.4 + (i % 4) * 1.9, 2.6 + Math.floor(i / 8) * 1.9, -7.6 + Math.floor((i % 8) / 4) * 1.9], [1.7, 1.7, 1.7], null, BLUE); store.done();
    way.slice(1).forEach((p, i) => lane.rod(i, way[i], p, 0.5)); lane.done(); slab(h, g, X, 1.9, Z, WIDE * one + 2.4, 0.8, WIDE * one + 2.4, PALE);
    return u => {
      const n = ticks(u); let left = all * n / TICKS, at = way[0], c = 0; for (let i = 0; i < long.length && left > 1e-9; i++) { const k = Math.min(1, left / long[i]); at = way[i].map((v, j) => mix(v, way[i + 1][j], k)); gone.rod(c++, way[i], at, 0.8); left -= long[i] * k; } gone.done(c);
      one_.position.set(at[0], 3.4, at[2]);
      hang(names[1], [at[0] - 1.5, -1.4, 11]); hang(names[0], [X, 7.6 + Math.ceil(n / WIDE ** 2) * one, Z]);
      for (let i = 0; i < n; i++) { const q = i % (WIDE * WIDE), y = Math.floor(i / (WIDE * WIDE)); sums.put(i, [X + (q % WIDE - (WIDE - 1) / 2) * one, 2.3 + (y + 0.5) * one, Z + (Math.floor(q / WIDE) - (WIDE - 1) / 2) * one], Array(3).fill(one * 0.86), null, AMBER); } sums.done(n);
    };
  },
  ai: h => { const g = h.group(), post = slab(h, g, 0, 9, 0, 1.6, 18, 1.6, PALE), sign = h.group(g), sun = orb(h, g, 0, 0, 0, 4.2, AMBER, { glow: GLOW, rough: 0.5 }), n = 26, tr = balls(h, g, n), A = 2.6, at = v => { const a = A - v * 2.3; return [C(a) * 17, 16 + S(a) * 13, -3]; }; slab(h, sign, 6, 0, 0, 13, 4.2, 1, WHITE); const tip = h.mesh(new h.T.ConeGeometry(3.6, 5, 4).rotateZ(-Math.PI / 2), h.mat(WHITE), sign); tip.position.x = 15; sign.position.set(0, 16, 0); sign.rotation.z = A; return u => { const p = at(u); sun.position.set(...p); const k = Math.round(u * n); for (let i = 0; i < k; i++) tr.put(i, at(i / n), [0.9, 0.9, 0.9], null, AMBER); tr.done(k); }; },
  /* the raised hand is to stay over its mark, and the machine pushes it aside. The two arrows over it are what it has learned to push back, by a quick memory and by a slow one, as long as the engine says.
     Once it is let go one comes closer: the hand and its mark are nearly twice as large, and both arrows lie on one line over it, for now they pull against each other, until the quick one is gone */
  beyond: h => {
    const g = h.group(), near = h.group(g), W = k => word(`cards.time.${k}`), LONG = 21, FAR = 10, CLOSE = 1.7, HIGH = 27, arrow = (col, o) => { const a = h.group(g), rod = slab(h, a, 0, 0, 0, 1, 2.4, 1.6, col, o), tip = h.mesh(new h.T.ConeGeometry(2.7, 3, 28).rotateZ(-Math.PI / 2), h.mat(col, o), a); return (x, y, big = 1) => { const l = Math.abs(x) * LONG * big, d = Math.sign(x) || 1, k = clamp(l / 3.4); a.position.set(0, y, 0); a.visible = l > 0.05; tip.scale.setScalar(Math.max(0.01, k)); tip.rotation.y = d < 0 ? Math.PI : 0; rod.scale.x = Math.max(0.01, l - 2.6 * k); rod.position.x = d * (l - 2.6 * k) / 2; tip.position.x = d * (l - 1.5 * k); }; };
    g.position.y = 2; const pole = slab(h, g, 0, 17.5, 0, 1.2, 34, 1.2, PALER), board = slab(h, near, 0, 0.5, 2, 42, 1, 7, PALER); slab(h, near, 0, 1.1, 2, 1.2, 0.5, 7, WHITE); const miss = slab(h, near, 0, 1.1, 2, 1, 0.4, 4.8, HOT);
    const names = [['quick', 33.6], ['slow', 25.4], ['right', 17.2], ['left', 17.2], ['rest', 17.2], ['again', 17.2]].map(([k, y]) => [sign(h, g, W(k), [0, 0, 0], 2.7), y]);
    const quick = arrow(AMBER), slow = arrow(BLUE), push = arrow(HOT), hand = h.group(near), skin = h.mat('#dfe9ee', { rough: 0.6 }), cap = (x, y, r, l, lean) => { const m = h.mesh(new h.T.CapsuleGeometry(r, l, 6, 18), skin, hand); m.position.set(x, y, 0); m.rotation.z = lean; }; let was = null;
    cap(0, 2.6, 1.6, 2.4, 0); const palm = h.mesh(new h.T.SphereGeometry(1, 28, 20), skin, hand); palm.position.set(0, 5.6, 0); palm.scale.set(3, 3, 1.5); [-2.1, -0.7, 0.7, 2.1].forEach((x, i) => cap(x * 1.08, 9.2 + [0, 0.7, 0.8, 0.2][i], 0.68, 3.2, -x * 0.05)); cap(3.4, 6.6, 0.75, 2.6, -0.75);
    return (u, t, dt) => {
      const v = remembered(u), to = [v.push, v.quick, v.slow, ss(STOPS, STOPS + 0.13, u)]; was = was && dt ? was.map((x, i) => x + (to[i] - x) * (1 - Math.exp(-dt / 0.12))) : to; const [p, q, s, c] = was, big = mix(1, CLOSE, c), top = mix(34.5, HIGH + 1.2, c);
      push(p, 15.6); quick(-q, mix(32, HIGH, c), big); slow(-s, mix(23.8, HIGH, c), big); pole.position.y = top / 2; pole.scale.y = top; near.scale.setScalar(big); board.scale.x = 42 / big; hand.position.set(FAR * (p - q - s), 1, 2);
      const x = hand.position.x, idle = v.push ? 0 : clamp(1 - Math.abs(p) * 5), rests = ss(0.06, 0.1, q + s), again = ss(0.11, 0.15, q + s), there = clamp(8 * c - 4), here = clamp(4 - 8 * c), held = i => clamp(Math.abs(i ? s : q) * 12); miss.scale.x = Math.max(0.01, Math.abs(x)); miss.position.x = x / 2;
      /* each name stands on the side that its arrow leaves free, and from close over its own arrow; a memory that holds nothing is pale, and from close it is gone */
      names.forEach(([n, y], i) => (i > 1 ? hang(n, [i === 2 ? -8.5 : i === 3 ? 10 : i === 4 ? 16.5 : i > 3 ? 15 : 8.5, i > 3 ? 16 : y - 1.4, 1], [clamp(p * 3 - 1), clamp(-p * 3 - 1), idle * (1 - rests), idle * again][i - 2]) : c < 0.5 ? hang(n, [(i ? -s : -q) > 0 ? -8.5 : 8.5, y - 1.4, 1], mix(0.35, 1, held(i)) * here) : hang(n, [i ? -9.5 : 9.5, HIGH + 6.3, 1], held(i) * there)));
    };
  }
};
