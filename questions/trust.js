/* Everything there is to try, as one square; and inside it, true to size, what a day of trying covers. */
import engine from '../engines/exhaust.js';
import { big, howLong, pct, whole } from '../kit/say.js';

export default {
  engine, start: [0.36], steps: 60, better: 'high',
  input: u => ({ bits: 4 + Math.round(60 * u) }),
  read: (o, say, i) => ({ reads: [[big(o.values.cases), 'cases'], [howLong(o.values.seconds), 'all'], [o.values.day >= 1 ? pct(1, 0) : o.values.day > 1e-4 ? pct(o.values.day, 2) : '≈ 0%', 'day', !o.passes]], score: i.bits, said: whole(i.bits) }),
  draw(g, o, say, i) {
    const { P, B, lab } = g, wide = B.w > 560, S = Math.min(B.h - 24, B.w), x = B.x + (B.w - S) / 2, y = B.y + 24, side = S * Math.sqrt(o.values.day), n = 2 ** i.bits;
    g.box(x, y, S, S, P.ink, 0.07);
    if (n <= 64) for (let k = 0; k <= n; k++) { const t = S * k / n; g.line([[x + t, y], [x + t, y + S]], P.quiet, 0.6); g.line([[x, y + t], [x + S, y + t]], P.quiet, 0.6); }
    else for (let a = 6; a < S; a += 10) for (let b = 6; b < S; b += 10) g.box(x + a, y + b, 1.3, 1.3, P.ink, 0.32);
    g.box(x, y + S - Math.max(3, side), Math.max(3, side), Math.max(3, side), P.accent, 0.85);
    if (side < 14) g.ring(x + 1.5, y + S - 1.5, 15, P.accent, 2);
    lab(B.x + B.w / 2, B.y - 4, say('labels.all'), 'c');
    if (side < S * 0.9) lab(x + Math.max(side, 18) + 10, y + S - 20, say('labels.tried'), 'l', true, P.accent);
  }
};
