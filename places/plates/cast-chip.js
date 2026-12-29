/* The Chip and the Block of a mind cast in metal (places/stack/cast.js): a chip that is the same for every mind but for two layers of its wire, lifted off it here; and a few of
   the numbers in them. How such a number is really laid nobody has said: one wire for each digit, there or left out, is ours. */

import { chance, mix, smooth, createBalls } from '../stack/parts.js';
import { ROOM } from '../../engines/cast.js';
import { green } from './cast-chips.js';

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Chip: under it all what never changes, grey, with a strip of memory that can be written; over it, lifted, the two layers that are this one mind */
export function chip(stage, group, b) {
  const y = 0.9, ALONG = 9, DEEP = 5, grey = [], cells = [], metal = [], X0 = -45, X1 = 33, LIFT = [9.4, 12.8], bx = i => mix(X0, X1, i / ALONG), bz = k => -19 + k * 38 / DEEP;
  b.add('silicon', -47, 47, 0, y, -20.6, 20.6);
  for (let k = 0; k < DEEP; k++) for (let i = 0; i < ALONG; i++) grey.push({ i, k, n: b.add('wait', bx(i) + 0.3, bx(i + 1) - 0.3, y, y + 1.5, bz(k) + 0.3, bz(k + 1) - 0.3) });
  for (let k = 0; k < 2 * ROOM; k++) cells.push(b.add('memory', 35, 45.4, y, y + 1.9, -19 + k * 38 / (2 * ROOM) + 0.25, -19 + (k + 1) * 38 / (2 * ROOM) - 0.25));
  /* wires in pieces, longer and shorter, one layer across the other: which pieces are there is the mind */
  for (let r = 0; r < 8; r++) { const z = -18 + r * 36 / 7; for (let x = X0 + 6 * chance(r, 1); x < X1 - 3;) { const long = 7 + 14 * chance(r, Math.round(x)), to = Math.min(X1, x + long); if (chance(Math.round(x), r + 3) < 0.72) metal.push(b.add('copper', x, to, LIFT[0], LIFT[0] + 0.7, z - 0.8, z + 0.8)); x = to + 1.6; } }
  for (let r = 0; r < 12; r++) { const x = X0 + 2 + r * (X1 - X0 - 4) / 11; for (let z = -19 + 5 * chance(r, 7); z < 16;) { const long = 6 + 12 * chance(r, Math.round(z) + 40), to = Math.min(19, z + long); if (chance(Math.round(z) + 9, r) < 0.7) metal.push(b.add('copper', x - 0.8, x + 0.8, LIFT[1], LIFT[1] + 0.7, z, to)); z = to + 1.6; } }
  for (const x of [X0, X1]) for (const z of [-19.2, 19.2]) b.add('spacer', x - 0.12, x + 0.12, y, LIFT[1] + 0.7, z - 0.12, z + 0.12);
  b.done();
  const is = grey.map(() => 0), full = cells.map(() => 0), door = [mix(X0, X1, 0.32), LIFT[1] + 0.7, 9.5];
  return {
    update(t, { set: { months = 0, answers = 1 } = {}, dt = 0, still }) {
      const soft = k => (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / k)), at = still ? 0.45 : t / 2.4 % 1.25;   // one front of work runs over all of it, word after word
      grey.forEach((g, j) => { const on = smooth(0.14, 0.03, Math.abs((g.i + 0.5 + 0.5 * chance(g.k, 2)) / ALONG - at)); is[j] += (on - is[j]) * soft(0.12); b.tint(g.n, 'wait', 'work', is[j]); });
      cells.forEach((n, i) => { full[i] += ((i < 2 * Math.min(answers, ROOM) ? 1 : 0) - full[i]) * soft(0.3); b.tint(n, 'board', 'memory', 0.15 + 0.85 * full[i]); });
      for (const n of metal) b.tint(n, 'copper', 'old', green(months));
      b.send();
    },
    spots: [
      { id: 'metal', name: 'metal', boxes: [[X0, X1, LIFT[0], LIFT[1] + 0.7, -19.2, 19.2]], at: [-26, LIFT[1] + 0.7, -13] },
      { id: 'same', name: 'same', boxes: [[X0, X1, y, y + 1.5, -19, 19]], at: [-12, y + 1.5, 19] },
      { id: 'writes', name: 'writes', boxes: [[35, 45.4, y, y + 1.9, -19, 19]], at: [40.2, y + 1.9, 2] },
      { id: 'part', boxes: [[door[0] - 6.4, door[0] + 6.4, LIFT[0], LIFT[1] + 0.7, door[2] - 2.9, door[2] + 2.9]], at: door, door: true, down: true }
    ],
    door: { at: door, wide: 12.8 }
  };
}

/* Block: numbers in rows, each a short stand of wires, there or left out. What is being worked out runs along over a row; every number on its way answers at once, and what they give falls into the sum in front */
export function blocks(stage, group, b) {
  const y = 0.8, N = 8, ROWS = 3, DIGITS = 4, pitch = 11, cx = i => (i - (N - 1) / 2) * pitch, cz = k => -13.6 + k * 9.6, high = y + 6.4, posts = [], feet = [], is = list(N * ROWS, () => 0), mine = 2, digit = (i, k, d) => chance(i * 5 + d, k + 11) < 0.55;
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  for (let k = 0; k < ROWS; k++) {
    b.add('contact', -48.2, 48.2, high, high + 0.7, cz(k) - 0.6, cz(k) + 0.6);
    for (let i = 0; i < N; i++) {
      feet.push(b.add('wait', cx(i) - 4.3, cx(i) + 4.3, y, y + 1.5, cz(k) - 2.6, cz(k) + 2.6));
      for (let d = 0; d < DIGITS; d++) { const x = cx(i) - 3 + d * 2; if (digit(i, k, d)) posts.push(b.add('copper', x - 0.6, x + 0.6, y + 1.5, high, cz(k) - 0.6, cz(k) + 0.6)); else b.add('spacer', x - 0.6, x + 0.6, y + 1.5, y + 1.72, cz(k) - 0.6, cz(k) + 0.6); }
    }
  }
  b.add('spacer', -48.2, 48.2, y, y + 0.3, 13.6, 18);
  b.done();
  const run = createBalls(stage, group, ROWS, 'moves'), sum = createBalls(stage, group, 1, 'moves'), drops = createBalls(stage, group, N, 'moves'), STEP = 0.55, ALL = N + 3, held = [0, 0, 0, 0];
  return {
    update(t, { set: { months = 0 } = {}, dt = 0, still }) {
      const s = still ? 4.4 : t / STEP % ALL - 0.7, soft = still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.12), x = mix(cx(0), cx(N - 1), s / (N - 1)), on = i => smooth(0.75, 0.2, Math.abs(s - i));
      for (let k = 0; k < ROWS; k++) run.put(k, Math.max(-47, Math.min(47, x)), high + 1.4, cz(k), 0.85 * smooth(-0.7, -0.3, s) * smooth(N - 0.1, N - 0.5, s));
      list(N, i => { const u = s - i; drops.put(i, cx(i), mix(y + 1.9, y + 1.3, u), mix(cz(ROWS - 1) + 3, 15.8, smooth(0.1, 0.9, u)), u > 0.1 && u < 0.95 ? 0.5 : 0); });
      const r = (0.5 + 0.13 * Math.max(0, Math.min(N, s))) * smooth(0.2, 0.7, s) * smooth(N + 1.9, N + 1.2, s), sx = Math.min(46.5, Math.max(cx(0), x - pitch * 0.9)); sum.put(0, sx, y + 0.3 + r, 15.8, r); held.splice(0, 4, sx, y + 0.3 + r, 15.8, Math.max(0.6, r));
      feet.forEach((n, j) => { is[j] += (on(j % N) - is[j]) * soft; b.tint(n, 'wait', 'work', is[j]); });
      for (const n of posts) b.tint(n, 'copper', 'old', green(months));
      run.send(); drops.send(); sum.send(); b.send();
    },
    spots: [
      { id: 'number', name: 'number', boxes: list(N * ROWS, j => { const i = j % N, k = Math.floor(j / N); return [cx(i) - 4.3, cx(i) + 4.3, y + 1.5, high, cz(k) - 1, cz(k) + 1]; }).concat(feet.map((_, j) => [cx(j % N) - 4.3, cx(j % N) + 4.3, y, y + 1.5, cz(Math.floor(j / N)) - 2.6, cz(Math.floor(j / N)) + 2.6]).filter((_, j) => j !== 2 * N + mine)), at: [cx(5), high - 1, cz(1)] },
      { id: 'comes', name: 'comes', boxes: list(ROWS, k => [-48.2, 48.2, high, high + 1, cz(k) - 0.8, cz(k) + 0.8]), at: [cx(1), high + 0.9, cz(0)] },
      { id: 'sum', name: 'sum', boxes: [[-48.2, 48.2, y, y + 3, 13.6, 18]], now: () => [[-48.2, 48.2, y, y + 0.4, 13.6, 18], [held[0] - held[3], held[0] + held[3], held[1] - held[3], held[1] + held[3], held[2] - held[3], held[2] + held[3]]], at: [30, y + 0.5, 15.8] },
      { id: 'gate', boxes: [[cx(mine) - 4.3, cx(mine) + 4.3, y, y + 1.6, cz(2) - 2.6, cz(2) + 2.6]], at: [cx(mine), y + 1.5, cz(2) + 2], door: true, down: true }
    ],
    door: { at: [cx(mine), y + 1.5, cz(2)], wide: 8.6 }
  };
}
