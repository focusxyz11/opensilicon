/* One row of squares and what one rule makes of it, row after row, straight from the engine. The rule is eight small results
   and nothing else, each drawn as it is used: three squares, and the one they give under them. One place in the picture is
   always shown at work: the same three and one, in the same frame and the same colours, joined by a line to the result that
   says so. It goes along with the hand, and never by itself. A hand that lies on a result sees every square it made, and turns
   it over. The row that came back lies under the picture, below the one it is again, so that it is seen that they are one. Where none
   comes back, that place is free for something else to try: one square is turned over, from there two worlds differ, and what
   differs is drawn. Beside it stand all three thousand rows as one line, dark as far as every row is new: a grip that says which row it is at goes down along it, and
   the picture shows the rows that are there. It begins with a single square, every second time with a row drawn by chance. The
   squares are large and few, and what repeats goes pale, so that the picture is calm to look at. */
import engine, { CELLS, LIMIT, SHOWN } from '../engines/rule.js';
import { ORDER } from '../engines/data/rule-order.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';
import { runEngine } from '../engines/contract.js';

/* the ink of every cell as it is shown: it follows the rule a little later, so that a fast hand sees one picture turn into
   the next, and never a flicker */
const LATE = 0.3, SOON = 0.12, shown = new Float32Array(CELLS * SHOWN), marked = new Float32Array(CELLS * SHOWN);   // s
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let last = 0, part = [SHOWN, 0, CELLS];   // the part of it that is drawn: how many rows, the first square of one and how many of them
const changed = rows => rows.slice(0, part[0]).reduce((n, r) => { for (let k = 0; k < part[2]; k++) n += r[(part[1] + k) % CELLS]; return n; }, 0);

/* both beginnings settle, and no single result turned over is enough to change that (tests/ask-physics.test.js) */
export const FIRST = [156, 228], oneAt = turn => (turn % 2 ? 0 : 1);
const H = hands('nature', { rule: FIRST[0], row: 10, off: 2, mid: CELLS >> 1, from: 0, seen: [4, 4], asks: -1 }, (u, v, s) => { s.rule = ORDER[Math.round(255 * u)]; });   // seen: the square that is shown at work, or near it; asks: which result is shown at work, -1: whichever made that square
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
/* why nothing new comes any more: what the rows do from there on (engines/rule.js) */
const WHY = { alike: 'labels.alike', still: 'labels.still', turns: 'labels.turns', slides: 'labels.slides', round: 'labels.round' };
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
  const { P, B, c, lab } = g, wide = B.w > 560, w = Math.min(76, B.w / 8), q = wide ? 16 : Math.min(13, (w - 6) / 3), r = wide ? 28 : Math.min(24, w - 14), y = B.y - 2, yr = y + q + 2, top = yr + r + (wide ? 34 : 26), low = g.H - (g.H > 400 ? 86 : 66), grip = 50;
  const broad = wide ? Math.min(616, B.w - 2 * grip - 60) : B.w - grip - 18, s = clamp(Math.floor(Math.min(broad / 27, (low - top) / 18)), 11, 16), cols = Math.min(CELLS, Math.floor(broad / s)), tall = Math.min(SHOWN, Math.floor((low - top) / s)), rows = o.back ? tall : tall + Math.floor(40 / s), skip = h.s.mid - (cols >> 1) + CELLS, x0 = B.x + (wide ? (B.w - cols * s) / 2 : 0), S = h.s;
  part = [rows, skip, cols]; if (g.c.canvas !== canvas) follow(g.c.canvas); lies = { x0, top, s, cols, rows }; redraw = () => { c.clearRect(0, 0, g.W, g.H); drawn(g, o, say, i); };
  /* what only repeats goes pale, and what is still new keeps its ink: a rule that settles down is seen to fall quiet */
  const now = performance.now(), dt = (now - last) / 1000, by = late => (dt > 1 ? 1 : 1 - Math.exp(-dt / late)), ink = by(LATE), soon = by(SOON);
  /* a hand on one of the results asks which cells it made: those, and not what the poke changed */
  const asked = h.over?.startsWith('result') ? Number(h.over.slice(6)) : -1, madeBy = (j, c) => madeOf(o.picture, j, c);
  let left = 0;
  last = now;
  for (let j = 0; j < rows; j++) {
    const row = j * CELLS, tone = k => Math.round(24 * shown[row + k] * (1 - 0.7 * marked[row + k])) / 24, lit = k => Math.round(12 * marked[row + k]) / 12;
    for (let k = 0; k < cols; k++) {
      const c = (k + skip) % CELLS, to = o.picture[j][c] ? 0.1 + 0.56 * o.fresh[j][c] : 0, m = asked < 0 ? o.apart?.[j][c] ?? 0 : madeBy(j, c) !== asked ? 0 : o.picture[j][c] ? 1 : 0.25;
      shown[row + k] += (to - shown[row + k]) * ink; marked[row + k] += (m - marked[row + k]) * soon;
      left = Math.max(left, Math.abs(to - shown[row + k]), Math.abs(m - marked[row + k]));
    }
    for (const [f, colour, most] of [[tone, P.ink, 1], [lit, P.accent, 0.6]]) for (let k = 0, from = 0; k <= cols; k++) if (k === cols || f(k) !== f(from)) { if (f(from) > 0) g.box(x0 + from * s, top + j * s, (k - from) * s, s, colour, f(from) * most); from = k; }
  }
  /* where a square is turned over */
  const free_ = !o.back, px = clamp(x0 + (h.s.off + (cols >> 1) + 0.5) * s, x0, x0 + cols * s), py = top + (Math.min(i.row, rows - 1) + 0.5) * s;
  if (free_) h.hold('poke', { at: [px, py], on: [x0, top, cols * s, rows * s], jumps: true, by: [s, s], to: ([x, y], st) => { st.off = clamp(Math.floor((x - x0) / s), 0, cols - 1) - (cols >> 1); st.row = clamp(Math.floor((y - top) / s), 0, rows - 1); } });
  c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const name = say('labels.turn'), long = c.measureText(name).width; c.restore();
  const left_ = px - 18 - long > x0 - 8, hole = [left_ ? px - 18 - long : px - 10, py - 10, long + 28, 20];
  /* the eight results, and one place where one of them is at work: the nearest to where the hand was, clear of the one that is turned over */
  if (asked >= 0) S.asks = asked;
  const [so, sj] = S.seen, free = (k, j) => !free_ || x0 + (k + 2) * s + 5 < hole[0] || x0 + (k - 1) * s - 5 > hole[0] + hole[2] || top + (j + 1) * s + 5 < hole[1] || top + (j - 1) * s - 5 > hole[1] + hole[3], of = (k, j) => madeBy(j, (k + skip) % CELLS);
  let at = null, near = Infinity; for (let j = 1; j < rows; j++) for (let k = 1; k < cols - 1; k++) { const d = Math.hypot(k - (cols >> 1) - so, j - sj); if (d < near && free(k, j) && (S.asks < 0 || of(k, j) === S.asks)) { near = d; at = [k, j]; } }
  const works = at ? of(...at) : S.asks, x = B.x + (B.w - 8 * w) / 2, midOfRule = m => x + (7.5 - m) * w;
  /* three squares and the one they give, wherever they are drawn: the three in ink, the one in blue; and the frame round them */
  const four = (mx, y, q, r, gap, m, on) => { for (let k = 0; k < 3; k++) { const at = mx + (k - 1.5) * q; if ((m >> (2 - k)) & 1) g.box(at + 0.5, y + 0.5, q - 1, q - 1, P.ink, 0.72); g.frame(at, y, q, q, P.ink, 1, 0.5); } g.box(mx - r / 2, y + q + gap, r, r, P.accent, on); g.frame(mx - r / 2, y + q + gap, r, r, P.accent, 1.8); };
  const round = (mx, y, q, r, gap, e, a) => { const u = 1.5 * q + e, v = r / 2 + e, y1 = y + q + e, y2 = y + q + gap + r + e; g.line([[mx - u, y - e], [mx + u, y - e], [mx + u, y1], [mx + v, y1], [mx + v, y2], [mx - v, y2], [mx - v, y1], [mx - u, y1], [mx - u, y - e]], P.ink, 1.8, null, a); };
  const joined = h.ease('joined', midOfRule(works), 0.07);
  const mx = at ? x0 + (at[0] + 0.5) * s : 0, y1 = at ? top + (at[1] - 1) * s : 0; if (at) g.line([[joined, yr + r + 5], [mx, y1 - 4]], P.ink, 1.3, null, 0.6);
  if (free_ && h.held !== 'poke') { c.clearRect(...hole); lab(px + (left_ ? -15 : 15), py - 7, name, left_ ? 'r' : 'l', true, P.accent); }
  if (free_) g.knob(px, py);
  if (at) {
    c.clearRect(mx - 1.5 * s - 3, y1 - 3, 3 * s + 6, s + 3); c.clearRect(mx - s / 2 - 3, y1 + s, s + 6, s + 3);
    four(mx, y1, s, s, 0, works, (o.number >> works) & 1); round(mx, y1, s, s, 0, 4, 0.75);
  }
  for (let m = 7; m >= 0; m--) {
    const mid = midOfRule(m), over = h.hold(`result${m}`, { on: [mid - w / 2, y - 6, w, Math.max(48, yr + r + 12 - y)], at: [mid, yr + r / 2], press: st => { st.rule = o.number ^ (1 << m); st.asks = m; } });
    if (over) g.box(mid - r / 2 - 4, yr - 1, r + 8, r + 5, P.accent, 0.16);
    four(mid, y, q, r, 2, m, h.ease(`ink${m}`, (o.number >> m) & 1, 0.08));
    const a = h.ease(`works${m}`, m === works ? 1 : 0, 0.07); if (a > 0.01) round(mid, y, q, r, 2, 4, 0.75 * a);
  }
  h.way(B.x + B.w / 2, B.y - 28, say('labels.rule'), 'blocks/larger.step', 'c');
  /* all the rows, along a line: dark as far as none has come back yet, and on it a grip that says which of them the picture begins with */
  const bar = x0 + cols * s + (wide ? 34 : 11), xl = bar + 7 + grip / 2, end = top + tall * s, high = 38, Y = row => top + (end - top) * row / LIMIT, yg = top + high / 2 + (end - top - high) * i.from / LIMIT, ends = Y(h.ease('new', o.values.rows, 0.25));
  g.box(bar - 2.5, top, 5, end - top, P.ink, 0.13); g.box(bar - 2.5, top, 5, Math.max(2, ends - top), P.ink, 0.7);
  h.hold('from', { at: [xl, yg], on: [bar - 5, top - 6, grip + 16, end - top + 12], by: [0, (end - top - high) / 60], to: ([, y], st) => { st.from = Math.round(clamp((y - top - high / 2) / (end - top - high), 0, 1) * LIMIT); } });
  g.line([[bar, yg], [bar + 9, yg]], P.accent, 3); c.fillStyle = P.accent; c.beginPath(); c.roundRect(xl - grip / 2, yg - high / 2, grip, high, 9); c.fill(); lab(xl, yg - 15, say('labels.row'), 'c', true, '#fff'); lab(xl, yg + 1, whole(Math.min(LIMIT, i.from + 1)), 'c', true, '#fff');
  lab(bar - 4, end + 5, say('labels.all', { n: whole(LIMIT) }));
  /* the row that came back, in the same squares, under the one that it is again: the part that is in the picture, or the first one that is not all alike */
  if (o.back) {
    const { was, again, how, row } = o.back, y0 = end + (wide ? 34 : 27), at = (n, k) => row[(n + k) % CELLS], mixed = n => { for (let k = 1; k < cols; k++) if (at(n, k) !== at(n, 0)) return true; return false; };
    let n = skip; for (let k = 0; k < CELLS && !mixed(n); k++) n++;
    [[was, P.ink], [again, P.hot]].forEach(([j, tone], l) => {
      const y = y0 + l * (s + 5); g.box(x0, y, cols * s, s, tone, 0.07);
      for (let k = 0, from = 0; k <= cols; k++) if (k === cols || at(n, k) !== at(n, from)) { if (at(n, from)) g.box(x0 + from * s, y, (k - from) * s, s, tone, 0.66); from = k; }
      lab(x0 + cols * s + 9, y + s / 2 - 7, say('labels.which', { n: whole(j + 1) }), 'l', !!l, l ? tone : null);
    });
    if (typeof document !== 'undefined') saying(say('labels.again', { n: whole(was + 1), m: whole(again + 1), why: say(WHY[how]) }));
  }
  /* not there yet: it is drawn again */
  h.ease('again', 0); if (left > 0.03) h.ease('again', 1, 1e9);
});
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); return kept ?? [ORDER.indexOf(FIRST[H.s.turn % 2]) / 255]; },
  input: (u, v) => { const s = H.state(u, v), one = oneAt(s.turn); s.mid = midOf(s.rule, one, s.from, s.mid); return { rule: s.rule, row: runEngine(engine, { rule: s.rule, one }).passes ? s.row : -1, cell: (s.mid + s.off + CELLS) % CELLS, one, from: s.from }; },
  read: (o, say, i) => ({ reads: [[whole(o.values.rows), 'rows', !o.passes], ...(o.apart ? [[whole(changed(o.apart)), changed(o.apart) === 1 ? 'one' : 'apart']] : [])], score: i.rule, said: whole(i.rule) }),
  draw: drawn
};
