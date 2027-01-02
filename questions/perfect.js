/* One drawing, one wafer of copies; the same copies again as a crowd, each set down when its slowest signal arrives. The
   hand holds the tick; the crowd, which more voltage makes faster, and burns more; and the cut, which throws away the slowest,
   wherever on the wafer they lie. No one of them is enough: each has its price, and a limit to it. One copy is followed from one picture into the other, so that it is
   seen that both show the same ones: first the slowest that is left, then whichever is touched, for as long as it is kept. Another wafer each time it is opened. */
import engine, { CUT, FASTER, HOT, MIDDLE, THROWN, WAFERS, HELPS } from '../engines/wafer.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const LO = 0.6, HI = 1.3, BIN = 0.0125, OPEN = 1.1, MOST = 1.31, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const H = hands('perfect', { clock: 1, volts: 1, cut: OPEN, one: null }, (u, v, s) => { s.clock = 0.75 + 0.7 * u; s.volts = Math.min(0.8 + 0.55 * v, Math.sqrt(HOT)); s.cut = v > 0.9 ? clamp(s.volts ** HELPS / s.clock - 1e-9, ...CUT) : OPEN; });   // the one dial: across, the clock; up, the voltage, as far as it may go, and at its top the cut comes to the tick
/* what is missing, in the place of the line that says it is not there yet */
const saying = text => queueMicrotask(() => { const e = document.querySelector('.ask-verdict'); if (e && !e.classList.contains('won') && e.textContent !== text) e.textContent = text; });
export default {
  engine, two: true, better: null,
  get start() { return H.begin([5 / 14, 4 / 11]); },
  input: (u, v) => { const s = H.state(u, v); return { clock: s.clock, volts: s.volts, cut: s.cut, wafer: s.turn % WAFERS }; },
  read: (o, say) => { const { late, thrown, energy } = o.values; return { reads: [[whole(late), 'late', late > 0], [whole(thrown), 'thrown', thrown > THROWN], [pct(energy, 0), 'energy', Math.round(100 * energy) > 100 * HOT]], score: null, said: '' }; },
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab } = g, wide = B.w > 560, d = wide ? Math.min(B.h - 30, B.w * 0.36) : Math.min(B.h * 0.46, B.h - 150, B.w * 0.6), wx = wide ? B.x + 6 : B.x + (B.w - d) / 2, wy = wide ? B.y + 24 + (B.h - 30 - d) / 2 : B.y + 20, s = d / o.across, cx = wx + d / 2, cy = wy + d / 2, R = d / 2 + 3;
    const at = k => [wx + k.i * s, wy + k.j * s], volts = h.ease('volts', i.volts, 0.08), shade = k => (k.time > o.tick ? 1 : 0.14 + 0.62 * clamp((k.time / o.tick - 0.62) / 0.38, 0, 1));
    /* the wafer: what is thrown away is pale */
    for (const k of o.copies) { const [x, y] = at(k), late = k.time > o.tick; if (k.out) g.frame(x + 1.2, y + 1.2, s - 2.4, s - 2.4, P.quiet, 1, 0.35); else g.box(x + 1.2, y + 1.2, s - 2.4, s - 2.4, late ? P.hot : P.ink, shade(k)); }
    g.ring(cx, cy, R, P.faint);
    /* the crowd */
    const x0 = wide ? wx + d + 62 : B.x + 8, w = B.x + B.w - x0 - 8, top = wide ? B.y + 30 : wy + d + 36, base = B.y + B.h - 30, X = v => x0 + w * (v - LO) / (HI - LO), q = Math.min(w * BIN / (HI - LO) - 1, (base - top - 14) / 22 - 1), n = {}, spots = [];
    const later = (i.volts / volts) ** HELPS;   // it goes to its new place, and does not leap there
    for (const k of o.copies) { if (k.out) continue; const b = Math.floor((k.time - LO) / BIN), m = n[b] = (n[b] ?? 0) + 1, late = k.time > o.tick, x = X((LO + b * BIN) * later), y = base - m * (q + 1); g.box(x, y, q, q, late ? P.hot : P.ink, late ? 1 : 0.62); spots.push([k, x, y]); }
    g.line([[x0, base + 1], [x0 + w, base + 1]], P.faint);
    g.box(X(o.tick), top - 6, x0 + w - X(o.tick), base - top + 6, P.hot, 0.07);
    /* the one that is followed, in both */
    const one = o.copies.find(k => k.i * 100 + k.j === h.s.one && !k.out) ?? o.copies.reduce((a, k) => (!k.out && k.time > a.time ? k : a), { time: 0 }), other = spots.find(e => e[0] === one), mark = one.time > o.tick ? P.hot : P.accent;
    { const [x, y] = at(one); g.frame(x - 1.5, y - 1.5, s + 3, s + 3, mark, 2.5); if (other) { g.ring(other[1] + q / 2, other[2] + q / 2, Math.max(8, q), mark, 2.2); g.line([[x + s / 2, y + s / 2], [other[1] + q / 2, other[2] + q / 2]], mark, 1, [2, 5], 0.55); } }
    const whom = p => o.copies.find(k => { const [x, y] = at(k); return p[0] >= x && p[0] < x + s && p[1] >= y && p[1] < y + s; });
    h.hold('one', { at: [at(one)[0] + s / 2, at(one)[1] + s / 2], on: [wx, wy, d, d], near: p => !!whom(p), jumps: true, by: [s, s], to: (p, st) => { const k = whom(p); if (k) st.one = k.i * 100 + k.j; } });
    const mid = X(o.middle * later);
    h.hold('crowd', { at: [mid, base + 19], on: [mid - w * 0.17, top + (base - top) * 0.3, w * 0.34, (base - top) * 0.7 + 34], to: ([x], st) => { const t = LO + (x - x0) / w * (HI - LO); st.volts = clamp((o.middle * i.volts ** HELPS / t) ** (1 / HELPS), 0.8, MOST); }, by: [w / 90, 0] });
    /* how far it was pulled from where the drawing had it, which is what it burns more */
    const low = base + 19, home = X(MIDDLE), over = Math.round(100 * o.values.energy) > 100 * HOT, many = o.values.thrown > THROWN;
    if (mid < home) g.line([[home, low], [mid, low]], over ? P.hot : P.warm, 4);
    g.knob(mid, base + 19);   // under the line, where it covers none of them
    const tick = X(o.tick);
    h.hold('tick', { at: [tick, (top + base) / 2], on: [tick - 20, top - 30, 40, base - top + 6], to: ([x], st) => { const to = clamp(1 / (LO + (x - x0) / w * (HI - LO)), 0.75, 1.45); st.clock = Math.abs(to - FASTER) < 0.012 ? FASTER : to; }, by: [w / 90, 0] });
    /* where the tick has to go: its number stands beside the mark until it is there */
    const goal = X(1 / FASTER); if (Math.abs(tick - goal) > 1) g.line([[goal, top - 6], [goal, base + 1]], P.accent, 1.2, [3, 6], 0.7);
    if (Math.abs(tick - goal) > 1) lab(goal - 7, top - 4, say('labels.goal', { n: FASTER }), 'r', false, P.accent);
    g.handle([[tick, top - 8], [tick, base + 1]]);
    if (!wide) g.box(tick - 44, top - 30, 88, 20, '#f5f2eb', 0.9);   // here the line to the chip that is followed would run through its name
    lab(tick, top - 26, say('labels.tick', { n: times(i.clock) }), 'c', true);
    saying(say(i.clock < FASTER ? 'labels.slow' : over ? 'labels.burns' : many ? 'labels.many' : 'labels.still', { n: whole(o.values.late) }));
    /* the cut: what is slower is thrown away. It keeps its place among the chips, and goes with them; close to the tick it is at the tick, so that nobody who is late hides under the two; its knob is over the tick's there */
    const cut = X(i.cut / volts ** HELPS), hang = top + 12;
    h.hold('cut', { at: [cut, hang], to: ([x], st) => { const t = LO + (x - x0) / w * (HI - LO); st.cut = clamp((Math.abs(t - o.tick) < 0.009 ? o.tick - 1e-9 : t) * i.volts ** HELPS, CUT[0], CUT[1]); }, by: [w / 90, 0] });
    g.line([[cut, hang], [cut, base + 1]], many ? P.hot : P.accent, 1.8); g.knob(cut, hang); if (cut < tick - 3) lab(cut - 14, hang - 8, say('labels.cut'), 'r'); else lab(Math.min(cut + 14, B.x + B.w - 46), hang - 8, say('labels.cut'));
    lab(x0, base + 12, say('labels.early')); lab(x0 + w, base + 12, say('labels.late'), 'r'); lab(Math.max(mid, home) + 13, base + 12, say('labels.same'));
    h.way(cx, wide ? wy - 26 : B.y - 8, say('labels.wafer'), 'gate/stack.switch', 'c');
  })
};
