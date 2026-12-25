/* A line of machines, each built by the one before it, drawn as the plan of its parts: one part is the same size in all of
   them, and a part set wrong is hot. Where one is too broken to build, the rest of the line are empty frames. */
import engine, { LINE } from '../engines/line.js';
import { mulberry } from '../engines/copies.js';
import { pct, times, whole } from '../kit/say.js';

const hash = n => mulberry(n * 7919 + 13)();
/* a square cut into so many parts, uneven as a chip is: [x, y, w, h, its own number] */
const plans = new Map();
function planOf(n) {
  if (!plans.has(n)) {
    if (plans.size > 200) plans.clear();
    const out = [], cut = (x, y, w, h, m, id) => { if (m < 2) { out.push([x, y, w, h, hash(id)]); return; } const a = Math.max(1, Math.min(m - 1, Math.round(m * (0.34 + 0.32 * hash(id))))), k = a / m; if (w >= h) { cut(x, y, w * k, h, a, id * 2); cut(x + w * k, y, w * (1 - k), h, m - a, id * 2 + 1); } else { cut(x, y, w, h * k, a, id * 2); cut(x, y + h * k, w, h * (1 - k), m - a, id * 2 + 1); } };
    cut(0, 0, 1, 1, n, 1);
    plans.set(n, out);
  }
  return plans.get(n);
}
export default {
  engine, start: [0.08, 0.55], two: true, better: 'high',
  input: (u, v) => ({ checking: 0.7 * u, slip: 0.01 * 20 ** v }),
  read: (o, say, i) => ({ reads: [[times(o.values.grew), 'grew', !o.passes], [pct(i.slip), 'slip'], [pct(i.checking, 0), 'checking']], score: i.slip, said: pct(i.slip) }),
  draw(g, o, say) {
    const { P, B, lab } = g, gap = B.w > 560 ? 26 : 12, line = 48, all = [...o.made, ...o.never];
    /* the largest scale at which the line fits, on as many rows as it takes */
    const rowsAt = s => { const rows = [[]]; let x = 0; for (const m of all) { const d = s * Math.sqrt(m.parts); if (x && x + d > B.w) { rows.push([]); x = 0; } rows.at(-1).push([m, d]); x += d + gap; } return rows; };
    const high = rows => rows.reduce((h, r) => h + Math.max(...r.map(e => e[1])) + line, 0);
    let s = 34; while (s > 2 && (high(rowsAt(s)) > B.h || rowsAt(s).some(r => r[0][1] > B.w))) s *= 0.97;
    const rows = rowsAt(s); let y = B.y + (B.h - high(rows)) / 2, n = 0;
    for (const r of rows) {
      const tall = Math.max(...r.map(e => e[1])), long = r.reduce((w, e) => w + e[1], (r.length - 1) * gap); let x = B.x + (B.w - long) / 2; y += tall;
      for (const [m, d] of r) {
        n++;
        if (!('works' in m)) g.line([[x, y], [x, y - d], [x + d, y - d], [x + d, y], [x, y]], P.quiet, 1, [4, 5], 0.7);
        else for (const [a, b, w, h, k] of planOf(m.parts)) { const bad = ((k * 97.3) % 1) < m.wrong; g.box(x + a * d + 0.6, y - d + b * d + 0.6, w * d - 1.2, h * d - 1.2, bad ? P.hot : P.ink, bad ? 1 : 0.2 + 0.32 * k); }
        const says = d + gap < 46 ? null : n === 1 ? 'first' : n === LINE ? 'last' : null;
        lab(x + d / 2, y + 8, says ? say(`labels.${says}`) : whole(n), 'c', !!says && 'works' in m, 'works' in m ? null : P.quiet);
        if (m.works === false) lab(Math.max(B.x + 66, Math.min(B.x + B.w - 66, x + d / 2)), y + 27, say('labels.broken'), 'c', true, P.hot);
        x += d + gap;
      }
      y += line;
    }
  }
};
