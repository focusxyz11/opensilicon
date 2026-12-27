/* The Chip and the Block of the machine where numbers flow (places/stack/flows.js): what the mind has learned lies beside the adders and
   stays there; only the answers move. */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';
import { STAGES, roomFor, takenOf } from '../../engines/flows.js';

const swell = u => smooth(0, 0.05, u) * smooth(1, 0.95, u), list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* A word comes by, a number of it in every lane, and then there is nothing to do until the next one, `apart` behind it at the least. A number is
   gone after `all`; `late` is by how much a lane is behind. The fewer answers there are, the longer the pause. By the engine a
   chip works for one part in 60 of the time for each answer; a pause that long nobody would wait for, so it is drawn far shorter, and said to be. at: where
   each number is, or null; seen: how much of it shows, 0 to 1; on: whether any is between two of these places. pause: the longest one, in the same measure.
   Who asks for more need not wait until they have come in: they appear on the way, the first at its `best` place
   if there is room, and what is too many goes out where it is */
export function createWords({ lanes, each, apart, all, late = () => 0, pause, best = null }) {
  const at = Array(lanes * each).fill(null), seen = Array(lanes * each).fill(0);
  const word = (from, is = 1) => ({ from, is, to: 1, slot: Array(lanes).fill(null) }), most = Math.max(...list(lanes, late)), FADE = 0.25, AGAIN = 1.5;   // s: how soon one shows, and until another pull brings one for certain
  let words = [word(-all * 0.6)], now = 0, last = null, had = 0, asked = AGAIN;   // one is on its way when one comes
  const off = f => Math.min(...words.map(w => Math.abs(w.from - f)));
  return {
    at, seen,
    on: (a, b) => at.some((s, i) => s !== null && seen[i] > 0.5 && s > a && s < b),
    tick(t, pace, { chips = 300, answers = 1, real, still } = {}) {
      const many = Math.max(1, Math.min(answers, roomFor(chips), STAGES)), next = apart + pause * Math.log(STAGES / many) / Math.log(STAGES), gone = last === null ? 0 : Math.max(0, Math.min(0.2, t - last)), dt = real ?? gone;
      now += gone * pace; last = t; asked += dt;
      if (had && many > had) for (;;) {
        /* else at the place on the way that is farthest from all others */
        const sure = asked >= AGAIN, f = sure && best !== null && off(now - best) >= apart ? now - best : list(29, i => now - all * (0.1 + 0.025 * i)).reduce((a, b) => (off(b) > off(a) + 1e-9 ? b : a));
        if (off(f) < (sure ? apart : Math.max(apart, 0.75 * next))) break;
        words.push(word(f, still ? 1 : 0)); asked = 0;
      }
      words.sort((a, b) => a.from - b.from);
      if (had && many < had) { let kept = null; for (const w of [...words].reverse()) if (kept !== null && kept - w.from < 0.5 * next) w.to = 0; else kept = w.from; }
      had = many;
      for (let f; (f = words.at(-1).from + next) <= now;) words.push(word(Math.max(f, now - gone * pace)));   // not before its time
      for (const w of words) {
        w.is = still ? w.to : w.is + (w.to - w.is) * (1 - Math.exp(-dt / FADE));
        for (let k = 0; k < lanes; k++) {
          const s = now - w.from - late(k), on = s >= 0 && s < all && (w.to || w.is > 0.02);
          if (on && w.slot[k] === null) { const free = at.findIndex((v, i) => v === null && i % lanes === k); if (free >= 0) w.slot[k] = free; }
          const i = w.slot[k];
          if (i !== null) { at[i] = on ? s : null; seen[i] = on ? w.is : 0; if (!on) w.slot[k] = null; }
        }
      }
      words = words.filter((w, i) => i === words.length - 1 || (now - w.from < all + most && (w.to || w.is > 0.02)));
    }
  };
}

/* the strips of the chip, side by side: [whether it adds, where it begins, where it ends], from -1 at its left edge to 1 */
export const STRIPS = [[1, -1, -0.81], [0, -0.79, -0.19], [1, -0.17, 0.17], [0, 0.19, 0.79], [1, 0.81, 1]];

/* Chip: strips from its back to its front, adders and memory by turns, and lanes that cross them all. A number runs its lane from edge
   to edge, and the adders of that lane work as it passes */
export function chip(stage, group, b) {
  const y = 1.1, half = 46, LANES = 8, deep = 5, z0 = k => -20 + k * deep, hands = [], cells = [], strips = [[], []];   // of memory, of adders
  b.add('silicon', -48.6, 48.6, 0, y, -20.8, 20.8);
  for (const [adds, a, c] of STRIPS) {
    const from = a * half, wide = (c - a) * half, n = adds ? Math.round(wide / 4.4) : 3, w = wide / n, high = y + (adds ? 2.3 : 1.1);
    strips[adds].push([from, from + wide, y, high, -20, 20]);
    for (let k = 0; k < LANES; k++) for (let i = 0; i < n; i++) { const x = from + i * w, id = b.add(adds ? 'wait' : 'memory', x + 0.2, x + w - 0.2, y, high, z0(k) + 0.1, z0(k) + 3.7); if (adds) hands.push({ id, k, x: x + w / 2, is: 0 }); else cells.push({ id, x, k, is: 0 }); }
  }
  for (let k = 0; k < LANES; k++) b.add('copper', -48.4, 48.4, y, y + 0.16, z0(k) + 4.2, z0(k) + 4.6);
  b.done();
  cells.sort((p, q) => p.x - q.x || p.k - q.k);   // it fills up from the left
  const EACH = 3, run = createBalls(stage, group, LANES * EACH, 'moves'), words = createWords({ lanes: LANES, each: EACH, apart: 0.36, all: 1, late: k => 0.3 * chance(k, 3), pause: 2.6 }), at = list(LANES * EACH, () => 0), mid = [-1.9, y + 2.3, z0(5) + deep / 2];
  return {
    update(t, { dt = 0, still, set, real }) {
      words.tick(t, 0.11, { ...set, real, still });
      for (let i = 0; i < at.length; i++) { const k = i % LANES, u = words.at[i] ?? 0; at[i] = words.at[i] === null ? 1e3 : mix(-48, 48, u); run.put(i, at[i], y + 0.85, z0(k) + 4.4, 0.6 * swell(u) * words.seen[i]); }
      run.send();
      /* what of the memory the mind takes, and beside it the answers; over more chips some of it is free */
      const took = takenOf(set?.chips, set?.answers);
      cells.forEach((c, i) => { const is = i + 0.5 < cells.length * (took.mind + took.said) ? 0 : 1; c.is += (is - c.is) * (still ? 1 : 1 - Math.exp(-dt / 0.35)); b.tint(c.id, 'memory', 'board', 0.9 * c.is); });
      for (const h of hands) { const on = Math.max(...list(EACH, e => words.seen[h.k + e * LANES] * smooth(5.5, 2.4, Math.abs(at[h.k + e * LANES] - h.x)))); h.is += (on - h.is) * (still ? 1 : 1 - Math.exp(-dt / 0.2)); b.tint(h.id, 'wait', 'work', h.is); }
      b.send();
    },
    spots: [
      { id: 'memory', name: 'memory', boxes: strips[0], at: [-22, y + 1.1, -11] },
      { id: 'adders', name: 'adders', boxes: strips[1], at: [0, y + 2.3, -13.5] },
      { id: 'lanes', name: 'lanes', boxes: list(LANES, k => [-48.4, 48.4, y, y + 1.6, z0(k) + 3.8, z0(k) + deep]), at: [22, y + 0.6, z0(6) + 4.4], down: true },
      { id: 'part', boxes: [[mid[0] - 5.9, mid[0] + 5.9, y, y + 2.4, mid[2] - 2.5, mid[2] + 2.5]], at: mid, door: true }
    ],
    door: { at: mid, wide: 11.6 }
  };
}

/* Block: a few lanes from close by. Each adder has a small memory of its own at its back, and what lies there is never carried away. A
   number steps from adder to adder, takes up what each has to add, and so it grows; at the right it goes on to the next chip */
export function blocks(stage, group, b) {
  const y = 0.7, N = 8, LANES = 4, pitch = 10.8, cx = i => (i - (N - 1) / 2) * pitch, cz = k => -13.6 + k * 10, hands = [], cells = [], way = 2.35, mine = 3, z = cz(3);
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  for (let k = 0; k < LANES; k++) {
    b.add('copper', -48.4, 48.4, y, y + 0.2, cz(k) + way - 0.3, cz(k) + way + 0.3);
    for (let i = 0; i < N; i++) { const x = cx(i); cells.push(b.add('memory', x - 2.6, x + 2.6, y, y + 3.4, cz(k) - 4.6, cz(k) - 2.5)); hands.push(b.add('wait', x - 3.7, x + 3.7, y, y + 2.1, cz(k) - 2.4, cz(k) + 1.2)); }
  }
  b.done();
  /* a step: it stands at an adder, and then goes to the next. Between two numbers of a lane lie three steps */
  const STEP = 1.25, GO = 0.42, APART = 3, EACH = 4, run = createBalls(stage, group, LANES * EACH, 'moves'), /* what comes by stands forward with an adder, for it is what the adder waits for */
    sums = list(LANES * EACH, () => [0, 0, 0, 0]), words = createWords({ lanes: LANES, each: EACH, apart: APART, all: N + 1, late: k => 0.9 * k, pause: 18 }), is = hands.map(() => 0);
  const lanes = (x0, x1, high, z0, z1) => list(LANES, k => [x0, x1, y, y + high, cz(k) + z0, cz(k) + z1]);
  return {
    update(t, { dt = 0, still, set, real }) {
      words.tick(t, 1 / STEP, { ...set, real, still });
      const on = hands.map(() => 0), soft = still ? 1 : 1 - Math.exp(-dt / 0.22);
      for (let k = 0; k < LANES; k++) for (let e = 0; e < EACH; e++) {
        const s = words.at[e * LANES + k];
        if (s === null) { run.put(k * EACH + e, 0, 0, 0, 0); sums[k * EACH + e][3] = 0; continue; }
        const i = Math.floor(s) - 1, at = i - 1 + smooth(0, GO, s % 1);   // which adder it stands at, and where it is on its way there
        const x = Math.max(-48, Math.min(48, cx(at))), r = (0.62 + 0.075 * Math.max(0, at)) * smooth(-0.95, -0.5, at) * smooth(N, N - 0.6, at) * words.seen[e * LANES + k];
        run.put(k * EACH + e, x, y + 1.1, cz(k) + way, r);
        sums[k * EACH + e].splice(0, 4, x, y + 1.1, cz(k) + way, Math.abs(x) < 42 ? r : 0);
        if (i >= 0 && i < N && s % 1 > GO * 0.7 && words.seen[e * LANES + k] > 0.5) on[k * N + i] = 1;
      }
      run.send();
      hands.forEach((h, i) => { is[i] += (on[i] - is[i]) * soft; b.tint(h, 'wait', 'work', is[i]); b.tint(cells[i], 'memory', 'moves', 0.3 * is[i]); });
      b.send();
    },
    spots: [
      { id: 'learned', name: 'learned', boxes: lanes(cx(0) - 2.6, cx(7) + 2.6, 3.4, -4.6, -2.5), at: [cx(1), y + 3.4, cz(1) - 3.5] },
      { id: 'adder', name: 'adder', now: () => lanes(cx(0) - 3.7, cx(7) + 3.7, 2.1, -2.4, 1.2).concat(sums.filter(q => q[3] > 0.1).map(([x, h, v, r]) => [x - r, x + r, h - r, h + r, v - r, v + r])), boxes: lanes(cx(0) - 3.7, cx(7) + 3.7, 2.1, -2.4, 1.2), at: [cx(5), y + 2.1, cz(1) - 0.6] },
      { id: 'passes', name: 'passes', boxes: lanes(-44, 42, 2, way - 1, way + 1), at: [cx(1), y + 0.8, z + way], down: true },
      { id: 'out', name: 'out', boxes: lanes(42, 48.6, 2.2, way - 1.2, way + 1.2), at: [45.6, y + 1, cz(2) + way] },
      { id: 'gate', boxes: [[cx(mine) - 2.6, cx(mine) + 2.6, y, y + 2.1, z - 2.4, z + 1.2]], at: [cx(mine), y + 2.1, z - 0.6], door: true }
    ],
    door: { at: [cx(mine), y + 2.1, z - 0.6], wide: 5.4 }
  };
}
