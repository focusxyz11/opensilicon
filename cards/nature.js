/* Dominoes that add two numbers; and the same sum in gates, five small machines that write on a tape and may stop or not, and one small rule followed on (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import topple, { DIGITS, EACH } from '../engines/topple.js';
import { follow, NANDS } from '../engines/adder.js';
import rule, { CELLS } from '../engines/rule.js';
import tape, { LIMIT, MACHINES, tapeAt } from '../engines/tape.js';
import { figure } from '../engines/data/facts.js';
import { word } from '../words/index.js';
import { TAU, clamp, mix, ss, S, C, PALE, WHITE, WOOD, AMBER, BLUE, slab, boxes, sign, hang } from './tools.js';

/* the same two numbers for the stones and for the gates. All stones are down when four fifths of the way are pulled */
export const A = 11, B = 5;
const PLACES = DIGITS + 1, LAST = DIGITS * EACH, steps = u => mix(1, LAST, clamp(u / 0.78)), stones = u => runEngine(topple, { a: A, b: B, steps: steps(u) });
const ANSWER = stones(1).digits, TICKS = follow(A, B), tick = u => 1 + Math.round(clamp(u) * (TICKS.length - 2));
/* the rule of the question's own picture that can compute whatever a computer can, from a single cell on */
const FEW = 8, ROWS = 40, HOME = CELLS >> 1, rows = u => Math.round(mix(FEW, ROWS, u)); let kept = null;
const picture = () => (kept ??= runEngine(rule, { rule: 110, one: 1 }).picture.slice(0, ROWS)), cells = n => picture().slice(0, n).reduce((c, r) => c + r.reduce((x, v) => x + v, 0), 0);

/* the steps of the five machines: few at first, then ever more, so that the short runs can be seen too */
const steps5 = u => Math.round(LIMIT ** clamp(u / 0.97)), ran = (i, n) => runEngine(tape, { machine: i, steps: n }).values;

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
  works: { hand: u => ({ long: stones(u).values.down }), chip: u => ({ ticks: tick(u) }), ai: u => ({ long: steps5(u) }), beyond: u => ({ cells: cells(rows(u)) }) },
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
  /* five tapes, one over another. Dark is written, pale is blank. The one that writes stands over its place, blue for as long as it runs; once it has stopped it is white, and has sat down. Its name is blue and then dark, for white would be lost on this ground. At the end of the pull it is said what is known of the two that still run */
  ai: h => {
    const g = h.group(), WIDE = 27, s = 1.12, UP = 7.4, X = -6.2, low = i => 1.6 + (MACHINES - 1 - i) * UP, tiles = boxes(h, g, MACHINES * WIDE), body = boxes(h, g, MACHINES * 3, { rough: 0.45 }), sat = Array(MACHINES).fill(null), stood = Array(MACHINES).fill(null); g.rotation.y = 0.3;
    for (let i = 0; i < MACHINES; i++) slab(h, g, X, low(i) - 0.5, -0.3, WIDE * s + 1.4, 0.8, 3.4, WOOD);
    const known = [null, null, null, word('cards.nature.will', { n: figure('longest-that-stops', 'steps').value.toLocaleString('en') }), word('cards.nature.open')], name = (text, col, high = 2.3) => sign(h, g, text, [0, 0, 0], high, col), RUNS = '#173f9c';
    const says = known.map((k, i) => [name(word('cards.nature.runs'), RUNS), k ? name(k, RUNS, 2.15) : name(word('cards.nature.stopped', { n: ran(i, LIMIT).ran }), h.ink)]);
    g.traverse(o => { o.castShadow = false; });   // the shadow of one shelf would lie behind the names of another
    return (u, t, dt) => {
      const n = steps5(u);
      for (let i = 0; i < MACHINES; i++) {
        const { at, ones, stopped, low: from, high } = tapeAt(i, n), first = from - Math.floor((WIDE - (high - from + 1)) / 2), x = k => X + (k - first - (WIDE - 1) / 2) * s, y = low(i), ease = (was, to, by) => (was === null || !dt ? to : mix(was, to, 1 - Math.exp(-dt / by)));
        for (let k = 0; k < WIDE; k++) { const one = ones.has(first + k); tiles.put(i * WIDE + k, [x(first + k), y + 1, 0], [s * 0.88, 2, 0.9], null, one ? h.ink : PALE); }
        stood[i] = ease(stood[i], x(at), 0.05); sat[i] = ease(sat[i], Number(stopped), 0.12); const col = stopped ? WHITE : BLUE, up = y + 2.1 + (1 - sat[i]) * 0.7, [runs, ends] = says[i], last = stopped || n === LIMIT;
        body.put(i * 3, [stood[i], up + 1, 0.2], [2.5, 1.7, 2.6], null, col); for (const e of [-1, 1]) body.put(i * 3 + (e < 0 ? 1 : 2), [stood[i] + e * 0.95, up - 0.7, 0.2], [0.34, 2.8, 2.2], null, col);
        const place = [X + WIDE * s / 2 + 6.6, y + 1.7, 0]; hang(runs, place, last ? 0 : 1); hang(ends, place, last ? 1 : 0);
      }
      tiles.done(); body.done();
    };
  },
  /* row under row, each made of the one above it. The further it goes, the smaller it is drawn, so that all of it is seen */
  beyond: h => { const g = h.group(), b = boxes(h, g, ROWS * ROWS); return u => { const all = picture(), n = rows(u), s = 34 / mix(FEW, ROWS, u); let c = 0; for (let y = 0; y < n; y++) for (let x = 0; x <= y; x++) if (all[y][HOME - x]) b.put(c++, [(n / 2 - x - 0.5) * s, (n - y - 0.5) * s, 0], [s * 0.9, s * 0.9, s * 1.6], null, y === n - 1 ? BLUE : h.ink); b.done(c); }; }
};
