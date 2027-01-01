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
    const away = o.values.away > 0.005, dear = o.values.price > 1 / i.cheaper + 0.01;
    return { reads: [[pct(1 / i.cheaper, 0), 'each', i.cheaper < 3.95], [times(o.values.given), 'asked'], [times(o.values.total), 'total', o.values.total > 1.01]], score: null, said: say(`labels.${away && dear ? 'both' : away ? 'gaveAway' : dear ? 'gavePrice' : 'gaveNone'}`, { energy: pct(o.values.total, 0), away: pct(o.values.away, 0), price: pct(o.values.price, 0) }) };
  },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab } = g, wide = B.w > 560, low = !wide && B.h < 300, side = low && h.turn > 0, top = low ? 6 : B.y - 8, foot = g.H - (wide ? 50 : 42), priced = h.turn > 0, below = !priced || low ? 0 : wide ? 58 : 36, lw = wide ? B.w * 0.46 : side ? B.w * 0.56 : B.w, first = top + 24, all = wide ? g.H - 22 - first : (foot - first) * (low ? 0.5 : 0.6), lh = all - below, R = Math.min(lw, lh) * 0.3, cx = B.x + lw / 2 - (wide ? 28 : 10), cy = first + lh / 2;
    /* all that a hand moves along is a pale track, and all that it holds is the same blue: nothing else is blue and round */
    const track = (x, y, w, t) => { g.c.save(); g.c.globalAlpha = 0.1; g.c.fillStyle = P.ink; g.c.beginPath(); g.c.roundRect(x, y, w, t, 4); g.c.fill(); g.c.restore(); }, mine = name => h.over === name;
    /* the answers, from the middle outward: those within today's ring, those beyond it, and those turned away */
    const n = Math.round(DOTS * o.values.asked), s = R / Math.sqrt(DOTS * i.cheaper), ring = R * Math.sqrt(i.limit), far = Math.max(R, s * Math.sqrt(n));
    for (let k = 0; k < n; k++) {
      const q = s * Math.sqrt(k + 0.5), a = k * 2.399963, x = cx + q * Math.cos(a), y = cy + q * Math.sin(a), r = Math.max(0.9, s * 0.47);
      if (k >= DOTS * o.values.given) g.ring(x, y, r * 0.86, P.quiet, 1, 0.55); else g.dot(x, y, r, q > R ? P.hot : P.ink, q > R ? 0.72 : 0.66);
    }
    g.ring(cx, cy, R, P.ink, 1.6, 0.9, [6, 5]);
    g.ring(cx, cy, ring, P.accent, mine('limit') ? 3.2 : 2);
    const a = wide ? -0.62 : 0.6, grip = [cx + ring * Math.cos(a), cy + ring * Math.sin(a)], dist = p => Math.hypot(p[0] - cx, p[1] - cy);
    h.hold('limit', { at: grip, near: p => Math.abs(dist(p) - ring) < 13 || Math.hypot(p[0] - grip[0], p[1] - grip[1]) < 24, by: [R / 25, R / 25], to: (p, st) => { st.limit = clamp((dist(p) / R) ** 2, 0.3, 2.7); } });
    g.knob(...grip); lab(Math.max(grip[0] + 15, cx + Math.sqrt(Math.max(0, far ** 2 - (grip[1] - cy) ** 2)) + 12), grip[1] - (wide ? 14 : 2), say('labels.limit'), 'l', true);   // beside all the dots
    h.way(cx, top, say('labels.today'), 'machine/real.supply', 'c');
    const cheap = i.cheaper >= 3.95, less = o.values.total < 0.995;
    if (!cheap || !less) saying(say(`labels.${cheap ? 'much' : less ? 'dear' : 'neither'}`));

    /* what one answer costs those who ask: the energy in it, and what is kept of the saving */
    if (priced) {
      const x = wide ? cx - Math.min(lw - 20, 300) / 2 : side ? B.x + lw + 12 : B.x + 130, w = wide ? Math.min(lw - 20, 300) : B.x + B.w - 22 - x, y = side ? cy - 24 : first + all - 26, cost = 1 / i.cheaper, X = x + w * o.values.price, name = say(mine('price') && o.values.price - cost < 0.005 ? 'labels.floor' : 'labels.price');   // why it goes no lower
      track(x, y, w, 12); g.box(x, y, w * o.values.price, 12, P.warm, 0.75); g.box(x, y, w * cost, 12, P.ink, 0.75);
      const kept = w * (o.values.price - cost); if (kept > 24) lab(x + w * cost, y + (side ? 15 : 17), say('labels.kept'));   // what is paid above the energy
      if (wide) lab(x + w, y - 24, name, 'r', true); else if (side) lab(x, y - 24, name, 'l', true); else lab(B.x, y - 1, name, 'l', true);
      h.hold('price', { at: [X, y + 6], by: [w / 50, 0], to: ([px], st) => { st.passed = clamp((1 - (px - x) / w) / Math.max(0.02, 1 - cost), 0, 1); } });
      g.knob(X, y + 6);
    }

    /* all the energy there is, as an answer gets cheaper: more than today above, less below. Where both is done that is asked for, the ground is blue */
    const px = wide ? B.x + lw + 50 : B.x, py = wide ? B.y : first + all + 16, w = B.x + B.w - px - 22, high = foot - py, X = k => px + w * Math.log(k) / Math.log(8), Y = t => clamp(py + high * (0.5 - Math.log(t) / (2 * (t > 1 ? HIGH : DEEP))), py, py + high), up = o.values.total > 1.01, mid = py + high / 2, four = X(4);
    const along = f => Array.from({ length: 61 }, (_, k) => { const m = 8 ** (k / 60); return [X(m), Y(f(wantOf(1 / m, i.appetite, i.passed)))]; });
    g.box(px, py, w - 4, high / 2, P.hot, 0.07); g.box(px, mid, w - 4, high / 2, P.ink, 0.03); g.box(four, mid, px + w - 4 - four, high / 2, P.accent, 0.13); g.line([[px, mid], [px + w - 4, mid]], P.quiet, 1, [6, 5]);
    const dot = [X(i.cheaper), Y(o.values.total)], rail = foot + 8, end = [X(8), Y(wantOf(1 / 8, i.appetite, i.passed))], least = 1 - i.passed * 7 / 8;
    track(end[0] - 4, py, 8, high); track(px - 4, rail - 4, X(CHEAPEST) - px + 8, 8); g.box(four - 1, rail - 6, 2, 12, P.ink, 0.6);
    g.line(along(t => t), up ? P.hot : P.ink, 2, [3, 5], 0.6);
    g.line(along(t => Math.min(t, i.limit)), up ? P.hot : P.ink, 2.8);
    /* from the hand up to what comes of it; it does not run through the words that lie in its way */
    const m = low ? 4 : 9, words = py + high - m - 14, over = up || end[1] < mid, above = Y(wantOf(8 ** (150 / w - 1), i.appetite, i.passed)) - 21, name = over ? end[1] - 25 : end[1] + 12 < foot - 15 ? end[1] + 12 : above < mid && above > mid - 15 ? mid - 17 : above; let from = dot[1];
    for (const [a, b, y] of [[px + 4, px + 130, words], [end[0] - 152, end[0], name]].sort((p, q) => p[2] - q[2])) if (dot[0] > a && dot[0] < b && y > dot[1] - 14) { if (y - 3 > from) g.line([[dot[0], from], [dot[0], y - 3]], P.quiet, 1, null, 0.7); from = Math.max(from, y + 16); }
    g.line([[dot[0], from], [dot[0], rail]], P.quiet, 1, null, 0.7);
    g.dot(...dot, 6, '#f5f2eb'); g.dot(...dot, 4, up ? P.hot : P.ink);
    lab(px + 8, py + m, say('labels.more')); lab(px + 8, words, say('labels.less'));
    lab(four, rail + 11, say('labels.cheaper'), 'c', true);
    h.hold('cheaper', { at: [dot[0], rail], near: p => Math.abs(p[0] - dot[0]) < 24 && Math.abs(p[1] - rail) < 24, by: [w / 50, 0], to: ([x], st) => { st.cheaper = x < px + 4 ? 1 : clamp(8 ** ((x - px) / w), 1, CHEAPEST); } });   // whoever is as good as at its beginning is at it
    g.knob(dot[0], rail);
    h.hold('appetite', { at: end, by: [0, high / 40], to: ([, y], st) => { if (least > 0.97) return; const f = 0.5 - (y - py) / high, t = Math.exp(f * 2 * (f > 0 ? HIGH : DEEP)); st.appetite = clamp(Math.log(t * 8) / -Math.log(least), LEAST, HUNGRIEST); } });
    g.knob(...end); lab(end[0] - 12, name, say('labels.appetite'), 'r', true);   // on the side the line does not come from; and where there is no room under it, over all of it
  })
};
