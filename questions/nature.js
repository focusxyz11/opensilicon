/* One row of cells and what one rule makes of it, row after row, straight from the engine. */
import engine, { CELLS, SHOWN } from '../engines/rule.js';
import { whole } from '../kit/say.js';

export default {
  engine, start: [73 / 255], steps: 255, better: null,
  input: u => ({ rule: Math.round(255 * u) }),
  read: (o, say, i) => ({ reads: [[whole(i.rule), 'rule'], [o.passes ? say('labels.never', { n: whole(o.values.rows) }) : o.values.period === 1 ? say('labels.still') : say('labels.repeats', { n: whole(o.values.period) }), 'does']], score: i.rule, said: whole(i.rule) }),
  draw(g, o) {
    const { P, B } = g, top = 34, s = Math.max(B.w / CELLS, Math.min(6, B.w / 60)), cols = Math.min(CELLS, Math.floor(B.w / s)), rows = Math.min(SHOWN, Math.floor((B.h - top) / s)), x0 = B.x + (B.w - cols * s) / 2;
    /* what only repeats goes pale, and what is still new keeps its ink: a rule that settles down is seen to fall quiet */
    const ink = (j, k) => 0.12 + 0.68 * Math.round(5 * o.fresh[j][k]) / 5;
    o.picture.slice(0, rows).forEach((row, j) => {
      let from = -1;
      for (let k = 0; k <= cols; k++) {
        if (from >= 0 && (k === cols || !row[k] || ink(j, k) !== ink(j, from))) { g.box(x0 + from * s, B.y + top + j * s, (k - from) * s, s, P.ink, ink(j, from)); from = -1; }
        if (from < 0 && k < cols && row[k]) from = k;
      }
    });
    /* the whole rule: eight neighbourhoods, and what each becomes */
    const q = 8, w = 3 * q + 14, x = B.x + (B.w - 8 * w + 14) / 2;
    for (let m = 7; m >= 0; m--) { const at = x + (7 - m) * w; for (let k = 0; k < 3; k++) (m >> (2 - k)) & 1 ? g.box(at + k * q, B.y - 8, q - 1, q - 1, P.quiet) : g.frame(at + k * q, B.y - 8, q - 1, q - 1, P.quiet, 1); (o.number >> m) & 1 ? g.box(at + q, B.y + 4, q, q, P.accent) : g.frame(at + q, B.y + 4, q, q, P.accent, 1.5); }
  }
};
