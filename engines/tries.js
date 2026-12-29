/* One wire that must touch every pin on a sheet, found two ways. By an idea: from the leftmost pin, always to the nearest
   that is left. By blind trying: begin with the pins in any order, turn a piece of it round, and keep that if the whole
   wire got shorter; it knows nothing else (2-opt, Croes 1958, here with nothing to say which piece). It is tried many times,
   always with the same dice, and only runs from the middle third are ever shown: what is seen is what trying does, and not
   one lucky throw. Which of them is asked for by its number (run), so that a picture can stay with the one most like the
   wire it had (steady). A pin that is just being moved is loose: the idea answers at once, and so does the length after the
   tries that are paid for, while the wire that was found keeps its way and stretches after it, until it is let go. */

import { mulberry } from './copies.js';
import { runEngine } from './contract.js';

export const PAID = 1000, FEW = 10, MOST = 20000, MANY = 60, RUNS = 27, WIDE = 4.6, SLIM = 1.5, GOAL = 0.9;   // the tries that are paid for, the fewest and the most there are; the most pins; how wide the sheet is for its height, and on a small page; how short the wire should be against the idea's
const kept = new Map(), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const long = (P, o) => { let s = 0; for (let i = 1; i < o.length; i++) s += far(P[o[i - 1]], P[o[i]]); return s; };

/* in any order: trying begins with them as they are numbered */
const mixed = (P, r) => { for (let a = P.length - 1; a > 0; a--) { const b = Math.floor(r() * (a + 1)); [P[a], P[b]] = [P[b], P[a]]; } return P; };

/* pins spread by chance, each set in the emptiest of a few places */
export function spread(n, sheet = 11, wide = WIDE) {
  const r = mulberry(sheet), P = [];
  while (P.length < n) { let best = null, room = -1; for (let k = 0; k < 6; k++) { const p = [wide * (0.03 + 0.94 * r()), 0.08 + 0.84 * r()], d = P.reduce((m, q) => Math.min(m, far(p, q)), 9); if (d > room) { room = d; best = p; } } P.push(best); }
  return P;
}
/* or along a winding way, close to each other, and a few of them beside it: what lies further off than the next pin is passed by */
export function lane(n, aside, sheet = 1, wide = WIDE) {
  const r = mulberry(sheet), P = [], m = n - aside, slim = wide < 2, turns = slim ? 0.55 + 0.3 * r() : 1 + 1.2 * r(), from = 2 * Math.PI * r(), high = 0.14 + 0.14 * r(), mid = 0.35 + 0.3 * r();
  for (let k = 0; k < m; k++) { const t = (k + 0.5) / m; P.push([wide * (0.04 + 0.92 * t) + (r() - 0.5) * (slim ? 0.05 : 0.12), Math.max(0.06, Math.min(0.94, mid + high * Math.sin(from + 2 * Math.PI * turns * t) + (r() - 0.5) * 0.15))]); }
  while (P.length < n) { let best = null, room = -1; for (let k = 0; k < 6; k++) { const p = [wide * (0.03 + 0.94 * r()), 0.07 + 0.86 * r()], d = P.reduce((m, q) => Math.min(m, far(p, q)), 9); if (d > room) { room = d; best = p; } } P.push(best); }
  return mixed(P, r);
}
/* or in three crowds, as the parts of a chip are */
export function crowds(n, sheet = 1, wide = WIDE) {
  const r = mulberry(sheet), P = [], at = [0.17, 0.5, 0.83].map(x => [wide * x, 0.32 + 0.36 * r()]);
  while (P.length < n) { let best = null, room = -1; for (let k = 0; k < 6; k++) { const [x, y] = at[P.length % 3], a = 2 * Math.PI * r(), q = Math.sqrt(r()), p = [x + 0.115 * wide * q * Math.cos(a), Math.max(0.07, Math.min(0.93, y + 0.4 * q * Math.sin(a)))], d = P.reduce((m, o) => Math.min(m, far(p, o)), 9); if (d > room) { room = d; best = p; } } P.push(best); }
  return P;
}
/* or in rows, with some of the places left empty */
export const rows = (across, up, sheet = 1, wide = WIDE, empty = 0) => mixed(Array.from({ length: across * up }, (_, k) => [wide * (0.5 + k % across) / across, (0.5 + Math.floor(k / across)) / up]), mulberry(sheet)).slice(empty);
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
  return { l, o };
}
/* both wires on these pins, and the runs of the middle third after the tries that are paid for, the one in the middle first */
const quick = new Map(), keep = (m, most, k, f) => { if (!m.has(k)) { if (m.size > most) m.clear(); m.set(k, f()); } return m.get(k); };
const both = (P, wide) => keep(quick, 200, `${wide}|${P}`, () => {
  const on = [...P.keys()].filter(k => P[k][0] >= 0 && P[k][0] <= wide && P[k][1] >= 0 && P[k][1] <= 1), idea = on.length ? nearest(P, on) : [];
  const all = Array.from({ length: on.length < 2 ? 1 : RUNS }, (_, k) => ({ run: k, ...(on.length < 2 ? { l: 0, o: on } : blind(P, on, 77 + k, PAID)) })).sort((a, b) => a.l - b.l), mid = all.length >> 1;
  return { on, idea, all, middle: all.slice(Math.floor(all.length / 3), Math.ceil(all.length * 2 / 3)).sort((a, b) => Math.abs(all.indexOf(a) - mid) - Math.abs(all.indexOf(b) - mid)) };
});
const laying = (P, wide, run) => keep(kept, 40, `${run}|${wide}|${P}`, () => { const { on } = both(P, wide), out = [{ t: 1, o: [...on] }]; if (on.length > 1) blind(P, on, 77 + run, MOST, (t, o) => out.push({ t, o: [...o] })); return out; });
/* of the runs in the middle, the one whose wire has the most links in common with this one */
export function steady(P, wide, order) {
  const { middle } = both(P, wide), had = new Set(order.slice(1).flatMap((k, j) => [`${k} ${order[j]}`, `${order[j]} ${k}`])), like = o => o.reduce((n, k, j) => n + (j && had.has(`${k} ${o[j - 1]}`) ? 1 : 0), 0);
  return middle.reduce((a, b) => (like(b.o) > like(a.o) ? b : a)).run;
}
const place = Array.from({ length: MANY }, (_, k) => [`x${k}`, `y${k}`]), first = spread(40);
/* pins as numbers for the engine; one that is not there, or lies beside the sheet, is not joined */
export const asInput = P => Object.fromEntries(place.flatMap(([x, y], k) => [[x, P[k]?.[0] ?? -1], [y, P[k]?.[1] ?? -1]]));

/* the pins on the board of the question's own page (cards/compute.js), and what became of both wires there */
export const BOARD = spread(24, 4, SLIM), onBoard = tries => runEngine(tries_, { wide: SLIM, tries, ...asInput(BOARD) });

const tries_ = {
  id: 'tries',
  about: 'How long a wire through every pin is when it is found by blind trying, against one drawn by an idea',
  source: 'run, not modeled: the nearest-neighbour rule, and random 2-opt turns kept when they shorten the wire',
  inputs: {
    tries: { unit: 'tries', range: [1, MOST], default: 200 }, wide: { unit: 'times as wide as high', range: [SLIM, WIDE], default: WIDE },
    loose: { unit: 'the pin that is just being moved, or none', range: [-1, MANY - 1], default: -1 }, wasX: { unit: 'where it was along the sheet', range: [-20, 20], default: -1 }, wasY: { unit: 'where it was up the sheet', range: [-20, 20], default: -1 },
    run: { unit: 'which run of trying, or the one in the middle', range: [-1, RUNS - 1], default: -1 }, had: { unit: 'which run it was before the pin was taken', range: [-1, RUNS - 1], default: -1 },
    ...Object.fromEntries(place.flatMap(([x, y], k) => [[x, { unit: 'along the sheet', range: [-20, 20], default: first[k]?.[0] ?? -1 }], [y, { unit: 'up the sheet', range: [-20, 20], default: first[k]?.[1] ?? -1 }]]))
  },
  outputs: { tries: { unit: 'tries', kind: 'modeled' }, wire: { unit: "times the idea's wire", kind: 'modeled' }, pins: { unit: 'pins joined', kind: 'modeled' } },
  run(input) {
    const { tries, wide, loose } = input, at = place.map(([x, y]) => [input[x], input[y]]), laid = at.map((p, k) => (k === loose ? [input.wasX, input.wasY] : p));
    const { on, idea, all, middle } = both(at, wide), run = input.run < 0 || !all.some(a => a.run === input.run) ? middle[0].run : input.run, end = all.find(a => a.run === run), paid = end.l, found = laying(laid, wide, loose < 0 ? run : input.had < 0 ? both(laid, wide).middle[0].run : input.had), one = Math.max(1e-6, long(at, idea)), lengths = found.map(f => long(at, f.o)), now = found.findLastIndex(f => f.t <= tries), length = tries === PAID ? paid : lengths[now], wire = length / one, shown = x => Math.round(x * 100) / 100;
    return {
      values: { tries: Math.round(tries), wire, pins: on.length }, passes: on.length > 2 && (loose < 0 || tries === PAID) && shown(wire) <= GOAL && tries <= PAID,
      verdict: wire < 1 ? 'Blind trying found the shorter wire.' : 'The idea has the shorter wire.', tradeoffs: ['Every try has to be paid for, and more pins need many more of them.'],
      /* and how long they are, in heights of the sheet: the wires, and what is found in the tries that are paid for, and in all there are */
      at, on, idea, run, wound: end.o, found: found[now].o, long: { idea: long(at, idea), found: length, wound: paid, least: lengths.at(-1) }
    };
  }
};
export default tries_;
