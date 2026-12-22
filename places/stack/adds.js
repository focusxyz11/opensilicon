/* The plates that memory that adds exchanges for today's: its package, one of its memory chips, a bank of that chip with
   its adders, and a switch from a memory factory. All other layers stay as they are. As in places/stack/upper.js:
   { update(t, state), spots, door }; state.made is the share of its adders that work (engines/wait.js), 0 to 1. */

import { chance, mix, smooth, wayOf, createBalls, works } from './parts.js';
import { pack } from './upper.js';

/* Chip: a memory chip. Sixteen banks, a row of adders at the foot of each, all at work together; between them the few
   ways out, and next to nothing on them */
function chip(stage, group, b) {
  const base = 1.2, NX = 4, NZ = 4, wide = 23, deep = 8.7, hands = [], banks = [], strips = [], x0 = i => -46.6 + i * 23.4, z0 = k => -19.9 + k * 9.3 + (k > 1 ? 3.2 : 0);
  b.add('dark', -49, 49, 0, base, -21, 21);
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
    const x = x0(i), z = z0(k), foot = z + 6.1;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) b.add('memory', x + c * 3.84, x + c * 3.84 + 3.5, base, base + 1.1, z + r * 2.95, z + r * 2.95 + 2.6);
    for (let c = 0; c < 12; c++) hands.push(b.add('work', x + c * 1.92, x + c * 1.92 + 1.56, base, base + 1.9, foot + 0.2, foot + 2.2));
    banks.push([x, x + wide, base, base + 1.2, z, foot - 0.2]);
    strips.push([x, x + wide, base, base + 2, foot, foot + 2.4]);
  }
  for (let i = 0; i < 24; i++) b.add('contact', -46.4 + i * 3.92, -44 + i * 3.92, base, base + 0.8, -0.6, 1.8);
  b.done();
  const drop = 64, out = 5, run = createBalls(stage, group, drop + out, 'moves'), mine = 9, m = banks[mine], s = strips[mine];
  return {
    update(t, { made = 1 }) {
      /* in every bank numbers fall into the adders; only now and then does an answer leave */
      for (let i = 0; i < drop; i++) { const q = banks[i % 16], u = (t * 0.42 + chance(i, 1)) % 1, x = q[0] + 0.8 + chance(i, 2 + Math.floor(t * 0.42 + chance(i, 1))) * (wide - 1.6); run.put(i, x, base + 1.9, mix(q[4] + 0.6, q[5] + 0.6, smooth(0, 0.8, u)), 0.34 * smooth(0, 0.12, u) * smooth(0.95, 0.82, u)); }
      for (let i = 0; i < out; i++) { const u = (t * 0.09 + i / out) % 1; run.put(drop + i, mix(-46, 47, u), base + 1.5, 0.6, 0.5 * smooth(0, 0.05, u) * smooth(1, 0.95, u)); }
      run.send();
      hands.forEach((h, i) => b.tint(h, 'wait', 'work', works(i, t, made)));
      b.send();
    },
    spots: [
      { id: 'banks', name: 'banks', boxes: banks.filter((_, i) => i !== mine), at: [x0(0) + 9, base + 1.1, z0(0) + 3] },
      { id: 'hands', name: 'hands', boxes: strips.filter((_, i) => i !== mine), at: [x0(3) + 9, base + 1.9, z0(1) + 7.2] },
      { id: 'io', name: 'io', boxes: [[-46.4, 46.4, base, base + 0.9, -0.6, 1.8]], at: [40, base + 0.8, 0.6] },
      { id: 'bank', boxes: [[m[0], m[1], base, base + 1.9, m[4], s[5]]], at: [m[0] + wide / 2, base + 1.4, m[4] + 5], door: true }
    ],
    door: { at: [m[0] + wide / 2, base + 0.6, (m[4] + s[5]) / 2], wide: wide + 0.6 }
  };
}

/* Block: one bank and the adders under it. A row opens, all of it, and its numbers fall a hair's breadth into sixteen
   small adders; two by two they become one, and that one leaves */
function blocks(stage, group, b) {
  const y = 0.7, NX = 32, NZ = 5, pitch = 94 / NX, cells = [], N = 16;
  b.add('board', -48, 48, 0, y, -20.5, 20.5);
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) cells.push(b.add('memory', -47 + i * pitch, -47 + i * pitch + pitch - 0.55, y, y + 1.4, -19.6 + k * 3.2, -19.6 + k * 3.2 + 2.6));
  b.add('spacer', -47, 47, y, y + 1.9, -3.3, -1.9);
  /* the adders, in five rows: 16, 8, 4, 2, 1 */
  const rows = [], z = r => 0.2 + r * 4.1, cx = (r, i) => -47 + 94 * (i + 0.5) / (N >> r);
  for (let r = 0; r <= 4; r++) {
    const n = N >> r, half = r === 0 ? 2.1 : 2.5;
    rows.push(Array.from({ length: n }, (_, i) => b.add('wait', cx(r, i) - half, cx(r, i) + half, y, y + (r === 0 ? 3.2 : 2.6), z(r), z(r) + 2.4)));
    if (r < 4) for (let i = 0; i < n; i += 2) b.add('copper', cx(r, i) - 0.2, cx(r, i + 1) + 0.2, y, y + 0.22, z(r) + 3.1, z(r) + 3.4);
  }
  b.add('copper', 2.5, 48, y, y + 0.22, z(4) + 1, z(4) + 1.4);
  b.done();
  const run = createBalls(stage, group, 31, 'moves'), ways = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < N >> (r + 1); i++) for (const s of [0, 1]) { const from = cx(r, i * 2 + s), to = cx(r + 1, i); ways.push({ r, w: wayOf([[from, y + 0.7, z(r) + 2.6], [from, y + 0.7, z(r) + 3.25], [to, y + 0.7, z(r) + 3.25], [to, y + 0.7, z(r) + 4.1]]) }); }
  const out = wayOf([[2.6, y + 0.8, z(4) + 1.2], [47.5, y + 0.8, z(4) + 1.2]]);
  return {
    update(t) {
      const u = (t / 4) % 1, row = Math.floor(t / 4) % NZ, read = smooth(0, 0.06, u) * (1 - smooth(0.18, 0.28, u));
      cells.forEach((c, i) => b.tint(c, 'memory', 'moves', Math.floor(i / NX) === row ? read * 0.85 : 0));
      /* one set of balls does it all: sixteen fall, and in each row half as many go on; the last of them leaves */
      const at = r => 0.24 + r * 0.115;
      for (let i = 0; i < 31; i++) run.put(i, 0, 0, 0, 0);
      const fall = (u - 0.1) / 0.13;
      if (fall > 0 && fall < 1) for (let i = 0; i < N; i++) run.put(i, cx(0, i), y + 1.2, mix(-6, 0.4, smooth(0, 1, fall)), 0.62);
      ways.forEach(({ r, w }, i) => { const p = (u - at(r) - 0.05) / 0.065; if (p > 0 && p < 1) { const q = w.at(p); run.put(i, ...q, 0.62); } });
      const gone = (u - at(4) - 0.06) / 0.2, q = out.at(gone);
      if (gone > 0 && gone < 1) run.put(30, ...q, 0.85);
      run.send();
      rows.forEach((l, r) => { const on = smooth(at(r) - 0.02, at(r) + 0.01, u) * (1 - smooth(at(r) + 0.09, at(r) + 0.16, u)); l.forEach(c => b.tint(c, 'wait', 'work', on)); });
      b.send();
    },
    spots: [
      { id: 'memory', name: 'memory', boxes: [[-47, 47, y, y + 1.5, -19.6, -4]], at: [-30, y + 1.4, -10] },
      { id: 'adders', name: 'adders', boxes: [[-47, 47, y, y + 3.2, z(0), z(0) + 2.4], ...[1, 2, 3, 4].map(r => [cx(r, 0) - 2.5, cx(r, (N >> r) - 1) + 2.5, y, y + 2.6, z(r), z(r) + 2.4])], at: [cx(1, 6), y + 2.6, z(1) + 1] },
      { id: 'answer', name: 'answer', boxes: [[2.6, 48, y, y + 1.4, z(4) + 0.4, z(4) + 2]], at: [38, y + 0.6, z(4) + 1.4], down: true },
      { id: 'gate', boxes: [[cx(2, 1) - 2.5, cx(2, 1) + 2.5, y, y + 2.6, z(2), z(2) + 2.4]], at: [cx(2, 1), y + 2.6, z(2) + 1.4], door: true }
    ],
    door: { at: [cx(2, 1), y + 2.6, z(2) + 1.2], wide: 5 }
  };
}

/* Switch: a flat piece of silicon with one gate lying over it, a thick skin between them and a long way under it. It lets
   little through, and takes its time. Cut open in front, as today's is */
function switch_(stage, group, b) {
  const y = 0.9, flat = y + 5.4, skin = 1.9, back = -15, front = 15, cut = 1.5, long = 13.5, top = flat + skin + 6.6;
  b.add('silicon', -49, 49, 0, y, -21, 21);
  b.add('silicon', -long, long, y, flat, back, front);
  for (const s of [-1, 1]) {
    b.add('doped', s < 0 ? -39 : long, s < 0 ? -long : 39, y, flat, back, front);
    b.add('contact', s * 28 - 5, s * 28 + 5, flat, flat + 4.6, back + 5, front - 7);
    b.add('wait', s < 0 ? -49 : 39, s < 0 ? -39 : 49, y, flat + 1.6, back - 3, front + 3);
    b.add('spacer', s < 0 ? -long - 3.4 : long, s < 0 ? -long : long + 3.4, flat, top, back - 1, cut);
  }
  b.add('oxide', -long, long, flat, flat + skin, back - 1, cut + 2.4);
  const pull = b.add('work', -long, long, flat + skin, top, back - 1, cut);
  b.done();
  const n = 34, e = createBalls(stage, group, n, 'electron', 0.4);
  let on = 1;
  return {
    update(t, { dt = 0, still }) {
      const want = (t / 5.2) % 1 < 0.7 ? 1 : 0;
      on += (want - on) * (still ? 1 : 1 - Math.exp(-dt / 0.45));
      b.tint(pull, 'wait', 'work', on);
      b.send();
      for (let i = 0; i < n; i++) {
        const z = mix(cut + 3.4, front - 1.2, chance(i, 2)), u = (t * 0.13 + chance(i, 4)) % 1, x = mix(-21, 21, u), r = 0.8;
        if (i < 13) e.put(i, x, flat + 0.6, z, r * smooth(0.1, 0.6, on) * smooth(0, 0.06, u) * smooth(1, 0.94, u));
        else { const s = i % 3 ? -1 : 1; e.put(i, s * mix(16, 38, chance(i, 8)) + Math.sin(t * 1.3 + i) * 0.5, flat + 0.6, mix(front - 6, front - 1, chance(i, 9)), 0.7); }
      }
      e.send();
    },
    spots: [
      { id: 'pull', name: 'gate', boxes: [[-long, long, flat + skin, top, back - 1, cut]], at: [0, top, -5] },
      { id: 'skin', name: 'skin', boxes: [[-long, long, flat, flat + skin, back - 1, cut + 2.4]], at: [7, flat + skin, cut + 2.2] },
      { id: 'from', name: 'from', boxes: [[-39, -long, y, flat + 0.1, back, front]], at: [-32, flat, 11] },
      { id: 'to', name: 'to', boxes: [[long, 39, y, flat + 0.1, back, front]], at: [32, flat, 11] },
      { id: 'atoms', boxes: [[-long, long, y, flat + 0.1, cut + 2.4, front]], at: [-3, flat, front - 3], door: true }
    ],
    door: { at: [0, flat, front - 5], wide: 9 }
  };
}

export default { package: (stage, group, b) => pack(stage, group, b, true), chip, blocks, switch: switch_ };
