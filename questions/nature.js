/* One row of cells and what one rule makes of it, row after row, straight from the engine. The rule is eight small results
   and nothing else: a hand that lies on one sees every cell it made, and turns it over. It pokes a cell as well: from
   there two worlds differ, and what differs is drawn. Beside it stand all three thousand rows as one line, dark as far as
   every row is new: the hand goes down along it, and the picture shows the rows that are there. It begins with a single cell, every second time with a row drawn
   by chance. The cells are large and few, and what repeats goes pale, so that the picture is calm to look at. */
import engine, { CELLS, LIMIT, SHOWN } from '../engines/rule.js';
import { ORDER } from '../engines/data/rule-order.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';
import { runEngine } from '../engines/contract.js';

/* the ink of every cell as it is shown: it follows the rule a little later, so that a fast hand sees one picture turn into
   the next, and never a flicker */
const LATE = 0.3, SOON = 0.12, shown = new Float32Array(CELLS * SHOWN), marked = new Float32Array(CELLS * SHOWN);   // s
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let last = 0, foot = SHOWN - 1;
const changed = rows => rows.slice(0, foot + 1).reduce((n, r) => n + r.reduce((a, b) => a + b, 0), 0);

/* both beginnings settle, and no single result turned over is enough to change that (tests/ask-physics.test.js) */
export const FIRST = [156, 228], oneAt = turn => (turn % 2 ? 0 : 1);
const H = hands('nature', { rule: FIRST[0], row: 10, off: 2, mid: CELLS >> 1, from: 0 }, (u, v, s) => { s.rule = ORDER[Math.round(255 * u)]; });
/* a page holds a part of the ring. Down the rows it is the part round its middle, unless nothing there is new any more and
   something is elsewhere: then it is there, and it stays until that is over */
export function midOf(rule, one, from, was, wide = 34) {
  const home = CELLS >> 1; if (!from) return home;
  const { fresh } = runEngine(engine, { rule, one, from }), ink = Array.from({ length: CELLS }, (_, c) => fresh.slice(0, 24).reduce((n, r) => n + r[c], 0) / 24), at = m => { let n = 0; for (let k = 0; k < wide; k++) n += ink[(m - (wide >> 1) + k + CELLS) % CELLS]; return n / wide; };
  let best = home; for (let m = 0; m < CELLS; m++) if (at(m) > at(best) + 1e-9) best = m;
  const enough = Math.min(0.15, 0.6 * at(best));
  return at(home) > enough ? home : at(was) > enough ? was : best;
}
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); return kept ?? [ORDER.indexOf(FIRST[H.s.turn % 2]) / 255]; },
  input: (u, v) => { const s = H.state(u, v), one = oneAt(s.turn); s.mid = midOf(s.rule, one, s.from, s.mid); return { rule: s.rule, row: s.row, cell: (s.mid + s.off + CELLS) % CELLS, one, from: s.from }; },
  read: (o, say, i) => ({ reads: [[whole(o.values.rows), 'rows'], [whole(changed(o.apart)), changed(o.apart) === 1 ? 'one' : 'apart']], score: i.rule, said: whole(i.rule) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab } = g, wide = B.w > 560, top = B.y + (wide ? 58 : 68), low = B.y + B.h - 4, broad = wide ? Math.min(616, B.w - 130) : B.w - 42, s = wide ? Math.round(clamp((low - top) / 18, 9, 14)) : 9, cols = Math.min(CELLS, Math.floor(broad / s)), rows = Math.min(SHOWN, Math.floor((low - top) / s)), skip = h.s.mid - (cols >> 1) + CELLS, x0 = B.x + (wide ? (B.w - cols * s) / 2 : 0);
    foot = rows - 1;
    /* what only repeats goes pale, and what is still new keeps its ink: a rule that settles down is seen to fall quiet */
    const now = performance.now(), dt = (now - last) / 1000, by = late => (dt > 1 ? 1 : 1 - Math.exp(-dt / late)), ink = by(LATE), soon = by(SOON);
    /* a hand on one of the results asks which cells it made: those, and not what the poke changed */
    const asked = h.over?.startsWith('result') ? Number(h.over.slice(6)) : -1, madeBy = (j, c) => (j ? (o.picture[j - 1][(c + CELLS - 1) % CELLS] << 2) | (o.picture[j - 1][c] << 1) | o.picture[j - 1][(c + 1) % CELLS] : -1);
    let left = 0;
    last = now;
    for (let j = 0; j < rows; j++) {
      const row = j * CELLS, tone = k => Math.round(24 * shown[row + k] * (1 - 0.7 * marked[row + k])) / 24, lit = k => Math.round(12 * marked[row + k]) / 12;
      for (let k = 0; k < cols; k++) {
        const c = (k + skip) % CELLS, to = o.picture[j][c] ? 0.1 + 0.56 * o.fresh[j][c] : 0, m = asked < 0 ? o.apart[j][c] : madeBy(j, c) !== asked ? 0 : o.picture[j][c] ? 1 : 0.25;
        shown[row + k] += (to - shown[row + k]) * ink; marked[row + k] += (m - marked[row + k]) * soon;
        left = Math.max(left, Math.abs(to - shown[row + k]), Math.abs(m - marked[row + k]));
      }
      for (const [f, colour, most] of [[tone, P.ink, 1], [lit, P.accent, 0.6]]) for (let k = 0, from = 0; k <= cols; k++) if (k === cols || f(k) !== f(from)) { if (f(from) > 0) g.box(x0 + from * s, top + j * s, (k - from) * s, s, colour, f(from) * most); from = k; }
    }
    /* where a cell is turned over */
    const px = clamp(x0 + (h.s.off + (cols >> 1) + 0.5) * s, x0, x0 + cols * s), py = top + (Math.min(i.row, rows - 1) + 0.5) * s;
    h.hold('poke', { at: [px, py], on: [x0, top, cols * s, rows * s], jumps: true, by: [s, s], to: ([x, y], st) => { st.off = clamp(Math.floor((x - x0) / s), 0, cols - 1) - (cols >> 1); st.row = clamp(Math.floor((y - top) / s), 0, rows - 1); } });
    g.knob(px, py);
    /* all the rows, along a line: dark as far as none has come back yet, and where the picture is of them */
    const xl = x0 + cols * s + (wide ? 40 : 34), bar = xl - 14, end = top + rows * s, Y = row => top + (end - top) * row / LIMIT, ends = Y(h.ease('new', o.values.rows, 0.25));
    g.box(bar - 2.5, top, 5, end - top, P.ink, 0.13); g.box(bar - 2.5, top, 5, Math.max(2, ends - top), P.ink, 0.7);
    h.hold('from', { at: [xl, Y(i.from)], on: [xl - 22, top - 14, 44, end - top + 28], by: [0, (end - top) / 60], to: ([, y], st) => { st.from = Math.round(clamp((y - top) / (end - top), 0, 1) * LIMIT); } });
    g.knob(xl, Y(i.from)); lab(xl + (wide ? 24 : 8), end + 8, say('labels.all', { n: whole(LIMIT) }), 'r');
    /* the whole rule: eight neighbourhoods, and what each becomes; a hand turns that over */
    const w = Math.min(76, B.w / 8), q = Math.min(12, (w - 7) / 3), x = B.x + (B.w - 8 * w) / 2, r = wide ? 20 : Math.min(32, w - 7), y = B.y + 18;
    for (let m = 7; m >= 0; m--) {
      const mid = x + (7.5 - m) * w, on = (o.number >> m) & 1;
      for (let k = 0; k < 3; k++) (m >> (2 - k)) & 1 ? g.box(mid + (k - 1.5) * q, B.y, q - 1.5, q - 1.5, P.quiet) : g.frame(mid + (k - 1.5) * q, B.y, q - 1.5, q - 1.5, P.quiet, 1);
      const over = h.hold(`result${m}`, { on: [mid - w / 2, B.y - 6, w, wide ? 52 : 26 + r], at: [mid, y + r / 2], press: st => { st.rule = o.number ^ (1 << m); } });
      if (over) g.box(mid - r / 2 - 4, y - 4, r + 8, r + 8, P.accent, 0.16);
      const ink_ = h.ease(`ink${m}`, on, 0.08);
      g.box(mid - r / 2, y, r, r, P.accent, ink_); g.frame(mid - r / 2, y, r, r, P.accent, 1.8);
    }
    h.way(B.x + B.w / 2, B.y - 28, say('labels.gate'), 'blocks/larger.step', 'c');
    /* not there yet: it is drawn again */
    h.ease('again', 0); if (left > 0.03) h.ease('again', 1, 1e9);
  })
};
