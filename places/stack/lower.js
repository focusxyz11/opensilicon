/* The lower four plates: a block of the chip, a gate in it, a switch in that, and the atoms the switch is cut from. As in
   places/stack/upper.js: { update(t, state), spots, door }. */

import { chance, mix, smooth, wayOf, createBalls } from './parts.js';

/* Block: numbers rest at the left and are added at the right. One row is opened, its numbers take the road, the carry
   runs from one step of the adder to the next, from the smallest digit at the right as it does inside (places/blocks/adder.js),
   and the sum goes back */
export function block(stage, group, b) {
  b.add('board', -48, 48, 0, 0.7, -20.5, 20.5);
  const y = 0.7, NX = 12, NZ = 8, cells = [], cx = i => -44 + i * 3.35, cz = k => -14.5 + k * 3.5;
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) cells.push(b.add('memory', cx(i), cx(i) + 2.5, y, y + 1.3, cz(k), cz(k) + 2.6));
  for (let k = 0; k < NZ; k++) b.add('contact', -47, -45.2, y, y + 1.6, cz(k) + 0.3, cz(k) + 2.3);
  b.add('spacer', -4, -1.4, y, y + 2, -14.6, 12.6);
  for (let r = 0; r < 8; r++) b.add('copper', -1.4, 13, y, y + 0.2, cz(r) + 1.05, cz(r) + 1.55);
  const slices = [], S = 8, sx = i => 14.2 + i * 4;
  for (let i = 0; i < S; i++) {
    const x = sx(i);
    slices.push([b.add('wait', x, x + 3.2, y, y + 3.4, -14.5, -6.6), b.add('wait', x, x + 3.2, y, y + 5.4, -5.8, 1.8), b.add('wait', x, x + 3.2, y, y + 3, 2.6, 8), b.add('spacer', x, x + 3.2, y, y + 1.8, 8.8, 12.6)]);
  }
  b.add('copper', -44, 46, y, y + 0.2, 15.4, 16);
  b.add('copper', -44, 46, y, y + 0.2, 17, 17.6);
  b.done();
  const n = 8, go = createBalls(stage, group, n * 2, 'moves'), back = wayOf([[sx(0) + 1.6, y + 0.6, 12.8], [sx(0) + 1.6, y + 0.6, 15.7], [-30, y + 0.6, 15.7], [-30, y + 0.6, 12]]);
  return {
    update(t) {
      const u = (t / 3.2) % 1, row = Math.floor(t / 3.2) % NZ, read = smooth(0, 0.07, u) * (1 - smooth(0.2, 0.3, u));
      cells.forEach((c, i) => b.tint(c, 'memory', 'moves', Math.floor(i / NX) === row ? read * 0.85 : 0));
      for (let i = 0; i < n; i++) { const p = smooth(0.12, 0.4, u - i * 0.006); go.put(i, mix(-3, 14, p), y + 0.75, cz(i) + 1.3, p > 0 && p < 1 ? 0.52 : 0); }
      slices.forEach((s, i) => { const k = S - 1 - i, on = smooth(0.38 + k * 0.03, 0.5 + k * 0.03, u) * (1 - smooth(0.78, 0.9, u)); s.slice(0, 3).forEach(q => b.tint(q, 'wait', 'work', on)); });
      for (let i = 0; i < n; i++) { const p = (u - 0.7 - i * 0.012) / 0.24, q = back.at(p); go.put(n + i, q[0], q[1], q[2], p > 0 && p < 1 ? 0.52 : 0); }
      go.send();
      b.send();
    },
    spots: [
      { id: 'memory', name: 'memory', boxes: [[-44, -4.5, y, y + 1.4, -14.6, 12.8]], at: [-26, y + 1.3, 9] },
      { id: 'road', name: 'road', boxes: [[-1.4, 13, y, y + 1.2, -14, 12.6]], at: [6, y + 1, 11] },
      { id: 'adder', name: 'adder', boxes: [[sx(0), sx(S - 1) + 3.2, y, y + 5.4, -14.5, 12.6]], at: [sx(5), y + 5.4, -2] },
      { id: 'gate', boxes: [[sx(2), sx(2) + 3.2, y, y + 3, 2.6, 8]], at: [sx(2) + 1.6, y + 3, 8], door: true }
    ],
    door: { at: [sx(2) + 1.6, y + 3, 5.3], wide: 3.4 }
  };
}

/* the plates of the Gate and the Atom, which a hand changes */
export { gate, OF } from '../plates/gate.js';
export { atom } from '../plates/atom.js';

/* Switch: three sheets run from one side to the other through a gate that is wrapped round them, cut open in front.
   While the gate is on, electrons cross */
export function switch_(stage, group, b) {
  const y = 0.9, back = -15, front = 15, cut = 3, sheet = f => [y + 1.5 + f * 3, y + 2.6 + f * 3], top = y + 12.6;
  b.add('silicon', -49, 49, 0, y, -21, 21);
  for (const s of [-1, 1]) {
    b.add('doped', s < 0 ? -37 : 12.4, s < 0 ? -12.4 : 37, y, y + 9.6, back, front);
    b.add('contact', s * 24.7 - 5, s * 24.7 + 5, y + 9.6, y + 12, back + 5, front - 5);
    b.add('spacer', s < 0 ? -12.4 : 7.4, s < 0 ? -7.4 : 12.4, y, top, back - 3, cut);
    b.add('spacer', s < 0 ? -42 : 37, s < 0 ? -37 : 42, y, top, back - 3, front + 3);
    b.add('wait', s < 0 ? -49 : 42, s < 0 ? -42 : 49, y, top, back - 3, front + 3);
  }
  const gates = [b.add('work', -7.4, 7.4, y, top, back - 3, cut)];
  for (let f = 0; f <= 3; f++) { const y0 = f === 0 ? y : sheet(f - 1)[1] + 0.35, y1 = f === 3 ? y + 0 : sheet(f)[0] - 0.35; if (f < 3) gates.push(b.add('work', -7.4, 7.4, y0, y1, cut, cut + 5)); }
  for (let f = 0; f < 3; f++) { const [a, c] = sheet(f); b.add('sheet', -12.6, 12.6, a, c, back, front - 1.5); b.add('oxide', -7.4, 7.4, c, c + 0.35, cut, front - 4); b.add('oxide', -7.4, 7.4, a - 0.35, a, cut, front - 4); }
  b.done();
  const n = 54, e = createBalls(stage, group, n, 'electron', 0.4);
  let on = 1, turn = 0;
  return {
    /* push: how hard the gate pulls at the voltage that is set, 0 to 1; clock: how fast it can go, against its fastest */
    update(t, { dt = 0, still, push = 1, clock = 1 }) {
      turn += dt / (2.6 * (1 + 1.3 * (1 - clock)));
      const want = turn % 1 < 0.7 ? 1 : 0;
      on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.1));
      gates.forEach(q => b.tint(q, 'wait', 'work', on * (0.3 + 0.7 * push)));
      b.send();
      const crossing = 30 * Math.max(0.1, push);
      /* those waiting in the source, and those crossing, more of them the more the gate is on */
      for (let i = 0; i < n; i++) {
        const f = i % 3, z = mix(cut + 1.5, front - 2.5, chance(i, 2)), m = sheet(f)[1] + 0.75, u = (t * 0.42 + chance(i, 4)) % 1, x = mix(-19, 19, u), across = i < 30, r = 0.72;
        if (across) { const held = x > -13 && on < 0.5; e.put(i, held ? -13.4 - 5 * chance(i, 6) : x, m, z, Math.abs(x) > 12.4 && !held ? 0 : held ? 0 : r * smooth(0.1, 0.5, on) * Math.max(0, Math.min(1, crossing - i))); }
        else { const s = i % 2 ? 1 : -1; e.put(i, s * mix(15, 35, chance(i, 8)) + Math.sin(t * 2 + i) * 0.5, y + 10.3, mix(back + 1, front - 1, chance(i, 9)) * 0.98, Math.abs(mix(15, 35, chance(i, 8)) - 24.7) < 6 ? 0 : 0.6); }
      }
      e.send();
    },
    spots: [
      { id: 'pull', name: 'gate', boxes: [[-7.4, 7.4, y, top, back - 3, cut]], at: [0, top, -4] },
      { id: 'from', name: 'from', boxes: [[-37, -12.4, y, y + 9.7, back, front]], at: [-30, y + 9.6, 12] },
      { id: 'to', name: 'to', boxes: [[12.4, 37, y, y + 9.7, back, front]], at: [30, y + 9.6, 12] },
      { id: 'atoms', name: 'sheets', boxes: [[-12.6, 12.6, ...sheet(2), cut, front - 1.5]], at: [0, sheet(2)[1], front - 2], door: true }
    ],
    door: { at: [0, sheet(2)[1], front - 5], wide: 9 }
  };
}
