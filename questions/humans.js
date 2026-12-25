/* A crowd of vases, made for nothing, and one of them, the blue one, is the one the visitor would choose. Pull the edge, and
   it goes under. The hand rubs over the crowd and looks, each vase it passes grows dark. Beside the crowd stands the wish: one
   line bent by hand, and a soft band round it, how much another may differ. What does not fit fades where it stands; and where the
   blue one leaves the band, its edge shows there. Under the crowd the people who look, the first of them
   the visitor. The second time somebody else wishes too. */
import engine, { ASKED, LEAST, MIDDLE, MOST, NAMES, NECK, SIZES, outline, vaseAt, yoursFor } from '../engines/looking.js';
import { hands } from '../kit/hands.js';
import { big, pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, scatter = k => { const s = Math.sin(k * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const OTHERS = [{ foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 }, { foot: 0.31, belly: 0.33, high: 0.54, neck: 0.1 }], NARROW = 0.05, WIDE = 0.13, LOOSE = 0.15, SLIM = 0.8, ROWS = 7, ROW = 31, HIDES = 300;   // NARROW, LOOSE: how strict a wish can be; SLIM: how wide a vase is drawn, so that it stands well; ROW: with more people than that they see less, for they talk more; HIDES: from how many on the blue one is not marked any more; ROWS: the crowd in depths, the farthest palest
const PALE = ['#dedbd4', '#d8d5ce', '#d2cfc8', '#ccc9c2', '#c6c3bc', '#c0bdb7', '#bab7b1'], otherOf = turn => (turn % 2 ? OTHERS[(turn >> 1) % 2] : null);
const madeAt = u => LEAST * (MOST / LEAST) ** u, edgeOf = n => Math.log(n / LEAST) / Math.log(MOST / LEAST);
const H = hands('humans', { made: 40, people: 1, halo: WIDE, ...MIDDLE }, (u, v, s) => { s.made = madeAt(u); s.people = 1 + 14 * v; s.halo = mix(WIDE, 0.1, v); });
const looked = new Set(); let last = null, yours = yoursFor();   // what the visitor has looked at, and the last of it
const trace = (c, half, x, y, s) => { half.forEach(([w, t], k) => c[k ? 'lineTo' : 'moveTo'](x + w * SLIM * s, y - t * s)); for (let k = half.length - 1; k >= 0; k--) c.lineTo(x - half[k][0] * SLIM * s, y - half[k][1] * s); c.closePath(); };
const halves = new Map(), halfOf = n => { if (!halves.has(n)) halves.set(n, outline(vaseAt(n)).filter((_, k) => k % 3 === 0)); return halves.get(n); };
/* where each stands: evenly spread however many there are, so that more of them come in between and none has to move */
const spot = k => [(0.5 + k * 0.7548776662466927) % 1, (0.5 + k * 0.5698402909980532) % 1];
let crowd = null, drawn = '', inked = new Set();   // the crowd is drawn once, and again when something in it changes; and which of the looked at are dark in it
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const was = H.begin(); if (was) return was; looked.clear(); last = null; yours = yoursFor(otherOf(H.s.turn)); return [edgeOf(40), 0]; },
  input: (u, v) => {
    const s = H.state(u, v), other = otherOf(s.turn), i = { made: Math.round(s.made), people: Math.round(s.people), halo: s.halo, two: other ? 1 : 0, yours, met: looked.has(yours) ? 1 : 0, own: 0 };
    for (const k of NAMES) { i[k] = s[k]; if (other) i[`${k}2`] = other[k]; }
    if (looked.size) { const { fits } = engine.run({ ...i, foot2: 0, belly2: 0, high2: 0, neck2: 0, ...i }); for (const k of looked) i.own += fits[k] ?? 0; }
    return i;
  },
  read: (o, say, i) => ({ reads: [[big(i.made), 'made', i.made < ASKED], [whole(o.values.left), 'left', o.there && !o.inside], o.inside || !o.there ? [pct(o.values.found, 0), 'found', !o.met && o.values.found < 0.5] : ['0', 'blue', true]], score: null, said: say(o.met ? 'labels.met' : 'labels.all', { n: whole(o.values.unseen) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, wide = B.w > 560, n = i.made, tall = wide ? Math.min(B.h - 8, 330) : B.h * 0.5, sx = wide ? B.x + B.w - tall * 0.5 - 60 : B.x + B.w * 0.36, sy = B.y + B.h - 2 + (wide ? 0 : 14), sw = wide ? sx - tall * 0.5 - 90 - B.x : B.w - 8, sh = (wide ? B.h : B.h * 0.4 + 8) - 50, x0 = B.x, y0 = B.y + 4;
    /* the floor, as wide as it is pulled; one that fits grows a little into the room of those that fade */
    const SW = [Math.min(90, sw * 0.24), sw], xOf = m => x0 + mix(...SW, edgeOf(m)), X = xOf(n), W = X - x0, room = Math.sqrt(W * sh / n), left = Math.max(1, o.values.left), size0 = Math.min(room * 1.4, sh * 0.34), size = clamp(Math.sqrt(W * sh / left), size0, Math.max(size0, 34));
    const hidden = n >= HIDES, place = k => { const [a, d] = spot(k === yours && hidden ? n + Math.floor(scatter(n) * 997) : k), s = (o.fits[k] ? size : size0) * mix(0.8, 1.15, d); return [x0 + s * 0.42 + a * (W - s * 0.84 - 8), y0 + s + d * (sh - s), s, d]; }, share = o.others / left, theirs = k => o.fits[k] && scatter(k) < share;
    const key = [n, i.people, i.halo, i.two, ...NAMES.map(k => i[k]), g.W, g.H].join(), D = Math.min(2, devicePixelRatio || 1);
    if (key !== drawn || !crowd) {
      drawn = key; inked = new Set(looked); crowd ??= document.createElement('canvas'); crowd.width = Math.ceil((sw + 40) * D); crowd.height = Math.ceil((sh + 60) * D);
      const q = crowd.getContext('2d'), rows = Array.from({ length: ROWS }, () => [[], [], [], []]); q.scale(D, D); q.translate(20 - x0, 50 - y0);
      q.fillStyle = '#edeae2'; q.fillRect(x0, y0, W, sh);
      /* the more there are, the nearer each comes to the ground it stands on: a great many are a calm field, in which only what was seen stands out */
      const calm = clamp(Math.log(n / 150) / Math.log(15), 0, 1), toneOf = r => { const [a, b] = [PALE[r], '#edeae2'].map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))); return `rgb(${a.map((x, k) => Math.round(mix(x, b[k], 0.52 * calm)))})`; };
      for (let k = 0; k < n; k++) { if (k === yours && !hidden) continue; const at = place(k); rows[Math.min(ROWS - 1, Math.floor(at[3] * ROWS))][looked.has(k) && o.fits[k] ? 3 : !o.fits[k] ? 0 : theirs(k) ? 2 : 1].push([k, ...at]); }
      for (const some of [k => !k, k => k]) rows.forEach((row, r) => row.forEach((all, kind) => {   // what is ruled out lies under all the others
        if (!some(kind)) return;
        q.fillStyle = kind === 3 ? P.ink : kind === 2 ? '#8f9196' : kind ? toneOf(r) : calm > 0.5 ? '#e9e6de' : '#e5e2da'; q.strokeStyle = '#f1eee7'; q.lineWidth = 1;
        if (size0 > 14) all.sort((a, b) => a[2] - b[2]).forEach(([k, x, y, s]) => { q.beginPath(); trace(q, halfOf(k), x, y, s); q.fill(); q.stroke(); });
        else { q.beginPath(); for (const [k, x, y, s] of all) trace(q, halfOf(k), x, y, s); q.fill(); }
      }));
    }
    if (looked.size > inked.size) { const q = crowd.getContext('2d'); q.fillStyle = P.ink; q.beginPath(); for (const k of looked) if (!inked.has(k)) { inked.add(k); if (k !== yours && k < n && o.fits[k]) { const [x, y, s] = place(k); trace(q, halfOf(k), x, y, s); } } q.fill(); }
    c.drawImage(crowd, x0 - 20, y0 - 50, crowd.width / D, crowd.height / D);
    /* the one: blue among a few; among many it lies somewhere, as pale as all the others, until somebody has looked at it. Then
       it comes forward, large */
    const [yx, yy, ys] = place(yours), seen = o.met || o.passes, lit = h.ease('lit', seen && o.inside ? 1 : 0, 0.22), come = () => {
      const s = mix(ys * 1.15, Math.max(ys * 1.15, sh * (o.met ? 0.5 : 0.3)), lit), x = clamp(yx, x0 + s * 0.42 * lit, X - s * 0.42 * lit), y = Math.max(yy, y0 + s * 1.1);
      c.save(); c.beginPath(); trace(c, outline(vaseAt(yours)), x, y, s); if (lit > 0.02) { c.strokeStyle = '#f5f2eb'; c.lineWidth = 6 * lit; c.stroke(); }
      c.globalAlpha = o.inside ? 1 : 0.25; c.fillStyle = P.accent; c.fill(); c.restore();
    };
    if (!seen && !hidden && o.there) come();
    /* looking: a hand passes over all that lies under it, and the nearest stands up */
    const reach = Math.max(wide ? 13 : 8, size * 0.6);
    h.hold('look', { at: [last === null ? x0 + W * 0.45 : place(last)[0], last === null ? y0 + sh / 2 : place(last)[1] - size / 2], on: [x0, y0, W - 6, sh], jumps: true, by: [reach, reach], to: ([x, y]) => { let near = 1e9; x = clamp(x, x0, X); y = clamp(y, y0, y0 + sh); for (let k = 0; k < n; k++) { if (!o.fits[k]) continue; const [a, b, s] = place(k), d = Math.hypot(a - x, b - s * 0.45 - y); if (d < reach) looked.add(k); if (d < near) { near = d; last = k; } } if (last !== null) looked.add(last); } });
    if (last !== null && (last >= n || !o.fits[last])) last = null;
    if (last !== null && !o.met && h.held === 'look') { const s = Math.max(size, wide ? 58 : 48), x = clamp(place(last)[0], x0 + s * 0.4, X - s * 0.4), y = place(last)[1]; c.save(); c.strokeStyle = '#f5f2eb'; c.lineWidth = 4; c.fillStyle = P.ink; c.beginPath(); trace(c, outline(vaseAt(last)), x, Math.max(y0 + s, y), s); c.stroke(); c.fill(); c.restore(); }
    if (seen) come();   // found: it comes forward, over all the others
    /* its edge, and how far it has to be pulled */
    if (n < ASKED) { const goal = xOf(ASKED); g.line([[goal, y0], [goal, y0 + sh]], P.accent, 1.2, [3, 6], 0.7); lab(goal, y0 - 20, whole(ASKED), 'c', false, P.accent); }
    h.hold('edge', { at: [X, y0 + sh / 2], near: ([x, y]) => Math.abs(x - X) <= 8 && y >= y0 && y <= y0 + sh || Math.abs(x - X) <= 24 && Math.abs(y - y0 - sh / 2) <= 23, on: [X - 24, y0 + sh / 2 - 23, 48, 46], by: [sw / 60, 0], to: ([x], s) => { const was = s.made; s.made = Math.abs(x - xOf(ASKED)) < 16 ? ASKED : madeAt(clamp((x - x0 - SW[0]) / (SW[1] - SW[0]), 0, 1)); if (s.made !== was) looked.delete(yours); } });   // it lies somewhere else among them each time, also for who had seen it
    g.handle([[X, y0], [X, y0 + sh]]);
    /* the people, each a head and shoulders */
    const pw = Math.min(17, (sw - 24) / ROW), py = y0 + sh + 40, px = k => x0 + (k + 0.5) * pw + 2, one = (x, tone, a) => { c.save(); c.globalAlpha = a; c.fillStyle = tone; c.beginPath(); c.arc(x, py - pw * 1.25, pw * 0.3, 0, 7); c.roundRect(x - pw * 0.42, py - pw * 0.88, pw * 0.84, pw * 0.88, [pw * 0.4, pw * 0.4, 0, 0]); c.fill(); c.restore(); };
    for (let k = 0; k < i.people; k++) one(px(k), k ? P.ink : P.accent, k ? 0.72 : 1);
    const end = [px(i.people - 1) + pw * 0.5 + 14, py - pw * 0.7];
    h.hold('people', { at: end, by: [pw, 0], to: ([x], s) => { s.people = clamp((x - 14 - x0 - 2) / pw, 1, ROW); } });
    g.knob(...end);
    /* the wish: a line, and the band another may lie in, which goes along with the hand more slowly the wider it is held */
    const s = tall * 0.92, wd = s * SLIM, wish = Object.fromEntries(NAMES.map(k => [k, i[k]])), rim = (v, tone, thick, dash, a = 1) => { const pts = outline(v).map(([w, t]) => [w * wd, sy - t * s]); for (const d of [-1, 1]) g.line(pts.map(([w, y]) => [sx + d * w, y]), tone, thick, dash, a); };
    const bandAt = more => { c.beginPath(); trace(c, outline(wish, more), sx, sy, s); trace(c, outline(wish, -more), sx, sy, s); };
    c.save(); c.fillStyle = P.ink; c.globalAlpha = 0.09; c.beginPath(); c.ellipse(sx, sy, wish.foot * wd * 1.5 + 14, 6, 0, 0, 7); c.fill();
    c.fillStyle = P.accent; c.globalAlpha = h.over === 'halo' ? 0.26 : 0.18; bandAt(i.halo); c.fill('evenodd'); c.restore();
    if (i.two) rim(Object.fromEntries(NAMES.map(k => [k, i[`${k}2`]])), P.ink, 1.6, [2, 5], 0.8);
    /* where the blue one is shut out: its own edge, in red, at the measure that does not fit */
    const own = vaseAt(yours), shut = h.ease('shut', o.inside || !o.there ? 0 : 1, 0.15), its = outline(own), at = { foot: [0, 0.2], belly: [own.high - 0.17, own.high + 0.17], high: [own.high - 0.17, own.high + 0.17], neck: [NECK - 0.14, NECK + 0.08] };
    if (shut > 0.02) { rim(own, P.accent, 1.4, [3, 5], 0.6 * shut); for (const k of NAMES) if (Math.abs(own[k] - i[k]) > i.halo * (k === 'high' ? 1.5 : 1) || (i.two && Math.abs(own[k] - i[`${k}2`]) > i.halo * (k === 'high' ? 1.5 : 1))) for (const d of [-1, 1]) g.line(its.filter(([, t]) => t >= at[k][0] && t <= at[k][1]).map(([w, t]) => [sx + d * w * wd, sy - t * s]), P.hot, 4, null, shut); }
    rim(wish, P.accent, 2.6);
    const wideTo = k => ([x], z) => { z[k] = clamp((sx - x) / wd, ...SIZES[k]); }, knob = (name, t, k, to) => { const p = [sx - wish[k] * wd, sy - t * s]; h.hold(name, { at: p, by: [s / 40, s / 40], on: [p[0] - 26, p[1] - 20, 46, 40], to }); g.knob(...p); };
    knob('foot', 0.03, 'foot', wideTo('foot')); knob('neck', NECK, 'neck', wideTo('neck')); knob('belly', wish.high, 'belly', ([x, y], z) => { wideTo('belly')([x], z); z.high = clamp((sy - y) / s, ...SIZES.high); });
    /* the band is held by a bar on a thin arm: at every step of it the same share of the vases falls away, about three in a
       hundred for a pixel, so that the hand goes calmly */
    const hy = sy - wish.high * s, bar0 = sx + SIZES.belly[1] * wd + 18, far = Math.min(156, g.W - 14 - bar0), hx = bar0 + far * Math.log(i.halo / NARROW) / Math.log(LOOSE / NARROW);
    h.hold('halo', { at: [hx, hy], on: [hx - 24, hy - 28, 48, 56], by: [4, 0], to: ([x], z) => { z.halo = NARROW * (LOOSE / NARROW) ** clamp((x - bar0) / far, 0, 1); } });
    g.line([[bar0, hy], [bar0 + far, hy]], P.accent, 1, [2, 5], 0.45);
    g.line([[sx + (wish.belly + i.halo) * wd, hy], [hx, hy]], P.accent, 1.4, null, 0.6); g.box(hx - 5, hy - 16, 10, 32, P.accent);
    h.way(x0, B.y - (wide ? 26 : 24), say('labels.shelf'), 'mind/larger.chances');
    lab(sx, sy - s - (wide ? 24 : 20), say(i.two ? 'labels.both' : 'labels.wish'), 'c', true, P.accent); lab(clamp(hx, bar0 + 30, g.W - 62), hy + 22, say('labels.band'), 'c');
    if (!o.passes) saying(say(!o.there ? 'labels.unmade' : !o.inside ? 'labels.shut' : o.met || o.values.found >= 0.5 ? 'labels.few' : 'lost'));
  })
};
