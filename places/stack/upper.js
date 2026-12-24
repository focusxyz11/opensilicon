/* The upper four plates: what the machine does, the machine, one of its packages, and the chip in it. Each is a function
   that builds a plate and gives { update(t, state), spots, door }. t: seconds; state.busy: how much of the chip works
   (engines/wait.js), 0 to 1; state.set: what a hand has set (lab/sliders.js). spots: named parts, to point at. door: the part that is the next
   layer down, [x, y, z] and how wide it is. */

import { X, Z, chance, mix, smooth, wayOf, createBalls, works } from './parts.js';
import { BLOCKS } from '../chip/blocks.js';
import { DIE } from '../chip/size.js';

/* Mind: words in a row, each with its layers of sums behind it. The last one looks back at all the others, some more
   than others, and the next word comes out of it. What it has learned lies in those layers: with coarser numbers (set.bits) each
   gets as much thinner, and all that lies on them comes down. The air between keeps a little more, to tell them apart */
export function mind(stage, group, b) {
  const { THREE } = stage, N = 8, step = 11.6, x = i => (i - (N - 1) / 2) * step, floors = 6, tiles = [], words = [], air = k => mix(0.12, 0.55, k), level = (f, k) => air(k) - 0.05 + f * (k + air(k)), topAt = k => level(floors, k) - air(k) + 0.25;
  for (let i = 0; i < N; i++) {
    words.push(b.add('memory', x(i) - 4.6, x(i) + 4.6, 0, 2.2, 10.5, 17.5));
    for (let f = 0; f < floors; f++) tiles.push(b.add('wait', x(i) - 4.2, x(i) + 4.2, level(f, 1), level(f, 1) + 1, -14, 5));
  }
  /* the machine it all runs on, small, at the foot of the word that is being worked out: the plate below, seen from here */
  const own = 0.11, at = [x(N - 1), 0, 7.8], put = (tone, x0, x1, y1, z0, z1, y0 = 0) => b.add(tone, at[0] + x0 * own, at[0] + x1 * own, y0, y1, at[2] + z0 * own, at[2] + z1 * own);
  put('board', -47, 47, 0.16, -20, 20);
  for (const cx of [-25, -10, 5, 20]) for (const cz of [-9.6, 9.6]) if (cx === -10 && cz > 0) { put('memory', cx - 5.4, cx + 5.4, 0.4, cz - 4.6, cz + 4.6, 0.16); put('work', cx - 1.9, cx + 1.9, 0.5, cz - 4.6, cz + 4.6, 0.16); } else put('spacer', cx - 5.6, cx + 5.6, 0.95, cz - 5.6, cz + 5.6, 0.16);
  put('dark', -45.5, -35, 0.7, -19.4, 19.4, 0.16);
  put('contact', 30, 37, 0.55, -17, 17, 0.16);
  /* how much the last word looks at each of the others: drawn */
  const look = [0.15, 0.95, 0.35, 0.1, 0.12, 0.55, 0.8], top = topAt(1), arcs = look.map((w, i) => {
    const high = top + 3.2 + (N - 1 - i) * 1.15, p = (u, y) => new THREE.Vector3(mix(x(N - 1), x(i), u), y, -4.5), curve = new THREE.CubicBezierCurve3(p(0, top), p(0.12, high), p(0.88, high), p(1, top));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.13 + 0.5 * w, 10), new THREE.MeshStandardMaterial({ color: '#f0642f', emissive: '#f0642f', emissiveIntensity: 0.3, roughness: 0.7, transparent: true }));
    m.castShadow = false;
    group.add(m);
    return m;
  });
  b.done();
  let thick = 1, now = top;   // how thick a layer is, and how high all of them lie
  function lie(k) {
    now = topAt(k);
    tiles.forEach((n, i) => { const c = b.box(n), y = level(i % floors, k); b.set(n, [c[0], c[1], y, y + k, c[4], c[5]]); });
    for (const m of arcs) m.position.y = now - top;
  }
  return {
    update(t, { set: { bits = 16 } = {}, dt = 0, still } = {}) {
      const to = bits / 16;
      if (thick !== to) { thick += (to - thick) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.24)); if (Math.abs(to - thick) < 1e-3) thick = to; lie(thick); }
      const u = (t / 3.4) % 1, out = smooth(0.72, 0.8, u) * (1 - smooth(0.97, 1, u));
      arcs.forEach((m, i) => { const at = 0.06 + 0.07 * i, on = smooth(at, at + 0.06, u) * (1 - smooth(0.62, 0.72, u)); m.material.opacity = 0.2 + 0.8 * on; });
      for (let f = 0; f < floors; f++) { const at = 0.1 + f * 0.1; b.tint(tiles[(N - 1) * floors + f], 'wait', 'work', smooth(at, at + 0.07, u) * (1 - smooth(0.9, 1, u))); }
      const i = N - 1, y = (now - 0.5) * (1 - smooth(0.7, 0.84, u));
      b.set(words[i], out > 0.01 ? [x(i) - 4.6, x(i) + 4.6, y, y + 2.2, 10.5, 17.5] : null);
      b.send();
    },
    words: Array.from({ length: N }, (_, i) => [x(i), 2.2, 14]),
    spots: [
      { id: 'words', boxes: [[x(0) - 4.6, x(N - 2) + 4.6, 0, 2.2, 10.5, 17.5]], at: [x(1), 2.2, 17] },
      { id: 'layers', name: 'layers', get boxes() { return [[x(0) - 4.2, x(N - 2) + 4.2, 0, now, -14, 5]]; }, get at() { return [x(3), now, 2]; } },
      { id: 'looks', name: 'looks', get boxes() { return [[x(0), x(N - 1), now + 2, now + 11, -5.5, -3.5]]; }, get at() { return [x(3), now + 7, -4.5]; } },
      { id: 'next', name: 'next', get boxes() { return [[x(N - 1) - 4.6, x(N - 1) + 4.6, 0, Math.max(2.2, now - 0.5), 10.5, 17.5]]; }, at: [x(N - 1), 2.2, 17], down: true },
      { id: 'machine', boxes: [[at[0] - 5.2, at[0] + 5.2, 0, 1, at[2] - 2.3, at[2] + 2.3]], at: [at[0], 0.9, at[2]], door: true }
    ],
    door: { at: [at[0], 0.1, at[2]], wide: 100 * own }
  };
}

/* Machine: eight packages under their coolers on one board, joined through four switches, with six supplies. One
   cooler is off, so the package under it shows */
export function machine(stage, group, b) {
  b.add('board', -47, 47, 0, 0.8, -20, 20);
  const xs = [-25, -10, 5, 20], zs = [-9.6, 9.6], open = 5, lanes = [], hands = [], half = 6.2;
  let core = 0;
  for (let i = 0; i < 8; i++) {
    const cx = xs[i % 4], cz = zs[Math.floor(i / 4)];
    b.add('dark', cx - half, cx + half, 0.8, 1.7, cz - half, cz + half);
    if (i === open) {
      b.add('silicon', cx - 5.4, cx + 5.4, 1.7, 2.1, cz - 4.6, cz + 4.6);
      core = b.add('work', cx - 1.9, cx + 1.9, 2.1, 2.9, cz - 3.2, cz + 3.2);
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { const no = s > 0 && k < 0; b.add(no ? 'contact' : 'memory', cx + s * 3.8 - 1.3, cx + s * 3.8 + 1.3, 2.1, 3.5, cz + k * 2.7 - 1.1, cz + k * 2.7 + 1.1); if (!no) hands.push(b.add('memory', cx + s * 3.8 - 1.32, cx + s * 3.8 + 1.32, 2.6, 3.52, cz + k * 2.7 + 0.2, cz + k * 2.7 + 1.12)); }
    } else {
      b.add('contact', cx - 5.6, cx + 5.6, 1.7, 2.5, cz - 5.6, cz + 5.6);
      for (let f = 0; f < 10; f++) b.add('spacer', cx - 5.4 + f * 1.15, cx - 5 + f * 1.15 + 0.12, 2.5, 8.6, cz - 5.4, cz + 5.4);
    }
    lanes.push(wayOf([[cx, 1.2, cz - Math.sign(cz) * half], [cx, 1.2, 0], [31, 1.2, 0]]));
  }
  for (const cx of xs) b.add('copper', cx - 0.5, cx + 0.5, 0.8, 1, -3.4, 3.4);
  b.add('copper', -25.5, 31, 0.8, 1, -1.1, 1.1);
  for (let k = 0; k < 4; k++) { const z = -13.5 + k * 9; b.add('contact', 30, 37, 0.8, 1.6, z - 3.4, z + 3.4); for (let f = 0; f < 6; f++) b.add('spacer', 30.4 + f * 1.15, 30.9 + f * 1.15, 1.6, 4.8, z - 3.1, z + 3.1); }
  for (let k = 0; k < 6; k++) { const z = -16.6 + k * 6.64; b.add('dark', -45.5, -35, 0.8, 6.2, z - 2.8, z + 2.8); b.add('contact', -34.9, -34.2, 1.6, 5.4, z - 2, z + 2); }
  for (let k = 0; k < 4; k++) { const z = -12 + k * 8; b.add('contact', 41, 46.4, 0.8, 3.2, z - 2.4, z + 2.4); b.add('board', 46.4, 46.8, 1.3, 2.7, z - 1.8, z + 1.8); }
  b.done();
  const n = 40, run = createBalls(stage, group, n, 'moves');
  const cx = xs[open % 4], cz = zs[1];
  return {
    update(t, { which = 0 }) {
      /* in the open package: the chip works, or the memory does */
      b.tint(core, which ? 'wait' : 'work');
      hands.forEach(h => b.tint(h, which ? 'work' : 'memory'));
      b.send();
      for (let i = 0; i < n; i++) { const a = lanes[i % 8], u = (t * 9 / a.long + chance(i, 3)) % 1, p = a.at(i % 3 ? u : 1 - u); run.put(i, p[0], p[1] + 0.35, p[2] + (chance(i, 5) - 0.5) * 1.4, 0.42); }
      run.send();
    },
    spots: [
      { id: 'cooler', name: 'cooler', boxes: xs.flatMap((x, i) => [[x - 5.6, x + 5.6, 1.7, 8.6, -15.2, -4], ...(i === 1 ? [] : [[x - 5.6, x + 5.6, 1.7, 8.6, 4, 15.2]])]), at: [xs[3], 8.6, 12] },
      { id: 'supply', name: 'supply', boxes: [[-45.5, -34.2, 0.8, 6.2, -19.4, 19.4]], at: [-40, 6.2, 14] },
      { id: 'between', name: 'between', boxes: [[30, 37.4, 0.8, 4.8, -17, 17]], at: [34, 4.8, 11] },
      { id: 'package', boxes: [[cx - half, cx + half, 0.8, 3.6, cz - half, cz + half]], at: [cx, 3.5, cz + 5], door: true }
    ],
    door: { at: [cx, 1.7, cz], wide: 11.4 }
  };
}

/* Package: one large chip between its stacks of memory, on one piece of silicon. Between them lies the road every number
   takes. The chip's adders are grey while they wait and blue while they work. adds: the memory has adders of its own
   (places/stack/adds.js): they work, the road is quiet and the chip rests */
export function pack(stage, group, b, adds = false) {
  b.add('board', -46, 46, 0, 1.2, -20, 20);
  b.add('silicon', -43, 43, 1.2, 1.9, -17.8, 17.8);
  const y = 1.9, cells = [], ACROSS = 12, DOWN = 12, die = [-15.5, 15.5, -14.5, 14.5];   // as many cores as the chip has, in its clusters (places/chip/blocks.js)
  b.add('dark', die[0] - 0.8, die[1] + 0.8, y, y + 1.6, die[2] - 0.8, die[3] + 0.8);
  { const lane = 0.7, w = (die[1] - die[0] - lane) / ACROSS, d = (die[3] - die[2] - 3 * lane) / DOWN;
    for (let i = 0; i < ACROSS; i++) for (let k = 0; k < DOWN; k++) { const x0 = die[0] + i * w + (i > 5 ? lane : 0), z0 = die[2] + k * d + Math.floor(k / 3) * lane; cells.push(b.add('wait', x0 + 0.16, x0 + w - 0.16, y + 1.6, y + 2.3, z0 + 0.16, z0 + d - 0.16)); } }
  const roads = [], sides = [-1, 1], hands = [], high = 0.9 + 7 * 0.82 + 0.6, far = s => (s < 0 || adds ? -16 : -4.5);
  for (const s of sides) for (let k = -1; k <= 1; k++) {
    const cz = k * 11.4, x0 = s < 0 ? -41.6 : 26.4, x1 = x0 + 15.2;
    if (!adds && s > 0 && k < 0) { b.add('contact', x0 + 0.3, x1 - 0.3, y, y + high - 0.6, cz - 4.4, cz + 4.4); continue; }
    b.add('contact', x0, x1, y, y + 0.7, cz - 4.7, cz + 4.7);
    for (let f = 0; f < 8; f++) {
      if (!adds) { b.add('memory', x0 + 0.3, x1 - 0.3, y + 0.9 + f * 0.82, y + 1.5 + f * 0.82, cz - 4.4, cz + 4.4); continue; }
      /* each memory chip: two bands that remember, and behind each the one that adds */
      const y0 = y + 0.9 + f * 0.82, y1 = y0 + 0.6;
      for (const q of [0, 1]) { const z0 = cz - 4.4 + q * 4.4; b.add('memory', x0 + 0.3, x1 - 0.3, y0, y1, z0 + 1.45, z0 + 4.35); for (let c = 0; c < (f === 7 ? 8 : 1); c++) { const w = (x1 - x0 - 0.6) / (f === 7 ? 8 : 1); hands.push(b.add('work', x0 + 0.3 + c * w, x0 + 0.3 + (c + 1) * w - (f === 7 ? 0.25 : 0), y0, y1 + (f === 7 ? 0.25 : 0), z0, z0 + 1.4)); } }
    }
    for (let r = -3; r <= 3; r++) { const z = cz + r * 1.1; roads.push({ s, z, n: b.add('copper', s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 0.16, z - 0.16, z + 0.16) }); }
  }
  b.done();
  /* the road grows wider under the visitor's hand: its lanes broaden until they close up, and more numbers cross at once. A
     number keeps its pace, so nothing hurries */
  const n = adds ? 9 : 504, run = createBalls(stage, group, n, 'moves'), lanes = roads.map(r => b.box(r.n));
  let wide = 1;
  return {
    update(t, { busy, made = 1, road = 1, dt = 0, still }) {
      if (!adds && Math.abs(road - wide) > 1e-3) {
        wide += (road - wide) * (still ? 1 : 1 - Math.exp(-dt / 0.16));
        if (Math.abs(road - wide) <= 1e-3) wide = road;
        const half = 0.55 * (1 - Math.exp(-0.344 * wide));
        roads.forEach((r, i) => { const k = lanes[i]; b.set(r.n, [k[0], k[1], k[2], y + 0.16 + 0.05 * Math.log2(Math.max(1, wide)), r.z - half, r.z + half]); });
      }
      const seen = adds ? n : Math.min(n, 126 * wide ** 0.62);
      for (let i = 0; i < n; i++) { const r = roads[(adds ? i * 5 : i) % roads.length], u = adds && i % 2 ? 1 - (t * 0.3 + chance(i, 1)) % 1 : (t * (adds ? 0.3 : 0.55) + chance(i, 1)) % 1, x = r.s * mix(26.2, 16.4, u); run.put(i, x, y + 0.5, r.z + (i >= 126 ? (chance(i, 3) - 0.5) * 0.8 : 0), 0.36 * Math.max(0, Math.min(1, seen - i))); }
      run.send();
      /* which adders work just now: as many as the engine says, never the same ones for long */
      cells.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, adds ? 0.02 : busy)));
      hands.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, made)));
      b.send();
    },
    spots: [
      { id: 'memory', name: 'memory', boxes: sides.map(s => [s < 0 ? -41.6 : 26.4, s < 0 ? -26.4 : 41.6, y, y + 7.2, far(s), 16.1]), at: [-34, y + 7.2, 12] },
      { id: 'road', name: 'road', boxes: sides.map(s => [s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 1.1, far(s), 15.6]), at: [21.4, y + 1, 11.4] },
      ...(adds ? [] : [{ id: 'blank', boxes: [[26.7, 41.3, y, y + high - 0.6, -15.8, -7]], at: [34, y + high - 0.6, -11.4] }]),
      { id: adds ? 'rest' : 'chip', name: adds ? 'rest' : undefined, boxes: [[die[0] - 0.8, die[1] + 0.8, y, y + 2.4, die[2] - 0.8, die[3] + 0.8]], at: [0, y + 2.4, 10], door: !adds },
      ...(adds ? [{ id: 'die', boxes: [[26.6, 41.4, y + high - 0.8, y + high + 0.3, 6.8, 15.9]], at: [34, y + high, 13], door: true }] : [])
    ],
    door: adds ? { at: [34, y + high, 11.4], wide: 15.6 } : { at: [0, y + 2.3, 0], wide: 32 }
  };
}

/* Chip: a strip across the same city of blocks that stands at Real (places/chip/blocks.js) */
export function chip(stage, group, b) {
  const s = 96 / DIE.side, deep = 20.5, near = [], spots = { logic: [], memory: [], io: [] }, base = 1.2;
  b.add('dark', -49, 49, 0, base, -21, 21);
  const list = BLOCKS.filter(k => k[5] <= 2 && Math.min(k[1] - k[0], k[3] - k[2]) * s > 1.1 && k[3] * s > -deep && k[2] * s < deep);
  const work = [];
  list.forEach((k, i) => {
    const x0 = k[0] * s, x1 = k[1] * s, z0 = Math.max(-deep, k[2] * s), z1 = Math.min(deep, k[3] * s);
    if (z1 - z0 < 0.8) return;
    const y0 = base + k[5] * 0.9, h = 0.5 + 0.5 * chance(i, 4) + (k[4] === 'logic' ? 0.25 : 0), box = [x0, x1, y0, y0 + h + (k[5] === 0 ? 0.4 : 0), z0, z1];
    const n = b.add({ logic: 'wait', memory: 'memory', io: 'contact', other: 'spacer' }[k[4]], ...box);
    if (k[4] === 'logic') { if (k[5] > 0) work.push(n); near.push(box); }
    if (spots[k[4]]) spots[k[4]].push(box);
  });
  b.done();
  const big = near.filter(k => k[1] - k[0] > 5 && k[5] - k[4] > 5 && k[1] - k[0] < 16).sort((a, c) => Math.hypot(a[0] + a[1], a[4] + a[5] - 8) - Math.hypot(c[0] + c[1], c[4] + c[5] - 8))[0], cx = (big[0] + big[1]) / 2, cz = (big[4] + big[5]) / 2;
  /* where a name is put: the middle of the largest box near a place */
  const on = (l, x, z) => { const k = l.filter(q => q[1] - q[0] > 2.5).sort((a, c) => Math.hypot((a[0] + a[1]) / 2 - x, (a[4] + a[5]) / 2 - z) - Math.hypot((c[0] + c[1]) / 2 - x, (c[4] + c[5]) / 2 - z))[0]; return [(k[0] + k[1]) / 2, k[3], (k[4] + k[5]) / 2]; };
  const n = 46, run = createBalls(stage, group, n, 'moves'), ways = Array.from({ length: n }, (_, i) => { const x = i % 2 ? 48 : -48, z = (chance(i, 1) - 0.5) * 38, to = [(chance(i, 2) - 0.5) * 70, (chance(i, 3) - 0.5) * 34], y = base + 3.6; return wayOf([[x, y, z], [to[0], y, z], [to[0], y, to[1]]]); });
  return {
    update(t, { busy }) {
      for (let i = 0; i < n; i++) { const w = ways[i], p = w.at((t * 11 / w.long + chance(i, 7)) % 1); run.put(i, p[0], p[1], p[2], 0.36); }
      run.send();
      work.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, busy)));
      b.send();
    },
    spots: [
      { id: 'logic', name: 'logic', boxes: spots.logic, at: on(spots.logic, -20, 14) },
      { id: 'memory', name: 'memory', boxes: spots.memory, at: on(spots.memory, 28, 12) },
      { id: 'io', name: 'io', boxes: spots.io, at: on(spots.io, 46, -4) },
      { id: 'blocks', boxes: [big], at: [cx, big[3], cz], door: true }
    ],
    door: { at: [cx, big[3], cz], wide: big[1] - big[0] }
  };
}
