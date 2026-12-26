/* One row of cells and what one rule makes of it, row after row, straight from the engine. The hand goes along the rules,
   turns over any of the eight small results that a rule is made of, and pokes a cell: from there two worlds differ, and
   what differs is drawn. Every second time it begins with a single cell. The rules that were met leave a mark on the line. */
import engine, { CELLS, SHOWN } from '../engines/rule.js';
import { ORDER } from '../engines/data/rule-order.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';

/* the ink of every cell as it is shown: it follows the rule a little later, so that a fast hand sees one picture turn into
   the next, and never a flicker */
const LATE = 0.3, SOON = 0.12, shown = new Float32Array(CELLS * SHOWN), marked = new Float32Array(CELLS * SHOWN), met = new Map();   // s
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let last = 0, foot = SHOWN - 1;
const changed = rows => rows.slice(0, foot + 1).reduce((n, r) => n + r.reduce((a, b) => a + b, 0), 0);

const H = hands('nature', { rule: 73, row: 9, cell: 100 }, (u, v, s) => { s.rule = ORDER[Math.round(255 * u)]; });
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); return kept ?? [ORDER.indexOf(H.s.turn % 2 ? 94 : 73) / 255]; },
  input: (u, v) => { const s = H.state(u, v); return { rule: s.rule, row: s.row, cell: s.cell, one: s.turn % 2 }; },
  read: (o, say, i) => ({ reads: [[whole(i.rule), 'rule'], o.passes ? [whole(o.values.rows), 'never'] : o.values.period === 1 ? ['1', 'still'] : [whole(o.values.period), 'repeats'], [whole(changed(o.apart)), changed(o.apart) === 1 ? 'one' : 'apart']], score: i.rule, said: whole(i.rule) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B } = g, top = B.y + 44, low = B.y + B.h - 2, s = Math.max(B.w / CELLS, Math.min(6, B.w / 60)), cols = Math.min(CELLS, Math.floor(B.w / s)), rows = Math.min(SHOWN, Math.floor((low - 24 - top) / s)), skip = (CELLS - cols) >> 1, x0 = B.x + (B.w - cols * s) / 2;
    foot = rows - 1;
    /* what only repeats goes pale, and what is still new keeps its ink: a rule that settles down is seen to fall quiet */
    const now = performance.now(), dt = (now - last) / 1000, by = late => (dt > 1 ? 1 : 1 - Math.exp(-dt / late)), ink = by(LATE), soon = by(SOON);
    let left = 0;
    last = now;
    for (let j = 0; j < rows; j++) {
      const row = j * CELLS + skip, tone = k => Math.round(24 * shown[row + k]) / 24, lit = k => Math.round(12 * marked[row + k]) / 12;
      for (let k = 0; k < cols; k++) {
        const c = k + skip, to = o.picture[j][c] ? 0.12 + 0.68 * o.fresh[j][c] : 0, m = o.apart[j][c];
        shown[row + k] += (to - shown[row + k]) * ink; marked[row + k] += (m - marked[row + k]) * soon;
        left = Math.max(left, Math.abs(to - shown[row + k]), Math.abs(m - marked[row + k]));
      }
      for (const [f, colour, most] of [[tone, P.ink, 1], [lit, P.accent, 0.72]]) for (let k = 0, from = 0; k <= cols; k++) if (k === cols || f(k) !== f(from)) { if (f(from) > 0) g.box(x0 + from * s, top + j * s, (k - from) * s, s, colour, f(from) * most); from = k; }
    }
    /* where a cell is turned over */
    const px = clamp(x0 + (i.cell - skip + 0.5) * s, x0, x0 + cols * s), py = top + (Math.min(i.row, rows - 1) + 0.5) * s;
    h.hold('poke', { at: [px, py], on: [x0, top, cols * s, rows * s], jumps: true, by: [s, s], to: ([x, y], st) => { st.cell = skip + clamp(Math.floor((x - x0) / s), 0, cols - 1); st.row = clamp(Math.floor((y - top) / s), 0, rows - 1); } });
    g.knob(px, py);
    /* all the rules, along a line, and a mark for each that was met: high where it never settled */
    if (!h.held || h.held !== 'rule') met.set(i.rule, o.passes);
    const X = k => B.x + B.w * k / 255, at = ORDER.indexOf(i.rule);
    g.line([[B.x, low], [B.x + B.w, low]], P.faint, 1.5);
    for (const [r, never] of met) g.line([[X(ORDER.indexOf(r)), low], [X(ORDER.indexOf(r)), low - (never ? 13 : 6)]], never ? P.accent : P.quiet, 2);
    h.hold('rule', { at: [X(at), low], on: [B.x - 14, low - 18, B.w + 28, 40], by: [B.w / 255, 0], to: ([x], st) => { st.rule = ORDER[clamp(Math.round((x - B.x) / B.w * 255), 0, 255)]; } });
    g.knob(X(h.ease('at', at, h.held === 'rule' ? 0.03 : 0.35)), low);
    /* the whole rule: eight neighbourhoods, and what each becomes; a hand turns that over */
    const w = Math.min(66, B.w / 8), q = Math.min(11, (w - 8) / 3), x = B.x + (B.w - 8 * w) / 2;
    for (let m = 7; m >= 0; m--) {
      const mid = x + (7.5 - m) * w, on = (o.number >> m) & 1, r = 15, y = B.y + 16;
      for (let k = 0; k < 3; k++) (m >> (2 - k)) & 1 ? g.box(mid + (k - 1.5) * q, B.y, q - 1.5, q - 1.5, P.quiet) : g.frame(mid + (k - 1.5) * q, B.y, q - 1.5, q - 1.5, P.quiet, 1);
      const over = h.hold(`result${m}`, { on: [mid - w / 2, B.y - 6, w, 46], at: [mid, y + r / 2], press: st => { st.rule = o.number ^ (1 << m); } });
      if (over) g.box(mid - r / 2 - 4, y - 4, r + 8, r + 8, P.accent, 0.16);
      const ink_ = h.ease(`ink${m}`, on, 0.08);
      g.box(mid - r / 2, y, r, r, P.accent, ink_); g.frame(mid - r / 2, y, r, r, P.accent, 1.8);
    }
    h.way(B.x + B.w / 2, B.y - 28, say('labels.gate'), 'blocks/larger.step', 'c');
    /* not there yet: it is drawn again */
    h.ease('again', 0); if (left > 0.03) h.ease('again', 1, 1e9);
  })
};
