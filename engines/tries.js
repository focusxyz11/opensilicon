/* One wire that must touch every pin on a sheet, found two ways. By an idea: always go to the nearest pin that is left.
   By blind trying: begin with any order, turn a piece of it round, and keep that if the whole wire got shorter; it knows
   nothing else. Both are run, on the same pins. Turning a piece round is the oldest trick for this task (2-opt, Croes
   1958), here with nothing to say which piece. */

import { mulberry } from './copies.js';

export const STEPS = 60, MOST = 20000, WIDE = 2.6;   // the stops of the dial, the most tries, and how wide the sheet is for its height
export const triesAt = k => Math.round(MOST ** (k / STEPS));
const kept = new Map(), far = (P, a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
const long = (P, o) => { let s = 0; for (let i = 1; i < o.length; i++) s += far(P, o[i - 1], o[i]); return s; };

/* pins spread by chance, each set in the emptiest of a few places */
function pinsOf(n) {
  const r = mulberry(11), P = [];
  while (P.length < n) { let best = null, room = -1; for (let k = 0; k < 8; k++) { const p = [r() * WIDE, r()], d = P.reduce((m, q) => Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])), 9); if (d > room) { room = d; best = p; } } P.push(best); }
  return P;
}
function nearest(P) {
  const o = [P.reduce((a, p, i) => (p[0] < P[a][0] ? i : a), 0)], left = new Set(P.keys());
  left.delete(o[0]);
  while (left.size) { let to = -1, d = Infinity; for (const j of left) { const q = far(P, o.at(-1), j); if (q < d) { d = q; to = j; } } o.push(to); left.delete(to); }
  return o;
}
/* the blind wire at every stop of the dial, each going on from the last */
function blind(P) {
  const n = P.length, r = mulberry(77 + n), o = [...P.keys()], out = [];
  for (let t = 1, k = 0; k <= STEPS; t++) {
    let i = Math.floor(r() * n), j = Math.floor(r() * n), d = 0;
    if (i > j) [i, j] = [j, i];
    if (i > 0) d += far(P, o[i - 1], o[j]) - far(P, o[i - 1], o[i]);
    if (j < n - 1) d += far(P, o[i], o[j + 1]) - far(P, o[j], o[j + 1]);
    if (d < 0) for (let a = i, b = j; a < b; a++, b--) [o[a], o[b]] = [o[b], o[a]];
    while (k <= STEPS && t >= triesAt(k)) { out.push([...o]); k++; }
  }
  return out;
}
function sheet(n) {
  if (!kept.has(n)) { const P = pinsOf(n), idea = nearest(P); kept.set(n, { P, idea, wire: long(P, idea), found: blind(P) }); }
  return kept.get(n);
}

export default {
  id: 'tries',
  about: 'How long a wire through every pin is when it is found by blind trying, against one drawn by an idea',
  source: 'run, not modeled: the nearest-neighbour rule, and random 2-opt turns kept when they shorten the wire',
  inputs: { step: { unit: 'stop of the dial, from one try to twenty thousand', range: [0, STEPS], default: 20 }, pins: { unit: 'pins', range: [10, 240], default: 60 } },
  outputs: { tries: { unit: 'tries', kind: 'modeled' }, wire: { unit: "times the idea's wire", kind: 'modeled' } },
  run({ step, pins }) {
    const s = sheet(Math.round(pins)), k = Math.round(step), found = s.found[k], wire = long(s.P, found) / s.wire;
    return { values: { tries: triesAt(k), wire }, verdict: wire < 1 ? 'Blind trying found the shorter wire.' : 'The idea has the shorter wire.', tradeoffs: ['Every try has to be paid for, and a larger sheet needs many more of them.'], passes: wire < 0.9995, at: s.P, idea: s.idea, found };
  }
};
