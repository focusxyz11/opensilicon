/* One sum, kept two ways in the same shaking world. Above, currents that join into one river, and where it came out in
   forty-eight tries; under it the same sum as eight exact bits, tried as often. The hand opens and closes each current, and
   holds the shaking; neither is enough alone. The second time the currents have some of their shaking in common. */
import engine, { COMMON, LEAST, STREAMS, asInput } from '../engines/sums.js';
import { mulberry } from '../engines/copies.js';
import { hands } from '../kit/hands.js';
import { pct } from '../kit/say.js';

const TRIES = 48, FULL = 255, r = mulberry(5), gauss = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = t => t * t * (3 - 2 * t);
const SHAKES = Array.from({ length: TRIES }, () => ({ own: Array.from({ length: STREAMS }, gauss), all: gauss(), bits: Array.from({ length: 8 }, r) }));
/* how a bank shakes, along the way: a few slow waves, the same every time, so that a hand only makes them larger */
const WAVES = Array.from({ length: STREAMS + 2 }, () => Array.from({ length: 4 }, (_, k) => [(k + 2) * (0.8 + 0.5 * r()), 2 * Math.PI * r(), 1 / Math.sqrt(k + 1.5)])), wave = (k, t) => WAVES[k].reduce((s, [f, at, a]) => s + a * Math.sin(2 * Math.PI * f * t * 1.6 + at), 0);
export const AT = 0.2, START = [0.5, 0.62, 0.34, 0.7, 0.45, 0];
const H = hands('physics', { noise: AT, streams: START }, (u, v, s) => { s.noise = 0.02 + 0.48 * u; s.streams = START.map((a, k) => (k < Math.round(v * STREAMS) ? 1 : a)); });
export default {
  engine, two: true, better: null,
  get start() { return H.begin([(AT - 0.02) / 0.48, 0]); },
  input: (u, v) => { const s = H.state(u, v); return { noise: Math.round(100 * s.noise) / 100, common: s.turn % 2 ? COMMON : 0, ...asInput(s.streams) }; },
  read: (o, say, i) => ({ reads: [[pct(o.values.matter, 1), 'matter', o.values.matter > 0.05], [pct(i.noise, 0), 'noise', i.noise < LEAST - 1e-9], [pct(o.values.current / STREAMS, 0), 'current']], score: null, said: say('labels.gave', { n: pct(o.values.current / STREAMS, 0) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, c, lab } = g, wide = B.w > 560, top = B.y + 14, low = B.h * (wide ? 0.18 : 0.17), quake = Math.max(wide ? 0 : 36, B.h * (wide ? 0.14 : 0.12)), tall = B.h - low - quake - (wide ? 14 : 8), pitch = tall / STREAMS, T = pitch * 0.86, mid = top + tall / 2, flow = h.s.streams.map((a, k) => h.ease(`c${k}`, a, h.held ? 0.001 : 0.16)), ends = B.w * (wide ? 0.6 : 0.56), xs = B.x + ends * 0.44, xj = B.x + ends * 0.8, xe = B.x + ends, across = wide ? ends : B.w;   // on a narrow page the shaking and the bits take all of it, so that a finger finds them
    const common = i.common, sum = flow.reduce((s, a) => s + a, 0), shakes = (k, x) => i.noise * T * 0.75 * (Math.sqrt(1 - common) * wave(k, (x - B.x) / ends) + Math.sqrt(common) * wave(STREAMS + 1, (x - B.x) / ends));
    /* the river: every open current with its own shake, side by side once they have met */
    let over = 0; const open = flow.map((a, k) => ({ a, k, at: 0 })).filter(e => e.a > 0).map(e => { const at = over; over += e.a; return { ...e, at }; }), xsOf = Array.from({ length: 61 }, (_, n) => B.x + (xe - B.x) * n / 60);
    const edge = open.map(({ a, k, at }) => xsOf.map(x => { const t = ease(clamp((x - xs) / (xj - xs), 0, 1)), y0 = top + (k + 0.5) * pitch - a * T / 2, y1 = mid + (at - sum / 2) * T; return [x, y0 + (y1 - y0) * t, a * T]; }));
    edge.forEach((e, n) => {
      const { k } = open[n], before = open.slice(0, n), pushed = (x, j) => before.slice(0, j).reduce((s, b) => s + shakes(b.k, x), 0);
      const joined = x => ease(clamp((x - xs) / (xj - xs), 0, 1)), all = x => open.reduce((s, b) => s + shakes(b.k, x), 0);
      const up = e.map(([x, y]) => [x, y + joined(x) * (pushed(x, n) - all(x) / 2) - (1 - joined(x)) * shakes(k, x) / 2]), down = e.map(([x, y, w], j) => [x, Math.max(up[j][1], up[j][1] + w + shakes(k, x))]);
      c.save(); c.globalAlpha = 0.62 + 0.2 * (n % 2); c.fillStyle = P.warm; c.beginPath(); up.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); down.reverse().forEach(p => c.lineTo(...p)); c.fill(); c.restore();
    });
    /* where the sum came out, try after try, against where it should: as far off as the river; both sums in one scale, and what goes on past the picture ends in a point */
    const x0 = xe + (wide ? 34 : 16), w = B.x + B.w - x0, amp = tall / 2, X = k => x0 + w * (k + 0.5) / TRIES, tall1 = amp / 0.5, tries = (y, half, off) => {
      g.box(x0, y - tall1 * 0.05, w, tall1 * 0.1, P.accent, 0.12); g.line([[x0, y], [x0 + w, y]], P.quiet, 1);
      SHAKES.forEach((s, k) => { const e = off(s), far = Math.abs(e) > 0.05, yy = y - clamp(e * tall1, -half, half), on = Math.abs(e * tall1) > half, d = Math.sign(e); if (Math.abs(e) > 1e-4) g.line([[X(k), y], [X(k), yy]], far ? P.hot : P.ink, 1, null, 0.28); if (on) g.line([[X(k) - 2.6, yy + 3.2 * d], [X(k), yy], [X(k) + 2.6, yy + 3.2 * d]], P.hot, 1.4); else g.dot(X(k), yy, wide ? 3 : 2.1, far ? P.hot : P.ink); });
    };
    tries(mid, amp, s => (sum > 0 ? i.noise * open.reduce((n, { k }) => n + Math.sqrt(1 - common) * s.own[k] + Math.sqrt(common) * s.all, 0) / sum : 1));
    /* the same sum as eight bits, and each of them can flip */
    const yb = B.y + B.h - (wide ? low / 2 : low - 14), value = Math.round(o.values.current / STREAMS * FULL), q = Math.min(low * 0.42, wide ? 30 : 18), gap = (across - q) / (wide ? 7.6 : 7), under = yb + q / 2 + 8;
    for (let k = 0; k < 8; k++) { const x = B.x + k * gap; (value >> (7 - k)) & 1 ? g.box(x, yb - q / 2, q, q, P.ink) : g.frame(x, yb - q / 2, q, q, P.ink, 1.5); }
    tries(wide ? yb : under + 11, wide ? low * 0.5 : 13, s => { let v = value; s.bits.forEach((u, k) => { if (u < o.values.bits) v ^= 1 << k; }); return (v - value) / FULL; });
    /* the shaking both of them feel: a wave that grows wilder along its way, and the hand goes along it to as much as it wants */
    const from = B.x + 8, start = wide ? from : B.x + 64, far = ends * 0.4, ys = top + tall + quake / 2, high = quake * (wide ? 0.42 : 0.32), till = B.x + across - 8, xk = start + (till - start) * (h.s.noise - 0.02) / 0.48, yq = x => ys - high * (0.04 + 0.96 * (x - start) / (till - start)) * Math.sin(2 * Math.PI * 15 * (x - start) / (till - start)), way = (x0, x1) => Array.from({ length: 1 + Math.max(1, Math.ceil((x1 - x0) / 2)) }, (_, n, l) => { const x = Math.min(x1, x0 + n * 2); return [x, yq(x)]; });
    g.line(way(xk, till), P.quiet, 1.4, null, 0.55); g.line(way(start, xk), P.ink, 2);
    h.hold('noise', { at: [xk, ys], on: [B.x - 8, ys - Math.max(20, quake / 2), across + 16, Math.max(40, quake)], to: ([x], s) => { s.noise = clamp(0.02 + 0.48 * (x - start) / (till - start), 0.02, 0.5); }, by: [(till - start) / 48, 0] });
    g.knob(xk, ys);
    /* each current: how far it is open; a closed one leaves its bed, all the way to the river */
    flow.forEach((a, k) => { const y = top + (k + 0.5) * pitch, x = from + a * far; if (!a) { const y1 = mid + (flow.slice(0, k).reduce((s, b) => s + b, 0) - sum / 2) * T; g.line(xsOf.filter(q => q >= from && q <= xj).map(q => [q, y + (y1 - y) * ease(clamp((q - xs) / (xj - xs), 0, 1))]), P.warm, 1.6, [2, 6], 0.8); } g.dot(x, y, wide ? 8.5 : 9, '#f5f2eb'); g.dot(x, y, wide ? 6 : 6.5, P.accent); h.hold(`c${k + 1}`, { at: [x, y], on: [wide ? B.x - 14 : 0, y - pitch / 2, far + (wide ? 50 : 60), pitch], to: ([to], s) => { const v = clamp((to - from) / far, 0, 1); s.streams = s.streams.map((b, j) => (j === k ? (v < 0.04 ? 0 : v) : b)); }, by: [far / 20, 0] }); });
    /* the names, each on what it names: the river, the shaking, the same sum in bits, and the tries that both had */
    h.way(B.x, B.y - 12, say('labels.matter'), 'switch/larger.electrons'); h.way(B.x, under, say('labels.bits'), 'blocks/stack.adder');
    lab(B.x, wide ? ys + 11 : ys - 7, say('labels.shaking')); lab(x0 + w, B.y - 11, say('labels.tries', { n: TRIES }), 'r');
  })
};
