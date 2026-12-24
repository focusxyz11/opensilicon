/* One wire carrying bits: the line where a 1 begins, the level at each reading, and the bit that was read. The hand holds
   that line, how far apart a 0 and a 1 are kept, and how long each bit is given: the whole wire stretches with it, and
   what shakes it grows calmer. The bits are the visitor's to change. The second time a neighbour runs beside it. */
import engine, { MOST, ROUND, erfc, liftOf, noiseAt } from '../engines/signal.js';
import { mulberry } from '../engines/copies.js';
import { hands } from '../lab/hands.js';
import { oneIn, pct } from '../kit/say.js';

/* a bit is read at one of its own shakes, not between two */
const MANY = 80, SHAKES = 8, READ = 5 / 8, r = mulberry(21), g1 = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const BITS = Array.from({ length: MANY }, () => (r() < 0.5 ? 1 : 0)), SHAKE = Array.from({ length: MANY * SHAKES }, () => clamp(g1(), -2.2, 2.2)), BESIDE = Array.from({ length: MANY }, () => (r() < 0.5 ? 1 : 0));
/* few bits fit on a page. So that they tell the truth about all of them, the shakes at the readings are not left to luck: every
   sixteen of them are spread as a normal spread is, in an order
   where about as many go wrong on the page as the engine says */
const FEW = 16, order = mulberry(93), SPREAD = Array.from({ length: FEW }, (_, k) => { let a = -4, b = 4; for (let n = 0; n < 40; n++) { const m = (a + b) / 2; if (0.5 * erfc(-m / Math.SQRT2) < (k + 0.5) / FEW) a = m; else b = m; } return a; });
for (let from = 0; from < MANY; from += FEW) { const left = [...SPREAD]; for (let n = from; n < from + FEW; n++) SHAKE[(n + READ) * SHAKES] = left.splice(Math.floor(order() * left.length), 1)[0]; }
const H = hands('digital', { swing: 0.77, line: 0.08, time: 1, gap: 1.3, changed: [] }, (u, v, s) => { s.swing = 0.28 + 0.87 * u; s.time = 0.7 + 1.3 * v; });
let pulled = 0;   // which reading the hand has
export default {
  engine, two: true, better: null,
  get start() { return H.begin([0.49 / 0.87, 0.3 / 1.3]); },
  input: (u, v) => { const s = H.state(u, v); return { swing: s.swing, line: s.line, time: s.time, gap: s.turn % 2 ? s.gap : 0 }; },
  read: (o, say, i) => ({ reads: [[oneIn(o.values.wrong), 'wrong', o.values.wrong >= 1e-3], [pct(o.values.energy, 0), 'energy', o.values.energy >= MOST + ROUND], [pct(o.values.pace, 0), 'pace', o.values.pace < MOST - ROUND]], score: null, said: say('labels.gave', { energy: pct(o.values.energy, 0), pace: pct(o.values.pace, 0) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, W, B, lab } = g, wide = B.w > 560, step = (wide ? 54 : 44) * i.time, foot = B.y + B.h - 16, beside = i.gap > 0, low = foot - 60, high = low - B.y - (beside ? 34 : 30), k = high / (beside ? 2.63 : 1.84), mid = low - 0.92 * k, y = l => mid - l * k;
    const shake = x => { const f = x / step * SHAKES, n = Math.floor(f), a = f - n, m = MANY * SHAKES; return (SHAKE[n % m] + (SHAKE[(n + 1) % m] - SHAKE[n % m]) * a) * noiseAt(i.time); };
    const sent = n => BITS[n % MANY] ^ (h.s.changed.includes(n) ? 1 : 0), along = (x, bit) => { const f = x / step, n = Math.floor(f), b = bit(n), p = bit(n ? n - 1 : MANY - 1); return p + (b - p) * (1 - Math.exp(-(f - n) * 9)); };
    const lift = liftOf(i.swing, i.gap), level = x => (along(x, sent) - 0.5) * i.swing + (beside ? lift * along(x, n => BESIDE[n % MANY]) : 0) + shake(x), pts = [];
    for (let x = 0; x <= W; x += 2) pts.push([x, y(level(x))]);
    /* the two rails: where a 1 and a 0 would lie if nothing shook */
    g.box(0, B.y + 8, W, y(i.line) - B.y - 8, P.ink, 0.035);
    const rail = i.swing / 2, end = B.x + B.w - (wide ? 0 : 6);
    for (const s of [1, -1]) g.line([[0, y(s * rail)], [W, y(s * rail)]], h.over === 'swing' ? P.accent : P.quiet, 1.2, null, 0.5);
    /* and the neighbour, which lifts this one whenever it is high */
    if (beside) { const yn = y(1.3 + (i.gap - 1.3) * 0.1), a = 0.14 * k, near = []; for (let x = 0; x <= W; x += 3) near.push([x, yn - (along(x, n => BESIDE[n % MANY]) - 0.5) * a * 2]); g.line(near, P.warm, 2.2); const n = Math.floor(B.x / step) + (wide ? 3 : 1), at = [(n + 0.5) * step, yn - (along((n + 0.5) * step, n => BESIDE[n % MANY]) - 0.5) * a * 2]; h.hold('beside', { at, on: [0, yn - a - 12, W, 2 * a + 24], to: ([, q], s) => { s.gap = clamp(1.3 + ((mid - q - yn + at[1]) / k - 1.3) / 0.1, 1.3, 4); }, by: [0, k * 0.02] }); g.knob(...at); lab(end, yn - a - 20, say('labels.beside'), 'r'); }
    g.line(pts, P.ink, 1.8);
    /* what is read, bit by bit */
    const dots = [], q = wide ? 17 : 15;
    for (let n = 0; (n + READ) * step < W + 4; n++) {
      const x = (n + READ) * step, v = level(x), read = v > i.line ? 1 : 0, bad = read !== sent(n);
      dots.push([x, y(v)]);
      g.dot(x, y(v), 4.4, bad ? P.hot : P.accent);
      if (read) g.box(x - q / 2, foot - q / 2, q, q, bad ? P.hot : P.ink); else g.frame(x - q / 2, foot - q / 2, q, q, bad ? P.hot : P.ink, 1.5);
      if (bad) { g.ring(x, foot, q, P.hot, 2); g.ring(x, y(v), 9, P.hot, 1.5); }
    }
    const closest = p => dots.reduce((a, d, n) => (Math.abs(d[0] - p[0]) < Math.abs(dots[a][0] - p[0]) ? n : a), 0);
    h.hold('bit', { at: [dots[1][0], foot], on: [0, foot - 16, W, 32], press: (s, p) => { const n = closest(p); s.changed = s.changed.includes(n) ? s.changed.filter(m => m !== n) : [...s.changed, n]; } });
    /* the line, and a rail */
    const x1 = B.x + (wide ? 0 : 6);
    g.line([[0, y(i.line)], [W, y(i.line)]], P.accent, 1.8, [7, 6]); g.knob(x1, y(i.line));
    h.hold('line', { at: [x1, y(i.line)], on: [0, y(i.line) - 11, W, 22], to: ([, q], s) => { s.line = clamp((mid - q) / k, -0.5, 0.5); }, by: [0, k * 0.01] });
    g.knob(end, y(rail));
    h.hold('swing', { at: [end, y(rail)], near: p => Math.abs(p[1] - y(rail)) < 9 || Math.hypot(p[0] - end, p[1] - y(rail)) < 22, on: [end - 22, y(rail) - 22, 44, 44], to: ([, q], s) => { s.swing = clamp(2 * (mid - q) / k, 0.28, 1.15); }, by: [0, k * 0.01] });
    /* any reading can be pulled along, and all the others make room */
    let one = h.held === 'time' ? pulled : Math.min(dots.length - 1, Math.round(W * 0.5 / step));
    const at = [...(dots[one] ?? [(one + READ) * step, mid])];
    h.hold('time', { at, on: [at[0] - 18, at[1] - 18, 36, 36], near: p => { const n = closest(p), d = dots[n]; if (!n || Math.hypot(p[0] - d[0], p[1] - d[1]) > 16 || Math.hypot(p[0] - end, p[1] - y(rail)) < 18 || Math.hypot(p[0] - x1, p[1] - y(i.line)) < 18) return false; pulled = one = n; [at[0], at[1]] = d; return true; }, to: ([x], s) => { s.time = clamp(x / (one + READ) / (wide ? 54 : 44), 0.7, 2); }, by: [W / 50, 0] });
    lab(x1, B.y + 14, say('labels.one')); lab(x1, foot - 56, say('labels.zero'));
    h.way(B.x + B.w / 2, B.y - 10, say('labels.wire'), 'topwires/real.signal', 'c'); h.way(B.x + B.w / 2, foot - 36, say('labels.bits'), 'gate/larger.input', 'c');
  })
};
