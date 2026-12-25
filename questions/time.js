/* A world that turns, as a road seen from above, and the way of something that knows it only by what it remembers of having
   seen it. All is held where it lies: the end of its memory, a blue tail along the road; the bends of the road itself; a
   string of its looks, a bead for each, with a ring where they fall, as wide as they are off together; and the one that follows, to be put anywhere on its way. The second time the world is torn once, and the way it
   would have gone is left as a shadow; the third time there are two memories, and the hand says where between them it stands.
   With hardly any memory it does not go, it leaps from one sighting to the next: then its places are drawn as dots, and only
   the last few leaps as a line, so the picture stays quiet. */
import engine, { BENDS, HALF, HIGH, LONG, LOOKS, SPAN, TEAR, between, spread } from '../engines/road.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LAST = 5;   // how many of its last leaps are drawn
const WORLDS = [{ xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -20, 20, -17], high: 1.5, now: 0.66, narrow: 0.42 }, { xs: [64, 126, 186, 240, 310, 366], ys: [20, -19, 17, -17, 12, -18], high: 1.25, now: 0.74, narrow: 0.85 }, { xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -14, 14, -17], high: 1.3, now: 0.6, narrow: 0.44 }];
const H = hands('time', { memory: 26, looks: 2, reach: 0, slow: 46, trust: 0.5, now: 0.66, xs: WORLDS[0].xs, ys: WORLDS[0].ys }, (u, v, s) => { s.memory = 60 ** u; s.slow = Math.max(s.slow, s.memory); s.looks = Math.round(LOOKS ** v); });
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; const { xs, ys, high, now, narrow } = WORLDS[H.s.turn % 3], phone = typeof innerWidth !== 'undefined' && innerWidth <= 700; Object.assign(H.s, { xs, ys: ys.map(y => y * (phone ? 1.1 : high)), now: phone ? narrow : now }); return [H.s.turn % 3 === 2 ? 0.562 : 0.8, 0.3155]; },
  input: (u, v) => { const s = H.state(u, v); return { memory: s.memory, looks: s.looks, torn: s.turn % 3 === 1 ? 1 : 0, ...(s.turn % 3 === 2 ? { slow: s.slow, trust: s.trust } : {}), ...Object.fromEntries(s.xs.flatMap((x, k) => [[`x${k + 1}`, x], [`y${k + 1}`, s.ys[k]]])) }; },
  read: (o, say, i) => ({ reads: [[`${o.values.lost > 0.05 ? Math.ceil(o.values.lost * 100) : whole(o.values.lost * 100)}%`, 'lost', o.values.lost > 0.05], [times(o.values.long), 'long', o.values.long < LONG]], score: null, said: say('labels.gave', { memory: i.slow ? say('labels.two', { quick: whole(i.memory), slow: whole(i.slow) }) : whole(i.memory), looks: whole(i.looks), long: times(o.values.long) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab, c } = g, { road, believed, off, tear } = o, n = road.length, wide = B.w > 560, rows = wide ? 1 : 2, rh = B.h / rows, part = SPAN / rows, s0 = B.w / (part + 2 * HALF), most = Math.min(HIGH, (rh / 2 - 22) / s0);
    const s = s0 * Math.min(1, most / Math.max(...h.s.ys.map(Math.abs))), turn = rows > 1 ? road.findIndex(p => p[0] >= part) : n, row = k => (k < turn ? 0 : 1), at = (p, r) => [B.x + B.w / 2 + (p[0] - part * (r + 0.5)) * s, B.y + rh * (r + 0.5) - p[1] * s], on = k => at(road[k], row(k)), its = k => at(believed[k], row(k));
    const cuts = [0, ...(rows > 1 ? [turn] : []), ...(tear ? [tear] : []), n].sort((a, b) => a - b), pieces = cuts.slice(1).map((e, k) => [cuts[k], e]);
    const px = 2 * HALF * s, leap = believed.reduce((d, p, k, l) => (k ? d + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0), 0) / n, goes = clamp((3.6 - leap) / 1.8, 0, 1), range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k), calm = h.ease('calm', o.passes ? 1 : 0, 0.3);
    /* the road, and all that is seen of it */
    c.save(); c.beginPath(); c.rect(B.x - 14, 0, B.w + 28, g.H); c.clip();
    for (const [a, b] of pieces) g.line(range(a, b).map(on), P.ink, px, null, 0.1 + 0.05 * calm);
    if (tear) {
      /* the way it would have gone, going out; both torn ends; and the leap */
      const would = k => at([road[k][0], road[k][1] - TEAR], row(k)); c.save(); c.strokeStyle = P.ink; c.lineWidth = px; for (let k = tear; k < tear + 54; k++) { c.globalAlpha = 0.09 * (1 - (k - tear) / 54); c.beginPath(); c.moveTo(...would(k)); c.lineTo(...would(k + 1)); c.stroke(); } c.restore();
      const torn = (p, q) => { const [X, Y] = p, l = Math.hypot(q[0] - X, q[1] - Y), nx = -(q[1] - Y) / l, ny = (q[0] - X) / l; g.line(range(-3, 4).map(j => [X + nx * j * px / 5 + (j % 2 ? 3.5 : -3.5) * -ny * -1, Y + ny * j * px / 5 + (j % 2 ? 3.5 : -3.5) * nx * -1]), P.ink, 2); };
      torn(on(tear - 1), on(tear - 3)); torn(on(tear), on(tear + 2)); g.line([on(tear - 1), on(tear)], P.ink, 1.6, [3, 5], 0.7);
    }
    o.seen.forEach((p, k) => g.dot(...at(p, row(k)), Math.min(1.5, s * 0.6), P.quiet, (0.4 - 0.15 * calm) * goes));
    /* its way: a line, on the road and off it, or a dot for each place it leaps to */
    const now = clamp(Math.round(h.s.now * n), 1, n - 2);
    for (const [a, b] of rows > 1 ? [[0, turn], [turn, n]] : [[0, n]]) {
      for (let k = a; goes > 0 && k < b - 1;) { const was = off[k]; let e = k + 1; while (e < b - 1 && off[e] === was) e++; g.line(range(k, e + 1).map(its), was ? P.hot : P.ink, 2.4, null, goes); k = e; }
      if (goes < 1) { for (let k = a; k < b; k++) g.dot(...its(k), clamp(s, 1.6, 2.6), off[k] ? P.hot : P.ink, (1 - goes) * 0.75); for (let k = Math.max(a, now - LAST); k < Math.min(now, b); k++) g.line([its(k), its(k + 1)], P.accent, 1.8, null, (1 - goes) * (1 - (now - k) / (LAST + 1))); }
    }
    /* what it still remembers, and where that ends */
    const away = 38 / s, first = row(now) ? turn : 0, tailOf = m => clamp(Math.round(now - away - 3 * m), first, n - 1), near = (p, where, from, reach, a, b) => { let best = from, d = Infinity; for (let k = Math.max(a, from - reach); k <= Math.min(b, from + reach); k++) { const [x, y] = where(k), q = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (q < d) { d = q; best = k; } } return best; };
    const end = tailOf(i.slow ?? i.memory), quick = i.slow ? tailOf(i.memory) : end;
    for (let k = end; k < now; k++) if (k + 1 !== tear && k + 1 !== turn) { const l = [on(k), on(k + 1)], fade = m => Math.exp((k - now) / m); g.line(l, P.accent, px * 0.9, null, i.slow ? 0.3 * fade(i.slow) + 0.5 * fade(i.memory) : 0.75 * fade(i.memory)); g.line(l, P.accent, k < quick ? 1.2 : 1.8, null, 0.6); }
    c.restore();
    /* where two dots lie close together, the nearer one is taken */
    const dots = [], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), dot = (name, t) => { dots.push(t.at); return h.hold(name, { ...t, near: p => far(p, t.at) < 24 && dots.every(q => far(p, q) >= far(p, t.at)) }); };
    /* the bends */
    h.s.xs.forEach((x, k) => {
      const p = at([x, h.s.ys[k]], rows > 1 && x >= part ? 1 : 0), name = `bend${k + 1}`;
      const over = dot(name, { at: p, to: ([X, Y], st) => { const r = rows > 1 && st.xs[k] >= part ? 1 : 0, [a, b] = between(st.xs, k), low = rows > 1 && r ? part + 4 : 0, high = rows > 1 && !r ? part - 4 : SPAN; st.xs = st.xs.with(k, clamp((X - B.x - B.w / 2) / s + part * (r + 0.5), Math.max(a, low), Math.min(b, high))); st.ys = st.ys.with(k, clamp((B.y + rh * (r + 0.5) - Y) / s, -most, most)); } });
      if (over) g.knob(...p); else { g.dot(...p, 6, '#f5f2eb'); g.ring(...p, 5, P.accent, 2); }
    });
    /* its looks at each step, a string of them from the road; and the ring: how far off they are together */
    const pair = rows > 1 && row(now) ? 0 : BENDS - 2, mid = (h.s.xs[pair] + h.s.xs[pair + 1]) / 2, [ex, ey] = on(road.findIndex(p => p[0] >= mid)), count = Math.round(i.looks), bead = wide ? 13 : 11, long = n => 8 + bead * n, d = h.held === 'look' && h.s.reach ? h.s.reach : h.ease('reach', long(count), 0.08);
    if (h.held !== 'look') h.s.reach = 0;
    g.ring(ex, ey, h.ease('spread', spread(count) * s), P.accent, 1.2, 0.6); g.line([[ex, ey], [ex + d, ey]], P.accent, 1.6);
    for (let j = 0; j < count; j++) g.dot(ex + long(j), ey, 3.6, P.accent);
    dot('look', { at: [ex + d, ey], by: [bead, 0], to: ([x], st) => { st.reach = clamp(x - ex, long(1), long(LOOKS)); st.looks = Math.round((st.reach - 8) / bead); } });
    g.knob(ex + d, ey); lab(ex + d, ey - 31, count === 1 ? say('labels.look') : say('labels.looks', { n: count }), 'c', true, P.accent);
    /* the one that follows, and the end of its tail */
    const me = its(now), pull = m => (p, st) => { const to = clamp((now - away - near(p, on, tailOf(i[m]), 40, first, now)) / 3, 1, 60); st[m] = m === 'slow' ? Math.max(to, i.memory + 6) : i.slow ? Math.min(to, i.slow - 6) : to; };
    if (i.slow) {
      /* it stands on the line through what its two memories believe, and may go on past the quick one */
      const e = o.ends[now], a = at(e, row(now)), b = at(e.slice(2), row(now)), v = [b[0] - a[0], b[1] - a[1]], l = v[0] ** 2 + v[1] ** 2 || 1;
      g.line([a, b], P.accent, 2); g.line([b, [b[0] + v[0], b[1] + v[1]]], P.accent, 1.4, [2, 4]); for (const p of [a, b]) g.dot(...p, 3.5, P.accent);
      dot('now', { at: me, by: [6, 6], to: ([x, y], st) => { const to = clamp(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / l, 0, 2); st.trust = Math.abs(to - 1) < 0.07 ? 1 : to; } });
    } else dot('now', { at: me, by: [8, 8], to: (p, st) => { st.now = near(p, its, now, 40, first + Math.round(n * 0.14), (row(now) || rows < 2 ? n : turn) - 4) / n; } });
    /* where the world is by now, and how far behind it all that looking and remembering has left it */
    g.line([me, on(now)], P.ink, 1.4, [2, 4], 0.8); g.ring(...on(now), 6, P.ink, 2);
    g.dot(...me, 9.5, i.slow ? P.accent : '#f5f2eb'); g.dot(...me, 7.5, off[now] ? P.hot : P.ink);
    /* the end of the tail is on the road, never in the tear */
    const whole_ = k => (!tear || Math.abs(k - tear) > 9 ? k : k < tear ? tear - 9 : tear + 9), tail = on(whole_(end));
    for (const [m, k] of i.slow ? [['slow', end], ['memory', quick]] : [['memory', end]]) { const p = on(whole_(k)); dot(m, { at: p, by: [10, 10], to: pull(m) }); g.knob(...p); }
    const r = row(end), top = Math.min(...road.map((_, k) => (row(k) === r ? on(k) : null)).filter(p => p && Math.abs(p[0] - tail[0]) < 95).map(p => p[1])) - px / 2 - 34;
    const said = [clamp(tail[0], B.x + 80, B.x + B.w - 80), h.ease('top', Math.max(B.y + rh * r - 18, top))]; h.way(...said, say('labels.remembers'), 'mind/stack.words', 'c');
    /* its name stands clear of the road, on the side where there is most room, a little line to it */
    const rw = row(now), all = road.map((_, k) => (row(k) === rw ? on(k) : null)).filter(Boolean), clear = [[0, -64], [0, 52], [-78, -40], [78, -40], [-78, 36], [78, 36], [0, -90], [0, 78], [44, 58], [-44, 58], [-120, 0], [120, 0]].map(([dx, dy]) => [me[0] + dx, me[1] + dy]).filter(([x, y]) => x > B.x + 40 && x < B.x + B.w - 40 && y > B.y + rh * rw - 8 && y < B.y + rh * (rw + 1) - 6 && (Math.abs(x - said[0]) > 128 || Math.abs(y - said[1] - 7) > 24) && (Math.abs(x - ex - d) > 78 || Math.abs(y - ey + 14) > 34)).map(p => [p, Math.min(60, ...all.map(q => Math.max(Math.abs(q[0] - p[0]) - 42, Math.abs(q[1] - p[1]) - 8) - px / 2)) - Math.hypot(p[0] - me[0], p[1] - me[1]) / 40]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? [me[0], me[1] - 40];
    const nx = h.ease('nx', clear[0] - me[0]) + me[0], ny = h.ease('ny', clear[1] - me[1]) + me[1], reachTo = Math.hypot(nx - me[0], ny - me[1]) || 1; g.line([[me[0] + (nx - me[0]) * 13 / reachTo, me[1] + (ny - me[1]) * 13 / reachTo], [nx - clamp((nx - me[0]) / 2, -46, 46), ny - Math.sign(ny - me[1]) * 10]], P.ink, 1, null, 0.5);
    const under = ny - 8, name = say('labels.follower'); c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#f5f2eb'; c.strokeText(name, nx, under); c.restore(); lab(nx, under, name, 'c', true);
    lab(B.x + B.w / 2, B.y + B.h + 2, say('labels.road'), 'c');
    const { lost } = o.values; if (!o.passes) saying(say(`labels.${o.values.long < LONG ? 'straight' : lost > 0.5 ? 'gone' : o.why}`));
  })
};
