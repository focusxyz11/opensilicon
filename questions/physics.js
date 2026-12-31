/* One sum, kept two ways in the same shaking world. Above, a pool of current behind six gates: what each lets through joins the
   rest on its way down, and how wide they are together is the sum. Where it came out in forty-eight tries lies in a heap under
   it, over the place where it should have come out, and under the heap the bar that is judged: how far off they are on average. Once
   that was near enough, and from then on, the same sum stands under it as eight exact bits, tried as often, in a heap of the
   same kind on the same scale, to be shaken harder. The six gates are small and alike; what shakes everything is one large grip by itself, with its
   name on it. Neither is enough alone. The second time the currents have some of their shaking in common. */
import engine, { COMMON, LEAST, STREAMS, asInput } from '../engines/sums.js';
import { runEngine } from '../engines/contract.js';
import { erfc } from '../engines/signal.js';
import { mulberry } from '../engines/copies.js';
import { hands } from '../kit/hands.js';
import { pct } from '../kit/say.js';

/* the forty-eight tries stand for very many, so that a heap and the number under it tell the same: those of the currents lie as chance spreads them, one for
   each forty-eighth of all; those of the bits are a throw of the dice, and TRUE is one that is wrong about as often as the law says */
const TRIES = 48, FULL = 255, TRUE = 20332, r = mulberry(5), dice = mulberry(TRUE), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = t => t * t * (3 - 2 * t);
export const THROWS = Array.from({ length: TRIES }, () => Array.from({ length: 8 }, dice)), LIES = THROWS.map((_, k) => { let a = -5, b = 5; for (let n = 0; n < 40; n++) { const m = (a + b) / 2; if (1 - erfc(m / Math.SQRT2) / 2 < (k + 0.5) / TRIES) a = m; else b = m; } return a; });
/* how a current shakes, along the way: a few slow waves, the same every time, so that a hand only makes them larger */
const WAVES = Array.from({ length: STREAMS + 2 }, () => Array.from({ length: 4 }, (_, k) => [(k + 2) * (0.8 + 0.5 * r()), 2 * Math.PI * r(), 1 / Math.sqrt(k + 1.5)])), wave = (k, t) => WAVES[k].reduce((s, [f, at, a]) => s + a * Math.sin(2 * Math.PI * f * t * 1.6 + at), 0);
export const AT = 0.2, START = [0.5, 0.62, 0.34, 0.7, 0.45, 0];
const H = hands('physics', { noise: AT, streams: START, met: false }, (u, v, s) => { s.noise = 0.02 + 0.48 * u; s.streams = START.map((a, k) => (k < Math.round(v * STREAMS) ? 1 : a)); });
/* the tries as a heap, in columns: NEAR, how many of them are GOOD to either side, and FAR, how many there is room for. Each try falls into its own column, the
   farthest first, and rolls down where the heap is steep, as sand does, but never over the edge of what is good; what is farther off than there is room for lies low at the end */
export const GOOD = 0.05, heapOf = (offs, NEAR, FAR) => { const STEP = GOOD / NEAR; const high = new Map(), at = c => high.get(c) ?? 0, good = c => c >= -NEAR && c < NEAR; return offs.map((e, k) => ({ e, k })).sort((a, b) => Math.abs(b.e) - Math.abs(a.e)).map(({ e, k }) => { const fine = Math.abs(e) <= GOOD; let c = Math.abs(e) < 1e-4 ? -(k % 2) : clamp(Math.floor(e / STEP), fine ? -NEAR : -FAR, fine ? NEAR - 1 : FAR - 1); if (!fine && good(c)) c = e > 0 ? NEAR : -NEAR - 1; const past = Math.abs(e) > FAR * STEP ? Math.sign(e) : 0; if (past) while (at(c) > 3) c -= past; else for (;;) { const next = (k % 2 ? [c - 1, c + 1] : [c + 1, c - 1]).find(n => n >= -FAR && n < FAR && good(n) === good(c) && at(n) < at(c) - 1); if (next === undefined) break; c = next; } high.set(c, at(c) + 1); return { c, up: at(c) - 1, fine, past }; }); };
/* why it is too far off. Shaken so hard that not even six open gates would do, that is said; else every current brings a shake as large as any other's, so a thin one brings more of
   it than of the sum, and those of many partly cancel. Whoever goes on shaking once it was near enough is told which of the two has given way (met) */
export function whyFar(i, met) {
  const streams = Array.from({ length: STREAMS }, (_, k) => i[`c${k + 1}`]), at = c => runEngine(engine, { ...i, ...asInput(c) }), open = streams.some(a => a);
  if (i.noise < LEAST - 1e-9) return 'labels.calm';
  if (!open) return 'labels.few';
  if (!at(Array(STREAMS).fill(1)).passes) return !met ? 'lost' : at(streams).values.bits > GOOD ? 'labels.neither' : 'labels.exact';
  return streams.some(a => a > 0 && a < 0.6) ? 'labels.thin' : streams.some(a => !a) ? 'labels.few' : 'labels.thin';
}
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { return H.begin([(AT - 0.02) / 0.48, 0]); },
  input: (u, v) => { const s = H.state(u, v); return { noise: Math.round(100 * s.noise) / 100, common: s.turn % 2 ? COMMON : 0, ...asInput(s.streams) }; },
  /* what is a little more than good enough is not rounded down to it */
  read: (o, say, i) => { const off = v => pct(Math.ceil(v * 1000 - 1e-9) / 1000, 1); return { reads: [[off(o.values.matter), 'matter', o.values.matter > GOOD], ...(H.s.met ? [[off(o.values.bits), 'bits', o.values.bits > GOOD]] : []), [pct(i.noise, 0), 'noise', i.noise < LEAST - 1e-9]], score: null, said: '' }; },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, c, lab } = g, w = Math.min(B.w, 620), x0 = B.x + (B.w - w) / 2, mx = x0 + w / 2, wide = w > 380, NEAR = wide ? 4 : 5, FAR = 7 * NEAR, STEP = GOOD / NEAR, col = w / (2 * FAR), pile = col * (wide ? 9 : 8) + 2, bit = wide ? 17 : g.H < 270 ? 0 : 11, name = 18;   // on a low page the bits have only their name
    /* from the top: the pool, its gates, the way down, the heap, the bits, their heap, the shaking */
    const pool = name + (wide ? 12 : 5), gate = pool + (wide ? 16 : 8), grip = wide ? 32 : 26, ys = g.H - (wide ? 24 : 19), two = ys - (wide ? 34 : 25), yb = two - pile - bit - (wide ? 10 : 3), apart = h.ease('apart', (h.s.met ||= o.passes) ? 1 : 0, 0.25), one = two - 20 + (yb - (wide ? 24 : 9) - two + 20) * apart, top = one - pile, neck = top - (wide ? 6 : 1);
    const pitch = w / STREAMS, T = pitch * 0.64, from = k => x0 + pitch * k + (pitch - T) / 2, flow = h.s.streams.map((a, k) => h.ease(`c${k}`, a, h.held ? 0.001 : 0.16)), sum = flow.reduce((s, a) => s + a, 0), thin = wide ? 0.42 : 0.5, common = i.common;
    /* what should come out, and how far off is still good: one strip under both heaps */
    g.box(mx - NEAR * col, top - 2, 2 * NEAR * col, one + (two - one) * apart - top + 2, P.accent, 0.13);
    /* the currents: each as wide as its gate is open, each with its own shake, side by side once they have met */
    const from0 = gate, steps = Array.from({ length: 141 }, (_, n) => n / 140), y = t => from0 + (neck - from0) * t, meet = t => ease(clamp((t - 0.12) / 0.6, 0, 1)), shake = (k, t) => i.noise * T * 0.8 * Math.min(1, t * 6) * (Math.sqrt(1 - common) * wave(k, t) + Math.sqrt(common) * wave(STREAMS + 1, t));
    const open = flow.map((a, k) => ({ a, k })).filter(e => e.a > 0), banks = steps.map(t => { const m = meet(t), s = 1 + (thin - 1) * ease(clamp((t - 0.3) / 0.6, 0, 1)), wides = open.map(({ a, k }) => Math.max(1, (a * T + shake(k, t)) * s)), all = wides.reduce((n, v) => n + v, 0); let x = mx - all / 2; return wides.map((v, n) => { const own = from(open[n].k) + shake(open[n].k, t) * 0.5, at = own + (x - own) * m; x += v; return [at, at + v]; }); });
    const fade = c.createLinearGradient(0, neck - (wide ? 40 : 18), 0, neck); fade.addColorStop(0, P.warm); fade.addColorStop(1, 'rgba(227,162,79,0)');
    g.box(x0, pool, w, gate - pool, P.warm, 0.95);
    open.forEach((e, n) => { c.save(); c.globalAlpha = 0.68 + 0.27 * (e.k % 2); c.fillStyle = fade; c.beginPath(); steps.forEach((t, j) => (j ? c.lineTo(banks[j][n][0], y(t)) : c.moveTo(banks[j][n][0], y(t)))); for (let j = steps.length - 1; j >= 0; j--) c.lineTo(banks[j][n][1], y(steps[j])); c.fill(); c.restore(); });
    /* a heap on its ground, and in the ground how far off they are on average, to either side: that is what is judged */
    const heap = (ground, offs, mean) => {
      g.line([[x0, ground], [x0 + w, ground]], P.faint, 1); for (const q of heapOf(offs, NEAR, FAR)) { const x = mx + (q.c + 0.5) * col, yy = ground - (q.up + 0.5) * col - 1; if (q.past) { c.fillStyle = P.hot; c.beginPath(); c.moveTo(x + q.past * col * 0.6, yy); c.lineTo(x - q.past * col * 0.4, yy - col * 0.5); c.lineTo(x - q.past * col * 0.4, yy + col * 0.5); c.fill(); } else g.dot(x, yy, col * 0.45, q.fine ? P.ink : P.hot); }
      const m = Math.min(mean / STEP, FAR) * col; g.box(mx - m, ground + 2, 2 * m, 5, mean > GOOD ? P.hot : P.ink); return m;
    };
    const m = heap(one, LIES.map(q => (o.values.current > 0 ? q * o.spread : -1)), o.values.matter);
    /* the same sum as eight bits, and each of them can flip: it comes once the sum above was near enough */
    const value = Math.round(o.values.current / STREAMS * FULL), gap = bit + (wide ? 5 : 3); c.save(); c.beginPath(); c.rect(0, yb - 4, g.W, (two - yb + 14) * clamp(2 * apart - 1, 0, 1)); c.clip(); c.textAlign = 'center';
    if (bit && apart > 0.5) for (let k = 0; k < 8; k++) { const x = mx - 4 * gap + k * gap + (gap - bit) / 2, on = (value >> (7 - k)) & 1; if (on) g.box(x, yb, bit, bit, P.ink); else { g.box(x, yb, bit, bit, '#fffdf8'); g.frame(x, yb, bit, bit, P.ink, 1.2); } if (wide) { c.font = '600 11.5px Inter, system-ui, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = on ? '#fffdf8' : P.ink; c.fillText(on, x + bit / 2, yb + bit / 2 + 1); } }
    if (apart > 0.5) heap(two, THROWS.map(t => (t.reduce((v, u, k) => (u < o.values.bits ? v ^ (1 << k) : v), value) - value) / FULL), o.values.bits); c.restore();
    { const room = x0 + w - 74, at = Math.min(mx + Math.max(m, NEAR * col, apart > 0.5 ? 4 * gap : 0) + 8, room); lab(at, one + (m > at - mx - 8 ? 9 : 5), say('labels.mean')); }
    /* what shakes both of them: a wave that grows wilder along its way, and one grip that goes along it */
    c.font = '600 13.5px Inter, system-ui, sans-serif'; const text = `‹ ${say('labels.shaking')} ›`, long = c.measureText(text).width + 34, start = x0 + long / 2, till = x0 + w - long / 2, xk = start + (till - start) * (h.s.noise - 0.02) / 0.48, high = wide ? 13 : 11, tall = wide ? 34 : 30, yq = x => ys - high * (0.06 + 0.94 * (x - x0) / w) * Math.sin(2 * Math.PI * 17 * (x - x0) / w), way = (a, b) => Array.from({ length: 1 + Math.max(1, Math.ceil((b - a) / 2)) }, (_, n) => { const x = Math.min(b, a + n * 2); return [x, yq(x)]; });
    g.line(way(xk, x0 + w), P.quiet, 1.4, null, 0.6); g.line(way(x0, xk), P.ink, 2);
    /* held at its end, so that the ring of the keys does not lie over its name */
    const end = long / 2 + 3; h.hold('noise', { at: [xk - end, ys], on: [xk - end - 7, ys - 24, 2 * end + 14, 48], to: ([x], s) => { s.noise = clamp(0.02 + 0.48 * (x + end - start) / (till - start), 0.02, 0.5); }, by: [(till - start) / 48, 0] });
    c.fillStyle = P.accent; c.beginPath(); c.roundRect(xk - long / 2, ys - tall / 2, long, tall, tall / 2); c.fill(); lab(xk, ys - 6.5, text, 'c', true, '#fff');
    /* the gates: a plate in the mouth of each current, and the grip at the end of it is the current's own edge */
    flow.forEach((a, k) => { const x = from(k) + a * T, end = x0 + pitch * (k + 1); g.box(k ? from(k) - (pitch - T) : x0, gate - 3, (k ? pitch - T : (pitch - T) / 2), 6, P.ink); g.box(x, gate - 2.5, from(k) + T - x, 5, P.quiet); if (k === STREAMS - 1) g.box(from(k) + T, gate - 3, end - from(k) - T, 6, P.ink); });
    flow.forEach((a, k) => { const x = from(k) + a * T, over = h.hold(`c${k + 1}`, { at: [x, gate], on: [x0 + pitch * k, pool - 18, pitch, gate + 38 - pool + 18], to: ([to], s) => { const v = clamp((to - from(k)) / T, 0, 1); s.streams = s.streams.map((b, j) => (j === k ? (v < 0.04 ? 0 : v) : b)); }, by: [T / 20, 0] }), n = over ? 7 : 6; c.fillStyle = '#fffdf8'; c.beginPath(); c.roundRect(x - n - 1.5, gate - grip / 2 - 1.5, 2 * n + 3, grip + 3, n + 1.5); c.fill(); c.fillStyle = P.accent; c.beginPath(); c.roundRect(x - n, gate - grip / 2, 2 * n, grip, n); c.fill(); });
    /* the names, each on what it names */
    if (!common || w > 300) lab(x0, 2, say('labels.gates')); if (common) lab(x0 + w, 2, say('labels.together'), 'r');
    const low = pile - 2; h.way(x0, one - low, say('labels.matter', { n: TRIES }), 'switch/larger.electrons'); if (apart > 0.9) h.way(x0, two - low, say('labels.bits'), 'blocks/stack.adder'); lab(mx + NEAR * col + 8, one - low, say('labels.good'), 'l', false, P.accent);
    if (typeof document !== 'undefined') saying(say(whyFar(i, h.s.met)));
  })
};
