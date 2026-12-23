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
      slices.forEach((s, i) => { const k = S - 1 - i, on = smooth(0.4 + k * 0.03, 0.44 + k * 0.03, u) * (1 - smooth(0.78, 0.9, u)); s.slice(0, 3).forEach(q => b.tint(q, 'wait', 'work', on)); });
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

/* Gate: two strips over two rows of switches. The output wire is up unless both inputs are: a NAND, wired as the one that is
   gone into (places/gate): at the back two switches one after the other toward the ground, in front two side by side
   toward the supply. Everything beside it is the next gates, waiting */
export const OF = t => { const k = Math.floor(t / 1.5) % 4, a = k === 1 || k === 2 ? 1 : 0, c = k >= 2 ? 1 : 0; return { a, c, out: a && c ? 0 : 1 }; };
export function gate(stage, group, b) {
  const step = 12.4, gx = i => (i - 3.5) * step, rows = [-8.4, 8.4], strips = [], mine = [3, 4], y = 0.8;
  b.add('silicon', -49, 49, 0, y, -21, 21);
  for (const [r, z] of rows.entries()) {
    for (let i = 0; i <= 8; i++) { const x0 = Math.max(-49, gx(i - 1) + 3.1), x1 = Math.min(49, gx(i) - 3.1), here = i >= 3 && i <= 5; b.add(here ? (r ? 'sige' : 'doped') : 'board', x0, x1, y, y + 3.8, z - 4.6, z + 4.6); }
    for (let i = 0; i < 8; i++) for (let f = 0; f < 3; f++) b.add('sheet', gx(i) - 3.2, gx(i) + 3.2, y + 0.5 + f * 1.15, y + 1.05 + f * 1.15, z - 4.5, z + 4.5);
  }
  for (let i = 0; i < 8; i++) { const on = mine.includes(i), s = b.add(on ? 'work' : 'wait', gx(i) - 2.1, gx(i) + 2.1, y, y + 4.9, on ? -14 : -17, on ? 14 : 17); if (on) strips.push(s); }
  const low = y + 5.8, up = y + 6.8, [xl, xm, xr] = [3, 4, 5].map(i => gx(i) - step / 2), [x0, x1] = mine.map(gx), za = 1.9, zc = -2.4, w = 0.8;
  b.add('copper', -49, 49, low, up, -20.6, -18.4);
  b.add('copper', -49, 49, low, up, 18.4, 20.6);
  /* to the rails: the first of the two in a row, and both of the two side by side */
  const plug = (x, z) => b.add('contact', x - 1.3, x + 1.3, y + 3.8, low, z - 1.3, z + 1.3), rail = (x, a, c) => b.add('copper', x - w, x + w, low, up, a, c);
  plug(xl, rows[0]); rail(xl, -18.4, rows[0] + 1.3);
  for (const x of [xl, xr]) { plug(x, rows[1]); rail(x, rows[1] - 1.3, 18.4); }
  /* two inputs from the left, each down to its strip; the output from the other two ends, to the right */
  const wires = [[x0, za], [x1, zc]].map(([x, z]) => { b.add('contact', x - 1, x + 1, y + 4.9, low, z - w, z + w); return b.add('wait', -41, x + 1.1, low, up, z - w, z + w); });
  plug(xm, rows[1]); plug(xr, rows[0]);
  const out = [b.add('wait', xm - w, xm + w, low, up, za + w, rows[1] + 1.3), b.add('wait', xr - w, xr + w, low, up, rows[0] - 1.3, za - w), b.add('wait', xm - w, 41, low, up, za - w, za + w)];
  b.done();
  let was = [0, 0, 1], clock = 0;
  return {
    update(t, { dt = 0, still, which = 0 }) {
      clock += dt * (which ? 0.45 : 1);   // the same gate, made of slower switches
      const g = OF(clock), want = [g.a, g.c, g.out];
      was = was.map((v, i) => v + (want[i] - v) * (still ? 1 : 1 - Math.exp(-dt / (which ? 0.3 : 0.09))));
      [0, 1].forEach(i => { b.tint(strips[i], 'wait', 'work', was[i]); b.tint(wires[i], 'wait', 'moves', was[i]); });
      out.forEach(o => b.tint(o, 'wait', 'moves', was[2]));
      b.send();
    },
    spots: [
      { id: 'inputs', name: 'inputs', boxes: [[-41, x0 + 1, low, up, za - w, za + w], [-41, x1 + 1, low, up, zc - w, zc + w]], at: [-36, up, (za + zc) / 2] },
      { id: 'out', name: 'out', boxes: [[xm - w, 41, low, up, za - w, za + w]], at: [36, up, za] },
      { id: 'rails', boxes: [[-49, 49, low, up, -20.6, -18.4], [-49, 49, low, up, 18.4, 20.6]], at: [-36, up, 19.5] },
      { id: 'switch', boxes: [[x0 - 5, x0 + 5, y, y + 5, rows[0] - 4.8, rows[0] + 4.8]], at: [x0, y + 4.9, rows[0] - 2], door: true }
    ],
    door: { at: [x0, y + 3, rows[0]], wide: 10 }
  };
}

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

/* Atom: silicon, each atom held by four others. One in the crystal is of another kind; it brought an electron it does not
   need, and that one is free to go */
export function atom(stage, group, b) {
  b.done();
  const { THREE } = stage, a = 13.6, atoms = [], basis = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], N = [7, 1, 3];
  for (let i = -1; i <= N[0]; i++) for (let j = 0; j <= N[1]; j++) for (let k = -1; k <= N[2]; k++) for (const [x, y, z] of basis) for (const q of [0, 0.25]) {
    const p = [(i + x + q) * a - 47.6, (j + y + q) * a + 1.9, (k + z + q) * a - 20.4];
    if (Math.abs(p[0]) < 48.5 && Math.abs(p[2]) < 20.8 && p[1] < 12.6) atoms.push(p);
  }
  const other = atoms.reduce((m, p, i) => (Math.hypot(p[0] - 10, p[1] - 9, p[2] - 9) < Math.hypot(atoms[m][0] - 10, atoms[m][1] - 9, atoms[m][2] - 9) ? i : m), 0);
  const balls = createBalls(stage, group, atoms.length, 'silicon', 0.05), odd = createBalls(stage, group, 1, 'moves', 0.15);
  atoms.forEach((p, i) => balls.put(i, ...p, i === other ? 0 : 1.75));
  balls.send();
  odd.put(0, ...atoms[other], 2.1);
  odd.send();
  /* a bond from each atom to the four beside it, a quarter of the cell's diagonal away */
  const bonds = [], long = a * Math.sqrt(3) / 4;
  atoms.forEach((p, i) => atoms.forEach((q, j) => { if (j > i && Math.abs(Math.hypot(...p.map((v, k) => v - q[k])) - long) < 0.05) bonds.push([p, q]); }));
  const stick = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 10), new THREE.MeshStandardMaterial({ color: '#b9b5aa', roughness: 0.9 }), bonds.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  bonds.forEach(([p, q], i) => { v.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const l = v.length(); q4.setFromUnitVectors(up, v.normalize()); m4.compose(new THREE.Vector3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), q4, new THREE.Vector3(1, l, 1)); stick.setMatrixAt(i, m4); });
  stick.castShadow = true;
  stick.frustumCulled = false;
  group.add(stick);
  const free = createBalls(stage, group, 5, 'electron', 0.5), c = atoms[other];
  return {
    update(t) {
      for (let i = 0; i < 5; i++) { const u = (t * 0.05 + chance(i, 5)) % 1; i === 0 ? free.put(0, c[0] + 6.5 * Math.sin(t * 1.1), c[1] + 1.5 + 2 * Math.sin(t * 1.7), c[2] + 4.5 * Math.cos(t * 0.9), 0.95) : free.put(i, mix(-50, 50, u), 6 + 3 * Math.sin(u * 19 + i * 2), -15 + i * 6.5 + 3 * Math.sin(u * 13 + i), 0.95 * smooth(0, 0.06, u) * smooth(1, 0.94, u)); }
      free.send();
    },
    spots: [
      { id: 'silicon', name: 'silicon', balls: atoms.map(p => [...p, 1.75]), at: [-24, 12, 14] },
      { id: 'other', name: 'other', balls: [[...c, 2.1]], at: [c[0], c[1] + 2, c[2]] }
    ],
    door: null
  };
}
