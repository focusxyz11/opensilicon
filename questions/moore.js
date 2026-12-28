/* Fifty years of chips, a dot each, and somebody who stands among them. What came later is pale. The hand holds the year one
   stands in and the first year one looks back to; the engine draws the line through what was seen and carries it on, and it
   turns hot where it parts from the chips that came. Click the other cloud to foresee that. Past the last chip nobody can
   judge, and the line is the visitor's own to bend.
   The second time what came later is not there yet: the hand draws the line, and then pulls the years, and only then the chips
   come. Until then the numbers say where one stands and how much one knows, and the picture what the hand can do next. A line
   begins in the year one stands in, so whoever thinks again begins to count again. */
import foresee, { FIRST, KINDS, LAST, LEAST, WANTED } from '../engines/foresee.js';
import { CHIPS_BY_YEAR as BY } from '../engines/data/chips.js';
import { figure } from '../engines/data/facts.js';
import { runEngine } from '../engines/contract.js';
import { hands } from '../kit/hands.js';
import { big, whole } from '../kit/say.js';

const END = 2040, OPENS = 1980, HERE = [2022.2, figure('nvidia-h100', 'transistors').value * 1e9], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), last = Math.floor(LAST);
const stand = (s, y) => { const end = y > last - 0.4, now = end ? LAST : clamp(Math.round(y), 1975, last - 1); if (!end) s.bend = null; s.now = now; };
/* the second time: for each kind the year one stands in, how far the years have come, the line, and those that were given up */
const fresh = (now, slope) => ({ now, far: now, line: { year: OPENS, far: OPENS, slope }, old: [] }), later = s => s.turn % 2 === 1, kindOf = s => s.which ?? (later(s) ? (s.turn >> 1) % 2 : 0);
const pull = (k, y) => { k.now = y > last - 0.4 ? LAST : clamp(Math.round(y), OPENS, last - 1); k.far = Math.max(k.far, k.now); if (k.now < k.line.year) k.line = { ...k.line, year: k.now, far: k.far }; };   // whoever goes back before the line began takes its beginning along
const H = hands('moore', { now: 2005, from: 1989, which: null, bend: null, kinds: null }, (u, v, s) => { if (later(s)) { s.kinds = KINDS.map(() => fresh(OPENS, v)); if (u) pull(s.kinds[kindOf(s)], OPENS + 42 * u); return; } s.bend = null; s.from = 1989 + Math.round(20 * (v - 0.5)); stand(s, 1975 + 47 * u); });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });
/* why it is not twenty years: the line parts from the chips, or there are none left to judge it by, or none at all: that wins nothing either */
const lost = (o, say) => { if (typeof document !== 'undefined') queueMicrotask(() => { const e = document.querySelector('.ask-verdict'), text = o.yours ? say('labels.yours') : o.parts ? say('labels.parted', { year: String(Math.floor(o.parts.year)) }) : o.late ? say('labels.late', { year: String(last) }) : o.far < LAST ? say('lost') : o.at ? say('labels.ends') : o.values.seen < LEAST ? say('labels.bare', { n: whole(o.values.seen) }) : say('lost'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; }); };
/* no engine for the years that nobody has made: any line there is the visitor's own, and is said to be */
const run = i => { if (i.line) return came(i); const o = runEngine(foresee, { now: i.now, from: i.from, which: i.which }), yours = i.now >= LAST, slope = yours && i.bend !== null ? i.bend : o.values.doubles; return { ...o, yours, slope, passes: !yours && o.passes, to: y => o.at(LAST) * 2 ** (slope * (y - LAST)) }; };
/* a line drawn by hand is judged by the years that have come, and by no others */
function came({ which, far, line }) { const o = runEngine(foresee, { now: line.year, from: FIRST, which, mine: 1, slope: line.slope }), held = clamp(o.values.held, 0, Math.max(0, far - line.year)); return { ...o, values: { ...o.values, held }, parts: o.parts?.year <= far ? o.parts : null, passes: held >= WANTED, yours: line.year >= LAST, late: line.year + WANTED > LAST, slope: line.slope, to: o.at, far, after: Math.floor(Math.min(held, line.far - line.year)) }; }
export default {
  engine: null, two: true, better: null, run,
  get start() { return H.begin() ?? (later(H.s) ? [0, 0] : [30 / 47, 0.5]); },
  input: (u, v) => { const s = H.state(u, v), which = kindOf(s); if (later(s)) return { which, ...s.kinds[which] }; return { now: s.now, from: clamp(s.from, FIRST, s.now - 3), which, bend: s.bend }; },
  read(o, say, i) {
    /* a number and its name are one phrase, whatever happens */
    const n = 1 / o.slope, years = whole(Math.floor(o.values.held)), seen = whole(o.values.seen); lost(o, say);
    const pace = !o.at ? [say('labels.none'), 'few'] : n > 0 && n < 60 ? [say('labels.years', { n: n.toFixed(1) }), 'doubles'] : [say('labels.never'), 'never'];
    const first = o.yours ? [big(o.to(END)), KINDS[i.which], false, { y: String(END) }] : [say(years === '1' ? 'labels.year' : 'labels.years', { n: years }), 'held', !!o.parts && !o.passes];
    if (i.line && !o.yours) { if (i.far <= i.line.year) first.splice(0, 3, String(i.line.year), 'stands', false); if (!i.line.drawn) pace.splice(0, 2, seen, 'seen'); }   // nothing is right or wrong before a line is drawn, and the years have come
    return { reads: [first, pace], score: null, said: o.yours ? say('labels.yours') : say(o.after ? 'labels.after' : 'labels.right', { years, seen, n: whole(o.after ?? 0) }) };
  },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, foot = B.y + B.h - 26, FROM = B.w > 560 ? 1970 : 1961, SPAN = 2041 - FROM, X = y => B.x + 4 + (B.w - 4) * (y - FROM) / SPAN, Y = v => foot - (foot - B.y) * (Math.log10(v) - 3) / 13, year = x => FROM + SPAN * (x - B.x - 4) / (B.w - 4), kind = KINDS[i.which], other = KINDS[1 - i.which], wide = B.w > 560;
    /* words that a line may cross stand on a piece of the sheet */
    const word_ = (x, y, s, a = 'l', strong = false, tone = null) => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const w = c.measureText(s).width; c.restore(); g.box(a === 'c' ? x - w / 2 - 5 : a === 'r' ? x - w - 2 : x - 2, y - 3, w + (a === 'c' ? 10 : 4), 20, '#f5f2eb', 0.94); lab(x, y, s, a, strong, tone); };
    c.save(); c.beginPath(); c.rect(0, 0, g.W, foot + 2); c.clip();
    const L = i.line, s = h.s, far = L ? h.ease('far', i.far, 0.05) : LAST;   // how far the years have come: what lies after them is not there
    g.box(X(far), B.y, X(2041) - X(far), foot - B.y, P.ink, 0.05);
    for (const e of [6, 9, 12]) g.line([[B.x, Y(10 ** e)], [B.x + B.w, Y(10 ** e)]], P.faint, 1, null, 0.6);
    let tip = -99;   // how high the hand has the end of the line
    /* the years one looks at */
    const begins = L ? L.year : i.from; if (i.now > begins) g.box(X(begins), B.y, X(i.now) - X(begins), foot - B.y, P.accent, 0.07);
    /* every chip: seen, or not yet; and the other kind, quiet */
    const dots = (k, seen, a) => BY[k].forEach(([y, v]) => (k === 'clock' ? g.ring(X(y), Y(v), seen(y) ? 3 : 2.4, P.ink, 1.3, a(y)) : g.dot(X(y), Y(v), seen(y) ? 3.4 : 2.6, P.ink, a(y)))), inside = y => (L || y >= i.from - 0.05) && y <= i.now + 0.05, there = (y, k) => !L || y <= (k === kind ? Math.min(far, i.far) : s.kinds[1 - i.which].far) + 0.05;
    dots(other, () => false, y => (!there(y, other) ? 0 : h.over === 'other' ? 0.42 : 0.16));
    dots(kind, inside, y => (!there(y, kind) ? 0 : inside(y) ? 0.92 : y > i.now ? 0.3 : 0.38));
    if (L) {
      /* the line leaves from the chips of its year, and its end is in the hand. The band is as wide as it may be off, and twenty years long */
      const level = Math.log2(o.at(L.year)), up = h.ease(`up${kind}`, level, 0.12), year0 = h.ease(`year${kind}`, L.year, 0.12), end = level + L.slope * (END - L.year), at = y => 2 ** (up + (end - up) * (y - year0) / (END - year0)), piece = (a, b) => [[X(a), Y(at(a))], [X(b), Y(at(b))]], good = Math.max(year0, Math.min(far, o.parts ? o.parts.year : 2041, o.passes ? L.year + o.values.held : 2041)), band = Math.min(2041, year0 + WANTED);
      for (const e of i.old) g.line([[X(e.year), Y(2 ** e.level)], [X(e.to), Y(2 ** (e.level + e.slope * (e.to - e.year)))]], P.quiet, 1.4, null, 0.5);
      if (!o.yours) { c.save(); c.globalAlpha = 0.1; c.fillStyle = P.ink; c.beginPath(); [[year0, 3], [band, 3], [band, 1 / 3], [year0, 1 / 3]].forEach(([y, k], n) => c[n ? 'lineTo' : 'moveTo'](X(y), Y(at(y) * k))); c.fill(); c.restore(); }
      g.line(piece(year0, good), P.ink, 2.4);
      if (o.passes) g.line(piece(good, 2041), P.quiet, 2, [6, 6], 0.7);
      else if (o.parts && far >= o.parts.year) { g.line(piece(good, 2041), P.hot, 2.2, [6, 6], 0.85); g.line([[X(o.parts.year), Y(at(o.parts.year))], [X(o.parts.year), Y(o.parts.middle)]], P.hot, 1.6); g.dot(X(o.parts.year), Y(at(o.parts.year)), 4.5, P.hot); } else g.line(piece(good, 2041), P.warm, 2.6, [7, 5]);
      c.restore();
      const top = B.y + (wide ? 8 : 38), p = [X(END), clamp(Y(2 ** end), top, foot)]; tip = p[1];
      h.hold('bend', { at: p, on: [p[0] - 30, p[1] - 34, 60, 68], by: [0, B.h / 30], to: ([, q], s) => {
        const k = s.kinds[i.which], was = k.line; if (Math.abs(q - p[1]) < 1) return;
        const from = was.year === k.now ? level : Math.log2(runEngine(foresee, { now: k.now, from: FIRST, which: i.which }).at(k.now)), y = Math.max(q, top);
        if (was.year !== k.now) k.old = o.values.held > 0 ? [...k.old, { year: was.year, level, slope: was.slope, to: was.year + o.values.held }] : k.old;
        k.line = { drawn: true, year: k.now, far: k.far, slope: clamp(((3 + 13 * (foot - y) / (foot - B.y)) / Math.log10(2) - from) / (END - k.now), 0, 5) };
      } });
      g.knob(...p); dragging(say('labels.drag'));
    } else if (o.at) {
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
    if (i.which === 0 && (!L || i.far >= LAST)) { g.dot(X(HERE[0]), Y(HERE[1]), 4.5, P.ink); h.way(X(LAST) + 16, Y(HERE[1]) + 25, say('labels.here'), 'chip/real.chip'); }
    const xf = X(h.ease('from', begins, 0.05)), xn = X(h.ease('now', i.now, 0.05));   // whole years, and a hand between two of them sees no leap
    h.way((X(LAST) + X(2041)) / 2 + (wide ? 0 : 2), B.y + 8, say('labels.future'), 'package/stack~beneath.memory', 'c');
    /* the two kinds: the other one is taken by a click on its cloud, or on its name */
    const aside = (to, half) => { const L = B.x + half, R = B.x + B.w + 8 - half, x = clamp(to, L, R), d = half + 14; return Math.abs(x - xn) > d ? x : clamp(x < xn ? (xn - d < L ? xn + d : xn - d) : xn + d > R ? xn - d : xn + d, L, R); }, names = { clock: [h.ease('clock', aside(X(wide ? 1995.5 : 2030), 84), 0.1), wide ? Y(8e10) : h.ease('below', Y(3e14) + (Math.abs(tip - Y(3e14) - 7) < 28 ? 48 : 0), 0.1)], transistors: [h.ease('transistors', aside(X(2010.5), 68), 0.1), Y(L ? 8e5 : wide ? 3e5 : 3e4)] };   // a name steps out of the hand's way
    const [nx, ny] = names[other];
    h.hold('other', { at: [nx, ny + 8], on: [nx - 90, ny - 8, 180, 34], near: ([x, y]) => (Math.abs(x - nx) < 90 && Math.abs(y - ny - 8) < 18) || BY[other].some(([t, v]) => there(t, other) && Math.hypot(x - X(t), y - Y(v)) < 9), press: s => { s.which = KINDS.indexOf(other); s.bend = null; } });
    /* the two years in the hand */
    const text = (x, s, tone, a = 'c') => lab(x, foot + 8, s, a, true, tone);
    if (!L) h.hold('from', { at: [X(i.from), foot], on: [xf - 24, foot - 26, 48, 50], to: ([x], s) => { s.from = clamp(Math.round(year(x)), FIRST, Math.min(2019, Math.floor(s.now - 3))); }, by: [(B.w - 4) / SPAN, 0] });
    const grip = B.y + (foot - B.y) * (L ? 0.22 : 0.5);   // where chips are to come it does not lie on them
    h.hold('now', { at: [X(i.now), grip], on: [xn - 20, B.y - 4, 40, foot - B.y - 20], to: ([x], s) => (L ? pull(s.kinds[i.which], year(x)) : stand(s, year(x))), by: [(B.w - 4) / SPAN, 0] });
    g.line([[xf, B.y], [xf, foot]], P.accent, 1.2, null, 0.5);
    for (const e of [6, 9, 12]) word_(B.x, Y(10 ** e) - 18, big(10 ** e));   // the scale stands before that line
    /* the names, each after a dot of its own cloud: the one that is foreseen in ink, the other quiet until a hand is near. A line goes behind them */
    for (const k of KINDS) { const [x, y] = names[k], tone = k === kind || h.over === 'other' ? P.ink : P.quiet; c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const s = say(`labels.${k}`), w = c.measureText(s).width / 2; c.restore(); word_(x + 8, y, s, 'c', true, tone); (k === 'clock' ? g.ring : g.dot)(x - w - 4, y + 7, 4, tone, k === 'clock' ? 1.6 : 1); }
    if (L && !L.drawn) word_(X(END) + (wide ? 12 : 6), wide || foot - tip < 34 || foot - tip > 64 ? tip - 34 : tip + 14, say('labels.draw'), 'r', true, P.accent);
    else if (L && i.far <= L.year) word_(xn + 16, grip - 7, say('labels.come'), 'l', true, P.accent);
    if (!L) g.knob(xf, foot);
    g.line([[xn, B.y], [xn, foot]], P.accent, 3); g.box(xn - 6, grip - 20, 12, 40, P.accent);
    const close = xn - xf < 44; if (!L) text(close ? xf + 3 : xf, String(Math.floor(i.from)), P.accent, close ? 'r' : 'c'); else if (Math.abs(xn - xf) > 44) text(xf, String(Math.floor(begins)), P.ink); text(close && !L ? xn - 1 : xn, String(Math.floor(i.now)), P.accent, close && !L ? 'l' : 'c');
    for (const y of [1980, 2000, 2020, 2040]) if (Math.abs(X(y) - xf) > 52 && Math.abs(X(y) - xn) > 52) lab(X(y), foot + 8, String(y), y === 2040 ? 'r' : 'c');
  })
};
