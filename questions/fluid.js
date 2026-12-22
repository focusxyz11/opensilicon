/* A machine of sixty places and a line across it. Squares are the jobs it was made for, circles are new kinds. */
import engine, { COLS, ROWS, GAIN } from '../engines/fluid.js';
import { pct, whole } from '../kit/say.js';

export default {
  engine, start: [7 / 12, 0.3], two: true, steps: 12, better: 'low',
  input: (u, v) => ({ fixed: Math.round(u * COLS), fresh: 0.8 * v }),
  read: (o, say) => ({ reads: [[pct(o.values.energy, 0), 'energy'], [whole(o.values.away), 'away', o.values.away > 0], [whole(o.values.idle), 'idle']], score: o.values.energy, said: pct(o.values.energy, 0) }),
  draw(g, o, say, i) {
    const { P, B, lab } = g, side = Math.min(170, B.w * 0.22), x0 = B.x + (B.w - (B.w - side)) / 1, w = B.w - side, y0 = B.y + 24, h = B.h - 30, pw = w / COLS, ph = h / ROWS, m = Math.min(pw, ph), q = m * 0.19, line = x0 + w * o.places / (COLS * ROWS);
    g.box(x0, y0, line - x0, h, P.ink, 0.08);
    const job = (x, y, known, tone, a = 1) => (known ? g.frame(x - q, y - q, 2 * q, 2 * q, tone, 1.8, a) : g.ring(x, y, q * 1.12, tone, 1.8, a));
    for (let n = 0; n < COLS * ROWS; n++) {
      const x = x0 + (Math.floor(n / ROWS) + 0.5) * pw, y = y0 + (n % ROWS + 0.5) * ph, fixed = n < o.places, k = n - o.places, done = fixed ? n < o.fixedDone : k < o.fluidDone;
      if (done) g.dot(x, y, m * 0.45 / (fixed ? Math.sqrt(GAIN) : 1), P.warm, fixed ? 1 : 0.5);
      if (fixed) job(x, y, true, P.ink, done ? 1 : 0.22); else if (done) job(x, y, k < o.knownInFluid, P.ink); else g.dot(x, y, 2, P.quiet, 0.5);
    }
    const across = Math.max(1, Math.floor(side * 0.72 / (3 * q)));
    for (let n = 0; n < o.values.away; n++) job(B.x + 10 + (n % across) * 3 * q, y0 + 12 + Math.floor(n / across) * 3 * q, false, P.hot);
    if (o.values.away) lab(B.x, B.y - 4, say('labels.away'), 'l', false, P.hot);
    g.handle([[line, y0 - 8], [line, y0 + h + 8]]);
    if (o.places > 5) lab((x0 + line) / 2, B.y - 4, say('labels.fixed'), 'c', true); if (o.places < 55) lab((line + x0 + w) / 2, B.y - 4, say('labels.fluid'), 'c', true);
  }
};
