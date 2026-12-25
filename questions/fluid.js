/* The work of the world as a broad band that runs through twelve years and does not stay where it was, and on it the machine:
   dark where it is fixed, made for the band of the day it was built, and the gold of energy where it is fluid. The hand
   pulls the line between the two in every piece, and the days it is built again; where the dark no longer lies in the band
   it stands idle, and as much work is turned away. The second time the world jumps, and nobody knows the year: the cliff
   can be held in any of them, and along the years stands red where it had better not come. */
import engine, { asInput, BUILD, ENERGY, DONE, idleOf, JUMPS, MOST, SHORTEST, WORLDS, YEARS } from '../engines/fluid.js';
import { hands } from '../kit/hands.js';
import { pct, whole } from '../kit/say.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FINE = 240, GOLD = '#ecc98f';
const even = (n, f) => ({ built: Array.from({ length: n }, (_, k) => YEARS * k / n), fixed: Array(n).fill(f), ids: Array.from({ length: n }, (_, k) => k), last: null, gone: null });
const H = hands('fluid', { ...even(2, 0.8), jump: 7 }, (u, v, s) => Object.assign(s, even(1 + Math.round(u * (MOST - 1)), v)));
/* a day at which it could be built once more: not too close to another */
const free = (built, t) => built.length < MOST && [...built, YEARS].every(b => Math.abs(b - t) >= SHORTEST);
const cut = (s, t) => { const k = s.built.findLastIndex(b => b <= t); s.built = s.built.toSpliced(k + 1, 0, t); s.fixed = s.fixed.toSpliced(k + 1, 0, s.fixed[k]); s.last = { id: Math.max(...s.ids) + 1, of: s.ids[k] }; s.ids = s.ids.toSpliced(k + 1, 0, s.last.id); };

/* the machine as it counts: a day that was pushed onto the one beside it is none, already while it is held */
const kept = s => { const on = s.ids.map((id, k) => k).filter(k => s.ids[k] !== s.gone); return { built: on.map(k => s.built[k]), fixed: on.map(k => s.fixed[k]), ids: on.map(k => s.ids[k]) }; };
/* what is too much, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
const dragging = text => queueMicrotask(() => { const e = document.querySelector('.ask-drag'); if (e && e.textContent !== text) e.textContent = text; });

export default {
  engine, two: true, better: null,
  get start() { return H.begin([1 / 7, 0.8]); },
  input: (u, v) => { const s = H.state(u, v), m = kept(s); return { world: s.turn % WORLDS.length, jump: s.jump, ...asInput(m.built, m.fixed) }; },
  read: (o, say, i) => ({ reads: [[pct(o.values.away), 'away', o.values.away > 1 - DONE], [pct(o.values.energy, 0), 'energy', o.values.energy > ENERGY], [whole(o.values.builds), o.values.builds === 1 ? 'once' : 'builds']], score: null, said: say('labels.gave', { energy: pct(o.values.energy, 0), n: whole(o.values.builds) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { c, P, B, lab } = g, st = h.s, wide = B.w > 560, world = t => WORLDS[i.world](clamp(t, 0, YEARS), st.jump), live = kept(st), { built, fixed, ids } = live, ends = [...built, YEARS];
    if (!h.held && st.gone !== null) { Object.assign(st, live); st.gone = null; }
    const line = B.y + B.h - 12, all = Array.from({ length: 49 }, (_, k) => world(k / 4)), lo = Math.min(...all), hi = Math.max(...all), U = Math.min((line - 32 - B.y) / (hi - lo + 1), wide ? 104 : 110), X = t => B.x + B.w * t / YEARS, mid = (B.y + line - 28) / 2 + (hi + lo) / 2 * U, Y = v => mid - v * U;
    const area = (from, to, low, high, tone, a) => { c.save(); c.globalAlpha = a; c.fillStyle = tone; c.beginPath(); const n = Math.max(2, Math.ceil((to - from) / YEARS * FINE)); for (let k = 0; k <= n; k++) { const t = from + (to - from) * k / n; c.lineTo(X(t), Y(high(t))); } for (let k = n; k >= 0; k--) { const t = from + (to - from) * k / n; c.lineTo(X(t), Y(low(t))); } c.closePath(); c.fill(); c.restore(); };
    /* the band, before and after too: all of it is work, and takes energy */
    const edge = (to, from) => { const G = c.createLinearGradient(from, 0, to, 0); G.addColorStop(0, GOLD); G.addColorStop(1, '#ecc98f00'); return G; }, out = wide ? 150 : 22;
    for (const [x, to, t] of [[X(0), X(0) - out, 0], [X(YEARS), X(YEARS) + out, YEARS]]) { c.fillStyle = edge(to, x); c.fillRect(Math.min(x, to), Y(world(t) + 0.5), out, U); }
    const parts = i.world === 1 ? [[0, st.jump - 1e-6], [st.jump, YEARS]] : [[0, YEARS]];
    const bottom = t => world(t) - 0.5, top = t => world(t) + 0.5;
    if (parts.length > 1) for (const v of [0, 1]) area(...parts[v], () => WORLDS[1](v ? 0 : YEARS, 6) - 0.5, () => WORLDS[1](v ? 0 : YEARS, 6) + 0.5, GOLD, 0.2);   // and where it could be, had it jumped another year
    for (const [a, b] of parts) area(a, b, bottom, top, GOLD, 1);
    /* the machine, piece by piece; a new one leaves the piece it was cut from, and goes to where its own day wants it */
    if (st.last && !st.last.done) { h.ease(`day${st.last.id}`, h.ease(`day${st.last.of}`, 0, 1e9)); st.last.done = true; }
    const days = built.map((t, k) => h.ease(`day${ids[k]}`, world(t), h.held === `built${ids[k]}` || h.held === 'jump' ? 1e-6 : 0.1));
    fixed.forEach((f, k) => {
      const a = ends[k], b = ends[k + 1], day = days[k], low = day - 0.5, high = low + f, over = t => clamp(world(t) + 0.5, low, high), under = t => clamp(world(t) - 0.5, low, high);
      if (f > 0) {
        for (const [p, q] of parts) { const from = Math.max(a, p), to = Math.min(b, q); if (to <= from) continue; area(from, to, under, over, P.ink, 0.86); { const up = world((from + to) / 2) > day, lost = t => idleOf(world(t) - day, f), [x, y] = up ? [t => top(t) - lost(t), top] : [bottom, t => bottom(t) + lost(t)]; area(from, to, x, y, '#f5f2eb', 1); area(from, to, x, y, P.hot, 0.2); const pts = Array.from({ length: 61 }, (_, q) => from + (to - from) * q / 60).filter(t => lost(t) > 0.004).map(t => [X(t), Y((up ? top : bottom)(t))]); if (pts.length > 1) g.line(pts, P.hot, 2.6); } }
        for (const [p, q] of parts) { const from = Math.max(a, p), to = Math.min(b, q); if (to > from) { area(from, to, over, () => high, P.hot, 0.06); area(from, to, () => low, under, P.hot, 0.06); } }   // and as much of it as is turned away has nothing to do
        g.frame(X(a), Y(high), X(b) - X(a), f * U, P.ink, 1.2, 0.55);
        g.box(X(a), Y(high), Math.min(X(b) - X(a), B.w * BUILD / YEARS), f * U, P.warm);   // what it took to build it, on the same measure
      }
    });
    /* the days it is built */
    g.line([[X(0), line], [X(YEARS), line]], P.faint, 1.2);
    const thick = h.ease('thick', !o.passes && o.values.away <= 1 - DONE && o.values.energy <= ENERGY ? 7 : 3, 0.15);   // thicker when they are all that is wrong
    if (i.world === 1) for (let k = 0, from = -1; k <= JUMPS.length; k++) { const bad = k < JUMPS.length && o.years[k].away > 1 - DONE; if (bad && from < 0) from = k; if (!bad && from >= 0) { g.box(X(YEARS * from / JUMPS.length), line - thick, B.w * (k - from) / JUMPS.length, 2 * thick, P.hot, 0.85); from = -1; } }   // years in which it had better not jump
    const lasts = h.ease('lasts', o.passes ? 1 : 0, 0.3); if (lasts > 0) g.line([[X(0), line], [X(YEARS * lasts), line]], P.accent, 3);   // it lasts, all the way
    const on = t => clamp((t - B.x) / B.w * YEARS, 0, YEARS);
    h.hold('again', { at: null, on: [B.x, line - 20, B.w, 40], near: ([x, y]) => Math.abs(y - line) < 20 && free(built, on(x)), press: (s, p) => { const t = p ? on(p[0]) : next; if (t !== null && free(s.built, t)) cut(s, t); } });
    let next = null; ends.slice(1).forEach((b, k) => { const t = (b + ends[k]) / 2, w = b - ends[k]; if (free(built, t) && (next === null || w > next.w + 1e-6)) next = Object.assign(Object(t), { w }); });
    next = next === null ? null : +next;
    if (next !== null) { g.dot(X(next), line, 6, h.over === 'again' ? P.accent : '#f5f2eb'); g.ring(X(next), line, 6, P.accent, 2.4); }
    built.forEach((t, k) => {
      const x = X(t), high = Y(days[k] - 0.5 + fixed[k]), m = (x + X(ends[k + 1])) / 2, name = `line${ids[k]}`;
      h.hold(name, { at: [m, high], on: [x + 4, high - 22, X(ends[k + 1]) - x - 8, Math.max(44, fixed[k] * U + 22)], by: [0, U / 40], to: ([, y], s) => { s.fixed = s.fixed.with(s.ids.indexOf(ids[k]), clamp((mid - y) / U - world(t) + 0.5, 0, 1)); } });
      g.line([[x + 2, high], [X(ends[k + 1]) - 2, high]], P.accent, h.over === name ? 4 : 2.6); g.knob(m, high);
      if (k) g.line([[x, Y(bottom(t))], [x, line]], P.accent, 1.4, null, 0.7);
    });
    st.built.forEach((t, k) => {
      if (!k) return;
      const id = st.ids[k], x = X(t);
      h.hold(`built${id}`, { at: [x, line], by: [B.w / 60, 0], to: ([px], s) => { const j = s.ids.indexOf(id), from = s.built[j - 1], till = s.built[j + 1] ?? YEARS, to = clamp(on(px), from + 0.05, till - 0.05); s.built = s.built.with(j, to); s.gone = Math.min(to - from, till - to) < SHORTEST / 3 ? id : null; } });
      if (id === st.gone) g.ring(x, line, 7, P.accent, 2, 0.5); else g.knob(x, line);
    });
    /* the cliff */
    if (i.world === 1) { const x = X(st.jump), a = Y(top(0)), b = Y(bottom(YEARS)), y = (a + b) / 2, left = st.jump > YEARS * 0.7; h.hold('jump', { at: [x, y], on: [x - 20, y - 36, 40, 72], by: [B.w / 48, 0], to: ([x], s) => { s.jump = clamp(on(x), 0.3, YEARS - 0.3); } }); g.line([[x, b], [x, line - 4]], P.accent, 1.4, [2, 5], 0.8); g.handle([[x, a], [x, b]]); g.box(x + (left ? -74 : 12), b + 6, 62, 18, '#f5f2eb'); lab(x + (left ? -14 : 14), b + 8, say('labels.jump'), left ? 'r' : 'l'); }
    /* the names: what is fixed on the dark, what the first piece took, and beside the band, where it leaves room, the two in the lab */
    const span = (wide ? 210 : 196) / B.w * YEARS, over = f => all.filter((_, k) => f(k / 4)), most = i.world === 1 ? hi : Math.max(...over(t => t >= YEARS - span), ...built.map((_, k) => (ends[k + 1] > YEARS - span ? days[k] - 1 + fixed[k] : -9))), under = Y(Math.min(...over(t => t <= 72 / B.w * YEARS)) - 0.5), roomy = built.findIndex((t, k) => fixed[k] * U > 24 && (X(ends[k + 1]) - X(t)) / 2 - B.w * BUILD / YEARS > 60);
    if (roomy >= 0) lab(X(built[roomy] + BUILD) + 10, Y(days[roomy] - 0.5 + fixed[roomy]) + 9, say('labels.fixed'), 'l', true, '#f5f2eb');
    if (wide) lab(B.x - 12, Y(world(0)) - 8, say('labels.fluid'), 'r');
    if (fixed[0] > 0 && X(ends[1]) - B.x > 66) lab(B.x, under + 5, say('labels.building'));
    lab(B.x, line + 12, say('labels.now')); lab(B.x + B.w, line + 12, say('labels.then', { n: YEARS }), 'r');
    /* what is lost, by its two names, at the piece that is pulled, or where most of it is, and they stay there as long as they can: the work, and the place that does not fit it */
    const loss = built.map((t, k) => idleOf(world(ends[k + 1] - 1e-3) - days[k], fixed[k]) * (ends[k + 1] - t)), broad = k => k >= 0 && loss[k] / (ends[k + 1] - built[k]) * U > 14, was = ids.indexOf(st.named), pulled = ids.findIndex(id => h.held === `line${id}`), k = broad(was) ? was : broad(pulled) ? pulled : loss.indexOf(Math.max(...loss));
    st.named = ids[k];
    if (loss[k] > 0) {
      const end = X(ends[k + 1]) - 6, down = world(ends[k + 1] - 1e-3) < days[k], m = (X(built[k]) + X(ends[k + 1])) / 2, start = i.world === 1 && st.jump > built[k] ? X(st.jump) : X(built[k]), off = x => idleOf(world(on(x)) - days[k], fixed[k]), room = w => (end - w - 4 < start + (i.world === 1 ? 6 : 0) ? 0 : off(end - w) * U);
      const pink = [end - 80, end].map(x => { const t = on(x), e = down ? bottom(t) : top(t), q = e + (down ? 1 : -1) * off(x); return [Y(Math.max(e, q)), Y(Math.min(e, q))]; }), a = Math.max(...pink.map(e => e[0])), b = Math.min(...pink.map(e => e[1]));   // where it is broad enough for a word
      if (room(80) > 0 && b - a > 16) lab(end, (a + b) / 2 - 7, say('labels.lost'), 'r', false, P.hot); else if (down && i.world !== 1) { const y = Y(bottom(ends[k + 1] - 1e-3)) + 5; if (y + 18 < line - 8) { lab(end, y, say('labels.lost'), 'r', false, P.hot); } }
      if (room(56) > 18 && (end - 60 > m + 12 || !down)) lab(end, down ? Y(days[k] - 0.5 + fixed[k]) + 6 : Y(days[k] - 0.5) - 18, say('labels.idle'), 'r');
    }
    if (i.world === 1) dragging(say('labels.drag'));
    h.way(B.x + B.w, Y(most + 0.5) - 26, say('labels.any'), 'chip/stack.logic', 'r');
    h.way(B.x + B.w / 2 - (wide ? 0 : 16), line + 12, say('labels.one'), 'blocks/stack~adds.adders', 'c');   // under the years, where no line runs through it
    const late = o.values.away > 1 - DONE, much = o.values.energy > ENERGY;
    if (!o.passes) saying(say(`labels.${late && much ? 'both' : late ? 'away' : much ? 'much' : 'years'}`));
  })
};
