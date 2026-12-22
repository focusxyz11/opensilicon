/* Every dot an answer, as large as the energy it takes, against the ring of all that is spent today; and where it goes. */
import engine, { totalOf } from '../engines/rebound.js';
import { pct, times } from '../kit/say.js';

export default {
  engine, start: [0.34, 0.45], two: true, better: 'low',
  input: (u, v) => ({ cheaper: 8 ** u, appetite: 0.5 + 1.25 * v }),
  read: (o, say, i) => ({ reads: [[pct(1 / i.cheaper, 0), 'each'], [times(o.values.asked), 'asked'], [times(o.values.total), 'total', o.values.total > 1.01]], score: o.values.total, said: pct(o.values.total, 0) }),
  draw(g, o, say, i) {
    const { P, B, lab } = g, wide = B.w > 560, lw = wide ? B.w * 0.46 : B.w, lh = wide ? B.h : B.h * 0.56, R = Math.min(lw, lh) * 0.24, cx = B.x + lw / 2, cy = B.y + lh / 2, n = Math.min(1700, Math.round(40 * o.values.asked)), s = R / Math.sqrt(40) * Math.sqrt(1 / i.cheaper);
    for (let k = 0; k < n; k++) { const q = s * Math.sqrt(k + 0.5), a = k * 2.399963; g.dot(cx + q * Math.cos(a), cy + q * Math.sin(a), Math.max(0.9, s * 0.47), q > R ? P.hot : P.ink, 0.8); }
    g.ring(cx, cy, R, P.ink, 1.6, 1, [6, 5]);
    lab(cx, cy - Math.max(R, s * Math.sqrt(n)) - 28, say('labels.today'), 'c');
    const px = wide ? B.x + lw + 50 : B.x, py = wide ? B.y + 10 : B.y + lh + 20, w = B.x + B.w - px, h = B.y + B.h - py - 24, X = k => px + w * Math.log(k) / Math.log(8), Y = t => Math.max(py, Math.min(py + h, py + h * (0.5 - Math.log(t) / Math.log(64)))), up = o.values.total > 1.01;
    g.box(px, py, w, h / 2, P.hot, 0.07); g.box(px, py + h / 2, w, h / 2, P.accent, 0.08); g.line([[px, py + h / 2], [px + w, py + h / 2]], P.quiet, 1, [6, 5]);
    g.line(Array.from({ length: 41 }, (_, k) => { const m = 8 ** (k / 40); return [X(m), Y(totalOf(1 / m, i.appetite))]; }), up ? P.hot : P.ink, 2.6);
    g.knob(X(i.cheaper), Y(o.values.total));
    lab(px + 12, py + 10, say('labels.more')); lab(px + 12, py + h - 26, say('labels.less')); lab(px + w, py + h + 8, say('labels.cheaper'), 'r');
  }
};
