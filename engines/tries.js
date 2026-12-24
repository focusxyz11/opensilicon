/* One wire that must touch every pin on a sheet, found two ways. By an idea: from the leftmost pin, always to the nearest
   that is left. By blind trying: begin with the pins in any order, turn a piece of it round, and keep that if the whole
   wire got shorter; it knows nothing else. Both are run, on the same pins, and the dice are always the same ones. Turning a
   piece round is the oldest trick for this task (2-opt, Croes 1958), here with nothing to say which piece. A pin that is
   just being moved is loose: both wires keep the way they were laid and stretch after it, until it is let go. */

import { mulberry } from './copies.js';

export const PAID = 1000, MOST = 20000, MANY = 60, WIDE = 4.6, SLIM = 1.5, GOAL = 0.9;   // the tries that are paid for, and the most there are; the most pins; how wide the sheet is for its height, and on a small page; how short the wire should be against the idea's
const kept = new Map(), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const long = (P, o) => { let s = 0; for (let i = 1; i < o.length; i++) s += far(P[o[i - 1]], P[o[i]]); return s; };

/* pins spread by chance, each set in the emptiest of a few places; or in rows, as on a chip */
export function spread(n, sheet = 11, wide = WIDE) {
  const r = mulberry(sheet), P = [];
  while (P.length < n) { let best = null, room = -1; for (let k = 0; k < 6; k++) { const p = [wide * (0.03 + 0.94 * r()), 0.08 + 0.84 * r()], d = P.reduce((m, q) => Math.min(m, far(p, q)), 9); if (d > room) { room = d; best = p; } } P.push(best); }
  return P;
}
export function rows(across, up, sheet = 1, wide = WIDE) {
  const r = mulberry(sheet), P = Array.from({ length: across * up }, (_, k) => [wide * (0.5 + k % across) / across, (0.5 + Math.floor(k / across)) / up]);
  for (let a = P.length - 1; a > 0; a--) { const b = Math.floor(r() * (a + 1)); [P[a], P[b]] = [P[b], P[a]]; }
  return P;
}
function nearest(P, on) {
  const o = [on.reduce((a, k) => (P[k][0] < P[a][0] ? k : a))], left = new Set(on);
  left.delete(o[0]);
  while (left.size) { let to = -1, d = Infinity; for (const j of left) { const q = far(P[o.at(-1)], P[j]); if (q < d - 1e-9) { d = q; to = j; } } o.push(to); left.delete(to); }
  return o;
}
/* every wire it kept, one after the other, with the try that found it */
function blind(P, first) {
  const n = first.length, r = mulberry(77 + n), o = [...first], out = [{ t: 1, o: [...o] }];
  for (let t = 1; t <= MOST; t++) {
    let i = Math.floor(r() * n), j = Math.floor(r() * n), d = 0;
    if (i > j) [i, j] = [j, i];
    if (i > 0) d += far(P[o[i - 1]], P[o[j]]) - far(P[o[i - 1]], P[o[i]]);
    if (j < n - 1) d += far(P[o[i]], P[o[j + 1]]) - far(P[o[j]], P[o[j + 1]]);
    if (d < -1e-9) { for (let a = i, b = j; a < b; a++, b--) [o[a], o[b]] = [o[b], o[a]]; out.push({ t, o: [...o] }); }
  }
  return out;
}
const place = Array.from({ length: MANY }, (_, k) => [`x${k}`, `y${k}`]), first = spread(40);
/* pins as numbers for the engine; one that is not there, or lies beside the sheet, is not joined */
export const asInput = P => Object.fromEntries(place.flatMap(([x, y], k) => [[x, P[k]?.[0] ?? -1], [y, P[k]?.[1] ?? -1]]));

export default {
  id: 'tries',
  about: 'How long a wire through every pin is when it is found by blind trying, against one drawn by an idea',
  source: 'run, not modeled: the nearest-neighbour rule, and random 2-opt turns kept when they shorten the wire',
  inputs: {
    tries: { unit: 'tries', range: [1, MOST], default: 200 }, wide: { unit: 'times as wide as high', range: [SLIM, WIDE], default: WIDE }, after: { unit: '1: trying begins from the wire of the idea', range: [0, 1], default: 0 },
    loose: { unit: 'the pin that is just being moved, or none', range: [-1, MANY - 1], default: -1 }, wasX: { unit: 'where it was along the sheet', range: [-1, WIDE + 1], default: -1 }, wasY: { unit: 'where it was up the sheet', range: [-1, 2], default: -1 },
    ...Object.fromEntries(place.flatMap(([x, y], k) => [[x, { unit: 'along the sheet', range: [-1, WIDE + 1], default: first[k]?.[0] ?? -1 }], [y, { unit: 'up the sheet', range: [-1, 2], default: first[k]?.[1] ?? -1 }]]))
  },
  outputs: { tries: { unit: 'tries', kind: 'modeled' }, wire: { unit: "times the idea's wire", kind: 'modeled' }, pins: { unit: 'pins joined', kind: 'modeled' } },
  run(input) {
    const { tries, wide, after, loose } = input, at = place.map(([x, y]) => [input[x], input[y]]), laid = at.map((p, k) => (k === loose ? [input.wasX, input.wasY] : p)), key = `${after}|${wide}|${laid}`;
    if (!kept.has(key)) { if (kept.size > 40) kept.clear(); const on = [...laid.keys()].filter(k => laid[k][0] >= 0 && laid[k][0] <= wide && laid[k][1] >= 0 && laid[k][1] <= 1), idea = on.length ? nearest(laid, on) : []; kept.set(key, { on, idea, found: on.length > 1 ? blind(laid, after ? idea : on) : [{ t: 1, o: idea }] }); }
    const { on, idea, found } = kept.get(key), one = Math.max(1e-6, long(at, idea)), upTo = t => { let a = 0, b = found.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (found[m].t <= t) a = m; else b = m - 1; } return found[a]; }, now = upTo(tries), wire = long(at, now.o) / one;
    return {
      values: { tries: Math.round(tries), wire, pins: on.length }, passes: on.length > 2 && wire <= GOAL && tries <= PAID,
      verdict: wire < 1 ? 'Blind trying found the shorter wire.' : 'The idea has the shorter wire.', tradeoffs: ['Every try has to be paid for, and more pins need many more of them.'],
      at, on, idea, found: now.o, paid: long(at, upTo(PAID).o) / one,
      /* the fewest tries that make the wire this short, or as short as it gets */
      triesFor: short => { let best = found[0], l = Infinity; for (const f of found) { const w = long(at, f.o) / one; if (w < l - 1e-9) { l = w; best = f; } if (w <= short) return f.t; } return best.t; }
    };
  }
};
