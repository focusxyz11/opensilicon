/* One wire carrying bits: the line where a 1 begins, the level at each reading, and the bit that was read. The hand holds
   that line, how far apart a 0 and a 1 are kept, and how long each bit is given: the whole wire stretches with it, and
   what shakes it grows calmer. The second time a neighbour runs beside it. */
import engine, { FEW, MOST, ROUND, erfc, liftOf, noiseAt } from '../engines/signal.js';
import { mulberry } from '../engines/copies.js';
import { hands } from '../kit/hands.js';
import { oneIn, pct } from '../kit/say.js';

/* a bit is read at one of its own shakes, not between two; between them the wire swings over, it has no corners */
const MANY = 80, SHAKES = 3, READ = 2 / 3, r = mulberry(21), g1 = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const BITS = Array.from({ length: MANY }, () => (r() < 0.5 ? 1 : 0)), SHAKE = Array.from({ length: MANY * SHAKES }, () => clamp(g1(), -2, 2)), BESIDE = Array.from({ length: MANY }, () => (r() < 0.5 ? 1 : 0));
BITS.push(...BITS.splice(0, 3));   // so that the few that fit on a phone are ones and noughts
/* few bits fit on a page. So that they tell the truth about all of them, the shakes at the readings are not left to luck: every
   sixteen of them are spread as a normal spread is, in an order
   where about as many go wrong on the page as the engine says */
const TILE = 16, order = mulberry(93), SPREAD = Array.from({ length: TILE }, (_, k) => { let a = -4, b = 4; for (let n = 0; n < 40; n++) { const m = (a + b) / 2; if (0.5 * erfc(-m / Math.SQRT2) < (k + 0.5) / TILE) a = m; else b = m; } return a; });
for (let from = 0; from < MANY; from += TILE) { const left = [...SPREAD]; for (let n = from; n < from + TILE; n++) SHAKE[Math.round((n + READ) * SHAKES)] = left.splice(Math.floor(order() * left.length), 1)[0]; }
/* and the lowest of them comes second, on a one: what is wrong at the beginning is seen on a phone too; and the
   highest comes fourth, on a nought beside a neighbour that is high, which shows on the second visit */
{ const at = n => Math.round((n + READ) * SHAKES), least = [...Array(TILE).keys()].reduce((a, n) => (SHAKE[at(n)] < SHAKE[at(a)] ? n : a), 0); [SHAKE[at(1)], SHAKE[at(least)]] = [SHAKE[at(least)], SHAKE[at(1)]]; const most = [...Array(TILE).keys()].reduce((a, n) => (SHAKE[at(n)] > SHAKE[at(a)] ? n : a), 0); [SHAKE[at(3)], SHAKE[at(most)]] = [SHAKE[at(most)], SHAKE[at(3)]]; }
/* where it begins: its line too high, and too low where a neighbour lifts it. No single pull mends either (tests/ask-physics.test.js) */
export const FIRST = { swing: 0.64, time: 1, gap: 1.3 }, lineAt = turn => (turn % 2 ? -0.08 : 0.14), WIDEST = 1.05;
const H = hands('digital', { ...FIRST, line: 0 }, (u, v, s) => { s.swing = 0.28 + (WIDEST - 0.28) * u; s.time = 0.7 + 1.3 * v; });
/* a grip that says by its shape which way it goes: two arrowheads on a bar (as in questions/geometry.js) */
function grip(g, [x, y], up, on) {
  const { c, P } = g, l = on ? 22 : 20, at = (a, b) => (up ? [x + b, y + a] : [x + a, y + b]);
  c.save(); c.lineJoin = c.lineCap = 'round';
  for (const [w, tone] of [[8, '#f5f2eb'], [2.5, P.accent]]) { c.lineWidth = w; c.strokeStyle = c.fillStyle = tone; c.beginPath(); c.moveTo(...at(-l + 5, 0)); c.lineTo(...at(l - 5, 0)); for (const d of [-1, 1]) { c.moveTo(...at(d * l, 0)); c.lineTo(...at(d * (l - 8), 6)); c.lineTo(...at(d * (l - 8), -6)); c.closePath(); } c.fill(); c.stroke(); }
  c.restore();
}
export default {
  engine, two: true, better: null,
  get start() { const fresh = [(FIRST.swing - 0.28) / (WIDEST - 0.28), 0.3 / 1.3], start = H.begin(fresh); if (start === fresh) H.s.line = lineAt(H.s.turn); return start; },
  input: (u, v) => { const s = H.state(u, v); return { swing: s.swing, line: s.line, time: s.time, gap: s.turn % 2 ? s.gap : 0 }; },
  read: (o, say, i) => ({ reads: [[oneIn(o.values.wrong), 'wrong', o.values.wrong >= FEW], [pct(o.values.energy, 0), 'energy', o.values.energy >= MOST + ROUND], [pct(o.values.pace, 0), 'pace']], score: null, said: say('labels.gave', { energy: pct(o.values.energy, 0), pace: pct(o.values.pace, 0) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, W, B, lab } = g, wide = B.w > 560, left = Math.max(B.x, wide ? 92 : 74), right = W - Math.max(B.x, wide ? 92 : 68), step = (wide ? 54 : 44) * i.time, foot = B.y + B.h - 16, beside = i.gap > 0, low = foot - 26, high = low - B.y - (beside ? 58 : 14), k = high / (beside ? 1.86 : 1.64), mid = low - 0.82 * k, y = l => mid - l * k;
    /* the wire runs between two margins, and in these lie the hands: what holds the line at its left, what holds the strength at its right */
    const shake = x => { const f = (x - left) / step * SHAKES, n = Math.floor(f), a = (1 - Math.cos(Math.PI * (f - n))) / 2, m = MANY * SHAKES; return (SHAKE[n % m] + (SHAKE[(n + 1) % m] - SHAKE[n % m]) * a) * noiseAt(i.time); };
    const sent = n => BITS[n % MANY], along = (x, bit) => { const f = (x - left) / step, n = Math.floor(f), b = bit(n), p = bit(n ? n - 1 : MANY - 1); return p + (b - p) * (1 - Math.exp(-20 * (f - n) ** 2)); };
    const lift = liftOf(i.swing, i.gap), level = x => (along(x, sent) - 0.5) * i.swing + (beside ? lift * along(x, n => BESIDE[n % MANY]) : 0) + shake(x), pts = [];
    for (let x = left; x <= right; x += 1.5) pts.push([x, y(level(x))]);
    /* the two rails: where a 1 and a 0 would lie if nothing shook */
    g.box(0, B.y + 8, W, y(i.line) - B.y - 8, P.ink, 0.035);
    const rail = i.swing / 2, end = right + 34;
    for (const s of [1, -1]) g.line([[left, y(s * rail)], [s > 0 ? end : right, y(s * rail)]], h.over === 'swing' ? P.accent : P.quiet, 1.2, null, 0.5);
    /* and the neighbour, which lifts this one whenever it is high */
    if (beside) { const yn = B.y + 46 - (i.gap - 1.3) / 2.7 * 14, a = 7, near = []; for (let x = left; x <= right; x += 1.5) near.push([x, yn - (along(x, n => BESIDE[n % MANY]) - 0.5) * a * 2]); g.line(near, P.warm, 2.2); const n = wide ? 2 : 1, xb = left + (n + 0.5) * step, at = [xb, yn - (along(xb, n => BESIDE[n % MANY]) - 0.5) * a * 2]; h.hold('beside', { at, on: [0, yn - a - 12, W, 2 * a + 24], to: ([, q], s) => { s.gap = clamp(i.gap + (at[1] - q) / 14 * 2.7, 1.3, 4); }, by: [0, 1] }); grip(g, at, true, h.over === 'beside'); lab(right, yn - a - 20, say('labels.beside'), 'r', true); }
    g.line(pts, P.ink, 1.8);
    /* what is read, bit by bit */
    const q = wide ? 17 : 15;
    for (let n = 0; left + (n + READ) * step < right; n++) {
      const x = left + (n + READ) * step, v = level(x), read = v > i.line ? 1 : 0, bad = read !== sent(n);
      g.dot(x, y(v), 4, bad ? P.hot : P.ink);
      if (read) g.box(x - q / 2, foot - q / 2, q, q, bad ? P.hot : P.ink); else g.frame(x - q / 2, foot - q / 2, q, q, bad ? P.hot : P.ink, 1.5);
      if (bad) { g.ring(x, foot, q * 0.86, P.hot, 1.6); g.ring(x, y(v), 9, P.hot, 1.5); }
    }
    /* the line, and a rail */
    const x1 = left - 38;
    g.line([[0, y(i.line)], [W, y(i.line)]], P.accent, 1.8, [7, 6]); grip(g, [x1, y(i.line)], true, h.over === 'line');
    h.hold('line', { at: [x1, y(i.line)], near: p => Math.abs(p[1] - y(i.line)) < 11 || (Math.abs(p[0] - x1) < 34 && Math.abs(p[1] - y(i.line)) < 34), on: [x1 - 30, y(i.line) - 28, 60, 56], to: ([, q], s) => { s.line = clamp((mid - q) / k, -0.5, 0.5); }, by: [0, k * 0.01] });
    grip(g, [end, y(rail)], true, h.over === 'swing');
    h.hold('swing', { at: [end, y(rail)], near: p => (p[0] > left && Math.abs(p[1] - y(rail)) < 9) || (Math.abs(p[0] - end) < 32 && Math.abs(p[1] - y(rail)) < 34), on: [end - 16, y(rail) - 28, 32, 56], to: ([, q], s) => { s.swing = clamp(2 * (mid - q) / k, 0.28, WIDEST); }, by: [0, k * 0.01] });
    /* how long a bit lasts: from one reading to the next, and the hand pulls it wider or closer, with the whole wire */
    const n = wide ? 8 : 1, one = wide ? 54 : 44, xt = left + (n + READ + 0.5) * step, yt = foot + 21;
    for (const s of [-0.5, 0.5]) g.line([[xt + s * step, yt - 6], [xt + s * step, yt + 6]], P.accent, 1.5, null, 0.7);
    g.line([[xt - step / 2, yt], [xt + step / 2, yt]], P.accent, 1.5, null, 0.7);
    grip(g, [xt, yt], false, h.over === 'time');
    h.hold('time', { at: [xt, yt], on: [xt - Math.max(26, step / 2), yt - 9, Math.max(52, step), 34], to: ([x], s) => { s.time = clamp((x - left) / (n + READ + 0.5) / one, 0.7, 2); }, by: [W / 80, 0] });
    /* what each hand does, by it: above the line is a 1, below it a 0 */
    lab(x1, y(i.line) - 42, say('labels.one'), 'c'); lab(x1, y(i.line) + 29, say('labels.zero'), 'c');
    lab(end, y(rail) - 42, say('labels.swing'), 'c'); const room = xt + step / 2 + 104 < W ? 1 : -1; lab(xt + room * (step / 2 + 12), yt - 6, say('labels.time'), room > 0 ? 'l' : 'r');
    h.way(B.x + B.w / 2, B.y - 10, say('labels.wire'), 'topwires/real.signal', 'c'); h.way(x1, foot - 8, say('labels.bits'), 'gate/larger.output', 'c');
  })
};
