/* One row of squares and what one rule makes of it, row after row, straight from the engine; and before they are run, somebody says which row will be the first that was there before. The rule is
   eight small results and nothing else, each drawn as it is used: three squares, and the one they give under them; a press turns it over. Under it a few rows are seen from close, and one place in them is
   always shown at work: the same three and one, in the same frame and the same colours, joined by a line to the result that
   says so. It goes along with the hand, and never by itself. A hand that lies on a result sees every square it made.
   Under that lies all of it in one picture, every row as wide as the whole ring: the first rows are there, and the rest is empty, for nobody has run it. So one sees how steeply an edge goes to the side, that it goes out
   at one end and comes in at the other, and can follow it with the eye to where it will be as it was. A press there looks at that place from close. Beside it stands its scale, and on that two things: a flag, which is what one says, with a line over the whole
   picture and the width that counts as right; and a dot, which runs the rows, so that they come in under the hand; it waits until something was said, for whoever has seen the end can foresee nothing any more. Nothing tells more than that: no number, no end. Where a row comes back the dot goes no further. Then the way it went is drawn into
   the picture, once round or more, with a mark wherever it was at its beginning again, and where one round was not enough its shape at each of them: so whoever guessed sees why. Almost all that ends does so in the first FOLD rows; what comes after them, up to three thousand, is pressed together at the foot.
   What was said stays as it is once the rows run, and whoever has seen how a rule ends makes another. It begins with a single square, whose shape is the same after one round; then with one that needs two; then with a row drawn by chance, which has
   to settle first.
   The squares are large and few, what follows a short pattern is paler, and what all of a picture has in common is pale in it: so it is calm to look at. */
import engine, { CELLS, LEAST, LIMIT, NEAR, NEVER, SHOWN } from '../engines/rule.js';
import { ORDER } from '../engines/data/rule-order.js';
import { hands } from '../kit/hands.js';
import { whole } from '../kit/say.js';
import { runEngine } from '../engines/contract.js';

/* the ink of every cell that is seen from close: it follows the rule a little later, so that a fast hand sees one picture turn into
   the next, and never a flicker */
const LATE = 0.3, SOON = 0.12, CLOSE = 400, shown = new Float32Array(CLOSE), marked = new Float32Array(CLOSE);   // s; and how many squares are seen from close, at most
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), on = (c, n = CELLS) => ((c % n) + n) % n;
let last = 0;

/* all of them can be foreseen: a square that goes round the ring; a shape that does the same, but looks another way after every second step; and many, which settle first */
export const FIRST = [16, 20, 184], PAGE = LEAST, oneAt = turn => (turn % 3 === 2 ? 0 : 1);
const H = hands('nature', { rule: FIRST[0], mid: CELLS >> 1, from: 0, seen: [3, 3], asks: -1, now: 0, ran: 0, said: 0, urged: false, known: {} }, (u, v, s) => { make(s, ORDER[Math.round(255 * u)]); if (v >= 1) { s.said = runEngine(engine, { rule: s.rule, one: oneAt(s.turn) }).end; s.ran = s.now = s.said; if (s.said === LIMIT) s.said = NEVER; } });   // the dial: across, which rule; at its top the right row is said, and all is run. ran: rows that were run, 0: none beyond the first page; now: where the dot is, which can go back; said: the row that was said; known: what had been said of every rule whose end was seen; mid and from: the middle and the first row of what is seen from close; seen: the square that is shown at work, or near it, across from the middle of the ring, and its row; asks: which result is shown at work, -1: whichever made that square
/* another rule: nothing is said of it yet, and nothing is run; one whose end was seen is as it was then */
export function make(s, rule) { s.rule = rule; s.from = 0; s.mid = CELLS >> 1; const was = s.known[rule]; s.said = was?.said ?? 0; s.ran = s.now = was?.ran ?? 0; }
/* the end that was seen before, of another rule, and is nearest to what is said now; 0: none. A rule keeps what had been seen before its own end was */
export const metOf = s => s.known[s.rule]?.met ?? Object.values(s.known).map(k => (k.ends)).reduce((a, e) => (!a || Math.abs(e - s.said) < Math.abs(a - s.said) ? e : a), 0);
/* which of the eight results made a square: the three above it, read as a number; -1 in the first row */
export const HOME = H.s.seen, madeOf = (rows, j, c) => (j ? (rows[j - 1][(c + CELLS - 1) % CELLS] << 2) | (rows[j - 1][c] << 1) | rows[j - 1][(c + 1) % CELLS] : -1);
/* looks at a place of the whole picture from close: a few rows round it, of those that are run */
export const look = (s, c, row, tall, run) => { s.mid = c; s.from = clamp(row - (tall >> 1), 0, Math.max(0, run - tall)); s.seen = [on(c) - (CELLS >> 1), Math.max(s.from + 1, row)]; s.asks = -1; };
/* a hand that goes over the squares takes the one that is shown at work along; the kit only tells which thing it is on */
let canvas = null, lies = null, redraw = null;
const follow = c => { canvas = c; c.addEventListener('pointermove', e => {
  if (e.buttons || e.pointerType === 'touch' || !lies) return;
  const b = c.getBoundingClientRect(), k = Math.floor((e.clientX - b.left - lies.x0) / lies.s), j = Math.floor((e.clientY - b.top - lies.top) / lies.s), s = H.s, at = lies.cell(k, Math.max(1, j));
  if (k < 0 || k >= lies.cols || j < 0 || j >= lies.rows || (s.asks < 0 && at.every((v, n) => v === s.seen[n]))) return;
  s.seen = at; s.asks = -1; redraw();
}); };
const page = typeof document !== 'undefined';
/* the scale beside the whole picture: even as far as FOLD, where almost all that ends has ended, and what is left pressed into the foot of it */
export const FOLD = 520, EVEN = 0.86, share = row => (row <= FOLD ? EVEN * row / FOLD : EVEN + (1 - EVEN) * (Math.min(row, LIMIT) - FOLD) / (LIMIT - FOLD)), rowOf = t => (t <= EVEN ? FOLD * Math.max(0, t) / EVEN : FOLD + (LIMIT - FOLD) * (Math.min(1, t) - EVEN) / (1 - EVEN));
/* all the rows as one picture, w by h points: each is as dark as what lies under it differs from all the rest of it, so that a single square can be followed, and a ground that is full or striped is a pale grey.
   What is everywhere new is never harsh: the more it swings, the softer it is drawn */
const drawnOnce = new Map();
function wholeOf(key, rows, w, h, thick) {
  key = `${key} ${w} ${h}`; if (drawnOnce.has(key)) return drawnOnce.get(key);
  const sums = [new Uint16Array(CELLS)]; for (let j = 0; j <= LIMIT; j++) { const a = Uint16Array.from(sums[j]); for (let i = 0; i < CELLS; i++) a[i] += rows[j][i]; sums.push(a); }
  const tone = new Float32Array(h * CELLS); let all = 0, swing = 0;
  for (let y = 0; y < h; y++) { const mid = (rowOf(y / h) + rowOf((y + 1) / h)) / 2, half = Math.max(thick / h * FOLD / EVEN, rowOf((y + 1) / h) - rowOf(y / h)) / 2, a = clamp(Math.round(mid - half), 0, LIMIT - 1), b = clamp(Math.round(mid + half), a + 1, LIMIT); for (let i = 0; i < CELLS; i++) all += tone[y * CELLS + i] = (sums[b][i] - sums[a][i] + sums[b + 1][i] - sums[a + 1][i]) / 2 / (b - a); }   // twice, one row apart: so what takes turns row by row is an even grey
  const ground = all / tone.length; for (const t of tone) swing += (t - ground) ** 2; const gain = Math.min(5, 0.17 / Math.sqrt(swing / tone.length || 1));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = 4 * (y * w + x), t = tone[y * CELLS + Math.floor(x * CELLS / w)]; d.data[q] = 31; d.data[q + 1] = 35; d.data[q + 2] = 43; d.data[q + 3] = 255 * 0.78 * clamp(0.3 * ground + (t - ground) * gain, 0, 1); }
  g.putImageData(d, 0, 0); if (drawnOnce.size > 5) drawnOnce.delete(drawnOnce.keys().next().value); drawnOnce.set(key, c); return c;
}
/* where to begin to follow a row that slides: what stands out most in it and the next one, the nearest to the middle */
export function startOf(row, next) { const mean = row.reduce((a, b) => a + b, 0) / CELLS, off = c => Math.abs((row[on(c)] + next[on(c)]) / 2 - mean); let best = CELLS >> 1; for (let d = 1; d <= CELLS >> 1; d++) for (const c of [(CELLS >> 1) + d, (CELLS >> 1) - d]) if (off(c) > off(best) + 1e-9) best = c; return best; }
/* why nothing new comes any more: what the rows do from there on (engines/rule.js) */
const WHY = { alike: 'labels.still', still: 'labels.still', turns: 'labels.turns', slides: 'labels.slides', round: 'labels.round' };
const cameBack = ({ was, again, how, slide }, say) => say('labels.back', { n: whole(was + 1), m: whole(again + 1), why: say(slide?.rounds > 1 ? 'labels.rounds' : WHY[how], { k: slide?.rounds }) });
/* what can be done next, and what came of it */
const tells = (o, say, s) => (o.ended ? (o.again && o.values.rows > LEAST ? say('labels.met') : `${o.back ? cameBack(o.back, say) : say('labels.none')} ${say(o.values.rows <= LEAST ? 'labels.soon' : 'labels.other')}`) : say(s.ran ? 'labels.yet' : s.said ? 'labels.run' : s.urged ? 'labels.first' : 'lost'));
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const drawn = H.draw((g, o, say, i, h) => {
  const { P, B, c, lab } = g, S = h.s, wide = B.w > 560 || g.H > 400, w = Math.min(76, B.w / 8), q = wide ? 16 : Math.min(13, (w - 6) / 3), r = wide ? 28 : Math.min(24, w - 14), y = B.y - 2, yr = y + q + 2, grip = 60;
  /* from close: as many squares as go over the whole picture, and a few rows */
  const W = Math.min(wide ? 620 : 420, B.w - grip - 27), x0 = B.x + (B.w - W - grip - 27) / 2, s = W / Math.round(W / (wide ? 14 : 10)), cols = Math.round(W / s), rows = wide ? 7 : 4, near0 = yr + r + (wide ? 30 : 15), top = near0 + rows * s + (wide ? 24 : 15), end = g.H - (wide ? 24 : 20), tall = end - top, Y = row => top + tall * share(row), rowAt = y => rowOf((y - top) / tall), X = cell => x0 + W * cell / CELLS;
  const run = o.ended ? Math.max(PAGE, o.end) : Math.max(PAGE, Math.min(LIMIT, S.now || PAGE)); S.from = Math.min(S.from, run - rows);
  const first = S.mid - (cols >> 1), cell = k => on(first + k), row0 = S.from - i.from;
  if (g.c.canvas !== canvas) follow(g.c.canvas); lies = { x0, top: near0, s, cols, rows, cell: (k, j) => [cell(k) - (CELLS >> 1), S.from + j] }; redraw = () => { c.clearRect(0, 0, g.W, g.H); drawn(g, o, say, i); };
  /* what only repeats goes pale, and what is still new keeps its ink */
  const now = performance.now(), dt = (now - last) / 1000, by = late => (dt > 1 ? 1 : 1 - Math.exp(-dt / late)), ink = by(LATE), soon = by(SOON);
  /* a hand on one of the results asks which cells it made */
  const asked = h.over?.startsWith('result') ? Number(h.over.slice(6)) : -1, madeBy = (k, j) => madeOf(o.picture, row0 + j, cell(k));
  let left = 0;
  last = now;
  for (let j = 0; j < rows; j++) {
    const at = j * cols, tone = k => Math.round(24 * shown[at + k] * (1 - 0.7 * marked[at + k])) / 24, lit = k => Math.round(12 * marked[at + k]) / 12;
    for (let k = 0; k < cols; k++) {
      const n = cell(k), full = o.picture[row0 + j][n], to = full ? 0.3 + 0.36 * o.fresh[row0 + j][n] : 0, m = asked < 0 || madeBy(k, j) !== asked ? 0 : full ? 1 : 0.25;
      shown[at + k] += (to - shown[at + k]) * ink; marked[at + k] += (m - marked[at + k]) * soon;
      left = Math.max(left, Math.abs(to - shown[at + k]), Math.abs(m - marked[at + k]));
    }
    for (const [f, colour, most] of [[tone, P.ink, 1], [lit, P.accent, 0.6]]) for (let k = 0, from = 0; k <= cols; k++) if (k === cols || f(k) !== f(from)) { if (f(from) > 0) g.box(x0 + from * s, near0 + j * s, (k - from) * s, s, colour, f(from) * most); from = k; }
  }
  /* the eight results, and one place where one of them is at work: the nearest to where the hand was */
  if (asked >= 0) S.asks = asked;
  const so = on(S.seen[0] + (CELLS >> 1) - first), sj = S.seen[1] - S.from;
  let at = null, near = Infinity; for (let j = 1; j < rows; j++) for (let k = 1; k < cols - 1; k++) { const d = Math.hypot(k - so, j - sj); if (d < near && (S.asks < 0 || madeBy(k, j) === S.asks)) { near = d; at = [k, j]; } }
  const works = at ? madeBy(...at) : S.asks, x = B.x + (B.w - 8 * w) / 2, midOfRule = m => x + (7.5 - m) * w;
  /* a press on a square asks which result made it */
  h.hold('square', { on: [x0, near0 + s, cols * s, (rows - 1) * s], at: at ? [x0 + (at[0] + 0.5) * s, near0 + (at[1] + 0.5) * s] : [x0, near0 + s], press: (st, [px, py]) => { st.seen = lies.cell(clamp(Math.floor((px - x0) / s), 0, cols - 1), clamp(Math.floor((py - near0) / s), 1, rows - 1)); st.asks = -1; } });
  /* three squares and the one they give, wherever they are drawn: the three in ink, the one in blue; and the frame round them */
  const four = (mx, y, q, r, gap, m, on) => { for (let k = 0; k < 3; k++) { const at = mx + (k - 1.5) * q; if ((m >> (2 - k)) & 1) g.box(at + 0.5, y + 0.5, q - 1, q - 1, P.ink, 0.72); g.frame(at, y, q, q, P.ink, 1, 0.5); } g.box(mx - r / 2, y + q + gap, r, r, P.accent, on); g.frame(mx - r / 2, y + q + gap, r, r, P.accent, 1.8); };
  const round = (mx, y, q, r, gap, e, a) => { const u = 1.5 * q + e, v = r / 2 + e, y1 = y + q + e, y2 = y + q + gap + r + e; g.line([[mx - u, y - e], [mx + u, y - e], [mx + u, y1], [mx + v, y1], [mx + v, y2], [mx - v, y2], [mx - v, y1], [mx - u, y1], [mx - u, y - e]], P.ink, 1.8, null, a); };
  const joined = h.ease('joined', midOfRule(works), 0.07);
  const mx = at ? x0 + (at[0] + 0.5) * s : 0, y1 = at ? near0 + (at[1] - 1) * s : 0; if (at) g.line([[joined, yr + r + 5], [mx, y1 - 4]], P.ink, 1.3, null, 0.6);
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

  /* all of it: as far as it was run, each row as wide as the ring; another rule comes in over the one before */
  g.box(x0, top, W, tall, P.ink, 0.035);
  const D = c.canvas.width / g.W, [px, py] = [W, tall].map(v => Math.round(v * D)), key = `${o.number} ${i.one}`; if (page) { if (key !== S.key) { S.was = S.key && dt < 30 ? S.whole : null; S.key = key; S.come = 0; } S.whole = wholeOf(key, o.all, px, py, 1.7); }
  S.come = Math.min(1, (S.come ?? 0) + Math.min(dt, 0.05) / 0.3); const yd = Y(run);
  if (page) { c.save(); c.beginPath(); c.rect(x0, top, W, yd - top); c.clip(); g.box(x0, top, W, yd - top, '#fffef9', 1); if (S.was && S.come < 1) { c.globalAlpha = 1 - S.come; c.drawImage(S.was, x0, top, W, tall); } c.globalAlpha = S.come; c.drawImage(S.whole, x0, top, W, tall); c.restore(); }
  if (run > FOLD) g.box(x0, Y(FOLD) - 1, W, 2, '#fffef9', 1);
  /* what of it is seen from close: a small frame, and from it up to there */
  { const a = X(on(first)), b = a + W * cols / CELLS, u = Y(S.from) - 1, v = Math.max(u + 8, Y(S.from + rows) + 1), low = near0 + rows * s + 3; c.save(); c.beginPath(); c.rect(x0 - 2, near0, W + 4, tall + top); c.clip(); for (const d of b > x0 + W ? [0, -W] : [0]) { c.globalAlpha = 0.045; c.fillStyle = P.ink; c.beginPath(); c.moveTo(x0, low); c.lineTo(x0 + W, low); c.lineTo(b + d, u); c.lineTo(a + d, u); c.fill(); g.frame(a + d, u, b - a, v - u, P.ink, 1.4); } c.restore(); }
  h.hold('whole', { on: [x0, top - 4, W, yd - top + 4], at: [X(on(S.mid)), Y(S.from + rows / 2)], press: (st, [px, py]) => look(st, clamp(Math.floor((px - x0) / W * CELLS), 0, CELLS - 1), Math.round(rowAt(py)), rows, run) });

  /* the scale: dark as far as the rows were run, down to the dot that runs them */
  const bar = x0 + W + 14, open = !S.ran && !o.ended, never = S.said >= NEVER, wrong = o.ended && !o.right, flag = S.said ? (open ? P.accent : wrong ? P.hot : P.ink) : P.accent, ys = never ? end : Y(S.said || 330), x1 = bar + 13, yf = clamp(ys, top + 19, end - 19);
  g.box(bar - 2.5, top, 5, tall, P.ink, 0.13);
  /* what one says: a line over all of it, and as wide as counts as right */
  if (S.said || open) {
    const [a, b] = never ? [end - 6, end] : [Y(Math.max(0, S.said - NEAR)), Y(Math.min(LIMIT, S.said + NEAR))];
    if (S.said) { g.box(x0, a, W, b - a, flag, 0.1); g.box(bar - 7, a, 14, b - a, flag, 0.25); }
    g.line([[x0, ys], [bar + 4, ys]], flag, 1.6, [6, 5], S.said ? 0.9 : 0.4);
  }
  g.box(bar - 2.5, top, 5, yd - top, P.ink, 0.7);
  for (const n of tall > 250 ? [100, 200, 300, 400, 500, LIMIT] : [100, 300, 500, LIMIT]) { const y = Y(n); g.line([[bar + 3, y], [bar + 8, y]], P.quiet, 1); if (Math.abs(y - yf) > 27 || !(S.said || open)) lab(bar + 12, y - 8, n === 100 ? say('labels.which', { n: 100 }) : n === LIMIT ? say('labels.never') : whole(n)); }

  /* a row came back: both of them, and the way it went from the one to the other, once round or more */
  const name = (x, y, text, tone, align = 'left') => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#fffef9'; c.globalAlpha = 0.92; c.strokeText(text, x, y); c.globalAlpha = 1; c.fillStyle = tone; c.fillText(text, x, y); c.restore(); };
  const back = o.ended ? o.back : null, goes = page ? h.ease('goes', back ? 1 : 0, 0.5) : back ? 1 : 0;
  if (back && back.again > LEAST) {
    const from = back.was + 1, to = back.again + 1, slide = back.slide, tone = P.accent;
    for (const n of [from, to]) g.line([[x0, Y(n)], [x0 + W, Y(n)]], tone, 1.6, null, 0.8);
    name(x0 + 8, Y(to) + 12, say('labels.which', { n: whole(to) }), tone); if (to - from > 40) name(x0 + 8, Y(from) + 12, say('labels.which', { n: whole(from) }), tone);
    if (slide) {
      const begin = startOf(o.all[back.was], o.all[back.was + 1]) + 0.5, over = CELLS * Math.sign(slide.by), total = CELLS * slide.rounds, upTo = total * goes, spots = Array.from({ length: slide.rounds + 1 }, (_, k) => [X(begin), Y(from + (to - from) * k / slide.rounds), k]);
      c.save(); c.beginPath(); c.rect(x0, top - 8, W, tall + 16); c.clip();
      for (let k = 0; k <= slide.rounds; k++) { const at = n => [X(begin + Math.sign(slide.by) * n - over * k), Y(from + (to - from) * n / total)], a = Math.max(0, CELLS * (k - 1)), b = Math.min(upTo, CELLS * (k + 1)); if (b > a) g.line([at(a), at(b)], tone, 2.4); }
      c.restore();
      /* what it takes two rounds for: its shape at each of the three places, as large as the squares above */
      if (slide.rounds === 2) for (const [x, y, k] of spots) if (upTo >= k * CELLS - 1) { const row = o.all[back.was + Math.round((back.again - back.was) * k / 2)], e = wide ? 8 : 6, x1 = slide.by > 0 ? x - 10 - 5 * e : x + 10, y1 = y + 5; g.box(x1 - 2, y1 - 2, 5 * e + 4, e + 4, '#fffef9', 0.95); g.frame(x1 - 2, y1 - 2, 5 * e + 4, e + 4, tone, 1, 0.5); for (let n = 0; n < 5; n++) if (row[on(Math.floor(begin) + n - 2)]) g.box(x1 + n * e, y1, e, e, tone, 1); }
      for (const [x, y, k] of spots) if (upTo >= k * CELLS - 1) { if (k && k < slide.rounds) g.ring(x, y, 5, tone, 2.4); else g.dot(x, y, 5, tone); if (k === slide.rounds || (k === 1 && slide.rounds === 2)) name(x + 13 * Math.sign(slide.by), y - 12, say(k === slide.rounds ? 'labels.same' : 'labels.another'), tone, slide.by > 0 ? 'left' : 'right'); }
    }
  }
  /* the flag: it can be pulled as long as nothing was run */
  const two = (a, b, tone) => { lab(x1 + grip / 2, yf - 16, a, 'c', true, tone); lab(x1 + grip / 2, yf + 1, b, 'c', true, tone); };
  if (S.said || open) {
    if (open) h.hold('said', { at: [x1 + grip / 2, ys], on: [x1 - 4, yf - 25, grip + 12, 50], by: [0, tall / 90], to: ([, y], st) => { const n = rowAt(y); st.urged = false; st.said = y >= end - 4 ? NEVER : Math.max(30, Math.round(n / (n < 600 ? 1 : 10)) * (n < 600 ? 1 : 10)); } });
    if (!open) { if (!never) g.line([[bar + 4, ys], [x1 + 3, clamp(ys, yf - 14, yf + 14)]], flag, 2); }   // once the rows run it stands as it was said, and is no more to be pulled
    else { const lit = S.said || S.urged; c.fillStyle = lit ? flag : '#fffef9'; c.strokeStyle = flag; c.lineWidth = 2; c.beginPath(); c.moveTo(bar + 4, ys); c.lineTo(x1, clamp(ys - 7, yf - 19, yf + 4)); c.lineTo(x1, clamp(ys + 7, yf - 4, yf + 10)); c.closePath(); c.fill(); if (!S.said) c.stroke(); c.beginPath(); c.roundRect(x1, yf - 19, grip, 38, 9); c.fill(); if (!S.said) c.stroke(); }
    const ink = open ? '#fff' : flag, ask = S.urged ? '#fff' : P.accent;
    if (never) lab(x1 + grip / 2, yf - 7, say('labels.never'), 'c', true, ink); else if (S.said) two(say('labels.again'), whole(S.said), ink); else two(say('labels.again'), say('labels.where'), ask);
  }
  /* the dot runs the rows, once something was said: before that it is only a ring, and a press on it asks for the flag */
  const ready = !!S.said || !!S.ran || o.ended, dot = h.ease('ready', ready ? 1 : 0);
  if (!ready) h.hold('ran', { at: [bar, yd], press: st => { st.urged = true; } });
  else if (!o.ended || h.held === 'ran') h.hold('ran', { at: [bar, yd], on: [bar - 20, top - 8, 33, tall + 24], by: [0, tall / 60], to: ([, y], st) => {
    let row = Math.round(rowAt(y)); if (y >= end - 3) row = LIMIT; row = clamp(row, Math.min(PAGE, o.end), o.end);
    st.now = row; st.ran = Math.max(st.ran, row); if (row <= PAGE && !o.ended && st.ran < o.end) st.ran = 0;   // back at the top, before it has ended, it is as if it was not run
    if (st.ran >= o.end && !st.known[o.number]) st.known = { ...st.known, [o.number]: { said: st.said, ran: o.end, met: metOf(st), ends: o.never ? NEVER : o.end } };
  } });
  g.dot(bar, yd, 10, '#fffef9'); g.ring(bar, yd, 7, P.quiet, 2.4); if (dot > 0.01) { c.save(); c.globalAlpha = dot; g.knob(bar, yd); c.restore(); }
  lab(x0, end + 5, say('labels.ring', { all: whole(CELLS) }), 'l', true);
  if (page) saying(tells(o, say, S));
  /* not there yet: it is drawn again */
  h.ease('again', 0); if (left > 0.03 || S.come < 1) h.ease('again', 1, 1e9);
});
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; H.s.known = {}; return [ORDER.indexOf(FIRST[H.s.turn % FIRST.length]) / 255]; },
  input: (u, v) => { const s = H.state(u, v); return { rule: s.rule, one: oneAt(s.turn), from: s.from, said: s.said, met: metOf(s), ran: Math.min(LIMIT, Math.max(PAGE, s.ran)) }; },
  read: (o, say, i) => { const s = H.s; return { reads: [[whole(Math.max(PAGE, Math.min(s.ran, o.end))), 'ran'], ...(s.said ? [[s.said >= NEVER ? say('labels.never') : whole(s.said), 'said', o.ended && !o.right]] : [])], score: null, said: o.back ? cameBack(o.back, say) : say('labels.none') }; },
  draw: drawn
};
