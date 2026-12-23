/* Ten runs of parts that answer and vote; and every other choice at once: where voting helps, and where it harms. */
import engine, { wrongOf, COUNTER } from '../engines/vote.js';
import { mulberry } from '../engines/copies.js';
import { oneIn, pct, whole } from '../kit/say.js';

const N = [1, 3, 5, 7, 9], worst = v => 0.01 * 60 ** v;
export default {
  engine, start: [0.25, 0.5], two: true, steps: 4, better: 'high',
  input: (u, v) => ({ copies: N[Math.round(u * 4)], part: Math.min(0.6, worst(v)) }),
  read: (o, say, i) => ({ reads: [[oneIn(o.values.whole), 'whole', o.values.whole > i.part], [oneIn(i.part), 'part'], [whole(o.copies), 'copies']], score: i.part, said: pct(i.part) }),
  draw(g, o, say, i, u, v) {
    const { P, B, lab } = g, n = o.copies, wide = B.w > 560, lw = wide ? B.w * 0.42 : B.w, lh = wide ? B.h : B.h * 0.44, row = Math.min(30, (lh - 26) / 10), q = row * 0.6, gap = Math.min(50, lw * 0.1), x0 = B.x + Math.max(0, (lw - n * row - 2 * gap - row) / 2), xv = x0 + n * row + gap, xw = xv + gap;
    for (let k = 0; k < 10; k++) {
      const y = B.y + 26 + k * row + row / 2, r = mulberry((1000 - k) * 7919 + 17); let bad = 0;
      for (let j = 0; j < 9; j++) { const w = r() < i.part; if (j >= n) continue; if (w) bad++; g.box(x0 + j * row + (row - q) / 2, y - q / 2, q, q, w ? P.hot : P.ink, w ? 1 : 0.34); }
      const wrong = n === 1 ? bad > 0 : bad > n / 2 || r() < COUNTER;
      g.line([[x0 + n * row + 4, y], [xw - 4, y]], P.faint); if (n > 1) g.dot(xv, y, 4, P.quiet);
      g.box(xw, y - row * 0.4, row * 0.8, row * 0.8, wrong ? P.hot : P.ink);
    }
    if (wide) lab(x0 + n * row / 2, B.y - 2, say('labels.parts'), 'c'); else lab(xw - 34, B.y - 2, say('labels.parts'), 'r'); if (n > 1) lab(xw + row * 0.4, B.y - 2, say('labels.vote'), 'c', true);
    const R = 12, mx = wide ? B.x + lw + 110 : B.x + 84, my = wide ? B.y + 26 : B.y + lh + 34, mw = B.x + B.w - mx, mh = B.y + B.h - my - 26, cw = mw / 5, ch = mh / R;
    N.forEach((k, a) => { for (let b = 0; b < R; b++) { const p = worst(1 - b / (R - 1)), gain = Math.log10(wrongOf(p, k) / p), same = Math.abs(gain) < 0.01; g.box(mx + a * cw + 1.5, my + b * ch + 1.5, cw - 3, ch - 3, same ? P.quiet : gain > 0 ? P.hot : P.accent, same ? 0.13 : gain > 0 ? Math.min(0.85, 0.28 + gain * 2.5) : Math.min(0.8, 0.12 - gain * 0.2)); } lab(mx + (a + 0.5) * cw, my + mh + 6, whole(k), 'c', k === n); });
    g.frame(mx + Math.round(u * 4) * cw, my + (1 - v) * (R - 1) * ch, cw, ch, P.ink, 2.5);
    lab(mx - 12, my + 2, say('labels.bad'), 'r'); lab(mx - 12, my + mh - 16, say('labels.good'), 'r'); lab(mx + mw / 2, my - 26, say('labels.copies'), 'c');
  }
};
