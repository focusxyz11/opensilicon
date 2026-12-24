/* One sum, kept two ways in the same shaking world. Above, currents that join into one river, and where it came out in
   forty-eight tries; under it the same sum as eight exact bits, tried as often. The hand opens and closes each current, and
   holds the shaking. The second time the currents have some of their shaking in common. */
import engine, { COMMON, STREAMS, asInput } from '../engines/sums.js';
import { mulberry } from '../engines/copies.js';
import { hands } from '../lab/hands.js';
import { pct, times } from '../kit/say.js';

const TRIES = 48, FULL = 255, r = mulberry(5), gauss = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = t => t * t * (3 - 2 * t);
const SHAKES = Array.from({ length: TRIES }, () => ({ own: Array.from({ length: STREAMS }, gauss), all: gauss(), bits: Array.from({ length: 8 }, r) }));
/* how a bank shakes, along the way: a few slow waves, the same every time, so that a hand only makes them larger */
const WAVES = Array.from({ length: STREAMS + 2 }, () => Array.from({ length: 4 }, (_, k) => [(k + 2) * (0.8 + 0.5 * r()), 2 * Math.PI * r(), 1 / Math.sqrt(k + 1.5)])), wave = (k, t) => WAVES[k].reduce((s, [f, at, a]) => s + a * Math.sin(2 * Math.PI * f * t * 1.6 + at), 0);
const START = [0.5, 0.62, 0.34, 0.7, 0.45, 0, 0, 0, 0];
const H = hands('physics', { noise: 0.15, streams: START }, (u, v, s) => { s.noise = 0.02 + 0.48 * u; s.streams = START.map((a, k) => (k < Math.round(v * STREAMS) ? 1 : a)); });
export default {
  engine, two: true, better: 'high',
  get start() { return H.begin([0.13 / 0.48, 0]); },
  input: (u, v) => { const s = H.state(u, v); return { noise: s.noise, common: s.turn % 2 ? COMMON : 0, ...asInput(s.streams) }; },
  read: (o, say, i) => ({ reads: [[pct(o.values.matter, 1), 'matter', !o.passes], [pct(o.values.bits, o.values.bits < 0.001 ? 3 : 1), 'bits', o.values.bits > 0.05], [times(o.values.current), 'current']], score: i.noise, said: pct(i.noise, 0) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, c } = g, wide = B.w > 560, top = B.y + 14, low = B.h * (wide ? 0.21 : 0.22), quake = B.h * 0.15, tall = B.h - low - quake - 14, pitch = tall / STREAMS, T = pitch * 0.86, mid = top + tall / 2, flow = h.s.streams, ends = B.w * (wide ? 0.6 : 0.56), xs = B.x + ends * 0.34, xj = B.x + ends * 0.72, xe = B.x + ends;
    const common = i.common, sum = o.values.current, shakes = (k, x) => i.noise * T * 0.75 * (Math.sqrt(1 - common) * wave(k, (x - B.x) / ends) + Math.sqrt(common) * wave(STREAMS + 1, (x - B.x) / ends));
    /* the river: every open current with its own shake, side by side once they have met */
    let over = 0; const open = flow.map((a, k) => ({ a, k, at: 0 })).filter(e => e.a > 0).map(e => { const at = over; over += e.a; return { ...e, at }; }), xsOf = Array.from({ length: 61 }, (_, n) => B.x + (xe - B.x) * n / 60);
    const edge = open.map(({ a, k, at }) => xsOf.map(x => { const t = ease(clamp((x - xs) / (xj - xs), 0, 1)), y0 = top + (k + 0.5) * pitch - a * T / 2, y1 = mid + (at - sum / 2) * T; return [x, y0 + (y1 - y0) * t, a * T]; }));
    edge.forEach((e, n) => {
      const { k } = open[n], before = open.slice(0, n), pushed = (x, j) => before.slice(0, j).reduce((s, b) => s + shakes(b.k, x), 0);
      const joined = x => ease(clamp((x - xs) / (xj - xs), 0, 1)), all = x => open.reduce((s, b) => s + shakes(b.k, x), 0);
      const up = e.map(([x, y]) => [x, y + joined(x) * (pushed(x, n) - all(x) / 2) - (1 - joined(x)) * shakes(k, x) / 2]), down = e.map(([x, y, w], j) => [x, Math.max(up[j][1], up[j][1] + w + shakes(k, x))]);
      c.save(); c.globalAlpha = 0.62 + 0.2 * (n % 2); c.fillStyle = P.warm; c.beginPath(); up.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); down.reverse().forEach(p => c.lineTo(...p)); c.fill(); c.restore();
    });
    /* where the sum came out, try after try, against where it should: as far off as the river, which is drawn at its own size */
    const x0 = xe + (wide ? 34 : 16), w = B.x + B.w - x0, amp = tall / 2, X = k => x0 + w * (k + 0.5) / TRIES, tries = (y, half, off) => {
      g.box(x0, y - half * 0.05 / 0.3, w, half * 0.1 / 0.3, P.accent, 0.12); g.line([[x0, y], [x0 + w, y]], P.quiet, 1);
      SHAKES.forEach((s, k) => { const e = off(s), far = Math.abs(e) > 0.05, yy = y - clamp(e, -0.3, 0.3) / 0.3 * half; if (Math.abs(e) > 1e-4) g.line([[X(k), y], [X(k), yy]], far ? P.hot : P.ink, 1, null, 0.28); g.dot(X(k), yy, wide ? 3 : 2.1, far ? P.hot : P.ink); });
    };
    tries(mid, amp, s => (sum ? i.noise * open.reduce((n, { k }) => n + Math.sqrt(1 - common) * s.own[k] + Math.sqrt(common) * s.all, 0) / sum : 1));
    /* the same sum as eight bits, and each of them can flip */
    const yb = B.y + B.h - low / 2, value = Math.round(sum / STREAMS * FULL), q = Math.min(low * 0.42, ends / 11.5), gap = (ends - q) / 7.6;
    for (let k = 0; k < 8; k++) { const x = B.x + k * gap; (value >> (7 - k)) & 1 ? g.box(x, yb - q / 2, q, q, P.ink) : g.frame(x, yb - q / 2, q, q, P.ink, 1.5); }
    tries(yb, low * 0.5, s => { let v = value; s.bits.forEach((u, k) => { if (u < o.values.bits) v ^= 1 << k; }); return (v - value) / FULL; });
    /* the shaking both of them feel, taken by one of its crests */
    const ys = top + tall + quake / 2 + 4, high = quake * 0.42, long = 6, turn = x => 2 * Math.PI * long * (x - B.x) / ends, yq = x => ys - i.noise / 0.5 * high * Math.cos(turn(x) - Math.PI) * (0.75 + 0.25 * Math.cos((turn(x) - 5 * Math.PI) * 0.62)), xk = B.x + ends * 2.5 / long;
    g.line(Array.from({ length: 161 }, (_, n) => { const x = B.x + ends * n / 160; return [x, yq(x)]; }), P.quiet, 1.8);
    h.hold('noise', { at: [xk, yq(xk)], on: [B.x, ys - quake / 2, ends, quake], to: ([, y], s) => { s.noise = clamp((ys - y) / high * 0.5, 0.02, 0.5); }, by: [0, high / 25] });
    g.knob(xk, yq(xk));
    /* each current: how far it is open */
    const from = B.x + 8, far = ends * 0.3;
    flow.forEach((a, k) => { const y = top + (k + 0.5) * pitch, x = from + a * far; if (!a) g.line([[from, y], [from + far, y]], P.quiet, 1, [3, 5], 0.7); g.dot(x, y, wide ? 8.5 : 7, '#f5f2eb'); g.dot(x, y, wide ? 6 : 5, P.accent); h.hold(`c${k + 1}`, { at: [x, y], on: [B.x - 8, y - pitch / 2, far + 30, pitch], to: ([to], s) => { const v = clamp((to - from) / far, 0, 1); s.streams = s.streams.map((b, j) => (j === k ? (v < 0.04 ? 0 : v) : b)); }, by: [far / 20, 0] }); });
    h.way(x0 + w / 2, B.y - 12, say('labels.matter'), 'switch/larger.electrons', 'c'); h.way(x0 + w / 2, yb - low * 0.5 - 24, say('labels.bits'), 'blocks/larger.digit', 'c');
  })
};
