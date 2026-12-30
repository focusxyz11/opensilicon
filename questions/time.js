/* A world that turns, as a road seen from above, and the way of something that knows it only by what it remembers of having
   seen it. The world has come along the road nearly to its end, at a small ring; behind it lies what is still remembered of
   it, a blue tail made of the looks that were had there, and in the midst of them stands the one that follows. The hand holds
   the end of the tail; the looks, a string of beads under the road; and, quietly, every bend. The world is counted from the
   end of the road, so that a bend that is pulled moves nothing but itself and what comes after it. The second time the world
   is torn once, and the way it would have gone is left as a shadow; the third time there are two memories, and the hand says
   where between them it stands.
   With hardly any memory it does not go, it leaps from one sighting to the next: then its places are drawn as dots, and only
   the last few leaps as a line, so the picture stays quiet. */
import engine, { HALF, HIGH, LONG, LOOKS, SPAN, TEAR, between } from '../engines/road.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LAST = 5, AHEAD = 32;   // how many of its last leaps are drawn; how many steps of the road the world has still before it
const WORLDS = [{ xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -20, 20, -17], high: 1.5 }, { xs: [64, 126, 186, 240, 310, 366], ys: [20, -19, 17, -17, 12, -18], high: 1.25 }, { xs: [62, 120, 178, 244, 304, 364], ys: [19, -18, 21, -14, 14, -17], high: 1.3 }];
const H = hands('time', { memory: 26, looks: 2, reach: 0, low: 25, wild: 0, slow: 46, trust: 0.5, xs: WORLDS[0].xs, ys: WORLDS[0].ys }, (u, v, s) => { s.memory = 60 ** u; s.slow = Math.max(s.slow, s.memory); s.looks = Math.round(LOOKS ** v); });
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });

/* somebody who only has it look more, and gets nothing for it, hears so at once: against the first of these looks, with all else as it was */
let base = null;
const noGain = (o, i) => { const { looks, ...rest } = i, key = JSON.stringify(rest); if (base?.key !== key) base = { key, looks, lost: o.values.lost }; return looks > base.looks && o.values.lost > base.lost - 0.005; };

export default {
  engine, two: true, better: null,
  get start() { const kept = H.begin(); if (kept) return kept; const { xs, ys, high } = WORLDS[H.s.turn % 3], phone = typeof innerWidth !== 'undefined' && innerWidth <= 700; Object.assign(H.s, { xs, ys: ys.map(y => y * (phone ? 1.1 : high)), low: -ys.at(-1) * (phone ? 1.1 : high), wild: 0 }); base = null; return [H.s.turn % 3 === 2 ? 0.562 : 0.8, 0.3155]; },
  input: (u, v) => { const s = H.state(u, v); return { memory: s.memory, looks: s.looks, torn: s.turn % 3 === 1 ? 1 : 0, ...(s.turn % 3 === 2 ? { slow: s.slow, trust: s.trust } : {}), ...Object.fromEntries(s.xs.flatMap((x, k) => [[`x${k + 1}`, x], [`y${k + 1}`, s.ys[k]]])) }; },
  read: (o, say, i) => ({ reads: [[`${o.values.lost > 0.05 ? Math.ceil(o.values.lost * 100) : whole(o.values.lost * 100)}%`, 'lost', o.values.lost > 0.05], [times(o.values.long), 'long', o.values.long < LONG]], score: null, said: say(o.values.long < H.s.wild - 0.015 ? 'labels.calmed' : 'labels.gave', { memory: i.slow ? say('labels.two', { quick: whole(i.memory), slow: whole(i.slow) }) : whole(i.memory) }) }),
  draw: H.draw((g, o, say, i, h) => {
    h.s.wild ||= o.values.long; const waits = noGain(o, i);   // wild: how long the road was before a hand came to it
    const { P, B, lab, c } = g, { road, believed, off, tear } = o, n = road.length, wide = B.w > 560, rows = wide ? 1 : 2, rh = B.h / rows, part = SPAN / rows, s0 = B.w / (part + 2 * HALF), most = Math.min(HIGH, (rh / 2 - (wide ? 22 : 15)) / s0);
    const s = s0 * Math.min(1, most / Math.max(...h.s.ys.map(Math.abs))), turn = rows > 1 ? road.findIndex(p => p[0] >= part) : n, row = k => (k < turn ? 0 : 1), at = (p, r) => [B.x + B.w / 2 + (p[0] - part * (r + 0.5)) * s, B.y + rh * (r + 0.5) - p[1] * s], on = (k, r = row(k)) => at(road[k], r), its = (k, r = row(k)) => at(believed[k], r);
    /* where the road is written in two rows, each goes on to the edge of the page, as a line of words is one with the next */
    const past = rows > 1 ? 60 : 0, upto = (a, b, r, late = 0) => [r && a === turn ? a - past : a, !r && b === turn ? b + past + late : b];
    const cuts = [0, ...(rows > 1 ? [turn] : []), ...(tear ? [tear] : []), n].sort((a, b) => a - b), pieces = cuts.slice(1).map((e, k) => [cuts[k], e]);
    const px = 2 * HALF * s, leap = believed.reduce((d, p, k, l) => (k ? d + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0), 0) / n, goes = clamp((3.6 - leap) / 1.8, 0, 1), range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k), calm = h.ease('calm', o.passes ? 1 : 0, 0.3);
    /* the road; where the world has not come yet it is paler */
    const now = n - 1 - AHEAD, first = row(now) ? turn : 0, away = 38 / s, tailOf = m => clamp(Math.round(now - away - 3 * m), first, n - 1);
    c.save(); c.beginPath(); c.rect(rows > 1 ? 0 : B.x - 14, 0, rows > 1 ? g.W : B.w + 28, g.H); c.clip();
    for (const [a, b] of pieces) { const r = row(a); g.line(range(...upto(a, Math.min(b, now + 1), r)).map(k => on(k, r)), P.ink, px, null, 0.1 + 0.05 * calm); }
    g.line(range(now, n).map(k => on(k)), P.ink, px, null, 0.05);
    if (tear) {
      /* the way it would have gone, going out; and the leap */
      const would = k => at([road[k][0], road[k][1] - TEAR], row(k)); c.save(); c.strokeStyle = P.ink; c.lineWidth = px; for (let k = tear; k < tear + 54; k++) { c.globalAlpha = 0.09 * (1 - (k - tear) / 54); c.beginPath(); c.moveTo(...would(k)); c.lineTo(...would(k + 1)); c.stroke(); } c.restore();
      g.line([on(tear - 1), on(tear)], P.ink, 1.6, [3, 5], 0.7);
    }
    /* what it still remembers: a tail on the road, and the looks it is made of, each a little beside it. While the hand is at the looks all that were ever had are shown */
    const end = tailOf(i.slow ?? i.memory), quick = i.slow ? tailOf(i.memory) : end, all = h.ease('all', h.over === 'look' ? 1 : 0, 0.2), fade = k => (i.slow ? 0.4 * Math.exp((k - now) / i.slow) + 0.6 * Math.exp((k - now) / i.memory) : Math.exp((k - now) / i.memory));
    for (let k = end; k < now; k++) if (k + 1 !== tear && k + 1 !== turn) { const l = [on(k), on(k + 1)]; g.line(l, P.accent, px * 0.9, null, 0.6 * fade(k)); g.line(l, P.accent, k < quick ? 1.2 : 1.8, null, 0.6); }
    if (all > 0.01) o.seen.forEach((p, k) => g.dot(...at(p, row(k)), Math.min(1.5, s * 0.6), P.quiet, 0.5 * all));
    for (let k = end; k <= now; k++) g.dot(...at(o.seen[k], row(k)), Math.min(2, s * 0.8), P.accent, 0.25 + 0.65 * fade(k));
    /* its way: a line, on the road and off it, or a dot for each place it leaps to; what is still to come is pale */
    for (const [a_, b_, pale] of [...(rows > 1 ? [[0, turn, 1], [turn, now + 1, 1]] : [[0, now + 1, 1]]), [now, n, 0.25]]) {
      const r = row(a_), [a, b] = a_ ? upto(a_, b_, r) : [Math.max(0, believed.findIndex(p => p[0] > 0)), upto(0, b_, r, past)[1]];   // its way begins where the road does
      for (let k = a; goes > 0 && k < b - 1;) { const was = off[k]; let e = k + 1; while (e < b - 1 && off[e] === was) e++; g.line(range(k, e + 1).map(j => its(j, r)), was ? P.hot : P.ink, was ? 2.4 : 1.8, null, goes * pale); k = e; }
      if (goes < 1) { for (let k = a; k < b; k++) g.dot(...its(k, r), clamp(s, 1.6, 2.6), off[k] ? P.hot : P.ink, (1 - goes) * 0.75 * pale); for (let k = Math.max(a, now - LAST); k < Math.min(now, b); k++) g.line([its(k, r), its(k + 1, r)], P.accent, 1.8, null, (1 - goes) * (1 - (now - k) / (LAST + 1))); }
    }
    c.restore();
    const near = (p, from, a, b) => { let best = from, d = Infinity; for (let k = Math.max(a, from - 40); k <= Math.min(b, from + 40); k++) { const [x, y] = on(k), q = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (q < d) { d = q; best = k; } } return best; };
    /* where two dots lie close together, the nearer one is taken */
    const dots = [], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), dot = (name, t) => { dots.push(t.at); return h.hold(name, { ...t, near: p => far(p, t.at) < 24 && dots.every(q => far(p, q) >= far(p, t.at)) }); };
    /* the bends; where one lies under the end of the tail, that is what is seen */
    const whole_ = k => (!tear || Math.abs(k - tear) > 9 ? k : k < tear ? tear - 9 : tear + 9), tails = (i.slow ? [['slow', end], ['memory', quick]] : [['memory', end]]).map(([m, k]) => [m, on(whole_(k))]);   // the end of the tail is on the road, never in the tear
    const pull = m => (p, st) => { const to = clamp((now - away - near(p, tailOf(i[m]), first, now)) / 3, 1, 60); st[m] = m === 'slow' ? Math.max(to, i.memory + 6) : i.slow ? Math.min(to, i.slow - 6) : to; };
    for (const [m, p] of tails) { const k = tailOf(i[m]), flat = Math.abs(road[Math.min(k + 1, n - 1)][0] - road[k][0]); dot(m, { at: p, by: [9 / Math.max(0.25, flat), 10], to: pull(m) }); }   // first, for whoever comes by keyboard: it is what all of this is about; and one press goes as far where the road is steep
    h.s.xs.forEach((x, k) => {
      const p = at([x, h.s.ys[k]], rows > 1 && x >= part ? 1 : 0), name = `bend${k + 1}`;
      const over = dot(name, { at: p, to: ([X, Y], st) => { const r = rows > 1 && st.xs[k] >= part ? 1 : 0, [a, b] = between(st.xs, k), low = rows > 1 && r ? part + 4 : 0, high = rows > 1 && !r ? part - 4 : SPAN; st.xs = st.xs.with(k, clamp((X - B.x - B.w / 2) / s + part * (r + 0.5), Math.max(a, low), Math.min(b, high))); st.ys = st.ys.with(k, clamp((B.y + rh * (r + 0.5) - Y) / s, -most, most)); } });
      if (over) g.knob(...p); else if (tails.every(t => far(p, t[1]) > 26)) { g.dot(...p, 7.5, '#f5f2eb'); g.ring(...p, 4.5, P.accent, 2.2); }   // hollow, for it is the road's; full is what the follower has
    });
    /* the looks at each step, a string of beads that always hangs at the same place */
    const count = Math.round(i.looks), bead = 15, long = n => bead * n, lx = B.x + B.w / 2 - 14, ly = B.y + B.h + 2, d = h.held === 'look' && h.s.reach ? h.s.reach : h.ease('reach', long(count), 0.08);
    if (h.held !== 'look') h.s.reach = 0;
    g.line([[lx + bead, ly], [lx + long(LOOKS), ly]], P.ink, 1, null, 0.15); g.line([[lx + bead, ly], [lx + d, ly]], P.accent, 1.6);
    for (let j = 1; j <= LOOKS; j++) g.dot(lx + long(j), ly, j <= count ? 3.6 : 1.8, j <= count ? P.accent : P.faint);
    dot('look', { at: [lx + d, ly], by: [bead, 0], to: ([x], st) => { st.reach = clamp(x - lx, long(1), long(LOOKS)); st.looks = Math.round(st.reach / bead); } });
    g.knob(lx + d, ly); lab(lx - 6, ly - 8, count === 1 ? say('labels.look') : say('labels.looks', { n: count }), 'r', true, P.accent);
    /* where the world is by now, the one that follows, and how far behind all that looking and remembering has left it */
    const me = its(now);
    if (i.slow) {
      /* it stands on the line through what its two memories believe, and may go on past the quick one */
      const e = o.ends[now], a = at(e, row(now)), b = at(e.slice(2), row(now)), v = [b[0] - a[0], b[1] - a[1]], l = v[0] ** 2 + v[1] ** 2 || 1;
      g.line([a, b], P.accent, 2); g.line([b, [b[0] + v[0], b[1] + v[1]]], P.accent, 1.4, [2, 4]); for (const p of [a, b]) g.dot(...p, 3.5, P.accent);
      dot('now', { at: me, by: [6, 6], to: ([x, y], st) => { const to = clamp(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / l, 0, 2); st.trust = Math.abs(to - 1) < 0.07 ? 1 : to; } });
    } else g.line([me, on(now)], P.ink, 1.4, [2, 4], 0.8);
    g.dot(...on(now), 7, '#f5f2eb'); g.ring(...on(now), 6, P.ink, 2);
    if (i.slow) { g.dot(...me, 13, '#f5f2eb'); g.dot(...me, 10.5, P.accent); }   // here it is a handle too
    g.dot(...me, i.slow ? 8 : 9.5, '#f5f2eb'); g.dot(...me, i.slow ? 5.5 : 7.5, off[now] ? P.hot : P.ink);
    for (const [, p] of tails) g.knob(...p);
    /* the words: each has its place */
    const name = (x, y, text) => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#f5f2eb'; c.strokeText(text, x, y); c.restore(); lab(x, y, text, 'c', true); };
    const ry = B.y + rh * (rows - 0.5) + (wide ? h.s.low * s + px / 2 + 24 : -h.s.low * s - 34); h.way(at([364, 0], rows - 1)[0], ry, say('labels.remembers'), 'mind/stack.words', 'c');
    const by = Math.min(me[1], on(now)[1] + 8) - 32, aside = tails.filter(([, p]) => Math.abs(p[1] - by - 8) < 22 && p[0] < me[0]).map(([, p]) => p[0] + 54);   // over it, and beside the end of its tail
    name(Math.max(Math.min(me[0] + 6, on(now)[0] - 46), ...aside), by, say(i.slow ? 'labels.stands' : 'labels.follower'));
    if (tear) { const y = on(tear)[1] - px / 2 - 44; name(wide ? on(tear)[0] : Math.min(on(tear)[0], B.x + 82), !wide && Math.abs(y - ry) < 20 ? ry - 20 : y, say('labels.torn')); }   // never on the line beside it
    if (!o.passes) saying(say(`labels.${o.values.long < LONG ? 'straight' : waits ? 'waits' : o.why}`));
  })
};
