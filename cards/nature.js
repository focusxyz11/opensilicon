/* Dominoes that add two numbers; and the same sum in gates, a ball that goes round and never closes its trace, and one small rule followed on (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import topple, { DIGITS, EACH } from '../engines/topple.js';
import { follow, NANDS } from '../engines/adder.js';
import rule, { CELLS } from '../engines/rule.js';
import { TAU, clamp, mix, ss, S, C, PALE, WHITE, WOOD, AMBER, BLUE, slab, rods, boxes } from './tools.js';

/* the same two numbers for the stones and for the gates. All stones are down when four fifths of the way are pulled */
export const A = 11, B = 5;
const PLACES = DIGITS + 1, LAST = DIGITS * EACH, steps = u => mix(1, LAST, clamp(u / 0.78)), stones = u => runEngine(topple, { a: A, b: B, steps: steps(u) });
const ANSWER = stones(1).digits, TICKS = follow(A, B), tick = u => 1 + Math.round(clamp(u) * (TICKS.length - 2));
/* the rule of the question's own picture that can compute whatever a computer can, from a single cell on */
const FEW = 8, ROWS = 40, HOME = CELLS >> 1, rows = u => Math.round(mix(FEW, ROWS, u)); let kept = null;
const picture = () => (kept ??= runEngine(rule, { rule: 110, one: 1 }).picture.slice(0, ROWS)), cells = n => picture().slice(0, n).reduce((c, r) => c + r.reduce((x, v) => x + v, 0), 0);

/* a written sum: two numbers, and under them what is worked out. A digit is a rod for a 1 and a ring for a 0; one of the answer has it on its back, and is turned over once it is known */
const at = i => (i - (PLACES - 1) / 2) * -8.6, bit = (n, i) => Math.floor(n / 2 ** i) % 2;
function written(h, g) {
  const one = h.mat(WHITE), nought = h.mat('#8fa396'), ring = new h.T.TorusGeometry(1.5, 0.42, 14, 32).scale(0.75, 1.05, 1), blue = h.mat(BLUE), dark = h.mat(h.ink), pale = h.mat(PALE);
  const sign = (to, v, z, mat) => { const m = v ? h.mesh(h.cyl, mat, to) : h.mesh(ring, mat, to); if (v) m.scale.set(0.9, 3.8, 0.9); m.position.z = z; return m; };
  const plate = (x, y, z) => { const p = h.group(g); p.position.set(x, y, z); return p; };
  [[A, 31.8], [B, 25.6]].forEach(([n, y]) => { for (let i = 0; i < PLACES; i++) if (n >= 2 ** i) { const p = plate(at(i), y, -5), v = bit(n, i), m = h.mesh(h.box, v ? blue : pale, p); m.scale.set(5.6, 5.6, 1); sign(p, v, 0.7, v ? one : nought); } });
  const turns = [...Array(PLACES)].map((_, i) => { const p = plate(at(i), 5.4, 5), m = h.mesh(h.box, dark, p); m.scale.set(6, 6, 1); sign(p, ANSWER[i], -0.7, ANSWER[i] ? one : nought); return p; });
  return (i, v) => { turns[i].rotation.x = v * Math.PI; };   // v: 0, blank, to 1, its digit
}

export default {
  works: { hand: u => ({ long: stones(u).values.down }), chip: u => ({ ticks: tick(u) }), beyond: u => ({ cells: cells(rows(u)) }) },
  look: { field: ['#86a793', '#a9c2b0'], zoom: 1, up: 1, tilt: 0.3, turn: 0.3, show: 0.5 },
  /* a stone is blue once it has hit the next, as the engine says, and lies as far over as the ones before it let it: the tip of each leans on the back of the next. A digit is turned over once the fall has gone by it */
  hand: h => {
    const g = h.group(), { stones: all, shown } = stones(1), n = all.length, H = 6, thick = 0.6, gap = 8.6 / EACH, hit = Math.asin((gap - thick) / H), turn = written(h, g), m = boxes(h, g, n);
    slab(h, g, -0.4, 10.6, -0.5, 43, 1.2, 6, WOOD);
    return u => {
      const now = steps(u); let next = 0;
      for (let i = n - 1; i >= 0; i--) {
        const s = all[i], f = now < s.at ? hit * clamp(now - s.at + 1) : s.at === LAST ? mix(hit, 1.5, ss(0.78, 0.92, u)) : next + Math.asin((gap * C(next) - thick) / H); next = f;
        m.put(i, [at(s.line) - s.k * gap - 0.6 + C(f) * thick / 2 - S(f) * H / 2, 11.2 + C(f) * H / 2 + S(f) * thick / 2, -0.5], [thick, H, 3.6], [0, 0, f], s.at <= now ? BLUE : h.ink);
      }
      m.done(); shown.forEach((t, i) => turn(i, clamp(now - t + 1)));
    };
  },
  /* nine gates for each digit, all of the same kind. Blue: it says 1. Amber: it has just changed its mind. A digit is turned over when none of its nine will change any more */
  chip: h => {
    const g = h.group(), turn = written(h, g), m = boxes(h, g, PLACES * NANDS), ease = Array(PLACES).fill(null), done = ease.map((_, p) => TICKS.findLastIndex((now, k) => k && now.slice(p * NANDS, (p + 1) * NANDS).some((v, j) => v !== TICKS[k - 1][p * NANDS + j]))); slab(h, g, 0, 15.4, -1.6, 43, 11.4, 1.6, h.ink);
    return (u, t, dt) => { const k = tick(u), now = TICKS[k], was = TICKS[k - 1]; for (let i = 0; i < PLACES * NANDS; i++) { const p = Math.floor(i / NANDS), j = i % NANDS; m.put(i, [at(p) + (1 - j % 3) * -2.3, 18.4 - Math.floor(j / 3) * 3, -0.4], [1.9, 2.4, 1.4], null, now[i] !== was[i] ? AMBER : now[i] ? BLUE : PALE); } m.done(); for (let i = 0; i < PLACES; i++) { const to = Number(k >= done[i]); ease[i] = ease[i] === null || !dt ? to : ease[i] + clamp(to - ease[i], -dt / 0.3, dt / 0.3); turn(i, ease[i]); } };
  },
  /* round after round, and never the same way twice: the trace does not close, however far one goes */
  ai: h => { const g = h.group(), ROUNDS = 12, EVERY = 44, n = ROUNDS * EVERY, turn = 0.618034, r = rods(h, g, n, h.ink), b = h.mesh(h.ball, h.mat(BLUE), g), p = i => { const a = i / EVERY * TAU, w = 11.5 + 6.5 * C(a * (1 + turn)); return [w * C(a), 18 + w * S(a) * 0.95, 3 * S(a * turn)]; }; b.scale.setScalar(3.4); for (let i = 0; i < n; i++) r.rod(i, p(i), p(i + 1), 0.42); return u => { const k = Math.round(mix(0.7, ROUNDS, u) * EVERY); r.done(k); b.position.set(...p(k)); }; },
  /* row under row, each made of the one above it. The further it goes, the smaller it is drawn, so that all of it is seen */
  beyond: h => { const g = h.group(), b = boxes(h, g, ROWS * ROWS); return u => { const all = picture(), n = rows(u), s = 34 / mix(FEW, ROWS, u); let c = 0; for (let y = 0; y < n; y++) for (let x = 0; x <= y; x++) if (all[y][HOME - x]) b.put(c++, [(n / 2 - x - 0.5) * s, (n - y - 0.5) * s, 0], [s * 0.9, s * 0.9, s * 1.6], null, y === n - 1 ? BLUE : h.ink); b.done(c); }; }
};
