/* A machine that sorts the work of twelve years by its shape, hard where it was cast and soft where it can change; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import fluid, { asInput, idleOf, WORLDS, YEARS } from '../engines/fluid.js';
import loosen, { WORK } from '../engines/loosen.js';
import { word } from '../words/index.js';
import sides from './fluid-sides.js';
import { clamp, mix, ss, S, INK, PALE, WHITE, AMBER, BLUE, HOT, slab, orb, rods, boxes, balls, sign } from './tools.js';

/* the hand says how much of it is left open: of the machine of the question's own picture, built once, while the work drifts away from it; of a chip, by what was measured; and of a chip cast for the work of 2016 */
const lasts = open => { const { away, energy } = runEngine(fluid, { world: 0, ...asInput([0], [1 - open]) }).values; return { done: 1 - away, energy }; }, chipOf = open => runEngine(loosen, { open }).values;
const CAST = lasts(0), works = { hand: u => { const { done, energy } = lasts(u); return { done: done / CAST.done, energy: energy / CAST.energy }; }, chip: u => { const { room, power } = chipOf(u); return { room, power }; }, ai: u => ({ fits: chipOf(u).fits / chipOf(0).fits }) };

/* the work of the twelve years in pieces: a row is two years, the first at the top. Of the old kind, for which the machine was cast, or of a new one: as many new ones in each row as the
   engine says that one all cast turns away; where that is no whole number, all of them together are right */
const LANES = 8, ROWS = 6; const EACH = YEARS / ROWS, STEPS = 20 * EACH;
const NEW = (() => { const day = WORLDS[0](0), all = Array.from({ length: ROWS }, (_, y) => LANES * Array.from({ length: STEPS }, (_, n) => idleOf(WORLDS[0]((y + (n + 0.5) / STEPS) * EACH) - day, 1)).reduce((s, x) => s + x / STEPS, 0)), rows = all.map(Math.floor), short = Math.round(all.reduce((s, x) => s + x, 0)) - rows.reduce((s, x) => s + x, 0);
  all.map((x, y) => [x - rows[y], y]).sort((p, q) => q[0] - p[0]).slice(0, short).forEach(([, y]) => rows[y]++); return rows; })();

export default {
  works, sides,
  look: { field: ['#1f5f63', '#3b8285'], dark: true, zoom: 0.96, up: -13, tilt: 0.26, turn: 0.4, key: 2.2, show: 0.5 },
  /* a board that sorts by shape. The dark of it is hard, with holes for cubes, the work it was made for; a ball does not fit, lies on top and is red. The gold of it is soft, and
     whatever comes sinks in. The hand makes it soft piece by piece, from the left and from the newest work */
  hand: h => {
    const g = h.group(), board = h.group(g), s = 4.4, hole = 2.7, rim = (s - hole) / 2, H = 4, DONE = '#efe9da', n = LANES * ROWS, bars = boxes(h, board, n * 4), soft = balls(h, board, n, { rough: 0.9 }), cubes = boxes(h, board, n), round = balls(h, board, n, { rough: 0.5 });
    board.position.set(0, 11.5, 0); board.rotation.x = 0.8; slab(h, board, 0, -0.4, 0, LANES * s, 0.8, ROWS * s, '#191c22');
    return u => {
      let c = 0, a = 0, o = 0; for (let i = 0; i < LANES; i++) for (let y = 0; y < ROWS; y++) {
        const k = i * ROWS + y, free = clamp(u * n - (i * ROWS + ROWS - 1 - y)), x = (i - (LANES - 1) / 2) * s, z = (y - (ROWS - 1) / 2) * s, up = mix(H, 1.4, free), col = h.blend(INK, AMBER, free);
        for (const e of [-1, 1]) { bars.put(c++, [x + e * (hole + rim) / 2, up / 2, z], [rim, up, s], null, col); bars.put(c++, [x, up / 2, z + e * (hole + rim) / 2], [hole, up, rim], null, col); }
        soft.put(k, [x, 1.5, z], [s * 1.22 * free, 4.8 * free, s * 1.22 * free], null, AMBER);
        if (i < NEW[y]) { const no = free < 0.5; round.put(o++, [x, mix(H + 1.05, 3.55, free), z], [3.4, 3.4, 3.4], null, no ? HOT : DONE); } else cubes.put(a++, [x, mix(H - 0.55, 3.35, free), z], [2.6, 2.6, 2.6], null, DONE);
      } bars.done(); soft.done(); cubes.done(a); round.done(o);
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
  /* a hundredth of the chip, or of the work, is a block. Dark: cast, and of use. Nearly as the ground it stands before: cast, and its work has gone. Red: work that nobody does. What is open is gold, and goes where the work is.
     Under each kind stands one thing that it did, by what the makers say of their nets: one sorted what a search had found, one spoke, one looked at pictures, one read whole texts */
  ai: h => {
    const g = h.group(), s = 2.05, b = boxes(h, g, 160), GONE = '#6b9fa0', X = p => (p - (WORK.length - 1) / 2) * 8.6, at = (p, k) => [X(p) + (k % 3 - 1) * s, (Math.floor(k / 6) + 0.5) * s, (Math.floor(k / 3) % 2 - 0.5) * s]; g.rotation.y = 0.4; WORK.forEach((_, p) => sign(h, g, word(`cards.fluid.kinds.${p}`), [X(p), -0.6, 3.2], 2.8));
    return u => {
      let c = 0, gone = Math.round(100 * (chipOf(u).fits - chipOf(0).fits)), came = gone; const put = (p, k, col) => b.put(c++, at(p, k), [s * 0.93, s * 0.93, s * 0.93], null, col);
      WORK.forEach(({ then, now }, p) => { const same = Math.min(then, now), idle = then - same, off = Math.min(idle, gone); gone -= off; for (let k = 0; k < then - off; k++) put(p, k, k < same ? INK : GONE); });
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
