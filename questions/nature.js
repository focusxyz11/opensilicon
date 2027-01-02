/* One row of squares and what one rule makes of it, row after row, straight from the engine; and before they are run, somebody says which row will be the first that was there before. The rule is
   eight small results and nothing else, each drawn as it is used: three squares, and the one they give under them; a press turns it over. One place in the picture is
   always shown at work: the same three and one, in the same frame and the same colours, joined by a line to the result that
   says so. It goes along with the hand, and never by itself. A hand that lies on a result sees every square it made.
   Beside the picture stand all three thousand rows as one line, the first of them wider apart, for there most of it is decided. On it lie two things: a flag, which is what one says, with the width on the line that
   counts as right; and a dot, which runs the rows. The line is dark as far as they were run, and nothing tells more than that: no number, no end. Where a row comes back the dot goes no further, and that row lies under the picture,
   below the one it is again. What was said stays as it is once the rows run, and whoever has seen how a rule ends makes another. It can be known beforehand: what goes one square to the side with every
   row is round the ring in as many rows as the ring has squares; and of some nobody knows it. It begins with a single square, every second time with a row drawn by chance.
   The squares are large and few, and what follows a short pattern is paler, so that the picture is calm to look at. */
import engine, { CELLS, LEAST, LIMIT, NEAR, NEVER, SHOWN } from '../engines/rule.js';
import { ORDER } from '../engines/data/rule-order.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';
import { runEngine } from '../engines/contract.js';

/* the ink of every cell as it is shown: it follows the rule a little later, so that a fast hand sees one picture turn into
   the next, and never a flicker */
const LATE = 0.3, SOON = 0.12, shown = new Float32Array(CELLS * SHOWN), marked = new Float32Array(CELLS * SHOWN);   // s
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let last = 0;

/* both beginnings can be foreseen: a stripe that goes round the ring; and shapes that do the same, but look another way after every second step */
export const FIRST = [156, 20], PAGE = 20, oneAt = turn => (turn % 2 ? 0 : 1);
const H = hands('nature', { rule: FIRST[0], mid: CELLS >> 1, from: 0, seen: [4, 4], asks: -1, ran: 0, said: 0, known: {}, tall: PAGE }, (u, v, s) => { make(s, ORDER[Math.round(255 * u)]); if (v >= 1) { s.said = runEngine(engine, { rule: s.rule, one: oneAt(s.turn) }).end; s.ran = s.said; if (s.said === LIMIT) s.said = NEVER; } });   // the dial: across, which rule; at its top the right row is said, and all is run. ran: rows that were run, 0: none beyond the first page; said: the row that was said; known: what had been said of every rule whose end was seen; tall: rows on a page; seen: the square that is shown at work, or near it; asks: which result is shown at work, -1: whichever made that square
/* another rule: nothing is said of it yet, and nothing is run; one whose end was seen is as it was then */
export function make(s, rule) { s.rule = rule; s.from = 0; const was = s.known[rule]; s.said = was?.said ?? 0; s.ran = was?.ran ?? 0; }
/* the end that was seen before, of another rule, and is nearest to what is said now; 0: none. A rule keeps what had been seen before its own end was */
export const metOf = s => s.known[s.rule]?.met ?? Object.values(s.known).map(k => (k.ends)).reduce((a, e) => (!a || Math.abs(e - s.said) < Math.abs(a - s.said) ? e : a), 0);
/* which of the eight results made a square: the three above it, read as a number; -1 in the first row */
export const HOME = H.s.seen, madeOf = (rows, j, c) => (j ? (rows[j - 1][(c + CELLS - 1) % CELLS] << 2) | (rows[j - 1][c] << 1) | rows[j - 1][(c + 1) % CELLS] : -1);
/* a hand that goes over the squares takes the one that is shown at work along; the kit only tells which thing it is on */
let canvas = null, lies = null, redraw = null;
const follow = c => { canvas = c; c.addEventListener('pointermove', e => {
  if (e.buttons || e.pointerType === 'touch' || !lies) return;
  const b = c.getBoundingClientRect(), k = Math.floor((e.clientX - b.left - lies.x0) / lies.s), j = Math.floor((e.clientY - b.top - lies.top) / lies.s), s = H.s, at = [k - (lies.cols >> 1), Math.max(1, j)];
  if (k < 0 || k >= lies.cols || j < 0 || j >= lies.rows || (s.asks < 0 && at.every((v, n) => v === s.seen[n]))) return;
  s.seen = at; s.asks = -1; redraw();
}); };
const page = typeof document !== 'undefined';
/* why nothing new comes any more: what the rows do from there on (engines/rule.js) */
const WHY = { alike: 'labels.still', still: 'labels.still', turns: 'labels.turns', slides: 'labels.slides', round: 'labels.round' };
const cameBack = ({ was, again, how, rounds }, say) => say('labels.back', { n: whole(was + 1), m: whole(again + 1), why: say(rounds > 1 ? 'labels.rounds' : WHY[how]) });
/* what can be done next, and what came of it */
const tells = (o, say, s) => (o.ended ? (o.again && o.values.rows > LEAST ? say('labels.met') : `${o.back ? cameBack(o.back, say) : say('labels.none')} ${say(o.values.rows <= LEAST ? 'labels.soon' : 'labels.other')}`) : say(s.ran ? (s.said ? 'labels.yet' : 'labels.first') : s.said ? 'labels.run' : 'lost'));
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
/* a page holds a part of the ring. Down the rows it is the part round its middle, unless nothing there is new any more and
   something is elsewhere: then it is there, and it stays until that is over */
export function midOf(rule, one, from, was, wide = 34) {
  const home = CELLS >> 1; if (!from) return home;
  const { fresh } = runEngine(engine, { rule, one, from }), ink = Array.from({ length: CELLS }, (_, c) => fresh.slice(0, 24).reduce((n, r) => n + r[c], 0) / 24), at = m => { let n = 0; for (let k = 0; k < wide; k++) n += ink[(m - (wide >> 1) + k + CELLS) % CELLS]; return n / wide; };
  let best = home; for (let m = 0; m < CELLS; m++) if (at(m) > at(best) + 1e-9) best = m;
  const enough = Math.min(0.15, 0.6 * at(best));
  return at(home) > enough ? home : at(was) > enough ? was : best;
}
const drawn = H.draw((g, o, say, i, h) => {
  const { P, B, c, lab } = g, wide = B.w > 560, w = Math.min(76, B.w / 8), q = wide ? 16 : Math.min(13, (w - 6) / 3), r = wide ? 28 : Math.min(24, w - 14), y = B.y - 2, yr = y + q + 2, top = yr + r + (wide ? 34 : 26), low = g.H - (g.H > 400 ? 86 : 66), grip = 60;
  const broad = wide ? Math.min(616, B.w - 2 * grip - 80) : B.w - grip - 30, s = clamp(Math.floor(Math.min(broad / 27, (low - top) / 18)), 11, 16), cols = Math.min(CELLS, Math.floor(broad / s)), tall = Math.min(SHOWN, Math.floor((low - top) / s)), rows = tall, back = o.ended ? o.back : null, skip = h.s.mid - (cols >> 1) + CELLS, x0 = B.x + (wide ? (B.w - cols * s) / 2 : 0), S = h.s; S.tall = tall;
  if (g.c.canvas !== canvas) follow(g.c.canvas); lies = { x0, top, s, cols, rows }; redraw = () => { c.clearRect(0, 0, g.W, g.H); drawn(g, o, say, i); };
  /* what only repeats goes pale, and what is still new keeps its ink: a rule that settles down is seen to fall quiet */
  const now = performance.now(), dt = (now - last) / 1000, by = late => (dt > 1 ? 1 : 1 - Math.exp(-dt / late)), ink = by(LATE), soon = by(SOON);
  /* a hand on one of the results asks which cells it made */
  const asked = h.over?.startsWith('result') ? Number(h.over.slice(6)) : -1, madeBy = (j, c) => madeOf(o.picture, j, c);
  let left = 0;
  last = now;
  for (let j = 0; j < rows; j++) {
    const row = j * CELLS, tone = k => Math.round(24 * shown[row + k] * (1 - 0.7 * marked[row + k])) / 24, lit = k => Math.round(12 * marked[row + k]) / 12;
    for (let k = 0; k < cols; k++) {
      const c = (k + skip) % CELLS, to = o.picture[j][c] ? 0.3 + 0.36 * o.fresh[j][c] : 0, m = asked < 0 ? 0 : madeBy(j, c) !== asked ? 0 : o.picture[j][c] ? 1 : 0.25;
      shown[row + k] += (to - shown[row + k]) * ink; marked[row + k] += (m - marked[row + k]) * soon;
      left = Math.max(left, Math.abs(to - shown[row + k]), Math.abs(m - marked[row + k]));
    }
    for (const [f, colour, most] of [[tone, P.ink, 1], [lit, P.accent, 0.6]]) for (let k = 0, from = 0; k <= cols; k++) if (k === cols || f(k) !== f(from)) { if (f(from) > 0) g.box(x0 + from * s, top + j * s, (k - from) * s, s, colour, f(from) * most); from = k; }
  }
  /* the eight results, and one place where one of them is at work: the nearest to where the hand was */
  if (asked >= 0) S.asks = asked;
  const [so, sj] = S.seen, of = (k, j) => madeBy(j, (k + skip) % CELLS);
  let at = null, near = Infinity; for (let j = 1; j < rows; j++) for (let k = 1; k < cols - 1; k++) { const d = Math.hypot(k - (cols >> 1) - so, j - sj); if (d < near && (S.asks < 0 || of(k, j) === S.asks)) { near = d; at = [k, j]; } }
  const works = at ? of(...at) : S.asks, x = B.x + (B.w - 8 * w) / 2, midOfRule = m => x + (7.5 - m) * w;
  /* a press on a square asks which result made it */
  h.hold('square', { on: [x0, top + s, cols * s, (rows - 1) * s], at: at ? [x0 + (at[0] + 0.5) * s, top + (at[1] + 0.5) * s] : [x0, top + s], press: (st, [px, py]) => { st.seen = [clamp(Math.floor((px - x0) / s), 0, cols - 1) - (cols >> 1), clamp(Math.floor((py - top) / s), 1, rows - 1)]; st.asks = -1; } });
  /* three squares and the one they give, wherever they are drawn: the three in ink, the one in blue; and the frame round them */
  const four = (mx, y, q, r, gap, m, on) => { for (let k = 0; k < 3; k++) { const at = mx + (k - 1.5) * q; if ((m >> (2 - k)) & 1) g.box(at + 0.5, y + 0.5, q - 1, q - 1, P.ink, 0.72); g.frame(at, y, q, q, P.ink, 1, 0.5); } g.box(mx - r / 2, y + q + gap, r, r, P.accent, on); g.frame(mx - r / 2, y + q + gap, r, r, P.accent, 1.8); };
  const round = (mx, y, q, r, gap, e, a) => { const u = 1.5 * q + e, v = r / 2 + e, y1 = y + q + e, y2 = y + q + gap + r + e; g.line([[mx - u, y - e], [mx + u, y - e], [mx + u, y1], [mx + v, y1], [mx + v, y2], [mx - v, y2], [mx - v, y1], [mx - u, y1], [mx - u, y - e]], P.ink, 1.8, null, a); };
  const joined = h.ease('joined', midOfRule(works), 0.07);
  const mx = at ? x0 + (at[0] + 0.5) * s : 0, y1 = at ? top + (at[1] - 1) * s : 0; if (at) g.line([[joined, yr + r + 5], [mx, y1 - 4]], P.ink, 1.3, null, 0.6);
  if (at) {
    c.clearRect(mx - 1.5 * s - 3, y1 - 3, 3 * s + 6, s + 3); c.clearRect(mx - s / 2 - 3, y1 + s, s + 6, s + 3);
    four(mx, y1, s, s, 0, works, (o.number >> works) & 1); round(mx, y1, s, s, 0, 4, 0.75);
  }
  for (let m = 7; m >= 0; m--) {
    const mid = midOfRule(m), over = h.hold(`result${m}`, { on: [mid - w / 2, y - 6, w, Math.max(48, yr + r + 12 - y)], at: [mid, yr + r / 2], press: st => { make(st, o.number ^ (1 << m)); st.asks = m; } });
    if (over) g.box(mid - r / 2 - 4, yr - 1, r + 8, r + 5, P.accent, 0.16);
    four(mid, y, q, r, 2, m, h.ease(`ink${m}`, (o.number >> m) & 1, 0.08));
    const a = h.ease(`works${m}`, m === works ? 1 : 0, 0.07); if (a > 0.01) round(mid, y, q, r, 2, 4, 0.75 * a);
  }
  h.way(B.x + B.w / 2, B.y - 28, say('labels.rule'), 'blocks/larger.step', 'c');
  /* all the rows, along a line: dark as far as they were run, up to the dot that runs them */
  const bar = x0 + cols * s + (wide ? 34 : 19), end = top + tall * s, Y = row => top + (end - top) * Math.sqrt(row / LIMIT), rowAt = y => LIMIT * clamp((y - top) / (end - top), 0, 1) ** 2, ran = S.ran || Math.min(tall, o.ended ? o.end : LIMIT), now_ = Math.min(ran, i.from + tall), yd = Y(now_);
  const open = !S.ran && !o.ended, never = S.said >= NEVER, wrong = o.ended && !o.right, flag = S.said ? (open ? P.accent : wrong ? P.hot : P.ink) : P.accent;
  g.box(bar - 2.5, top, 5, end - top, P.ink, 0.13);
  if (S.said) { const [a, b] = never ? [end - 9, end] : [Y(Math.max(0, S.said - NEAR)), Y(Math.min(LIMIT, S.said + NEAR))]; g.box(bar - 7, a, 14, b - a, flag, 0.25); }   // what counts as right
  g.box(bar - 2.5, top, 5, Y(ran) - top, P.ink, 0.7);
  /* the flag: what one says. It can be pulled as long as nothing was run */
  const ys = never ? end : Y(S.said || 1400), x1 = bar + 13, yf = clamp(ys, top + 19, end - 19), two = (a, b, tone) => { lab(x1 + grip / 2, yf - 16, a, 'c', true, tone); lab(x1 + grip / 2, yf + 1, b, 'c', true, tone); };
  for (const n of wide || end - top > 250 ? [100, 500, 1000, 2000, 3000] : [100, 1000, 3000]) { const y = Y(n); g.line([[bar + 3, y], [bar + 8, y]], P.quiet, 1); if (Math.abs(y - yf) > 27 || !(S.said || open)) lab(bar + 12, y - 8, n === 100 ? say('labels.which', { n: 100 }) : n === LIMIT && open ? say('labels.never') : whole(n)); }
  if (S.said || open) {
    if (open) h.hold('said', { at: [x1 + grip / 2, ys], on: [x1 - 4, yf - 25, grip + 12, 50], by: [0, (end - top) / 80], to: ([, y], st) => { const n = rowAt(y); st.said = y >= end - 4 ? NEVER : Math.max(30, Math.round(n / (n < 600 ? 1 : 10)) * (n < 600 ? 1 : 10)); } });
    if (!open) g.line([[bar + 4, ys], [x1 + 3, clamp(ys, yf - 14, yf + 14)]], flag, 2);   // once the rows run it stands as it was said, and is no more to be pulled
    else { c.fillStyle = S.said ? flag : '#fffef9'; c.strokeStyle = flag; c.lineWidth = 2; c.beginPath(); c.moveTo(bar + 4, ys); c.lineTo(x1, clamp(ys - 7, yf - 19, yf + 4)); c.lineTo(x1, clamp(ys + 7, yf - 4, yf + 10)); c.closePath(); c.fill(); if (!S.said) c.stroke(); c.beginPath(); c.roundRect(x1, yf - 19, grip, 38, 9); c.fill(); if (!S.said) c.stroke(); }
    const on = open ? '#fff' : flag;
    if (never) lab(x1 + grip / 2, yf - 7, say('labels.never'), 'c', true, on); else if (S.said) two(say('labels.again'), whole(S.said), on); else two(say('labels.again'), say('labels.where'), P.accent);
  }
  h.hold('ran', { at: [bar, yd], on: [bar - 20, top - 8, 33, end - top + 24], by: [0, (end - top) / 60], to: ([, y], st) => {
    let row = Math.round(rowAt(y)); if (y >= end - 3) row = LIMIT; row = clamp(row, Math.min(tall, o.end), o.end);
    st.from = Math.max(0, row - tall); st.ran = Math.max(st.ran, row); if (row <= tall && !o.ended && st.ran < o.end) st.ran = 0;   // back at the top, before it has ended, it is as if it was not run
    if (st.ran >= o.end && !st.known[o.number]) st.known = { ...st.known, [o.number]: { said: st.said, ran: o.end, met: metOf(st), ends: o.never ? NEVER : o.end } };
  } });
  g.knob(bar, yd);
  /* under the picture the whole ring, laid out in one line: the last row that was run, with all its squares, and the part of it that the picture shows, so that one sees what has gone out at one side come
     in at the other. And when a row has come back, it lies there under the one that it is again */
  const y0 = end + (wide ? 40 : 30), unit = cols * s / CELLS, deep = wide ? 12 : 10, strip = (row, y, tone) => { g.box(x0, y, cols * s, deep, tone, 0.1); for (let k = 0, from = 0; k <= CELLS; k++) if (k === CELLS || row[k] !== row[from]) { if (row[from]) g.box(x0 + from * unit, y, Math.max(2, (k - from) * unit), deep, tone, 0.7); from = k; } };
  const a = (skip % CELLS) * unit, b = a + cols * unit, part = (a, b) => { c.save(); c.globalAlpha = 0.07; c.fillStyle = P.ink; c.beginPath(); c.moveTo(x0, end + 1); c.lineTo(x0 + cols * s, end + 1); c.lineTo(x0 + b, y0 - 2); c.lineTo(x0 + a, y0 - 2); c.fill(); c.restore(); g.frame(x0 + a, y0 - 2, b - a, deep + 4, P.ink, 1.5); };
  strip(back ? back.row : o.picture[clamp(now_ - i.from, 1, tall) - 1], y0, P.ink);
  if (back) { const tone = o.right ? P.accent : P.hot; strip(back.row, y0 + deep + 5, tone); lab(x0 + cols * s + 9, y0 + deep / 2 - 8, say('labels.which', { n: whole(back.was + 1) })); lab(x0 + cols * s + 9, y0 + deep * 1.5 - 1, say('labels.which', { n: whole(back.again + 1) }), 'l', true, tone); }
  else { part(a, Math.min(b, cols * s)); if (b > cols * s) part(0, b - cols * s); lab(x0, y0 + deep + 7, say('labels.ring', { all: whole(CELLS) }), 'l', true); }
  if (page) saying(tells(o, say, S));
  /* not there yet: it is drawn again */
  h.ease('again', 0); if (left > 0.03) h.ease('again', 1, 1e9);
});
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; H.s.known = {}; return [ORDER.indexOf(FIRST[H.s.turn % 2]) / 255]; },
  input: (u, v) => { const s = H.state(u, v), one = oneAt(s.turn); s.mid = midOf(s.rule, one, s.from, s.mid); return { rule: s.rule, one, from: s.from, said: s.said, met: metOf(s), ran: Math.min(LIMIT, Math.max(PAGE, s.ran)) }; },
  read: (o, say, i) => { const s = H.s; return { reads: [[whole(s.ran || Math.min(s.tall, o.ended ? o.end : LIMIT)), 'ran'], ...(s.said ? [[s.said >= NEVER ? say('labels.never') : whole(s.said), 'said', o.ended && !o.right]] : [])], score: null, said: o.back ? cameBack(o.back, say) : say('labels.none') }; },
  draw: drawn
};
