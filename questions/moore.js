/* Fifty years of chips, a dot each, and somebody who stands among them. What came later is pale. The hand holds the year one
   stands in and the first year one looks back to; the engine draws the line through what was seen and carries it on, and it
   turns hot where it parts from the chips that came. Click the other cloud to foresee that. Past the last chip nobody can
   judge, and the line is the visitor's own to bend. */
import foresee, { FIRST, KINDS, LAST, LEAST } from '../engines/foresee.js';
import { CHIPS_BY_YEAR as BY } from '../engines/data/chips.js';
import { figure } from '../engines/data/facts.js';
import { runEngine } from '../engines/contract.js';
import { hands } from '../kit/hands.js';
import { big, whole } from '../kit/say.js';

const END = 2040, HERE = [2022.2, figure('nvidia-h100', 'transistors').value * 1e9], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), last = Math.floor(LAST);
const stand = (s, y) => { const end = y > last - 0.4, now = end ? LAST : clamp(Math.round(y), 1975, last - 1); if (!end) s.bend = null; s.now = now; };
const H = hands('moore', { now: 2005, from: 1989, which: null, bend: null }, (u, v, s) => { s.bend = null; s.from = 1989 + Math.round(20 * (v - 0.5)); stand(s, 1975 + 47 * u - (s.turn % 2 ? 2 : 0)); });
/* why it is not twenty years: the line parts from the chips, or there are none left to judge it by, or none at all: that wins nothing either */
const lost = (o, say) => { if (typeof document !== 'undefined') queueMicrotask(() => { const e = document.querySelector('.ask-verdict'), text = o.yours ? say('labels.yours') : o.parts ? say('labels.parted', { year: String(Math.floor(o.parts.year)) }) : o.at ? say('labels.ends') : o.values.seen < LEAST ? say('labels.bare', { n: whole(o.values.seen) }) : say('lost'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; }); };
/* no engine for the years that nobody has made: any line there is the visitor's own, and is said to be */
const run = i => { const o = runEngine(foresee, { now: i.now, from: i.from, which: i.which }), yours = i.now >= LAST, slope = yours && i.bend !== null ? i.bend : o.values.doubles; return { ...o, yours, slope, passes: !yours && o.passes, to: y => o.at(LAST) * 2 ** (slope * (y - LAST)) }; };
export default {
  engine: null, two: true, better: null, run,
  get start() { return H.begin([30 / 47, 0.5]); },
  input: (u, v) => { const s = H.state(u, v); return { now: s.now, from: clamp(s.from, FIRST, s.now - 3), which: s.which ?? s.turn % KINDS.length, bend: s.bend }; },
  read(o, say, i) {
    /* a number and its name are one phrase, whatever happens */
    const n = 1 / o.slope, years = whole(Math.floor(o.values.held)), seen = whole(o.values.seen); lost(o, say);
    const pace = !o.at ? [say('labels.none'), 'few'] : n > 0 && n < 60 ? [say('labels.years', { n: n.toFixed(1) }), 'doubles'] : [say('labels.never'), 'never'];
    const first = o.yours ? [big(o.to(END)), KINDS[i.which], false, { y: String(END) }] : [say(years === '1' ? 'labels.year' : 'labels.years', { n: years }), 'held', !!o.parts && !o.passes];
    return { reads: [first, pace], score: null, said: o.yours ? say('labels.yours') : say('labels.right', { years, seen }) };
  },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, foot = B.y + B.h - 26, FROM = B.w > 560 ? 1970 : 1961, SPAN = 2041 - FROM, X = y => B.x + 4 + (B.w - 4) * (y - FROM) / SPAN, Y = v => foot - (foot - B.y) * (Math.log10(v) - 3) / 13, year = x => FROM + SPAN * (x - B.x - 4) / (B.w - 4), kind = KINDS[i.which], other = KINDS[1 - i.which], wide = B.w > 560;
    /* words that a line may cross stand on a piece of the sheet */
    const word_ = (x, y, s, a = 'l', strong = false, tone = null) => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const w = c.measureText(s).width; c.restore(); g.box(a === 'c' ? x - w / 2 - 5 : x - 2, y - 3, w + (a === 'c' ? 10 : 4), 20, '#f5f2eb', 0.94); lab(x, y, s, a, strong, tone); };
    c.save(); c.beginPath(); c.rect(0, 0, g.W, foot + 2); c.clip();
    g.box(X(LAST), B.y, X(2041) - X(LAST), foot - B.y, P.ink, 0.05);
    for (const e of [6, 9, 12]) g.line([[B.x, Y(10 ** e)], [B.x + B.w, Y(10 ** e)]], P.faint, 1, null, 0.6);
    /* the years one looks at */
    g.box(X(i.from), B.y, X(i.now) - X(i.from), foot - B.y, P.accent, 0.07);
    /* every chip: seen, or not yet; and the other kind, quiet */
    const dots = (k, seen, a) => BY[k].forEach(([y, v]) => (k === 'clock' ? g.ring(X(y), Y(v), seen(y) ? 3 : 2.4, P.ink, 1.3, a(y)) : g.dot(X(y), Y(v), seen(y) ? 3.4 : 2.6, P.ink, a(y)))), inside = y => y >= i.from - 0.05 && y <= i.now + 0.05;
    dots(other, () => false, () => (h.over === 'other' ? 0.42 : 0.16));
    dots(kind, inside, y => (inside(y) ? 0.92 : y > i.now ? 0.3 : 0.38));
    if (o.at) {
      /* the line goes to its new place in its own time, for one chip more can turn it round */
      const level = h.ease(`level${kind}`, Math.log2(o.at(i.now)), 0.12), slope = h.ease(`slope${kind}`, o.values.doubles, 0.12), on = o.yours ? h.ease('bend', o.slope, 0.05) : slope, at = y => 2 ** (level + (y > i.now ? on : slope) * (y - i.now)), end = i.now + o.values.held, piece = (a, b) => [[X(a), Y(at(a))], [X(b), Y(at(b))]];
      g.line(piece(i.from, i.now), P.ink, 2.4);
      if (o.yours) g.line(piece(i.now, 2041), P.warm, 2.6, [7, 5]);
      else {
        const band = (a, b, tone) => { c.save(); c.globalAlpha = 0.1; c.fillStyle = tone; c.beginPath(); [[a, 3], [b, 3], [b, 1 / 3], [a, 1 / 3]].forEach(([y, k], n) => c[n ? 'lineTo' : 'moveTo'](X(y), Y(at(y) * k))); c.fill(); c.restore(); };
        band(i.now, end, P.ink); g.line(piece(i.now, end), P.ink, 2.4);
        if (o.passes) g.line(piece(end, 2041), P.quiet, 2, [6, 6], 0.7);   // twenty years were asked for: what comes after them is no fault
        else if (o.parts) { g.line(piece(end, 2041), P.hot, 2.2, [6, 6], 0.85); g.line([[X(o.parts.year), Y(at(o.parts.year))], [X(o.parts.year), Y(o.parts.middle)]], P.hot, 1.6); g.dot(X(o.parts.year), Y(at(o.parts.year)), 4.5, P.hot); } else g.line(piece(end, 2041), P.warm, 2.2, [7, 5]);
      }
      c.restore();
      /* past the last chip: the hand has the end of the line */
      if (o.yours) { const p = [X(END), clamp(Y(at(END)), B.y + (wide ? 8 : 38), foot)]; h.hold('bend', { at: p, on: [p[0] - 30, p[1] - 34, 60, 68], to: ([, q], s) => { const y = Math.max(q, B.y + (wide ? 8 : 38)); s.bend = clamp((3 + 13 * (foot - y) / (foot - B.y)) / Math.log10(2) - Math.log2(o.at(LAST)), 0, 40) / (END - LAST); }, by: [0, B.h / 60] }); g.knob(...p); }
    } else c.restore();
    /* the chip this lab is about, a little later than the last of these */
    if (i.which === 0) { g.dot(X(HERE[0]), Y(HERE[1]), 4.5, P.ink); h.way(X(LAST) + 16, Y(HERE[1]) + 25, say('labels.here'), 'chip/real.chip'); }
    const xf = X(h.ease('from', i.from, 0.05)), xn = X(h.ease('now', i.now, 0.05));   // whole years, and a hand between two of them sees no leap
    h.way((X(LAST) + X(2041)) / 2 + (wide ? 0 : 2), B.y + 8, say('labels.future'), 'package/stack~beneath.memory', 'c');
    /* the two kinds: the other one is taken by a click on its cloud, or on its name */
    const aside = (to, half) => { const L = B.x + half, R = B.x + B.w + 8 - half, x = clamp(to, L, R), d = half + 14; return Math.abs(x - xn) > d ? x : clamp(x < xn ? (xn - d < L ? xn + d : xn - d) : xn + d > R ? xn - d : xn + d, L, R); }, names = { clock: [h.ease('clock', aside(X(wide ? 1995.5 : 2030), 84), 0.1), Y(wide ? 8e10 : 3e14)], transistors: [h.ease('transistors', aside(X(2010.5), 68), 0.1), Y(wide ? 3e5 : 3e4)] };   // a name steps out of the hand's way
    const [nx, ny] = names[other];
    h.hold('other', { at: [nx, ny + 8], on: [nx - 90, ny - 8, 180, 34], near: ([x, y]) => (Math.abs(x - nx) < 90 && Math.abs(y - ny - 8) < 18) || BY[other].some(([t, v]) => Math.hypot(x - X(t), y - Y(v)) < 9), press: s => { s.which = KINDS.indexOf(other); s.bend = null; } });
    /* the two years in the hand */
    const text = (x, s, tone, a = 'c') => lab(x, foot + 8, s, a, true, tone);
    h.hold('from', { at: [X(i.from), foot], on: [xf - 24, foot - 26, 48, 50], to: ([x], s) => { s.from = clamp(Math.round(year(x)), FIRST, Math.min(2019, Math.floor(s.now - 3))); }, by: [(B.w - 4) / SPAN, 0] });
    h.hold('now', { at: [X(i.now), (B.y + foot) / 2], on: [xn - 20, B.y - 4, 40, foot - B.y - 20], to: ([x], s) => stand(s, year(x)), by: [(B.w - 4) / SPAN, 0] });
    g.line([[xf, B.y], [xf, foot]], P.accent, 1.2, null, 0.5);
    for (const e of [6, 9, 12]) word_(B.x, Y(10 ** e) - 18, big(10 ** e));   // the scale stands before that line
    /* the names, each after a dot of its own cloud: the one that is foreseen in ink, the other quiet until a hand is near. A line goes behind them */
    for (const k of KINDS) { const [x, y] = names[k], tone = k === kind || h.over === 'other' ? P.ink : P.quiet; c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const s = say(`labels.${k}`), w = c.measureText(s).width / 2; c.restore(); word_(x + 8, y, s, 'c', true, tone); (k === 'clock' ? g.ring : g.dot)(x - w - 4, y + 7, 4, tone, k === 'clock' ? 1.6 : 1); }
    g.knob(xf, foot);
    g.line([[xn, B.y], [xn, foot]], P.accent, 3); g.box(xn - 6, B.y + (foot - B.y) * 0.5 - 20, 12, 40, P.accent);
    const close = xn - xf < 44; text(close ? xf + 3 : xf, String(Math.floor(i.from)), P.accent, close ? 'r' : 'c'); text(close ? xn - 1 : xn, String(Math.floor(i.now)), P.accent, close ? 'l' : 'c');
    for (const y of [1980, 2000, 2020, 2040]) if (Math.abs(X(y) - xf) > 52 && Math.abs(X(y) - xn) > 52) lab(X(y), foot + 8, String(y), y === 2040 ? 'r' : 'c');
  })
};
