/* A world that turns, as a road seen from above, and the way of something that knows it only by what it remembers of having
   seen it. All is held where it lies: the end of its memory, a blue tail along the road; the bends of the road itself; one
   look, as far off as looks are; and the one that follows, to be put anywhere on its way. The second time the world is torn
   once; the third time there are two memories, and the hand says where between them it stands. With hardly any memory it does not go, it leaps from one sighting to the next: then its places are drawn as dots,
   and only the last few leaps as a line, so the picture stays quiet. */
import engine, { BENDS, HALF, HIGH, LONG, LOOKS, SPAN, between, spread } from '../engines/road.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LAST = 5, SHOWN = 1.5;   // how many of its last leaps are drawn; how far off the look is that stands for all, in spreads
const WORLDS = [{ xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -20, 20, -17], now: 0.66 }, { xs: [54, 114, 176, 236, 306, 366], ys: [21, -22, 19, -22, 22, -21], now: 0.71 }, { xs: [58, 124, 180, 238, 300, 360], ys: [-19, 20, -18, 21, -20, 18], now: 0.64 }];
const H = hands('time', { memory: 26, looks: 2, slow: 46, trust: 0.5, ...WORLDS[0] }, (u, v, s) => { s.memory = 60 ** u; s.slow = Math.max(s.slow, s.memory); s.looks = LOOKS ** v; });
const few = n => (n < 9.95 ? String(Number(n.toFixed(1))) : whole(n));

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; const w = WORLDS[H.s.turn % 3], tall = typeof innerHeight === 'undefined' || innerHeight < 800 ? 1 : 1.4; Object.assign(H.s, w, { ys: w.ys.map(y => y * tall) }); return [H.s.turn % 3 === 2 ? 0.63 : 0.8, 0.193]; },
  input: (u, v) => { const s = H.state(u, v); return { memory: s.memory, looks: s.looks, torn: s.turn % 3 === 1 ? 1 : 0, ...(s.turn % 3 === 2 ? { slow: s.slow, trust: s.trust } : {}), ...Object.fromEntries(s.xs.flatMap((x, k) => [[`x${k + 1}`, x], [`y${k + 1}`, s.ys[k]]])) }; },
  read: (o, say, i) => ({ reads: [[pct(o.values.lost, 0), 'lost', o.values.lost > 0.05], [times(o.values.long), 'long', o.values.long < LONG], [few(i.looks), 'looks']], score: null, said: say('labels.gave', { memory: i.slow ? say('labels.two', { quick: whole(i.memory), slow: whole(i.slow) }) : whole(i.memory), looks: few(i.looks) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, { road, believed, off, tear } = o, n = road.length, wide = B.w > 560, rows = wide ? 1 : 2, rh = B.h / rows, part = SPAN / rows, s0 = B.w / (part + 2 * HALF), most = Math.min(HIGH, (rh / 2 - 22) / s0);
    const s = s0 * Math.min(1, most / Math.max(...h.s.ys.map(Math.abs))), turn = rows > 1 ? road.findIndex(p => p[0] >= part) : n, row = k => (k < turn ? 0 : 1), at = (p, r) => [B.x + B.w / 2 + (p[0] - part * (r + 0.5)) * s, B.y + rh * (r + 0.5) - p[1] * s], on = k => at(road[k], row(k)), its = k => at(believed[k], row(k));
    const cuts = [0, ...(rows > 1 ? [turn] : []), ...(tear ? [tear] : []), n].sort((a, b) => a - b), pieces = cuts.slice(1).map((e, k) => [cuts[k], e]);
    const px = 2 * HALF * s, leap = believed.reduce((d, p, k, l) => (k ? d + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0), 0) / n, goes = clamp((3.6 - leap) / 1.8, 0, 1), range = (a, b) => Array.from({ length: b - a }, (_, k) => a + k);
    /* the road, and all that is seen of it */
    c.save(); c.beginPath(); c.rect(B.x - 14, 0, B.w + 28, g.H); c.clip();
    for (const [a, b] of pieces) g.line(range(a, b).map(on), P.ink, px, null, 0.1);
    if (tear) g.line([on(tear - 1), at(road[tear], row(tear - 1))], P.quiet, 1, [2, 5]);
    o.seen.forEach((p, k) => g.dot(...at(p, row(k)), Math.min(1.5, s * 0.6), P.quiet, 0.4 * goes));
    /* its way: a line, on the road and off it, or a dot for each place it leaps to */
    const now = clamp(Math.round(h.s.now * n), 1, n - 2);
    for (const [a, b] of rows > 1 ? [[0, turn], [turn, n]] : [[0, n]]) {
      for (let k = a; goes > 0 && k < b - 1;) { const was = off[k]; let e = k + 1; while (e < b - 1 && off[e] === was) e++; g.line(range(k, e + 1).map(its), was ? P.hot : P.ink, 2.4, null, goes); k = e; }
      if (goes < 1) { for (let k = a; k < b; k++) g.dot(...its(k), clamp(s, 1.6, 2.6), off[k] ? P.hot : P.ink, (1 - goes) * 0.75); for (let k = Math.max(a, now - LAST); k < Math.min(now, b); k++) g.line([its(k), its(k + 1)], P.accent, 1.8, null, (1 - goes) * (1 - (now - k) / (LAST + 1))); }
    }
    /* what it still remembers, and where that ends */
    const away = 38 / s, tailOf = m => clamp(Math.round(now - away - 3 * m), 0, n - 1), near = (p, where, from, reach, a, b) => { let best = from, d = Infinity; for (let k = Math.max(a, from - reach); k <= Math.min(b, from + reach); k++) { const [x, y] = where(k), q = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (q < d) { d = q; best = k; } } return best; };
    const end = tailOf(i.slow ?? i.memory), quick = i.slow ? tailOf(i.memory) : end;
    for (let k = end; k < now; k++) if (k + 1 !== tear && k + 1 !== turn) { const l = [on(k), on(k + 1)], fade = m => Math.exp((k - now) / m); g.line(l, P.accent, px * 0.9, null, i.slow ? 0.3 * fade(i.slow) + 0.5 * fade(i.memory) : 0.75 * fade(i.memory)); g.line(l, P.accent, k < quick ? 1.2 : 1.8, null, 0.6); }
    c.restore();
    /* the bends */
    h.s.xs.forEach((x, k) => {
      const p = at([x, h.s.ys[k]], rows > 1 && x >= part ? 1 : 0), name = `bend${k + 1}`;
      const over = h.hold(name, { at: p, to: ([X, Y], st) => { const r = rows > 1 && st.xs[k] >= part ? 1 : 0, [a, b] = between(st.xs, k), low = rows > 1 && r ? part + 4 : 0, high = rows > 1 && !r ? part - 4 : SPAN; st.xs = st.xs.with(k, clamp((X - B.x - B.w / 2) / s + part * (r + 0.5), Math.max(a, low), Math.min(b, high))); st.ys = st.ys.with(k, clamp((B.y + rh * (r + 0.5) - Y) / s, -most, most)); } });
      if (over) g.knob(...p); else { g.dot(...p, 6, '#f5f2eb'); g.ring(...p, 5, P.accent, 2); }
    });
    /* one look, as far off as they are */
    const mid = (h.s.xs[BENDS - 2] + h.s.xs[BENDS - 1]) / 2, e = road.findIndex(p => p[0] >= mid), [ex, ey] = on(e), [fx, fy] = on(e + 1), L = Math.hypot(fx - ex, fy - ey), side = fy < ey ? 1 : -1, nx = side * (ey - fy) / L, ny = side * (fx - ex) / L, d = SHOWN * spread(i.looks) * s, eye = [ex + nx * d, ey + ny * d];
    h.hold('look', { at: eye, by: [d / 8, d / 8], to: ([x, y], st) => { const to = Math.max(1, (x - ex) * nx + (y - ey) * ny) / s / SHOWN; st.looks = clamp((spread(1) / to) ** 2, 1, LOOKS); } });
    g.line([[ex, ey], eye], P.accent, 1.4, [2, 4]); g.ring(ex, ey, d, P.accent, 1.2, 0.5); g.dot(ex, ey, 2.5, P.ink); g.knob(...eye);
    /* the one that follows, and the end of its tail */
    const me = its(now), pull = m => (p, st) => { const to = clamp((now - away - near(p, on, tailOf(i[m]), 40, 0, now)) / 3, 1, 60); st[m] = m === 'slow' ? Math.max(to, i.memory + 6) : i.slow ? Math.min(to, i.slow - 6) : to; };
    if (i.slow) {
      /* it stands on the line through what its two memories believe, and may go on past the quick one */
      const e = o.ends[now], a = at(e, row(now)), b = at(e.slice(2), row(now)), v = [b[0] - a[0], b[1] - a[1]], l = v[0] ** 2 + v[1] ** 2 || 1;
      g.line([a, b], P.accent, 2); g.line([b, [b[0] + v[0], b[1] + v[1]]], P.accent, 1.4, [2, 4]); for (const p of [a, b]) g.dot(...p, 3.5, P.accent);
      h.hold('now', { at: me, by: [6, 6], to: ([x, y], st) => { st.trust = clamp(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / l, 0, 2); } });
    } else h.hold('now', { at: me, by: [8, 8], to: (p, st) => { st.now = near(p, its, now, 40, Math.round(n * 0.14), n - 4) / n; } });
    g.dot(...me, 9.5, i.slow ? P.accent : '#f5f2eb'); g.dot(...me, 7.5, off[now] ? P.hot : P.ink);
    const tail = on(end);
    for (const [m, k] of i.slow ? [['slow', end], ['memory', quick]] : [['memory', end]]) { h.hold(m, { at: on(k), by: [10, 10], to: pull(m) }); g.knob(...on(k)); }
    const r = row(end), top = Math.min(...road.map((_, k) => (row(k) === r ? on(k) : null)).filter(p => p && Math.abs(p[0] - tail[0]) < 95).map(p => p[1])) - px / 2 - 34;
    h.way(clamp(tail[0], B.x + 80, B.x + B.w - 80), h.ease('top', Math.max(B.y + rh * r - 18, top)), say('labels.remembers'), 'mind/stack.words', 'c');
    lab(B.x + B.w / 2, B.y + B.h + 2, say('labels.road'), 'c');
  })
};
