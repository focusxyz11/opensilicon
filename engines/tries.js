/* One wire that must touch every pin on a sheet, found two ways. By an idea: from the leftmost pin, always to the nearest
   that is left. By blind trying: begin with the pins in any order, turn a piece of it round, and keep that if the whole
   wire got shorter; it knows nothing else (2-opt, Croes 1958, here with nothing to say which piece). It is tried fifteen
   times, always with the same dice, and the one in the middle is the one that is shown: what is seen is what trying does,
   and not one lucky throw. A pin that is just being moved is loose: the idea answers at once, while the wire that was found
   keeps its way and stretches after it, until it is let go;
   only how long the wire would be after the tries that are paid for is known at once. */

import { mulberry } from './copies.js';

export const PAID = 1000, MOST = 20000, MANY = 60, RUNS = 15, WIDE = 4.6, SLIM = 1.5, GOAL = 0.9;   // the tries that are paid for, and the most there are; the most pins; how wide the sheet is for its height, and on a small page; how short the wire should be against the idea's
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
/* one run of blind trying; each: told of every wire it keeps, and of the try that found it */
function blind(P, first, seed, most, each) {
  const n = first.length, r = mulberry(seed), o = [...first];
  let l = long(P, o);
  for (let t = 1; t <= most; t++) {
    let i = Math.floor(r() * n), j = Math.floor(r() * n), d = 0;
    if (i > j) [i, j] = [j, i];
    if (i > 0) d += far(P[o[i - 1]], P[o[j]]) - far(P[o[i - 1]], P[o[i]]);
    if (j < n - 1) d += far(P[o[i]], P[o[j + 1]]) - far(P[o[j]], P[o[j + 1]]);
    if (d < -1e-9) { for (let a = i, b = j; a < b; a++, b--) [o[a], o[b]] = [o[b], o[a]]; l += d; each?.(t, o); }
  }
  return l;
}
/* both wires on these pins; the run in the middle after the tries that are paid for, and how long its wire is then */
const quick = new Map(), keep = (m, most, k, f) => { if (!m.has(k)) { if (m.size > most) m.clear(); m.set(k, f()); } return m.get(k); };
const both = (P, wide, after) => keep(quick, 200, `${after}|${wide}|${P}`, () => {
  const on = [...P.keys()].filter(k => P[k][0] >= 0 && P[k][0] <= wide && P[k][1] >= 0 && P[k][1] <= 1), idea = on.length ? nearest(P, on) : [], first = after ? idea : on;
  const [paid, seed] = on.length < 2 ? [0, 0] : Array.from({ length: RUNS }, (_, k) => [blind(P, first, 77 + k, PAID), 77 + k]).sort((a, b) => a[0] - b[0])[RUNS >> 1];
  return { on, idea, first, paid, seed };
});
const laying = (P, wide, after) => keep(kept, 40, `${after}|${wide}|${P}`, () => { const { first, seed } = both(P, wide, after), out = [{ t: 1, o: [...first] }]; if (first.length > 1) blind(P, first, seed, MOST, (t, o) => out.push({ t, o: [...o] })); return out; });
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
    const { tries, wide, after, loose } = input, at = place.map(([x, y]) => [input[x], input[y]]), laid = at.map((p, k) => (k === loose ? [input.wasX, input.wasY] : p));
    const { on, idea, paid } = both(at, wide, after), found = laying(laid, wide, after), one = Math.max(1e-6, long(at, idea)), lengths = found.map(f => long(at, f.o)), now = found.findLastIndex(f => f.t <= tries), length = tries === PAID ? paid : lengths[now], wire = length / one, shown = x => Math.round(x * 100) / 100;
    return {
      values: { tries: Math.round(tries), wire, pins: on.length }, passes: on.length > 2 && (loose < 0 || tries === PAID) && shown(wire) <= GOAL && tries <= PAID,
      verdict: wire < 1 ? 'Blind trying found the shorter wire.' : 'The idea has the shorter wire.', tradeoffs: ['Every try has to be paid for, and more pins need many more of them.'],
      /* and how long they are, in heights of the sheet: the wires, what is found in the tries that are paid for, and the shortest */
      at, on, idea, found: found[now].o, long: { idea: long(at, idea), found: length, paid, least: Math.min(...lengths) },
      /* the fewest tries that make the wire this short, or as short as it gets */
      triesFor: short => { const k = lengths.findIndex(l => l <= short + 1e-9); return found[k < 0 ? lengths.indexOf(Math.min(...lengths)) : k].t; }
    };
  }
};
