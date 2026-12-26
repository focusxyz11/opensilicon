/* One drawing, one wafer of copies; the same copies again as a crowd, each set down when its slowest signal arrives. The
   hand holds the tick, the crowd, which more voltage makes faster, and the cut round the wafer; and one copy is followed from
   one picture into the other, so that it is seen that both show the same ones: first the slowest, then whichever is touched, for as long as it is kept. Another wafer each time it is opened. */
import engine, { FASTER, WAFERS } from '../engines/wafer.js';
import { hands } from '../kit/hands.js';
import { pct, times, whole } from '../kit/say.js';

const LO = 0.6, HI = 1.3, BIN = 0.0125, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const H = hands('perfect', { clock: 1, volts: 1, cut: 1, one: null }, (u, v, s) => { s.clock = 0.75 + 0.7 * u; s.volts = 0.8 + 0.55 * v; });
export default {
  engine, two: true, better: null,
  get start() { return H.begin([5 / 14, 4 / 11]); },
  input: (u, v) => { const s = H.state(u, v); return { clock: s.clock, volts: s.volts, cut: s.cut, wafer: s.turn % WAFERS }; },
  read: (o, say, i) => ({ reads: [[whole(o.values.late), 'late', o.values.late > o.values.all / 100, { n: whole(o.values.all) }], [times(i.clock), 'clock', i.clock < FASTER], [pct(o.values.energy, 0), 'energy']], score: null, said: say('labels.gave', { energy: pct(o.values.energy, 0), copies: whole(o.values.all) }) }),
  draw: H.draw((g, o, say, i, h) => {
    const { P, B, lab } = g, wide = B.w > 560, d = wide ? Math.min(B.h - 30, B.w * 0.36) : Math.min(B.h * 0.46, B.h - 150, B.w * 0.6), wx = wide ? B.x + 6 : B.x + (B.w - d) / 2, wy = wide ? B.y + 24 + (B.h - 30 - d) / 2 : B.y + 20, s = d / o.across, cx = wx + d / 2, cy = wy + d / 2, R = d / 2 + 3;
    const at = k => [wx + k.i * s, wy + k.j * s], volts = h.ease('volts', i.volts, 0.08), shade = k => (k.time > o.tick ? 1 : 0.14 + 0.62 * clamp((k.time / o.tick - 0.62) / 0.38, 0, 1));
    /* the wafer: what is outside the cut is thrown away, and pale */
    for (const k of o.copies) { const [x, y] = at(k), late = k.time > o.tick; if (k.out) g.frame(x + 1.2, y + 1.2, s - 2.4, s - 2.4, P.quiet, 1, 0.35); else g.box(x + 1.2, y + 1.2, s - 2.4, s - 2.4, late ? P.hot : P.ink, shade(k)); }
    g.ring(cx, cy, R, P.faint);
    const rim = R * i.cut, a = Math.PI * 0.25, knob = [cx + rim * Math.cos(a), cy + rim * Math.sin(a)];
    g.ring(cx, cy, rim, P.accent, 1.6, i.cut < 1 ? 1 : 0.45);
    /* the crowd */
    const x0 = wide ? wx + d + 62 : B.x + 8, w = B.x + B.w - x0 - 8, top = wide ? B.y + 30 : wy + d + 36, base = B.y + B.h - 30, X = v => x0 + w * (v - LO) / (HI - LO), q = Math.min(w * BIN / (HI - LO) - 1, (base - top - 14) / 22 - 1), n = {}, spots = [];
    const later = (i.volts / volts) ** 0.7;   // it goes to its new place, and does not leap there
    for (const k of o.copies) { if (k.out) continue; const b = Math.floor((k.time - LO) / BIN), m = n[b] = (n[b] ?? 0) + 1, late = k.time > o.tick, x = X((LO + b * BIN) * later), y = base - m * (q + 1); g.box(x, y, q, q, late ? P.hot : P.ink, late ? 1 : 0.62); spots.push([k, x, y]); }
    g.line([[x0, base + 1], [x0 + w, base + 1]], P.faint);
    g.box(X(o.tick), top - 6, x0 + w - X(o.tick), base - top + 6, P.hot, 0.07);
    /* the one that is followed, in both */
    const one = o.copies.find(k => k.i * 100 + k.j === h.s.one && !k.out) ?? o.copies.reduce((a, k) => (!k.out && k.time > a.time ? k : a), { time: 0 }), other = spots.find(e => e[0] === one), mark = one.time > o.tick ? P.hot : P.accent;
    { const [x, y] = at(one); g.frame(x - 1.5, y - 1.5, s + 3, s + 3, mark, 2.5); if (other) { g.ring(other[1] + q / 2, other[2] + q / 2, Math.max(8, q), mark, 2.2); g.line([[x + s / 2, y + s / 2], [other[1] + q / 2, other[2] + q / 2]], mark, 1, [2, 5], 0.55); } }
    const whom = p => o.copies.find(k => { const [x, y] = at(k); return p[0] >= x && p[0] < x + s && p[1] >= y && p[1] < y + s; });
    h.hold('one', { at: [at(one)[0] + s / 2, at(one)[1] + s / 2], on: [wx, wy, d, d], near: p => !!whom(p), jumps: true, by: [s, s], to: (p, st) => { const k = whom(p); if (k) st.one = k.i * 100 + k.j; } });
    const mid = X(o.middle * later);
    h.hold('crowd', { at: [mid, base + 19], on: [mid - w * 0.17, top + (base - top) * 0.3, w * 0.34, (base - top) * 0.7 + 34], to: ([x], st) => { const t = LO + (x - x0) / w * (HI - LO); st.volts = clamp((o.middle * i.volts ** 0.7 / t) ** (1 / 0.7), 0.8, 1.35); }, by: [w / 90, 0] });
    g.knob(mid, base + 19);   // under the line, where it covers none of them
    h.hold('cut', { at: knob, to: ([x, y], st) => { st.cut = clamp(Math.hypot(x - cx, y - cy) / R, 0.25, 1); }, by: [R / 25, R / 25] });
    g.knob(...knob); if (i.cut > 0.96) lab(knob[0] + 15, knob[1] + 2, say('labels.cut'));   // named until it is pulled in; there it would lie on the chips
    const tick = X(o.tick);
    h.hold('tick', { at: [tick, (top + base) / 2], on: [tick - 20, top - 30, 40, base - top + 6], to: ([x], st) => { const to = clamp(1 / (LO + (x - x0) / w * (HI - LO)), 0.75, 1.45); st.clock = Math.abs(to - FASTER) < 0.012 ? FASTER : to; }, by: [w / 90, 0] });
    /* where the tick has to go: its number stands beside the mark, and stays when it is there */
    const goal = X(1 / FASTER); if (Math.abs(tick - goal) > 1) g.line([[goal, top - 6], [goal, base + 1]], P.accent, 1.2, [3, 6], 0.7);
    lab(goal - 7, top - 4, say('labels.goal', { n: FASTER }), 'r', false, P.accent);
    g.handle([[tick, top - 8], [tick, base + 1]]);
    if (!wide) g.box(tick - 28, top - 30, 56, 20, '#f5f2eb', 0.9);   // here the line to the chip that is followed would run through its name
    lab(tick, top - 26, say('labels.tick'), 'c', true);
    lab(x0, base + 12, say('labels.early')); lab(x0 + w, base + 12, say('labels.late'), 'r'); lab(mid + 13, base + 12, say('labels.same'));
    h.way(cx, wide ? wy - 26 : B.y - 8, say('labels.wafer'), 'gate/stack.switch', 'c');
  })
};
