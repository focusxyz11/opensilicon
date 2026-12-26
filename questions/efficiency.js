/* Every dot an answer, as large as the energy it takes, against the ring of all that is spent today; and where it goes. The
   hand holds how cheap an answer gets, how the world's appetite bends the line, and a ring round all that may be spent: who
   comes after that is turned away. From the second time on it holds the price as well. */
import engine, { MOST, wantOf } from '../engines/rebound.js';
import { hands } from '../kit/hands.js';
import { pct, times } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CHEAPEST = 6.8, LEAST = 0.4, HUNGRIEST = 1.5, DOTS = 40, HIGH = Math.log(3.4), DEEP = Math.log(8.4);   // how far the chart goes, above today and below it: as far as any line can come
const H = hands('efficiency', { cheaper: 2, appetite: 1, passed: 1, limit: 2.4 }, (u, v, s) => { s.cheaper = 8 ** (u * 0.92); s.appetite = LEAST + (HUNGRIEST - LEAST) * v; });
/* which half is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; return [0.36, H.s.turn % 3 === 2 ? 0.95 : 0.66]; },
  input: (u, v) => { const s = H.state(u, v); return { cheaper: s.cheaper, appetite: s.appetite, passed: s.passed, limit: Math.min(MOST, s.limit) }; },
  read: (o, say, i) => {
    const away = o.values.away > 0.004, dear = o.values.price > 1 / i.cheaper + 0.01;
    return { reads: [[pct(1 / i.cheaper, 0), 'each', i.cheaper < 3.95], [times(o.values.given), 'asked'], [times(o.values.total), 'total', o.values.total > 1.01]], score: null, said: say(`labels.${away && dear ? 'both' : away ? 'gaveAway' : dear ? 'gavePrice' : 'gaveNone'}`, { energy: pct(o.values.total, 0), away: pct(o.values.away, 0), price: pct(o.values.price, 0) }) };
  },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab } = g, wide = B.w > 560, priced = h.turn > 0, below = priced ? (wide ? 58 : 36) : 0, lw = wide ? B.w * 0.46 : B.w, all = wide ? B.h : B.h * 0.62, lh = all - below, R = Math.min(lw, lh - 22) * 0.3, cx = B.x + lw / 2, cy = B.y + 22 + (lh - 22) / 2;
    /* the answers, from the middle outward: those within today's ring, those beyond it, and those turned away */
    const n = Math.round(DOTS * o.values.asked), s = R / Math.sqrt(DOTS * i.cheaper), ring = R * Math.sqrt(i.limit);
    for (let k = 0; k < n; k++) {
      const q = s * Math.sqrt(k + 0.5), a = k * 2.399963, x = cx + q * Math.cos(a), y = cy + q * Math.sin(a), r = Math.max(0.9, s * 0.47);
      if (k >= DOTS * o.values.given) g.ring(x, y, r * 0.86, P.quiet, 1, 0.55); else g.dot(x, y, r, q > R ? P.hot : P.ink, q > R ? 0.72 : 0.66);
    }
    g.ring(cx, cy, R, P.ink, 1.6, 0.9, [6, 5]);
    /* of the limit and the appetite one holds just now, and it is plain which: the other one is pale */
    const full = o.values.away > 1e-6, knob = ([x, y], holds) => { if (holds) g.knob(x, y); else { g.dot(x, y, 10, '#f5f2eb'); g.dot(x, y, 7, P.accent, 0.38); } };
    g.ring(cx, cy, ring, P.accent, h.over === 'limit' ? 3 : 2, full || h.over === 'limit' ? 1 : 0.35);
    const a = wide ? -0.62 : 0.4, grip = [cx + ring * Math.cos(a), cy + ring * Math.sin(a)], dist = p => Math.hypot(p[0] - cx, p[1] - cy);
    h.hold('limit', { at: grip, near: p => Math.abs(dist(p) - ring) < 13 || Math.hypot(p[0] - grip[0], p[1] - grip[1]) < 24, by: [R / 25, R / 25], to: (p, st) => { st.limit = clamp((dist(p) / R) ** 2, 0.3, 2.7); } });
    knob(grip, full); lab(Math.max(grip[0] + 15, cx + Math.sqrt(Math.max(0, Math.max(R, s * Math.sqrt(n)) ** 2 - (grip[1] - cy) ** 2)) + 12), grip[1] - (wide ? 14 : 2), say('labels.limit'), 'l', full);   // beside all the dots
    h.way(cx, B.y - 8, say('labels.today'), 'machine/real.supply', 'c');
    if (o.values.away > 0.004 && wide) lab(cx, cy + Math.max(R, ring, s * Math.sqrt(n)) + 10, say('labels.away'), 'c');
    const cheap = i.cheaper >= 3.95, less = o.values.total < 0.995;
    if (!cheap || !less) saying(say(`labels.${cheap ? 'much' : less ? 'dear' : 'neither'}`));

    /* what one answer costs those who ask: the energy in it, and what is kept of the saving */
    if (priced) {
      const w = wide ? Math.min(lw - 20, 300) : lw - 176, x = wide ? cx - w / 2 : B.x + 154, y = B.y + all - 26, cost = 1 / i.cheaper, X = x + w * o.values.price;
      g.box(x, y, w, 12, P.ink, 0.08); g.box(x, y, w * o.values.price, 12, P.warm, 0.75); g.box(x, y, w * cost, 12, P.ink, 0.75);
      const name = say(o.values.price - cost < 0.005 ? 'labels.floor' : 'labels.price');   // why it goes no lower
      if (wide) lab(x + w, y - 22, name, 'r'); else lab(B.x, y - 1, name);
      h.hold('price', { at: [X, y + 6], by: [w / 50, 0], to: ([px], st) => { st.passed = clamp((1 - (px - x) / w) / Math.max(0.02, 1 - cost), 0, 1); } });
      g.knob(X, y + 6);
    }

    /* where the whole of it goes, as an answer gets cheaper */
    const px = wide ? B.x + lw + 50 : B.x, py = wide ? B.y + 10 : B.y + all + 16, w = B.x + B.w - px - 22, high = B.y + B.h - py - 26, X = k => px + w * Math.log(k) / Math.log(8), Y = t => clamp(py + high * (0.5 - Math.log(t) / (2 * (t > 1 ? HIGH : DEEP))), py, py + high), up = o.values.total > 1.01;
    const along = f => Array.from({ length: 61 }, (_, k) => { const m = 8 ** (k / 60); return [X(m), Y(f(wantOf(1 / m, i.appetite, i.passed)))]; });
    g.box(px, py, w, high / 2, P.hot, 0.07); g.box(px, py + high / 2, w, high / 2, P.accent, 0.08); g.line([[px, py + high / 2], [px + w, py + high / 2]], P.quiet, 1, [6, 5]);
    g.line(along(t => t), up ? P.hot : P.ink, 2, [3, 5], 0.6);
    g.line(along(t => Math.min(t, i.limit)), up ? P.hot : P.ink, 2.8);
    if (high > 68) { const m = wide ? 10 : 5; lab(px + (wide ? 12 : 8), py + m, say('labels.more')); lab(px + (wide ? 12 : 8), py + high - m - 14, say('labels.less')); }   // in a very low chart the line would run through them
    h.way(px + w / 2 - (wide ? 0 : 8), py + high + 7, say('labels.cheaper'), 'lowwires/real.supply', 'c');
    const end = [X(8), Y(wantOf(1 / 8, i.appetite, i.passed))], least = 1 - i.passed * 7 / 8;
    h.hold('appetite', { at: end, by: [0, high / 40], to: ([, y], st) => { if (least > 0.97) return; const f = 0.5 - (y - py) / high, t = Math.exp(f * 2 * (f > 0 ? HIGH : DEEP)); st.appetite = clamp(Math.log(t * 8) / -Math.log(least), LEAST, HUNGRIEST); } });
    knob(end, !full); lab(end[0] - 2, end[1] + (up || end[1] < py + high / 2 ? -30 : 15), say('labels.appetite'), 'r', !full);   // on the side the line does not come from
    const dot = [X(i.cheaper), Y(o.values.total)];
    h.hold('cheaper', { at: dot, by: [w / 50, 0], to: ([x], st) => { st.cheaper = clamp(8 ** ((x - px) / w), 1, CHEAPEST); } });
    g.knob(...dot);
  })
};
