/* One wire carrying bits: the line where a 1 begins, the level at each reading, and the bit that was read. */
import engine, { NOISE } from '../engines/signal.js';
import { mulberry } from '../engines/copies.js';
import { oneIn, pct } from '../kit/say.js';

const r = mulberry(21), g1 = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
const BITS = Array.from({ length: 80 }, () => (r() < 0.5 ? 1 : 0)), SHAKE = Array.from({ length: 900 }, g1);
export default {
  engine, start: [0.4], better: 'low',
  input: u => ({ swing: 0.28 + 1.22 * u }),
  read: (o, say, i) => ({ reads: [[oneIn(o.values.wrong), 'wrong', !o.passes], [pct(i.swing ** 2, 0), 'energy']], score: o.values.energy, said: pct(o.values.energy, 0) }),
  draw(g, o, say, i) {
    const { P, W, B, lab } = g, step = 54, h = B.h * 0.76, mid = B.y + h / 2, k = (h / 2 - 8) / (0.75 + 2.7 * NOISE), foot = B.y + B.h - 14;
    const shake = x => { const f = x / 7, n = Math.floor(f), a = f - n; return (SHAKE[n % 900] + (SHAKE[(n + 1) % 900] - SHAKE[n % 900]) * a) * NOISE; };
    const level = x => { const f = x / step, n = Math.floor(f), a = f - n, b = BITS[n % 80], p = BITS[(n + 79) % 80]; return (p + (b - p) * (1 - Math.exp(-a * 9)) - 0.5) * i.swing; };
    const pts = []; for (let x = 0; x <= W; x += 2) pts.push([x, mid - (level(x) + shake(x)) * k]);
    g.line([[0, mid], [W, mid]], P.quiet, 1, [5, 5]);
    g.line(pts, P.ink, 1.7);
    for (let n = 0; (n + 0.66) * step < W; n++) {
      const x = (n + 0.66) * step, v = level(x) + shake(x), read = v > 0 ? 1 : 0, bad = read !== BITS[n % 80], q = 16;
      g.dot(x, mid - v * k, 3.6, bad ? P.hot : P.accent);
      if (read) g.box(x - q / 2, foot - q / 2, q, q, bad ? P.hot : P.ink); else g.frame(x - q / 2, foot - q / 2, q, q, bad ? P.hot : P.ink, 1.5);
      if (bad) { g.ring(x, foot, q, P.hot, 2); g.ring(x, mid - v * k, 9, P.hot, 1.5); }
    }
    lab(B.x, B.y - 6, say('labels.one')); lab(B.x, B.y + h - 14, say('labels.zero')); lab(B.x + B.w, B.y - 6, say('labels.wire'), 'r'); lab(B.x + B.w, foot - 34, say('labels.bits'), 'r');
  }
};
