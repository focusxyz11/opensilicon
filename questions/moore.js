/* Fifty years of chips, a dot each, and the years nobody has made. Past the last chip the line is the visitor's own;
   no engine judges it. */
import { CHIPS_BY_YEAR as BY } from '../engines/data/chips.js';
import { big } from '../kit/say.js';

const END = 2021.9, LAST = Math.max(...BY.transistors.map(e => e[1])), most = y => Math.max(1, ...BY.transistors.filter(e => e[0] <= y + 0.05).map(e => e[1]));
export default {
  engine: null, start: [0.58, 0.5], two: true, better: null,
  input: (u, v) => ({ year: 1972 + 68 * u, line: v }),
  run({ year, line }) { const every = line < 0.04 ? Infinity : 1 / line, ahead = year > END, count = ahead ? LAST * 2 ** ((year - END) / every) : most(year), span = Math.min(10, year - 1971.9), was = most(year - span); return { ahead, every: ahead ? every : span < 3 ? null : span / Math.log2(count / was), count, drawn: every, passes: year > 2039 }; },
  read(o, say, i) { const n = o.every === null ? say('labels.early') : Number.isFinite(o.every) && o.every < 60 ? say('labels.every', { n: o.every.toFixed(1) }) : say('labels.never'); return { reads: [[big(o.count), 'count', false, { y: String(Math.floor(i.year)) }], [n, 'doubles']], score: null, said: n }; },
  draw(g, o, say, i) {
    const { P, B, lab } = g, X = y => B.x + B.w * (y - 1970) / 71, Y = v => B.y + B.h - 22 - (B.h - 26) * (Math.log10(v) - 3) / 13;
    g.box(X(END), B.y, X(2041) - X(END), B.h - 22, P.ink, 0.06); lab((X(END) + X(2041)) / 2, B.y + 8, say('labels.future'), 'c');
    for (const e of [6, 9, 12, 15]) g.line([[B.x, Y(10 ** e)], [B.x + B.w, Y(10 ** e)]], P.faint);
    [[6, 'million'], [9, 'billion'], [12, 'trillion']].forEach(([e]) => lab(B.x, Y(10 ** e) - 18, big(10 ** e)));
    for (const [y, v] of BY.clock) g.ring(X(y), Y(v), 2.6, P.quiet, 1.1);
    for (const [y, v] of BY.transistors) g.dot(X(y), Y(v), 3.2, P.ink);
    for (const y of [1980, 2000, 2020, 2040]) lab(X(y), B.y + B.h - 14, String(y), y === 2040 ? 'r' : 'c');
    lab(X(1988), Y(1.2e9), say('labels.clock'), 'c'); lab(X(1999), Y(3e5), say('labels.transistors'), 'l', true);
    const to = Math.min(2041, 2041); g.line([[X(END), Y(LAST)], [X(to), Math.max(B.y, Y(LAST * 2 ** ((to - END) / o.drawn)))]], P.warm, 2.6, [7, 5]);
    g.line([[X(i.year), B.y], [X(i.year), B.y + B.h - 22]], P.accent, 1.2); g.knob(X(i.year), Math.max(B.y + 4, Y(o.count)));
  }
};
