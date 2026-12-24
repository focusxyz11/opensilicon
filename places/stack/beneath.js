/* The plates that memory with its adders beneath exchanges for today's: its package, one of the pieces that stand in it, and what
   lies under one bank. The switch is not among them: a line that is made for calculating makes these adders, so it is today's
   again. As in places/stack/upper.js: { update(t, state), spots, door }; state.made is the share of the time that the adders work.
   Kept as the engine has it (engines/data/beneath.js): how many pieces, how many banks, and how much of the room the controls take. */

import { chance, mix, smooth, createBalls, works } from './parts.js';
import { controls, MOST } from '../../engines/data/beneath.js';
import { pileAt, ROOM, MOST_WARM, LOWEST, HIGHEST } from '../../engines/warm.js';
import { visitorsOwn } from '../../kit/visit.js';

const shareNow = () => controls(visitorsOwn().ways ?? MOST);

/* Package: today's sheet and today's big chip, and at its sides, in six places, pieces lying on each other: memory, and under each
   the chip that adds. The visitor says how many lie on each other, and the memory turns red as it gets warm, the lowest first; the
   colour is the engine's (engines/warm.js) */
const redOf = c => smooth(ROOM + 20, MOST_WARM, c);
function package_(stage, group, b) {
  b.add('board', -46, 46, 0, 1.2, -20, 20);
  b.add('silicon', -43, 43, 1.2, 1.9, -17.8, 17.8);
  const y = 1.9, die = [-15.5, 15.5, -14.5, 14.5], cells = [], hands = [], roads = [], sides = [-1, 1], tall = 1.72, piles = [], layers = Array.from({ length: HIGHEST }, () => []), full = new Map();
  b.add('dark', die[0] - 0.8, die[1] + 0.8, y, y + 1.6, die[2] - 0.8, die[3] + 0.8);
  for (let i = 0; i < 12; i++) for (let k = 0; k < 12; k++) { const w = 2.53, d = 2.24, x = die[0] + i * w + (i > 5 ? 0.7 : 0), z = die[2] + k * d + Math.floor(k / 3) * 0.7; cells.push(b.add('wait', x + 0.16, x + w - 0.16, y + 1.6, y + 2.3, z + 0.16, z + d - 0.16)); }
  for (const s of sides) for (let k = -1; k <= 1; k++) {
    const cz = k * 11.4, x0 = s < 0 ? -41.6 : 26.4, x1 = x0 + 15.2;
    b.add('contact', x0, x1, y, y + 0.5, cz - 4.7, cz + 4.7);
    for (let f = 0; f < HIGHEST; f++) { const y0 = y + 0.5 + f * tall; for (let c = 0; c < 8; c++) { hands.push(b.add('work', x0 + 0.2 + c * 1.85, x0 + 1.95 + c * 1.85, y0, y0 + 0.62, cz - 4.6, cz + 4.6)); layers[f].push(hands.at(-1)); } piles.push({ f, n: b.add('memory', x0 + 0.3, x1 - 0.3, y0 + 0.68, y0 + 1.6, cz - 4.4, cz + 4.4) }); layers[f].push(piles.at(-1).n); }
    for (let r = -3; r <= 3; r++) { const z = cz + r * 1.1; roads.push({ s, z }); b.add('copper', s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 0.16, z - 0.16, z + 0.16); }
  }
  b.done();
  const n = 9, run = createBalls(stage, group, n, 'moves'), topOf = h => y + 0.5 + h * tall;
  for (const l of layers) for (const n of l) full.set(n, b.box(n));
  const memory = sides.map(s => [s < 0 ? -41.6 : 26.4, s < 0 ? -26.4 : 41.6, y, 0, -16.1, 16.1]), piece = [26.4, 41.6, 0, 0, 6.7, 16.1], spots = [
    { id: 'memory', name: 'memory', boxes: memory, at: [-34, 0, 2] },
    { id: 'lowest', name: 'lowest', boxes: sides.map(s => [s < 0 ? -41.8 : 26.2, s < 0 ? -26.2 : 41.8, y + 0.5, y + 0.5 + tall, -16.3, 16.3]), at: [-34, y + 1, 16.4], down: true },
    { id: 'road', name: 'road', boxes: sides.map(s => [s < 0 ? -26.4 : 16.3, s < 0 ? -16.3 : 26.4, y, y + 1.1, -16, 15.6]), at: [21.4, y + 1, 11.4] },
    { id: 'rest', name: 'rest', boxes: [[die[0] - 0.8, die[1] + 0.8, y, y + 2.4, die[2] - 0.8, die[3] + 0.8]], at: [0, y + 2.4, 10] },
    { id: 'piece', boxes: [piece], at: [34, 0, 13], door: true }
  ], door = { at: [34, 0, 11.4], wide: 15.6 };
  /* how high the piles stand: a piece more settles on them, and one less goes, while the names and the way in stay on top */
  let stands = null, sure = 0;
  const stand = h => {
    for (let f = 0; f < HIGHEST; f++) { const k = smooth(0, 1, h - f); for (const n of layers[f]) { const [x0, x1, y0, y1, z0, z1] = full.get(n), up = (1 - k) * 5, m = [(x0 + x1) / 2, (z0 + z1) / 2]; b.set(n, k > 0.01 ? [mix(m[0], x0, Math.min(1, k * 3)), mix(m[0], x1, Math.min(1, k * 3)), y0 + up, y1 + up, mix(m[1], z0, Math.min(1, k * 3)), mix(m[1], z1, Math.min(1, k * 3))] : null); } }
    const top = topOf(h);
    for (const m of memory) m[3] = top;
    Object.assign(piece, { 2: top - tall, 3: top }); door.at[1] = spots[0].at[1] = spots[4].at[1] = top;
  };
  stand(stands = LOWEST);
  return {
    update(t, { made = 0.2, set: { high = LOWEST } = {}, hottest = ROOM, dt = 0, still }) {
      if (Math.abs(high - stands) > 1e-3) { stands += Math.sign(high - stands) * Math.min(Math.abs(high - stands), still ? 9 : Math.max(dt, 0.004) * 2.6); stand(stands); }
      sure += (redOf(hottest) - sure) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.35));
      const warm = pileAt(hottest, high), most = redOf(hottest) || 1;
      for (const p of piles) b.tint(p.n, 'memory', 'warm', sure * (redOf(warm[Math.min(p.f, high - 1)]) / most));
      for (let i = 0; i < n; i++) { const r = roads[(i * 5) % roads.length], u = i % 2 ? 1 - (t * 0.3 + chance(i, 1)) % 1 : (t * 0.3 + chance(i, 1)) % 1; run.put(i, r.s * mix(26.2, 16.4, u), y + 0.5, r.z, 0.36); }
      run.send();
      cells.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, 0.02)));
      hands.forEach((c, i) => b.tint(c, 'wait', 'work', works(i, t, Math.max(0.55, made))));
      b.send();
    },
    spots, door
  };
}

/* Chip: one piece. At the left the memory lies on its adders; at the right it is taken off, so that they can be seen, and the copper
   that stood in it. Under every bank the controls at the back, in front the adders */
function chip(stage, group, b) {
  const base = 1.1, wide = 23, deep = 9.4, x0 = i => -46.8 + i * 23.5, z0 = k => -19.6 + k * 9.9, share = shareNow(), foot = deep * share, on = 2.6, top = on + 1.3, hands = [], cells = [], posts = [], mine = [2, 2];
  b.add('silicon', -49, 49, 0, base, -21, 21);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) {
    const x = x0(i), z = z0(k), open = i > 1;
    cells.push({ i, k, x, z, foot: [x, x + wide, base, base + 0.7, z, z + foot], add: [x, x + wide, base, base + 1.4, z + foot + 0.3, z + deep] });
    b.add('contact', ...cells.at(-1).foot);
    const NZ = Math.max(2, Math.round((deep - foot - 0.3) / 1.6)), d = (deep - foot - 0.3) / NZ;
    for (let r = 0; r < NZ; r++) for (let c = 0; c < 12; c++) hands.push(b.add('work', x + c * 1.92, x + c * 1.92 + 1.5, base, base + 0.7 + 0.7 * chance(c + 12 * r, i + 4 * k), z + foot + 0.3 + r * d, z + foot + 0.3 + (r + 1) * d - 0.35));
    if (open) for (let c = 0; c < 12; c++) for (const r of [0.3, 0.7]) { const p = [x + 0.95 + c * 1.92, z + foot * r]; posts.push(p); b.add('copper', p[0] - 0.22, p[0] + 0.22, base + 0.7, top, p[1] - 0.22, p[1] + 0.22); }
    else b.add('memory', x, x + wide, top, top + 2.2, z, z + deep);
  }
  b.add('silicon', -49, x0(1) + wide + 0.4, on, top, -21, 21);
  b.done();
  const n = 84, run = createBalls(stage, group, n, 'moves'), own = cells.find(c => c.i === mine[0] && c.k === mine[1]), boxes = (f, w) => cells.filter(f).map(w);
  return {
    update(t, { made = 0.2 }) {
      for (let i = 0; i < n; i++) { const p = posts[(i * 7) % posts.length], u = (t * 0.55 + chance(i, 1)) % 1; run.put(i, p[0], mix(top + 5, base + 1, u), p[1], 0.42 * smooth(0, 0.15, u) * smooth(1, 0.92, u)); }
      run.send();
      hands.forEach((h, i) => b.tint(h, 'wait', 'work', works(i, t, Math.max(0.55, made))));
      b.send();
    },
    spots: [
      { id: 'banks', name: 'banks', boxes: boxes(c => c.i < 2, c => [c.x, c.x + wide, top, top + 2.2, c.z, c.z + deep]), at: [x0(0) + 11, top + 2.2, z0(1) + 4] },
      { id: 'ways', name: 'ways', boxes: boxes(c => c.i > 1 && !(c === own), c => [c.x, c.x + wide, base + 0.7, top, c.z, c.z + foot]), at: [x0(3) + 12, top, z0(0) + foot / 2] },
      { id: 'adders', name: 'adders', boxes: boxes(c => c.i > 1 && !(c === own), c => c.add), at: [x0(3) + 9, base + 1.4, z0(3) + 7] },
      { id: 'bank', boxes: [[own.x, own.x + wide, base, top, own.z, own.z + deep]], at: [own.x + wide / 2, base + 1.4, own.z + 7], door: true }
    ],
    door: { at: [own.x + wide / 2, base + 0.6, own.z + deep / 2], wide: wide + 0.6 }
  };
}

/* Block: what lies under one bank. Numbers fall through the ways at the back, and each of them runs forward past row after row of
   adders. Every row writes another answer: read once, used by all. At the right each row's result leaves */
function blocks(stage, group, b) {
  const y = 0.7, share = shareNow(), back = -20, front = 19.5, line = back + (front - back) * share, NX = 16, w = 84 / NX, cx = i => -46 + (i + 0.5) * w, ROWS = Math.max(3, Math.round((front - line - 1) / 4.7)), d = (front - line - 1.4) / ROWS, cz = r => line + 1.4 + (r + 0.5) * d, high = 6.2;
  b.add('board', -48, 48, 0, y, -20.5, 20.5);
  const lanes = Math.max(1, Math.round((line - back) / 3.6)), feet = [], ways = [];
  for (let i = 0; i < NX; i++) for (let k = 0; k < lanes; k++) { const z0 = back + 0.3 + k * (line - back - 0.3) / lanes, z1 = z0 + (line - back - 0.3) / lanes - 0.6; feet.push(b.add('contact', cx(i) - w / 2 + 0.3, cx(i) + w / 2 - 0.3, y, y + 1.5, z0, z1)); for (const s of [-1, 1]) { const p = [cx(i) + s * w / 4.4, (z0 + z1) / 2]; ways.push(p); b.add('copper', p[0] - 0.24, p[0] + 0.24, y + 1.5, y + high, p[1] - 0.24, p[1] + 0.24); } }
  const rows = Array.from({ length: ROWS }, (_, r) => Array.from({ length: NX }, (_, i) => b.add('wait', cx(i) - w / 2 + 0.45, cx(i) + w / 2 - 0.45, y, y + 2.5, cz(r) - d / 2 + 0.35, cz(r) + d / 2 - 0.55)));
  for (let r = 0; r < ROWS; r++) b.add('copper', 38, 48, y, y + 0.24, cz(r) - 0.25, cz(r) + 0.15);
  b.done();
  const T = 5.4, FALL = 1.1, WAVES = 3, run = createBalls(stage, group, NX * WAVES + ROWS, 'moves'), PASS = 0.62, mine = [ROWS - 1, 6];
  return {
    update(t) {
      let n = 0;
      const lit = rows.map(() => 0);
      for (let k = 0; k < WAVES; k++) {
        const u = ((t / T + k / WAVES) % 1) * T, down = u / FALL, on = (u - FALL) / PASS;
        for (let i = 0; i < NX; i++) {
          const p = ways[(i * lanes + k % lanes) * 2 + (k % 2)];
          if (down < 1) run.put(n++, p[0], mix(y + high + 3, y + 1.9, smooth(0, 1, down)), p[1], 0.62 * smooth(0, 0.2, down));
          else { const f = on, z = f < ROWS ? mix(p[1], cz(ROWS - 1) + 0.6, Math.min(1, f / ROWS)) : 0; run.put(n++, mix(p[0], cx(i), Math.min(1, f * 1.6)), y + 3.1, z, f < ROWS ? 0.62 * smooth(ROWS, ROWS - 0.4, f) : 0); }
        }
        const along = Math.min(1, on / ROWS), zNow = mix(line, cz(ROWS - 1) + 0.6, along);
        if (on > 0 && on < ROWS + 0.6) rows.forEach((_, r) => { lit[r] = Math.max(lit[r], smooth(-d * 0.7, 0, zNow - cz(r)) * (1 - smooth(d * 0.9, d * 2, zNow - cz(r) + (on > ROWS ? (on - ROWS) * d * 3 : 0)))); });
      }
      rows.forEach((l, r) => l.forEach(c => b.tint(c, 'wait', 'work', lit[r])));
      for (let r = 0; r < ROWS; r++) { const u = (t / T * WAVES + 0.25 * r) % 1; run.put(n++, mix(39, 47.4, u), y + 0.8, cz(r) - 0.05, 0.75 * smooth(0, 0.2, u) * smooth(1, 0.8, u)); }
      run.send(); b.send();
    },
    spots: [
      { id: 'ways', name: 'ways', boxes: [[-46, 38, y + 1.5, y + high, back, line - 0.6]], at: [cx(3), y + high, back + 2] },
      { id: 'controls', name: 'controls', boxes: [[-46, 38, y, y + 1.5, back, line - 0.6]], at: [cx(13), y + 1.6, line - 1.4] },
      { id: 'adders', name: 'adders', boxes: rows.map((_, r) => [-46, 38, y, y + 2.5, cz(r) - d / 2, cz(r) + d / 2]), at: [cx(3), y + 2.5, cz(ROWS - 1)], down: true },
      { id: 'answer', name: 'answer', boxes: rows.map((_, r) => [38, 48, y, y + 1.6, cz(r) - 0.8, cz(r) + 0.8]), at: [43, y + 1, cz(ROWS - 1)], down: true },
      { id: 'gate', boxes: [[cx(mine[1]) - w / 2 + 0.45, cx(mine[1]) + w / 2 - 0.45, y, y + 2.5, cz(mine[0]) - d / 2 + 0.35, cz(mine[0]) + d / 2 - 0.55]], at: [cx(mine[1]), y + 2.5, cz(mine[0])], door: true }
    ],
    door: { at: [cx(mine[1]), y + 2.5, cz(mine[0])], wide: 4.4 }
  };
}

export default { package: package_, chip, blocks };
