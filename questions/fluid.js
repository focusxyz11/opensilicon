/* The work of the world as a broad stream that runs through twelve years and does not stay where it was, and in it the machine:
   dark where it is fixed, made for the stream of the day it was built, and gold where it is fluid. What is fixed bears the name of the machine, since it is that which stays where it was built. All the gold there is, is
   the energy, and that of building too. The hand pulls the line between the two in every piece; a click builds it again, for
   that day. Where that can be done is seen before anybody clicks: one open ring on the years, and over it the machine as it would stand. Where the dark no longer lies in the stream it is only pale, and as much work is turned away: red, until that is
   little enough; and the gold is hot while it is too much. The second time the world jumps, and nobody knows the year: the
   cliff can be held in any of them, and along the years stands red where it had better not come. */
import engine, { asInput, BUILD, ENERGY, DONE, idleOf, JUMPS, MOST, SHORTEST, WORLDS, YEARS } from '../engines/fluid.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FINE = 240, GOLD = [236, 201, 143], HEAT = [240, 176, 82];
const even = (n, f) => ({ built: Array.from({ length: n }, (_, k) => YEARS * k / n), fixed: Array(n).fill(f), ids: Array.from({ length: n }, (_, k) => k), last: null, gone: null });
/* where the line lies when one comes: so low that too much energy goes into what is fluid, however often it is built. So it is
   the line that has to move, and how often it is built has to fit it */
const OPENS = 0.35;
const H = hands('fluid', { ...even(1, OPENS), jump: 7, hover: null, offer: null, keys: [] }, (u, v, s) => Object.assign(s, even(1 + Math.round(u * (MOST - 1)), v)));
let tick = 0;
/* a hand that comes down on the machine means one of two things: where it only taps, it is built again; where it pulls up or down,
   it has the line of that piece. Which of them, is known when it moves or lets go. On the ring (day) a pull builds it there, and slides it along the years */
function tapOrPull(s, t, U, day, years) {
  const id = s.ids[s.built.findLastIndex(b => b <= t)], from = s.fixed[s.ids.indexOf(id)];
  let start = null, moved = false, slip = 0;
  const move = e => { start ??= [e.clientX, e.clientY]; const dx = e.clientX - start[0], dy = e.clientY - start[1]; if (!moved && Math.hypot(dx, dy) > 6) { moved = true; slip = dy; if (day !== null) cut(s, day); } if (moved && day !== null) slide(s, s.last.id, day + dx * years); else if (moved) s.fixed = s.fixed.with(s.ids.indexOf(id), clamp(from - (dy - slip) / U, 0, 1)); };
  const up = e => { for (const [k, f] of all) removeEventListener(k, f, true); if (moved || e.type === 'pointercancel') return; const to = day ?? dayAt(s.built, t); if (to !== null) { cut(s, to); queueMicrotask(() => dispatchEvent(new Event('resize'))); } };   // drawn anew, with its numbers
  const all = [['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  for (const [k, f] of all) addEventListener(k, f, true);
}
/* a day at which it could be built once more: not too close to another */
const free = (built, t) => built.length < MOST && [...built, YEARS].every(b => Math.abs(b - t) >= SHORTEST - 1e-9);
/* the day a click means: that one, or the nearest one that is free */
const dayAt = (built, t) => [t, ...[...built, YEARS].flatMap(b => [b - SHORTEST, b + SHORTEST])].filter(d => d >= 0 && free(built, d)).reduce((a, d) => (a === null || Math.abs(d - t) < Math.abs(a - t) ? d : a), null);
const slide = (s, id, t) => { const j = s.ids.indexOf(id), from = s.built[j - 1], till = s.built[j + 1] ?? YEARS, to = clamp(t, from + 0.05, till - 0.05); s.built = s.built.with(j, to); s.gone = Math.min(to - from, till - to) < SHORTEST / 3 ? id : null; };
const cut = (s, t) => { const k = s.built.findLastIndex(b => b <= t); s.built = s.built.toSpliced(k + 1, 0, t); s.fixed = s.fixed.toSpliced(k + 1, 0, s.fixed[k]); s.last = { id: Math.max(...s.ids) + 1, of: s.ids[k] }; s.ids = s.ids.toSpliced(k + 1, 0, s.last.id); s.hover = s.offer = null; };

/* the machine as it counts: a day that was pushed onto the one beside it is none, already while it is held */
const kept = s => { const on = s.ids.map((id, k) => k).filter(k => s.ids[k] !== s.gone); return { built: on.map(k => s.built[k]), fixed: on.map(k => s.fixed[k]), ids: on.map(k => s.ids[k]) }; };
/* what is too much, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { return H.begin() ?? [H.s.turn % WORLDS.length === 1 ? 1 / (MOST - 1) : 0, OPENS]; },
  input: (u, v) => { const s = H.state(u, v), m = kept(s); return { world: s.turn % WORLDS.length, jump: s.jump, ...asInput(m.built, m.fixed) }; },
  read: (o, say, i) => ({ reads: [[pct(o.values.away), 'away', o.values.away > 1 - DONE], [pct(o.values.energy, 0), 'energy', o.values.energy > ENERGY], [whole(o.values.builds), o.values.builds === 1 ? 'once' : 'builds']], score: null, said: say('labels.gave', { energy: pct(o.values.energy, 0), n: whole(o.values.builds) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, st = h.s, wide = B.w > 560, world = t => WORLDS[i.world](clamp(t, 0, YEARS), st.jump), live = kept(st), { built, fixed, ids } = live, ends = [...built, YEARS];
    if (!h.held && st.gone !== null) { Object.assign(st, live); st.gone = null; }
    const line = B.y + B.h - 18, all = Array.from({ length: 49 }, (_, k) => world(k / 4)), lo = Math.min(...all), hi = Math.max(...all), jumps = i.world === 1, U = Math.min((line - (jumps ? 69 : 32) - B.y) / (hi - lo + 1), wide ? 104 : 110), X = t => B.x + B.w * t / YEARS, mid = (B.y + line - (jumps ? 63 : 28)) / 2 + (hi + lo) / 2 * U,   // where the work jumps, a name and what holds the jump lie under it, each in a row of its own
       Y = v => mid - v * U;
    const area = (from, to, low, high, tone, a) => { c.save(); c.globalAlpha = a; c.fillStyle = tone; c.beginPath(); const n = Math.max(2, Math.ceil((to - from) / YEARS * FINE)); for (let k = 0; k <= n; k++) { const t = from + (to - from) * k / n; c.lineTo(X(t), Y(high(t))); } for (let k = n; k >= 0; k--) { const t = from + (to - from) * k / n; c.lineTo(X(t), Y(low(t))); } c.closePath(); c.fill(); c.restore(); };
    /* red while too much is turned away, and hot while it takes too much energy */
    const late = o.values.away > 1 - DONE, much = o.values.energy > ENERGY, red = h.ease('red', late ? 1 : 0, 0.25), heat = h.ease('heat', much ? 1 : 0, 0.25), warm = GOLD.map((v, k) => Math.round(v + (HEAT[k] - v) * heat)), gold = `rgb(${warm})`;
    /* the stream, before and after too */
    const edge = (to, from) => { const G = c.createLinearGradient(from, 0, to, 0); G.addColorStop(0, gold); G.addColorStop(1, `rgba(${warm}, 0)`); return G; }, out = wide ? 150 : 22;
    for (const [x, to, t] of [[X(0), X(0) - out, 0], [X(YEARS), X(YEARS) + out, YEARS]]) { c.fillStyle = edge(to, x); c.fillRect(Math.min(x, to), Y(world(t) + 0.5), out, U); }
    const parts = i.world === 1 ? [[0, st.jump - 1e-6], [st.jump, YEARS]] : [[0, YEARS]];
    const bottom = t => world(t) - 0.5, top = t => world(t) + 0.5;
    for (const [a, b] of parts) area(a, b, bottom, top, gold, 1);
    /* the machine, piece by piece; a new one leaves the piece it was cut from, and goes to where its own day wants it */
    if (st.last && !st.last.done) { h.ease(`day${st.last.id}`, h.ease(`day${st.last.of}`, 0, 1e9)); st.last.done = true; }
    const days = built.map((t, k) => h.ease(`day${ids[k]}`, world(t), h.held === `built${ids[k]}` || h.held === 'jump' ? 1e-6 : 0.1));
    fixed.forEach((f, k) => {
      const a = ends[k], b = ends[k + 1], day = days[k], low = day - 0.5, high = low + f, over = t => clamp(world(t) + 0.5, low, high), under = t => clamp(world(t) - 0.5, low, high);
      if (f <= 0) return;
      g.box(X(a), Y(high), X(b) - X(a), f * U, P.ink, 0.09);   // the whole of it, and dark where it has work
      for (const [p, q] of parts) {
        const from = Math.max(a, p), to = Math.min(b, q); if (to <= from) continue;
        area(from, to, under, over, P.ink, 0.86);
        /* what is turned away lies at the side to which the work has gone: under it as it goes down, and over it where it comes back up */
        for (const up of [false, true]) {
          const lost = t => (world(t) > day === up ? idleOf(world(t) - day, f) : 0), [x, y] = up ? [t => top(t) - lost(t), top] : [bottom, t => bottom(t) + lost(t)], pts = Array.from({ length: 61 }, (_, q) => from + (to - from) * q / 60).filter(t => lost(t) > 0.004).map(t => [X(t), Y((up ? top : bottom)(t))]);
          if (pts.length < 2) continue;
          area(from, to, x, y, '#f5f2eb', 1); area(from, to, x, y, P.hot, 0.1 + 0.2 * red); g.line(pts, P.hot, 1.2 + 1.8 * red, null, 0.4 + 0.6 * red);
        }
      }
      g.box(X(a), Y(high), Math.min(X(b) - X(a), B.w * BUILD / YEARS), f * U, gold);   // what it took to build it, on the same measure
    });
    /* the days it is built */
    g.line([[X(0), line], [X(YEARS), line]], P.faint, 1.2);
    const thick = h.ease('thick', !o.passes && o.values.away <= 1 - DONE && o.values.energy <= ENERGY ? 7 : 3, 0.15);   // thicker when they are all that is wrong
    if (i.world === 1) for (let k = 0, from = -1; k <= JUMPS.length; k++) { const bad = k < JUMPS.length && o.years[k].away > 1 - DONE; if (bad && from < 0) from = k; if (!bad && from >= 0) { g.box(X(YEARS * from / JUMPS.length), line - thick, B.w * (k - from) / JUMPS.length, 2 * thick, P.hot, 0.85); from = -1; } }   // years in which it had better not jump
    const lasts = h.ease('lasts', o.passes ? 1 : 0, 0.3); if (lasts > 0) g.line([[X(0), line], [X(YEARS * lasts), line]], P.accent, 3);   // it lasts, all the way
    const on = t => clamp((t - B.x) / B.w * YEARS, 0, YEARS);
    /* where it could be built again: under the mouse, or where it was last, or in the middle of the longest piece. Nobody has found out what fits by that */
    let next = null; ends.slice(1).forEach((b, k) => { const t = (b + ends[k]) / 2, w = b - ends[k]; if (free(built, t) && (next === null || w > next.w + 1e-6)) next = { t, w }; });
    const roof = Y(hi + 0.5) - 8, foot = line + 34, over = h.over === 'again' && !h.held, near = over && st.hover !== null;   // right after a build none is offered under the mouse until it moves
    if (near) st.offer = dayAt(built, st.hover); else if (!h.held && (st.offer === null || !free(built, st.offer))) st.offer = next?.t ?? null;
    const offer = st.offer !== null && free(built, st.offer) ? st.offer : null, ring = offer === null ? null : [X(offer), line], words = offer !== null && !st.last && !o.passes ? say('labels.again') : '';
    /* the days it is built. One that the keys have built comes before the ring, so that they slide it next */
    const holdDay = id => h.hold(`built${id}`, { at: [X(st.built[st.ids.indexOf(id)]), line], by: [B.w / 60, 0], to: ([px], s) => slide(s, id, on(px)) }), first = st.keys.filter(id => st.ids.includes(id)), onDay = ([x, y]) => first.some(id => Math.hypot(x - X(st.built[st.ids.indexOf(id)]), y - line) < 24);
    first.forEach(holdDay);
    h.hold('again', { at: ring, on: [B.x, roof, B.w, foot - roof], near: ([x, y]) => { if (onDay([x, y])) return false; const t = x >= B.x && x <= B.x + B.w && y > roof && y < foot ? dayAt(built, on(x)) : null; st.hover = t; return t !== null || (x >= B.x && x <= B.x + B.w && y > roof && y < line - 12); }, press: (s, p) => { if (!p || p === ring) { const day = offer ?? next?.t; if (day != null) { cut(s, day); s.keys = [...first, s.last.id]; } return; } tapOrPull(s, on(p[0]), U, ring && Math.hypot(p[0] - ring[0], p[1] - ring[1]) < 18 ? offer : null, YEARS / B.w); } });
    if (over) h.ease('hover', ++tick);
    const NAME = 27, wideOf = text => { c.save(); c.font = '600 13.5px Inter, system-ui, sans-serif'; const w = c.measureText(text).width; c.restore(); return w; };
    const drops = [];
    /* the cliff: its line runs under the dots, and what holds it lies below all the work, where no dot ever comes */
    const jump = jumps && (() => { const x = X(st.jump), b = Y(bottom(YEARS)), y = b + 28; return { x, a: Y(top(0)), b, y, tall: Math.min(40, line - 12 - y), left: st.jump > YEARS * 0.7 }; })();
    if (jump) g.line([[jump.x, jump.a], [jump.x, jump.b]], P.accent, 3);
    built.forEach((t, k) => {
      const x = X(t), high = Y(days[k] - 0.5 + fixed[k]), m = (x + X(ends[k + 1])) / 2, name = `line${ids[k]}`;
      h.hold(name, { at: [m, high], on: [x + 4, high - 17, X(ends[k + 1]) - x - 8, 34], near: ([px, py]) => (Math.abs(py - high) < 9 && px > x + 12 && px < X(ends[k + 1]) - 12) || Math.hypot(px - m, py - high) < 24, by: [0, U / 40], to: ([, y], s) => { s.fixed = s.fixed.with(s.ids.indexOf(ids[k]), clamp((mid - y) / U - world(t) + 0.5, 0, 1)); } });
      g.line([[x + 2, high], [X(ends[k + 1]) - 2, high]], P.accent, h.over === name ? 3 : 2, null, h.over === name ? 1 : 0.85); g.knob(m, high);
      if (k) drops.push([x, Y(bottom(t))]);
    });
    if (ring) {
      const k = built.findLastIndex(b => b <= offer), low = world(offer) - 0.5, a = h.ease('offer', X(offer), near ? 0.05 : 1e-6), b = X(ends[k + 1]), y = [low, low + fixed[k]].map(Y);
      if (near) g.line([[a, y[0]], [a, y[1]], [b, y[1]], [b, y[0]], [a, y[0]]], P.accent, 1.8, [4, 5], 0.9);
      if (near || (built.length === 1 && !o.passes)) drops.push([a, y[0], [3, 5]]);   // one line less where there are others already
      g.knob(a, line); g.dot(a, line, 4.5, '#f5f2eb');
      if (words) { const w = wideOf(words) / 2, [l, r] = [say('labels.now'), say('labels.then', { n: YEARS })].map(wideOf); lab(clamp(a, B.x + l + w + 12, B.x + B.w - r - w - 12), line + 20, words, 'c', true, P.accent); }
    }
    st.built.forEach((t, k) => {
      if (!k) return;
      const id = st.ids[k], x = X(t);
      if (!first.includes(id)) holdDay(id);
      if (id === st.gone) g.ring(x, line, 7, P.accent, 2, 0.5); else g.knob(x, line);
    });
    /* the names, each on what it names */
    const pieceAt = t => built.findLastIndex(b => b <= t), highAt = k => days[k] - 0.5 + fixed[k], dots = built.map((t, k) => [(X(t) + X(ends[k + 1])) / 2, Y(highAt(k))]);
    /* a name stands in the first place from the left where it fits, clear of the dots and of the jump, or else under the dots; room(k, t): how high it is there, [top, bottom] on the page */
    const named = (key, tone, room) => {
      const w = wideOf(say(key)), cliff = i.world === 1 ? X(st.jump) : -99;
      for (const under of [false, true]) for (let x = X(BUILD) + 10; x + w < X(YEARS) - 6; x += 4) {
        if (cliff > x - 14 && cliff < x + w + 14) continue;
        const at = Array.from({ length: 9 }, (_, n) => { const t = clamp(on(x - 6 + (w + 12) * n / 8), 0, YEARS - 1e-6); return room(pieceAt(t), t); }), top = Math.max(...at.map(a => a[0])), low = Math.min(...at.map(a => a[1])), y = under ? low - 16 : Math.min((top + low) / 2 - 6, top + 11);
        if (low - top < (under ? 28 : 14) || dots.some(([a, b]) => a > x - 14 && a < x + w + 14 && b > y - 12 && b < y + 25)) continue;
        lab(x, y, say(key), 'l', true, tone); return true;
      }
      return false;
    };
    /* a line that is all the way down has no machine under it: that is said where it lies */
    for (const [k, f] of fixed.entries()) if (f < 0.02) { const w = wideOf(say('labels.none')), [x, y] = dots[k], [l, r] = [x + 16, x - 16 - w].map(a => a > X(built[k]) && a + w < X(ends[k + 1]) + 1 && !(jump && jump.x > a - 8 && jump.x < a + w + 8)); if (l || r) { lab(l ? x + 16 : x - 16 - w, y - 18, say('labels.none'), 'l', true, P.ink); break; } }
    /* the machine where it is dark; where too little of that is left, on what stands idle */
    const dark = (k, t) => [world(t) + 0.5, world(t) - 0.5].map(v => Y(clamp(v, days[k] - 0.5, highAt(k))));
    if (!named('labels.fixed', '#f5f2eb', (k, t) => (t < built[k] + BUILD ? [0, 0] : dark(k, t)))) named('labels.fixed', P.ink, (k, t) => { const [a, b] = dark(k, t); return b - a > 0.5 ? [0, 0] : [Y(highAt(k)), Y(days[k] - 0.5)]; });
    /* the work over the line, or else under the machine */
    const WORK = '#6b4a14', goes = (k, t, up) => (world(t) > days[k] === up ? idleOf(world(t) - days[k], fixed[k]) : 0); if (!named('labels.fluid', WORK, (k, t) => [Y(world(t) + 0.5 - goes(k, t, true)), Y(clamp(highAt(k), world(t) - 0.5, world(t) + 0.5))])) named('labels.fluid', WORK, (k, t) => { const w = world(t); return [Y(clamp(days[k] - 0.5, w - 0.5, w + 0.5)) + 5, Y(w - 0.5 + goes(k, t, false))]; });
    lab(B.x, line + 20, say('labels.now')); lab(B.x + B.w, line + 20, say('labels.then', { n: YEARS }), 'r');
    /* what is lost, by its name, at the piece that is pulled, or where most of it is, and it stays there as long as it can */
    const loss = built.map((t, k) => idleOf(world(ends[k + 1] - 1e-3) - days[k], fixed[k]) * (ends[k + 1] - t)), broad = k => k >= 0 && loss[k] / (ends[k + 1] - built[k]) * U > 14, was = ids.indexOf(st.named), pulled = ids.findIndex(id => h.held === `line${id}`), k = broad(was) ? was : broad(pulled) ? pulled : loss.indexOf(Math.max(...loss));
    st.named = ids[k];
    if (loss[k] > 0) {
      const end = X(ends[k + 1]) - 6, down = world(ends[k + 1] - 1e-3) < days[k], start = (i.world === 1 && st.jump > built[k] ? X(st.jump) : X(built[k])) + 6, off = x => (world(on(x)) < days[k] === down ? idleOf(world(on(x)) - days[k], fixed[k]) : 0);
      const seen = right => { const e = [right - 80, right].map(x => { const e = (down ? bottom : top)(on(x)), q = e + (down ? 1 : -1) * off(x); return [Y(Math.max(e, q)), Y(Math.min(e, q))]; }); return [Math.max(...e.map(e => e[0])), Math.min(...e.map(e => e[1]))]; };   // how high it is there, over the breadth of the words
      const at = [22, 14].flatMap(room => Array.from({ length: Math.max(0, Math.ceil((end - 80 - start) / 20)) }, (_, n) => end - 20 * n).filter(right => { const [a, b] = seen(right); return b - a > room; }))[0];   // where it lies clear of the edges, if there is such a place
      if (at) { const [a, b] = seen(at); lab(at, (a + b) / 2 - 7, say('labels.lost'), 'r', false, P.hot); }
    }
    if (i.world === 1) dragging(say('labels.drag'));
    /* the two ends of the pull, each with a part in the lab that is like it: as high as the line goes all is fixed, as low as it goes all is fluid. Where the work jumps the lower one keeps its place while the jump is slid */
    const low = jump ? jump.b + 8 : Math.min(line - 28, Y(Math.min(...all.filter((_, k) => X(k / 4) < B.x + wideOf(say('labels.any')) + 24)) - 0.5) + 12), outs = [['labels.any', B.x, low]];
    h.way(B.x, Y(world(0) + 0.5) - NAME, say('labels.one'), 'chip/stack.logic');
    h.way(B.x, low, say('labels.any'), 'machine/real.computer');
    if (jump) {
      const { x, a, b, y, tall, left } = jump, w = wideOf(say('labels.jump')), at = y + tall / 2; outs.push(['labels.jump', left ? x - 14 - w : x + 14, at - 7]);
      h.hold('jump', { at: [x, at], near: ([px, py]) => (Math.abs(px - x) < 20 && py > y - 6 && py < y + tall + 6) || (Math.abs(px - x) < 8 && py > a && py < y && dots.every(([p, q]) => Math.hypot(p - px, q - py) > 24)), by: [B.w / 48, 0], to: ([x], s) => { s.jump = clamp(on(x), 0.3, YEARS - 0.3); } });
      if (x < B.x + wideOf(say('labels.any')) + 10) { g.line([[x, b], [x, low - 3]], P.accent, 3); g.line([[x, low + 19], [x, y]], P.accent, 3); } else g.line([[x, b], [x, y]], P.accent, 3);
      g.box(x - 6, y, 12, tall, P.accent); g.line([[x, y + tall], [x, line - 4]], P.accent, 1.4, [2, 5], 0.8); lab(left ? x - 14 : x + 14, at - 7, say('labels.jump'), left ? 'r' : 'l');
    }
    /* the lines down to the days go behind them */
    for (const [x, from, dash = null] of drops) { let y = from; for (const [key, at, top] of outs.toSorted((a, b) => a[2] - b[2])) if (x > at - 12 && x < at + wideOf(say(key)) + 12 && top + 20 > y) { if (top - 4 > y) g.line([[x, y], [x, top - 4]], P.accent, 1.4, dash, 0.7); y = top + 21; } if (y < line - 10) g.line([[x, y], [x, line - 10]], P.accent, 1.4, dash, 0.7); }
    if (!o.passes) saying(say(`labels.${fixed.every(f => f < 0.02) ? 'fluidAll' : late && much ? 'both' : late ? 'away' : much ? 'much' : 'years'}`));
  })
};
