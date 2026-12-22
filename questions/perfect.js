/* One drawing, one wafer of copies; the same copies again as a crowd, each set down when its slowest signal arrives. */
import engine from '../engines/wafer.js';
import { times } from '../kit/say.js';

export default {
  engine, start: [0.5], better: 'high',
  input: u => ({ clock: 0.75 + 0.5 * u }),
  read: (o, say, i) => ({ reads: [[say('labels.of', { a: o.values.late, b: o.values.all }), 'late', o.values.late > 0], [times(i.clock), 'clock']], score: i.clock, said: times(i.clock) }),
  draw(g, o, say) {
    const { c, P, B, lab } = g, wide = B.w > 560, d = wide ? Math.min(B.h, B.w * 0.36) : Math.min(B.h * 0.46, B.w * 0.6), wx = wide ? B.x : B.x + (B.w - d) / 2, wy = wide ? B.y + (B.h - d) / 2 : B.y, s = d / o.across;
    g.ring(wx + d / 2, wy + d / 2, d / 2 + 3, P.faint);
    for (const k of o.copies) { const late = k.time > o.tick; g.box(wx + k.i * s + 1.2, wy + k.j * s + 1.2, s - 2.4, s - 2.4, late ? P.hot : P.ink, late ? 1 : 0.14 + 0.62 * Math.max(0, Math.min(1, (k.time / o.tick - 0.62) / 0.38))); }
    const x0 = wide ? wx + d + 56 : B.x + 8, w = B.x + B.w - x0 - 8, top = wide ? B.y + 30 : wy + d + 40, base = B.y + B.h - 26, lo = 0.72, hi = 1.36, bin = 0.0125, X = v => x0 + w * (v - lo) / (hi - lo), q = Math.min(w * bin / (hi - lo) - 1, (base - top) / 22 - 1), n = {};
    for (const k of o.copies) { const b = Math.floor((k.time - lo) / bin), m = n[b] = (n[b] ?? 0) + 1, late = k.time > o.tick; g.box(X(lo + b * bin), base - m * (q + 1), q, q, late ? P.hot : P.ink, late ? 1 : 0.62); }
    g.line([[x0, base + 1], [x0 + w, base + 1]], P.faint);
    g.box(X(o.tick), top - 6, x0 + w - X(o.tick), base - top + 6, P.hot, 0.07);
    g.handle([[X(o.tick), top - 8], [X(o.tick), base + 6]]);
    lab(X(o.tick), top - 26, say('labels.tick'), 'c', true);
    lab(x0, base + 10, say('labels.early')); lab(x0 + w, base + 10, say('labels.late'), 'r');
    if (wide) lab(wx + d / 2, wy - 24, say('labels.wafer'), 'c');
  }
};
