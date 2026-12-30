/* A hand that closes by itself round a stone, by one string; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import fetch from '../engines/fetch.js';
import pull, { FINGERS, HIGH, LINKS, MOST, stoneAt, THICK, WIDE } from '../engines/pull.js';
import { TAU, clamp, mix, ss, S, C, INK, WHITE, BLUE, slab, rods, boxes, sign, hang, balls } from './tools.js';
import { word } from '../words/index.js';

/* so many numbers are sent in to the chip; what it takes to fetch them from outside, and to work with them, a multiply and an add for each, both counted in adds; and how large the ball of all that is fetched may be */
const MANY = 9, LARGE = 10.6, READ = '314159265', pJ = k => figure('energy-moving-data', k).value, sent = u => mix(1, MANY, u), WORK = 1 + pJ('multiply') / pJ('add'), DEAR = runEngine(fetch, { numbers: 1 }).values.outside / WORK, spent = u => ({ fetching: sent(u) * DEAR * WORK, working: sent(u) * WORK });
/* the hand pulls the string */
const at = u => runEngine(pull, { pull: MOST * u }), works = { hand: u => ({ carries: at(u).values.carries }), chip: () => ({ fetch: DEAR }) }, SKIN = '#cfe3e2', TIP = '#f0b48c', STONE = '#8d8172';
const stoneOf = (h, g, size, col = STONE) => { const geo = new h.T.IcosahedronGeometry(1, 5), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new h.T.Vector3().fromBufferAttribute(p, i).normalize(), k = stoneAt(v.x, v.y, v.z) * size; p.setXYZ(i, v.x * k * WIDE, v.y * k * HIGH, v.z * k); } geo.computeVertexNormals(); return h.mesh(geo, h.mat(col, { rough: 0.9 }), g); };
/* a ball that glows from within, as large as it is made: yellow where one looks into it, red at its edge, with its light on the air round it and on the ground */
const ember = (h, g) => {
  const e = h.group(g), shine = (geo, at) => { const p = geo.attributes.position, col = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const [c, see] = at(p.getX(i), p.getY(i), p.getZ(i)); c.toArray(col, i * 4); col[i * 4 + 3] = see; } geo.setAttribute('color', new h.T.BufferAttribute(col, 4)); return geo; };
  const ball = new h.T.Mesh(shine(new h.T.SphereGeometry(1, 64, 48), (x, y, z) => { const k = z * 0.98 + y * 0.2; return [k < 0.62 ? h.blend('#cf3a10', '#f0762a', ss(0, 0.62, k)) : h.blend('#f0762a', '#ffc766', ss(0.62, 1, k)), 1]; }), new h.T.MeshBasicMaterial({ vertexColors: true })); ball.position.y = 1;
  const light = (r, most) => new h.T.Mesh(shine(new h.T.RingGeometry(0, r, 64, 16), (x, y) => [h.blend('#ff9a3c', '#ff9a3c', 0), most * (1 - Math.hypot(x, y) / r) ** 2]), new h.T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
  const air = light(2, 1), floor = light(2.2, 0.8); air.position.set(0, 1, -0.6); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02; e.add(floor, air, ball); return e;
};

export default {
  works,
  look: { field: ['#e2a68c', '#efc8b4'], zoom: 1.12, tilt: 0.12, turn: 0.2, show: 0.85 },
  /* every joint is bent as the engine says, and the stone hangs from the hand as soon as it carries its weight. What is pulled out of the hand is the string, by as much as the joints took in, and it goes through every blue joint */
  hand: h => {
    const g = h.group(), size = 8.2, mid = 8.6, stone = stoneOf(h, g, size), n = 9, palm = h.group(g), f = balls(h, palm, FINGERS * LINKS * n, { rough: 0.55 }), pins = h.many(h.cyl, h.mat(BLUE), FINGERS * LINKS, palm), string = rods(h, palm, 1, BLUE), ring = h.mesh(new h.T.TorusGeometry(1.5, 0.42, 12, 32), h.mat(BLUE), palm);
    h.mesh(new h.T.CylinderGeometry(6.2, 8, 3.6, 48), h.mat(WHITE, { rough: 0.55 }), palm).position.y = size * 1.36 + 1.6;
    return u => {
      const { values, fingers } = at(u), lift = 5 * ss(1, 1.5, values.carries), taken = fingers.reduce((s, { bent }) => s + bent.reduce((a, b) => a + b, 0), 0) / fingers.length; palm.position.y = mid + lift; stone.position.y = mid + lift; let c = 0, d = 0;
      for (const { points, a } of fingers) for (let l = 0; l < LINKS; l++) {
        const [p, q] = [points[l], points[l + 1]], on = t => [C(a) * mix(p[0], q[0], t) * size, mix(p[1], q[1], t) * size, S(a) * mix(p[0], q[0], t) * size]; for (let i = 0; i < n; i++) { const w = 2 * THICK * size * (1 - 0.12 * l); f.put(c++, on((i + 0.5) / n), [w, w, w], null, l === LINKS - 1 && i > n - 4 ? TIP : SKIN); }
        const [x, y, z] = on(0), w = THICK * size + 0.15; pins.rod(d++, [x - S(a) * w, y, z + C(a) * w], [x + S(a) * w, y, z - C(a) * w], 1.1);
      }
      f.done(); pins.done(); const top = size * 1.36 + 3.4, end = top + 1.6 + 1.7 * taken; string.rod(0, [0, top, 0], [0, end, 0], 0.5); string.done(); ring.position.y = end + 1.5;
    };
  },
  /* the same stone, out of reach of a chip under glass. What stands between them is what it takes to bring its numbers in; what it takes to work with them lies on the chip. Each ball holds as much as its energy */
  chip: h => {
    const g = h.group(), at = 14.6, glass = h.mesh(new h.T.SphereGeometry(7.4, 40, 24, 0, TAU, 0, Math.PI / 2), h.mat('#e6f3f4', { see: 0.24, rough: 0.1 }), g), c = h.group(g), legs = boxes(h, c, 20, { rough: 0.3, metal: 0.7 }), b = boxes(h, g, MANY), digits = [...READ].map(d => sign(h, g, d, [0, 0, 0], 2.5, INK)), [far, near] = [0, 1].map(() => ember(h, g)), up = [], says = ['fetch', 'work'].map(k => sign(h, g, word(`cards.body.${k}`), [0, 0, 0], 2.7, INK));
    g.rotation.y = 0.42; glass.position.set(at, 1.2, 0); h.mesh(new h.T.CylinderGeometry(7.9, 7.9, 1.2, 64), h.mat(h.ink), g).position.set(at, 0.6, 0); const stone = stoneOf(h, g, 3.9); stone.position.set(-17.6, 3.5, 0); stone.rotation.set(0.5, 0.4, 2.2);
    c.position.set(at, 3, 0); c.rotation.y = 0.3; c.scale.setScalar(0.5); slab(h, c, 0, 0, 0, 13, 1.6, 13, '#59636f'); slab(h, c, 0, 1.4, 0, 7, 1.4, 7, BLUE);
    for (let i = 0; i < 20; i++) { const s = Math.floor(i / 5), k = (i % 5 - 2) * 2.4; legs.put(i, s === 0 ? [k, -1.8, 7] : s === 1 ? [k, -1.8, -7] : s === 2 ? [7, -1.8, k] : [-7, -1.8, k], [0.8, 4, 0.8], null, '#d5cfbf'); } legs.done();
    return (u, t, dt) => {
      const { fetching, working } = spent(u), [R, r] = [fetching, working].map(e => LARGE * Math.cbrt(e / spent(1).fetching)); far.scale.setScalar(R); near.scale.setScalar(r); far.position.set(-4, 0, -4); near.position.set(at, 4.1, 0);
      hang(says[0], [-4, 2 * R + 4.4, -4]); hang(says[1], [at, 12.6, 0]);
      /* a number stands up as it comes in, and lies down as it goes: never half of one where the hand rests */
      for (let i = 0; i < MANY; i++) { const x = 4.8 - 1.95 * i, on = i < Math.round(sent(u)); up[i] = dt && up[i] !== undefined ? clamp(up[i] + (on ? 5 : -5) * dt) : Number(on); b.put(i, [x, 1.1 * up[i], 5], [1.55, 2.2 * up[i], 0.4]); hang(digits[i], [x, 1.06, 5.3], up[i]); } b.done(up.findLastIndex(v => v > 0) + 1);
    };
  },
  /* a finger and a thumb hold each end, and draw it tight */
  ai: h => {
    const g = h.group(), n = 210, b = balls(h, g, n), tips = [-1, 1].map(side => { const e = h.group(g); for (const up of [-1, 1]) { const m = h.mesh(new h.T.CapsuleGeometry(1.7, 6, 8, 20), h.mat(up > 0 ? SKIN : TIP, { rough: 0.6 }), e); m.position.set(side * 2.4, up * 2.9, 0); m.rotation.z = side * up * -1.12; } return e; }); g.position.set(-0.6, 3, 0); g.scale.setScalar(0.78);
    return u => {
      const k = ss(0, 1, u), place = v => { const a = (v - 0.5) * 2, w = clamp(1 - Math.abs(a) * 1.35), q = (v - 0.5) * TAU * 1.52, R = mix(9.5, 4.4, k), loop = ss(0, 0.3, w), x = R * (S(q) + 1.55 * S(2 * q)) * 0.62, y = R * (C(q) - 1.55 * C(2 * q)) * 0.62, z = -R * S(3 * q) * 0.55; return [mix(Math.sign(a) * (6 + (Math.abs(a) - 0.6) * mix(30, 38, k)), x, loop), 16 + mix(-1 + Math.sign(a) * 0.8, y, loop), mix(0, z, loop)]; };
      for (let i = 0; i < n; i++) b.put(i, place(i / (n - 1)), [2.5, 2.5, 2.5], null, i % 12 < 6 ? '#f3e6d2' : '#d8694a'); b.done(); tips.forEach((e, i) => e.position.set(...place(i)));
    };
  },
  beyond: h => { const g = h.group(), egg = h.mesh(new h.T.SphereGeometry(4.6, 32, 24), h.mat('#fdf3e2', { rough: 0.45 }), g), bagG = new h.T.SphereGeometry(9.5, 40, 30), P = bagG.attributes.position.array.slice(), bag = h.mesh(bagG, h.mat('#6b4a36', { rough: 0.9 }), g), arm = slab(h, g, 0, 30, 0, 6, 5, 6, h.ink); egg.scale.set(1, 1.26, 1); h.mesh(new h.T.CylinderGeometry(9, 9.6, 1.6, 48), h.mat(WHITE), g).position.y = 0.8; return u => { const down = ss(0, 0.42, u), hold = ss(0.42, 0.6, u), up = ss(0.62, 1, u) * 8.5, y = mix(23, 14.2, down) + up, p = bagG.attributes.position; egg.position.y = 7.3 + up * (hold > 0.9 ? 1 : 0); for (let i = 0; i < p.count; i++) { const x = P[i * 3], yy = P[i * 3 + 1], z = P[i * 3 + 2], r = Math.hypot(x, z), press = down * ss(3, -8, yy), out = 1 + press * 0.16 * (r > 3 ? 1 : 0.4) - hold * 0.05 * (1 + S(x * 2.3) * S(z * 2.1 + yy)), dent = press * Math.max(0, 1 - (r / 5.6) ** 2) * 6.4; p.setXYZ(i, x * out, yy * (1 - 0.1 * down) + dent, z * out); } p.needsUpdate = true; bagG.computeVertexNormals(); bag.position.y = y; arm.position.y = y + 10.6; }; }
};
