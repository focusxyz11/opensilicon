/* A floor that fills by itself when its edge is pulled, and a hand that looks: what it rubs over stands up large and stays
   dark. Beside it one vase as large as it goes, the wish: its foot, its belly and its neck are bent by hand, and the pale
   band round it is how far another may differ. What does not fit it fades where it stands, and nobody looks
   at it. Under them the people who look, the first of them the visitor, and each as full as there is time left to look
   and not to tell. The second time somebody else wishes too, and one vase has to fit both. */
import engine, { ASKED, CROWD, LEAST, LOOKS, MOST, NAMES, NECK, SIZES, WIDEST, outline, vaseAt } from '../engines/looking.js';
import { hands } from '../kit/hands.js';
import { big, pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const FIRST = { foot: 0.17, belly: 0.4, high: 0.44, neck: 0.12 }, OTHERS = [{ foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 }, { foot: 0.31, belly: 0.33, high: 0.54, neck: 0.1 }], NARROW = 0.03, SLIM = 0.8;   // SLIM: how wide a vase is drawn, so that it stands well
const madeAt = u => LEAST * (MOST / LEAST) ** u, edgeOf = n => Math.log(n / LEAST) / Math.log(MOST / LEAST);
const H = hands('humans', { made: 40, people: 1, halo: WIDEST, ...FIRST }, (u, v, s) => { s.made = madeAt(u); s.people = 1 + 12 * v; s.halo = WIDEST - 0.14 * v; });
const looked = new Set(); let last = null;   // what the visitor has looked at, and the last of it
const trace = (c, half, x, y, s) => { half.forEach(([w, t], k) => c[k ? 'lineTo' : 'moveTo'](x + w * SLIM * s, y - t * s)); for (let k = half.length - 1; k >= 0; k--) c.lineTo(x - half[k][0] * SLIM * s, y - half[k][1] * s); c.closePath(); };
const halves = new Map(), halfOf = n => { if (!halves.has(n)) halves.set(n, outline(vaseAt(n)).filter((_, k) => k % 2 === 0)); return halves.get(n); };
/* where each stands, across and down: evenly spread however many there are, so that more of them come in between and none has
   to move */
const ACROSS = 0.7548776662466927, DOWN = 0.5698402909980532, spot = k => [(0.5 + k * ACROSS) % 1, (0.5 + k * DOWN) % 1];
/* the floor without what is large: it is drawn once, and again when something on it changes */
let shelf = null, drawn = '';

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; looked.clear(); last = null; return [edgeOf(40), 0]; },
  input: (u, v) => {
    const s = H.state(u, v), i = { made: Math.round(s.made), people: Math.round(s.people), halo: s.halo, two: s.turn % 2 };
    const other = OTHERS[(s.turn >> 1) % 2]; for (const k of NAMES) { i[k] = s[k]; i[`${k}2`] = other[k]; }
    i.own = 0; if (looked.size) { const { fits } = engine.run(i); for (const k of looked) i.own += fits[k] ?? 0; }
    return i;
  },
  read: (o, say, i) => ({ reads: [[big(i.made), 'made', i.made < ASKED], [whole(o.values.left), 'left'], [whole(o.values.seen), 'seen'], [pct(o.values.found, 0), 'found', o.values.found < 0.5]], score: null, said: say(i.people > 1 ? 'labels.gave' : 'labels.alone', { n: whole(o.values.unseen), people: whole(i.people) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, wide = B.w > 560, n = i.made, tall = wide ? Math.min(B.h - 8, 330) : B.h * 0.5, sx = wide ? B.x + B.w - tall * 0.5 - 60 : B.x + B.w * 0.5, sy = B.y + B.h - 2 + (wide ? 0 : 14), sw = wide ? sx - tall * 0.5 - 90 - B.x : B.w - 8, sh = (wide ? B.h : B.h * 0.4 + 8) - 50, x0 = B.x, y0 = B.y + 4;
    /* the floor, as wide as it is pulled: every vase has its place, and one that fits grows into the room of those that fade */
    const SW = [Math.min(90, sw * 0.24), sw], u = edgeOf(n), W = SW[0] + (SW[1] - SW[0]) * u, X = x0 + W, room = Math.sqrt(W * sh / n), left = Math.max(1, o.values.left), size0 = Math.min(room * 1.05, sh * 0.34), size = clamp(Math.sqrt(W * sh / left) * 0.8, size0, Math.max(size0, 46)), pad = Math.min(16, size0 * 0.4);
    const place = k => { const [a, d] = spot(k); return [x0 + pad + a * (W - 2 * pad - 8), y0 + (o.fits[k] ? size : size0) + d * (sh - (o.fits[k] ? size : size0))]; }, share = o.others / left, theirs = k => o.fits[k] && scatter(k) < share;
    const key = [n, i.people, i.halo, i.two, ...NAMES.map(k => i[k]), g.W, g.H, looked.size].join();
    if (key !== drawn || !shelf) {
      drawn = key; shelf ??= document.createElement('canvas'); const d = Math.min(2, devicePixelRatio || 1); shelf.width = Math.ceil((sw + 40) * d); shelf.height = Math.ceil((sh + 60) * d);
      const q = shelf.getContext('2d'); q.scale(d, d); q.translate(20 - x0, 50 - y0); q.fillStyle = P.ink;
      q.globalAlpha = 0.05 + 0.08 * clamp((n - 900) / 6000, 0, 1) * left / n; q.fillRect(x0, y0, W, sh);   // far too many are one pale field
      const all = []; for (let k = 0; k < n; k++) if (looked.has(k) || theirs(k) || n <= 900 || (o.fits[k] && left < 2000)) all.push([k, ...place(k)]);
      if (all.length < 1600) all.sort((a, b) => looked.has(a[0]) - looked.has(b[0]) || a[2] - b[2]);   // the nearest last, and over them those the visitor has seen
      q.globalAlpha = 1; q.strokeStyle = '#efece5'; q.lineWidth = 1;
      for (const [k, x, y] of all) {
        const fit = o.fits[k], s = fit ? size : size0;
        q.fillStyle = looked.has(k) ? (fit ? P.ink : '#a9a8a4') : !fit ? '#e3e0d8' : theirs(k) ? '#83858a' : '#cbc9c3';
        if (s < 7) q.fillRect(x - s * 0.34, y - s * 0.9, s * 0.68, s * 0.9); else { q.beginPath(); trace(q, halfOf(k), x, y, s); q.fill(); if (s > 14) q.stroke(); }
      }
    }
    c.drawImage(shelf, x0 - 20, y0 - 50, shelf.width / Math.min(2, devicePixelRatio || 1), shelf.height / Math.min(2, devicePixelRatio || 1));
    /* looking: the nearest that fits, under the hand */
    const under = ([x, y]) => { let best = null, near = 1e9; for (let k = 0; k < n; k++) { if (!o.fits[k]) continue; const [a, b] = place(k), d = (a - x) ** 2 + (b - size * 0.45 - y) ** 2; if (d < near) { near = d; best = k; } } return best; };
    if (last !== null && last >= n) last = null;
    const at = last === null ? [x0 + W / 2, y0 + sh / 2] : [place(last)[0], place(last)[1] - size * 0.45];
    h.hold('look', { at, on: [x0, y0, W - 24, sh], jumps: true, by: [Math.max(room, 8), Math.max(room, 8)], to: p => { const k = under([clamp(p[0], x0, X), clamp(p[1], y0, y0 + sh)]); if (k !== null) { looked.add(k); last = k; } } });
    if (!looked.size && n <= 900) { const k = under([x0 + W * 0.45, y0 + sh * 0.5]); if (k !== null) { c.save(); c.fillStyle = P.accent; c.beginPath(); trace(c, halfOf(k), ...place(k), size); c.fill(); c.restore(); } }   // one of them is offered to the hand
    if (last !== null && o.fits[last]) { const s = Math.max(size, wide ? 58 : 48), y = Math.max(y0 + s, at[1] + size * 0.45); c.save(); c.shadowColor = '#f5f2eb'; c.shadowBlur = 10; c.fillStyle = h.held === 'look' ? P.accent : P.ink; c.beginPath(); trace(c, outline(vaseAt(last)), at[0], y, s); c.fill(); c.restore(); }
    /* its edge, and how far it has to be pulled */
    if (n < ASKED) { const goal = x0 + SW[0] + (SW[1] - SW[0]) * edgeOf(ASKED); g.line([[goal, y0], [goal, y0 + sh]], P.accent, 1.2, [3, 6], 0.7); lab(goal, y0 - 20, whole(ASKED), 'c', false, P.accent); }
    h.hold('edge', { at: [X, y0 + sh / 2], on: [X - 20, y0, 40, sh], by: [sw / 60, 0], to: ([x], s) => { s.made = madeAt(clamp((x - x0 - SW[0]) / (SW[1] - SW[0]), 0, 1)); if (Math.abs(s.made / ASKED - 1) < 0.02) s.made = ASKED; } });
    g.handle([[X, y0], [X, y0 + sh]]);
    /* the people, each a head and shoulders, filled as far as there is time left to look */
    const pw = Math.min(17, (sw - 24) / CROWD), py = y0 + sh + 40, px = k => x0 + (k + 0.5) * pw + 2, time = clamp((LOOKS - (i.people - 2)) / LOOKS, 0, 1), one = (x, tone, a) => { c.save(); c.globalAlpha = a; c.fillStyle = tone; c.beginPath(); c.arc(x, py - pw * 1.25, pw * 0.3, 0, 7); c.roundRect(x - pw * 0.42, py - pw * 0.88, pw * 0.84, pw * 0.88, [pw * 0.4, pw * 0.4, 0, 0]); c.fill(); c.restore(); };
    for (let k = 0; k < i.people; k++) { one(px(k), P.ink, 0.2); c.save(); c.beginPath(); c.rect(px(k) - pw, py - pw * 1.6 * (k ? time : 1), 2 * pw, 40); c.clip(); one(px(k), k ? P.ink : P.accent, k ? 0.75 : 1); c.restore(); }
    const end = [px(i.people - 1) + pw * 0.5 + 14, py - pw * 0.7];
    h.hold('people', { at: end, by: [pw, 0], to: ([x], s) => { s.people = clamp((x - 14 - x0 - 2) / pw, 1, CROWD); } });
    g.knob(...end);
    /* the wish, with the last one that was looked at standing in it */
    const s = tall * 0.92, wd = s * SLIM, ease = k => (h.held === k || (k === 'high' && h.held === 'belly') ? h.ease(k, i[k], 1e-5) : h.ease(k, i[k])), mine = Object.fromEntries(NAMES.map(k => [k, ease(k)])), band = (v, tone, a) => { c.save(); c.fillStyle = tone; for (const [more, k] of [[i.halo, 0.5], [0, 1]]) { c.globalAlpha = a * k; c.beginPath(); trace(c, outline(v, more), sx, sy, s); c.fill(); } c.restore(); }, rim = (v, tone, thick, dash) => { const o = outline(v).map(([a, t]) => [a * SLIM * s, sy - t * s]); for (const d of [-1, 1]) g.line(o.map(([a, y]) => [sx + d * a, y]), tone, thick, dash); };
    const other = i.two ? Object.fromEntries(NAMES.map(k => [k, i[`${k}2`]])) : null;
    c.save(); c.globalAlpha = 0.09; c.fillStyle = P.ink; c.beginPath(); c.ellipse(sx, sy, mine.foot * wd * 1.5 + 14, 6, 0, 0, 7); c.fill(); c.restore();
    band(mine, P.accent, 0.2); if (other) band(other, P.warm, 0.26);
    if (last !== null) { c.save(); c.globalAlpha = h.ease('stands', h.held === 'look' ? 0.85 : 0.6); c.fillStyle = P.ink; c.beginPath(); trace(c, outline(vaseAt(last)), sx, sy, s); c.fill(); c.restore(); }
    if (other) rim(other, '#b87419', 2, [6, 5]); rim(mine, P.accent, 2.4);
    if (last !== null) h.hold('take', { at: [sx, sy - s * 0.3], on: [sx - 26, sy - s * 0.85, 52, s * 0.8], press: z => { const v = vaseAt(last); for (const k of NAMES) z[k] = v[k]; } });
    const knob = (name, t, k, to) => { const p = [sx - mine[k] * wd, sy - t * s]; h.hold(name, { at: p, by: [s / 40, s / 40], on: [p[0] - 26, p[1] - 20, 46, 40], to }); g.knob(...p); }, wideTo = k => ([x], z) => { z[k] = clamp((sx - x) / wd, ...SIZES[k]); };
    knob('foot', 0.03, 'foot', wideTo('foot')); knob('neck', NECK, 'neck', wideTo('neck')); knob('belly', mine.high, 'belly', ([x, y], z) => { wideTo('belly')([x], z); z.high = clamp((sy - y) / s, ...SIZES.high); });
    const hx = sx + (mine.belly + i.halo) * wd, hy = sy - mine.high * s;
    h.hold('halo', { at: [hx, hy], by: [s / 60, 0], to: ([x], z) => { z.halo = clamp((x - sx) / wd - z.belly, NARROW, WIDEST); } });
    g.line([[sx + mine.belly * wd, hy], [hx, hy]], P.accent, 1.5); g.knob(hx, hy);
    h.way(x0, wide ? B.y - 26 : B.y - 24, say('labels.shelf'), 'mind/larger.chances');
    lab(sx, wide ? sy - s - 24 : sy - s - 20, say(other ? 'labels.both' : 'labels.wish'), 'c', true, P.accent);
  })
};
