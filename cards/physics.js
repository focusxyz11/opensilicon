/* A cord over six wheels that adds their waves, and the shaking it does it in; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { runEngine } from '../engines/contract.js';
import sums, { STREAMS, asInput } from '../engines/sums.js';
import signal from '../engines/signal.js';
import analog from '../engines/analog.js';
import { word } from '../words/index.js';
import { TAU, clamp, mix, ss, rnd, S, C, PALE, WHITE, AMBER, BLUE, HOT, CU, slab, rods, balls, boxes, sign, hang } from './tools.js';

/* the hand shakes all of them, up to three times as hard as at first. Under the cord each wave brings its own shake. In the chip a 0 and a 1 are kept so far apart that no more bits are misread than before. In AI every sum
   a mind lives on is off by so many thousandths, and of a hundred answers it gives so many rightly */
const shake = u => 1 + 2 * u, LEAST = 0.08, off = u => runEngine(sums, { noise: LEAST * shake(u), ...asInput(Array(STREAMS).fill(1)) }).values.matter, right = u => Math.round(runEngine(analog, { noise: shake(u) }).values.left);
const APART = 0.5, energy = u => runEngine(signal, { swing: APART * shake(u) }).values.energy;
const works = { hand: u => ({ off: off(u) / off(0) }), chip: u => ({ apart: shake(u), energy: energy(u) / energy(0) }), ai: u => ({ shaking: shake(u) }) };
/* six waves whose sum never goes far, and how a pen shakes: smooth, and off by one on average. Both begin again after one length of the paper */
const WAVES = [[1, 5.82], [2, 4.5], [3, 3.72], [4, 4.86], [5, 1], [7, 1.35]], POINTS = 132, wave = (k, t) => S(WAVES[k][0] * t * TAU + WAVES[k][1]), all = t => WAVES.reduce((s, _, k) => s + wave(k, t), 0);
const SHAKES = (() => { const r = rnd(8), w = [...Array(16)].map((_, k) => [6 + k, r() * TAU]), a = [...Array(POINTS)].map((_, i) => w.reduce((s, [f, at]) => s + S(f * i / POINTS * TAU + at), 0)), m = a.reduce((s, v) => s + Math.abs(v), 0) / POINTS; return a.map(v => v / m); })();
const gauss = r => Math.sqrt(-2 * Math.log(r() * 0.98 + 0.01)) * C(TAU * r());

export default {
  works,
  look: { field: ['#c2ccbd', '#dfe4d8'], zoom: 0.94, up: 2, tilt: 0.1, turn: 0.3, show: 0.75 },
  /* the wheels go up and down, each in its own time; the cord is as long as it is, so what they do to it together its end must do. What is red is off by more than 5% of all that they can do */
  hand: h => {
    const g = h.group(), R = 2.5, up = 1, high = [31, 21.5], pen = 17.5, zero = 8.4, long = 36, full = 2 * up * STREAMS; for (const x of [-20.5, 20.5]) slab(h, g, x, 18, -1.6, 1, 36, 1.6, h.ink); slab(h, g, 0, 36, -1.6, 42, 1.2, 1.8, h.ink); slab(h, g, 0, zero, -1.2, 40, 15.4, 0.5, WHITE);
    const at = k => [-15 + 5 * k, high[k % 2]]; for (let k = 0; k < STREAMS; k++) slab(h, g, at(k)[0], at(k)[1], -1, 0.7, 2 * up + 3.4, 0.5, h.ink);
    const wheel = h.many(new h.T.CylinderGeometry(R, R, 1.1, 40), h.mat(CU, { rough: 0.4, metal: 0.4 }), 7, g), hub = balls(h, g, 7), cord = rods(h, g, 8, h.ink), arc = rods(h, g, 7 * 10, h.ink), line = rods(h, g, POINTS, BLUE), fair = rods(h, g, POINTS, h.ink), red = rods(h, g, POINTS, HOT), nib = balls(h, g, 1);
    return (u, t) => {
      const turn = (t * 0.045) % 1, o = off(u), y = (k, s = turn) => at(k)[1] + (k % 2 ? -1 : 1) * up * wave(k, s), Y = [...Array(STREAMS)].map((_, k) => y(k)).concat(31), z = 0.7;
      Y.forEach((q, k) => { const x = -15 + 5 * k; wheel.put(k, [x, q, 0], [1, 1, 1], [Math.PI / 2, 0, 0], k < 6 ? AMBER : CU); hub.put(k, [x, q, 0.5], [1.4, 1.4, 1.4], null, h.ink); for (let j = 0; j < 10; j++) { const p = a => [x - R * C(a * Math.PI), q + (k % 2 ? -1 : 1) * R * S(a * Math.PI), z]; arc.rod(k * 10 + j, p(j / 10), p((j + 1) / 10), 0.34); } });
      /* the paper runs by under the pen, and what is drawn on it stays */
      const dot = (i, mean) => { const s = (i / POINTS + turn) % 1, v = 2 * up * all(i / -POINTS); return [pen - s * long, zero + v + (mean ? 0 : SHAKES[i] * o * full), mean ? -0.8 : -0.5]; }; let c = 0, f = 0, b = 0, end = null;
      for (let i = 0; i < POINTS; i++) { const j = (i + 1) % POINTS, [a, d] = [dot(i, 0), dot(j, 0)]; if (d[0] > a[0]) { end = d; continue; } line.rod(b++, dot(i, 1), dot(j, 1), 0.2); if (Math.abs(SHAKES[i]) * o > 0.05) red.rod(c++, a, d, 0.5); else fair.rod(f++, a, d, 0.42); }
      const tip = end ?? dot(0, 0); nib.put(0, [pen, tip[1], 0], [1.7, 1.7, 1.7], null, h.ink);
      cord.rod(0, [-17.5, 19, z], [-17.5, Y[0], z], 0.34); for (let k = 0; k < 6; k++) cord.rod(k + 1, [-12.5 + 5 * k, Y[k], z], [-12.5 + 5 * k, Y[k + 1], z], 0.34); cord.rod(7, [pen, Y[6], z], [pen, tip[1], 0], 0.34);
      wheel.done(); hub.done(); arc.done(); cord.done(); line.done(b); fair.done(f); red.done(c); nib.done();
    };
  },
  /* ones and noughts that leap about, each round its own place, and the square between them: as wide as they are kept apart, as large as what a bit takes. It leans to whoever looks, so that one sees how large */
  chip: h => {
    const g = h.group(), n = 44, r = rnd(9), b = balls(h, g, n), P = [...Array(n)].map((_, i) => [i % 2, clamp(gauss(r), -2, 2), r(), clamp(gauss(r), -2, 2)]), field = slab(h, g, 0, 0.4, 0, 1, 0.8, 1, AMBER), wall = slab(h, g, 0, 5, 0, 0.5, 10, 1, BLUE, { see: 0.45 }), ends = [slab(h, g, 0, 0.6, 0, 1, 1.2, 1, h.ink), slab(h, g, 0, 0.6, 0, 1, 1.2, 1, WHITE)];
    g.position.set(0, 13, 0); g.rotation.x = 0.45;
    return (u, t) => {
      const k = shake(u), d = 7.4 * k, way = 0.12 / APART * 0.55; field.scale.set(d, 0.8, d); wall.scale.z = d; ends.forEach((e, i) => { e.position.x = (i ? 1 : -1) * (d / 2 + 1.6 + 0.6 * k); e.scale.set(3.2 + 1.2 * k, 1.2, d); });
      P.forEach(([one, a, q, c], i) => { const hop = Math.abs(S(q * 9 + t * (3 + q * 3))); b.put(i, [(one ? 1 : -1) * (d / 2 + 1.6 + 0.6 * k) + a * way * d, 2.4 + hop * 4.2 * k, (c / 4.4) * d], [2.4, 2.4, 2.4], null, one ? WHITE : h.ink); }); b.done();
    };
  },
  /* eight currents come together in one wire, which is as thick as all of them; and a hundred answers of a mind that lives on such sums, ticked, or crossed out in red. Beside the wire, over the board, stands how many are ticked; each such sign is made when the hand first comes to it */
  ai: h => {
    const g = h.group(), r = rnd(3), I = [...Array(8)].map(() => 0.35 + 0.65 * r()), FINE = 30, x0 = -19, x1 = 6, y = k => 35 - k * 2.5, feed = I.map(a => rods(h, g, FINE, CU, { rough: 0.35, metal: 0.5 })), main = rods(h, g, 9, CU, { rough: 0.35, metal: 0.5 }), dots = balls(h, g, 8), W = I.map((_, k) => [r() * TAU, r() * TAU, k]);
    const board = h.group(g), one = boxes(h, board, 100), two = boxes(h, board, 100), order = [...Array(100)].map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); board.position.set(0, 7, 0); board.rotation.x = 0.95; slab(h, board, 0, 0, 0, 40, 0.8, 12, WHITE);
    const signs = new Map(), ink = h.ink; let shown = null;
    return (u, t) => {
      const k = shake(u); let sum = 0; I.forEach((a, i) => { const w = v => 0.17 * k * (S(W[i][0] + v * 13 + t * 7) + S(W[i][1] + v * 22 - t * 9)) * ss(0, 0.2, v), p = j => [mix(x0, x1, j / FINE), y(i) + w(j / FINE), -4.4]; for (let j = 0; j < FINE; j++) feed[i].rod(j, p(j), p(j + 1), 1.5 * Math.sqrt(a)); feed[i].done(); dots.put(i, [x0, y(i), -4.4], Array(3).fill(3 * Math.sqrt(a)), null, AMBER); sum += a; main.rod(i, [x1, y(i), -4.4], [x1, i < 7 ? y(i + 1) : 8, -4.4], 1.5 * Math.sqrt(sum)); }); main.done(8); dots.done();
      const n = right(u), wrong = 100 - n; if (n !== shown) { if (!signs.has(n)) signs.set(n, sign(h, g, word('cards.physics.right', { n }), [0, 0, 0], 2.7, ink)); for (const [k, s] of signs) hang(s, [18.5, 20, 0], Number(k === n)); shown = n; }
      order.forEach((at, i) => { const x = (at % 20 - 9.5) * 1.92, z = (Math.floor(at / 20) - 2) * 2.2, no = i < wrong, line = (m, [p, q], [v, w]) => m.put(at, [x + (p + v) / 2, 0.75, z + (q + w) / 2], [Math.hypot(v - p, w - q) + 0.3, 0.7, 0.38], [0, Math.atan2(q - w, v - p), 0], no ? HOT : h.ink); if (no) { line(one, [-0.55, -0.6], [0.55, 0.6]); line(two, [-0.55, 0.6], [0.55, -0.6]); } else { line(one, [-0.65, 0.05], [-0.2, 0.6]); line(two, [-0.2, 0.6], [0.65, -0.65]); } }); one.done(); two.done();
    };
  },
  /* a ladder of letters opens, and each half gets a new other half out of the crowd on the table: only the letter that fits goes in. One that does not is set all the same, red and too long; it is taken
     out again, and the right one comes. The hand carries the fork along */
  beyond: h => {
    const g = h.group(), n = 9, wide = 4.2, BAD = 2, KINDS = [[BLUE, 3.3], [AMBER, 1.9], ['#4f9a86', 3.3], ['#a8688f', 1.9]], TWO = 5.2, old = [0, 3, 1, 2, 0, 1, 3, 2, 1], fits = k => k ^ 1, r = rnd(6), X = i => (i - (n - 1) / 2) * wide;
    const b = boxes(h, g, 4 * n + 1), dark = rods(h, g, 2 * (n - 1), h.ink), pale = rods(h, g, 2 * (n - 1), WHITE), ends = balls(h, g, 4 * n), heap = [...Array(2 * n + 1)].map((_, k) => [((k * 7) % 19 - 9) * 2.05, 2.4 + 1.5 * r(), 4 * r() - 2, (r() - 0.5) * 0.9, r() * 6]);
    return (u, t) => {
      const f = mix(1, n + 2.2, u); let c = 0, e = 0; const rails = [[], []], news = [[], []];
      const block = (x, y, z, k, turn = 0, col = KINDS[k][0], long = KINDS[k][1]) => b.put(c++, [x, y, z], [3.3, long, 3.3], [0, 0, turn], col);
      /* on its way from the table to its place, v from 0 to 1 */
      const comes = (k, m, v, x, y, col, long) => { const [hx, hy, hz, a, q] = heap[m], s = ss(0, 1, v), shake = (1 - s) * (0.25 + 0.5 * u); block(mix(hx, x, s) + shake * S(t * 5 + q), mix(hy, y, s) + shake * Math.abs(S(t * 6 + q * 2)), mix(hz, 0, s) + 3 * S(s * Math.PI), k, a * (1 - s), col, long); };
      for (let i = 0; i < n; i++) for (const [j, s] of [[0, 1], [1, -1]]) {
        /* s: the upper half and the lower. Its own letter stands on its rail; the new one comes from between the two */
        const k = j ? fits(old[i]) : old[i], open = ss(0, 1.7, f - i), rail = 22.5 + s * (TWO / 2 + 0.4 + 7.6 * open), own = rail - s * (0.4 + KINDS[k][1] / 2), at = rail - s * (0.4 + KINDS[k][1] + KINDS[fits(k)][1] / 2), wrong = i === BAD && !j, v = f - i - (wrong ? 7.1 : 1.1);
        rails[j].push([X(i), rail, 0]); block(X(i), own, 0, k); comes(fits(k), 2 * i + j, clamp(v), X(i), at);
        if (wrong) { const went = clamp(f - i - 6.1); if (went === 0) { const long = KINDS[k][1] > 3 ? 3.3 : 4.6; comes(k, 2 * n, clamp(f - i - 1.1), X(i), rail - s * (0.4 + KINDS[k][1] + long / 2), HOT, long); if (f - i > 2.1) news[j][i] = [X(i), rail - s * (0.8 + KINDS[k][1] + long), 0]; } else { const [hx, hy, hz] = heap[2 * n], z = ss(0, 1, went); block(mix(X(i), hx, z), mix(at, hy, z), mix(0, hz, z) + 5 * S(z * Math.PI), k, 0.5 * z, HOT, 3.3); } }
        if (v > 0.999) news[j][i] = [X(i), rail - s * (TWO + 0.8), 0];
      }
      for (const [list, m] of [[rails, dark], [news, pale]]) { let q = 0; for (const l of list) for (let i = 0; i < n; i++) { if (!l[i]) continue; ends.put(e++, l[i], [1.3, 1.3, 1.3], null, m === dark ? h.ink : WHITE); if (l[i + 1]) m.rod(q++, l[i], l[i + 1], 1.3); } m.done(q); }
      b.done(c); ends.done(e);
    };
  }
};
