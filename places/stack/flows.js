/* The plates of the machine where numbers flow: its chips in a long row, one of them alone on its board, that chip from above, and a
   few of its adders. What the mind has learned lies beside the adders and stays there; only the answers move. As in
   places/stack/upper.js: { update(t, state), spots, door }. How many answers find room in so many chips: engines/flows.js. */

import { chance, mix, smooth, wayOf, createBalls, works } from './parts.js';
import { STAGES, roomFor } from '../../engines/flows.js';

const swell = u => smooth(0, 0.05, u) * smooth(1, 0.95, u), list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Machine: every chip of it. A group of them holds one layer of the mind, and one way winds through all the groups. A word of an
   answer is a light on that way: the group it is in works, and all the others wait */
const ACROSS = 12, ROWS = 5, PX = 7.7, PZ = 8, MOST = 16, SHOWN = 95, STAY = 1.15;   // STAY: s in a group
/* where the chips of a group lie, by how many there are: rows at both sides of the way, [how many, how far from it] */
const LIE = { 5: [[3, -1], [2, 1]], 6: [[3, -1], [3, 1]], 8: [[4, -1], [4, 1]], 12: [[2, -2], [4, -1], [4, 1], [2, 2]], 16: [[4, -2], [4, -1], [4, 1], [4, 2]] };
const placesOf = n => LIE[n].flatMap(([many, r]) => list(many, i => [(i - (many - 1) / 2) * 1.86, Math.sign(r) * (1.65 * Math.abs(r) - 0.35)]));
function machine(stage, group, b) {
  const y = 0.8, edge = 47.6, odd = g => Math.floor(g / ACROSS) % 2, cx = g => ((odd(g) ? ACROSS - 1 - g % ACROSS : g % ACROSS) - (ACROSS - 1) / 2) * PX, cz = g => (Math.floor(g / ACROSS) - (ROWS - 1) / 2) * PZ, tiles = [], row = r => cz(r * ACROSS);
  b.add('board', -49, 49, 0, y, -20.6, 20.6);
  /* the way through each group; at the end of a row half of the turn belongs to it, and at both ends of all it goes on to the edge */
  const ways = list(STAGES, g => {
    const x = cx(g), z = cz(g), s = odd(g) ? -1 : 1, i = g % ACROSS, p = [[x - s * PX / 2, z], [x + s * PX / 2, z]];
    if (!i) p.splice(0, 1, ...(g ? [[-s * edge, z - PZ / 2], [-s * edge, z]] : [[-48.6, z]]));
    if (i === ACROSS - 1) p.splice(-1, 1, ...(g < STAGES - 1 ? [[s * edge, z], [s * edge, z + PZ / 2]] : [[48.6, z]]));
    for (let k = 0; k < MOST; k++) tiles.push(b.add('wait', x, x + 0.01, 0.1, 0.2, z, z + 0.01));
    return wayOf(p.map(([u, v]) => [u, y + 1, v]));
  });
  for (let r = 0; r < ROWS; r++) { const z = row(r), e = r % 2 ? -edge : edge; b.add('copper', r ? -edge - 0.2 : -48.8, r < ROWS - 1 ? edge + 0.2 : 48.8, y, y + 0.16, z - 0.2, z + 0.2); if (r < ROWS - 1) b.add('copper', e - 0.2, e + 0.2, y, y + 0.16, z, z + PZ); }
  b.done();
  const run = createBalls(stage, group, SHOWN, 'moves'), lit = list(STAGES, () => 0), sizes = list(SHOWN, () => 0), mine = STAGES - 7, open = STAGES - 4, tile = [cx(open) + 0.93, cz(open) + 1.3], light = [0, 0, 0, 0, 0, 0];
  /* how the chips lie, also on their way from one number of them to another */
  let now = 0, from = null, to = null, turn = 1, gap = 1;
  const lay = n => list(MOST, k => [...(placesOf(n)[k] ?? [0, 3.4]), k < n ? 1 : 0]);
  const put = () => tiles.forEach((n, i) => { const g = Math.floor(i / MOST), k = i % MOST, [x, z, s] = from[k].map((v, j) => mix(v, to[k][j], smooth(0, 1, turn))), w = 0.86 * s, d = 0.75 * s; b.set(n, s < 0.02 ? null : [cx(g) + x - w, cx(g) + x + w, y, y + 0.95 * s + 0.02, cz(g) + z - d, cz(g) + z + d]); });
  return {
    update(t, { set: { chips = 300, answers = 1 } = {}, dt = 0, still }) {
      const each = Math.round(chips / STAGES), many = Math.min(answers, roomFor(chips)), soft = k => (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / k)), on = list(STAGES, () => 0);
      if (!now) { from = to = lay(now = each); put(); gap = STAGES / many; }
      if (each !== now && turn >= 1) { from = to; to = lay(now = each); turn = 0; }
      if (turn < 1) { turn = still ? 1 : Math.min(1, turn + Math.max(dt, 0.004) / 0.9); put(); }
      gap += (STAGES / many - gap) * soft(0.5);
      /* the answers follow one another, not quite evenly, so that never all groups change at once; past sixty some share a group */
      for (let k = 0; k < SHOWN; k++) {
        const s = sizes[k] += ((k < many ? 1 : 0) - sizes[k]) * soft(0.4);
        const at = (((t / STAY + 6.5 - k * gap - chance(k, 1) * Math.max(0, Math.min(0.9, gap - 1))) % STAGES) + STAGES) % STAGES, g = Math.floor(at), u = at - g, p = ways[g].at(u);
        run.put(k, ...p, s < 0.01 ? 0 : 0.72 * s * smooth(0, 0.4, at) * smooth(STAGES, STAGES - 0.4, at));
        if (!k) light.splice(0, 6, p[0] - 1.2, p[0] + 1.2, y, y + 2, p[2] - 1.2, p[2] + 1.2);
        on[g] = Math.max(on[g], s);
        if (u > 0.8) on[(g + 1) % STAGES] = Math.max(on[(g + 1) % STAGES], s * (u - 0.8) * 5);
      }
      run.send();
      const calm = 1 - 0.3 * smooth(20, 60, many);   // a whole field at work is not to glare
      on.forEach((v, g) => { lit[g] += (v * calm - lit[g]) * soft(0.28); for (let k = 0; k < MOST; k++) b.tint(tiles[g * MOST + k], 'wait', 'work', lit[g]); });
      b.send();
    },
    spots: [
      { id: 'chips', name: 'chips', boxes: list(ROWS, r => [-46.2, 46.2, y, y + 1.2, row(r) - 3.2, row(r) + 3.2]), at: [cx(20), y + 1, cz(20)] },
      { id: 'group', name: 'group', boxes: [[cx(mine) - 3.4, cx(mine) + 3.4, y, y + 1.2, cz(mine) - 3.2, cz(mine) + 3.2]], at: [cx(mine), y + 1, cz(mine) + 1], down: true },
      { id: 'answer', name: 'answer', boxes: [light], now: () => [light], at: [47, y + 1, cz(STAGES - 1)] },
      { id: 'chip', boxes: [[tile[0] - 0.9, tile[0] + 0.9, y, y + 1.2, tile[1] - 0.8, tile[1] + 0.8]], at: [tile[0], y + 1, tile[1]], door: true }
    ],
    door: { at: [tile[0], y + 0.9, tile[1]], wide: 3.2 }
  };
}

/* the strips of the chip, side by side: [whether it adds, where it begins, where it ends], from -1 at its left edge to 1 */
const STRIPS = [[1, -1, -0.81], [0, -0.79, -0.19], [1, -0.17, 0.17], [0, 0.19, 0.79], [1, 0.81, 1]];

/* Package: the chip alone. Of today's memory there are only the places, pale and empty. Numbers come from the chip before it at the
   left, and go on to the next one at the right */
function package_(stage, group, b) {
  const y = 1.2, w = 16.6, d = 15, lanes = [-7.1, 5.1, -6.1, 6.1, -5.1, 7.1], hands = [], sides = [-1, 1], top = y + 1.6;
  b.add('board', -46, 46, 0, y, -20, 20);
  b.add('dark', -w - 0.8, w + 0.8, y, top, -d - 0.8, d + 0.8);
  for (const [adds, a, c] of STRIPS) for (let k = 0; k < 10; k++) { const z = -d + k * 3, n = b.add(adds ? 'wait' : 'memory', a * w, c * w, top, top + (adds ? 0.7 : 0.4), z + 0.15, z + 2.85); if (adds) hands.push(n); }
  const places = sides.flatMap(s => [-1, 0, 1].map(k => [s * 33 - 7.6, s * 33 + 7.6, y, y + 0.14, k * 12.2 - 4.2, k * 12.2 + 4.2])), pale = places.map(p => b.add('board', ...p)), out = (s, by, q) => (s < 0 ? [-by, -w - 0.8, ...q] : [w + 0.8, by, ...q]);
  for (const s of sides) { for (const z of lanes) b.add('copper', ...out(s, 44, [y, y + 0.18, z - 0.16, z + 0.16])); for (const z of [-6.1, 6.1]) b.add('contact', s * 44.6 - 1.4, s * 44.6 + 1.4, y, y + 2, z - 2.4, z + 2.4); }
  b.done();
  pale.forEach(n => b.tint(n, 'board', 'memory', 0.3));
  const n = 24, run = createBalls(stage, group, n, 'moves');
  return {
    update(t) {
      for (let i = 0; i < n; i++) { const u = (t * 0.1 + chance(i, 1)) % 1, from = i % 2 ? w + 1.6 : -43; run.put(i, from + u * (41.4 - w), y + 0.75, lanes[(i >> 1) % 6], 0.42 * swell(u)); }
      run.send();
      hands.forEach((h, i) => b.tint(h, 'wait', 'work', works(i, t * 0.7, 0.5)));
      b.send();
    },
    spots: [
      { id: 'chip', name: 'chip', boxes: [[-w - 0.8, w + 0.8, y, top + 0.7, -d - 0.8, d + 0.8]], at: [0, top + 0.7, 11] },
      { id: 'empty', name: 'empty', boxes: places, at: [-33, y + 0.2, 12.2] },
      { id: 'links', name: 'links', boxes: sides.flatMap(s => [-6.1, 6.1].map(z => out(s, 46, [y, y + 1.4, z - 1.7, z + 1.7]))), at: [33, y + 0.6, 6.1], down: true },
      { id: 'die', boxes: [[-w, w, top, top + 0.7, -d, d]], at: [0, top + 0.7, 0], door: true }
    ],
    door: { at: [0, top + 0.6, 0], wide: 33.2 }
  };
}

/* Chip: strips from its back to its front, adders and memory by turns, and lanes that cross them all. A number runs its lane from edge
   to edge, and the adders of that lane work as it passes */
function chip(stage, group, b) {
  const y = 1.1, half = 46, LANES = 8, deep = 5, z0 = k => -20 + k * deep, hands = [], strips = [[], []];   // of memory, of adders
  b.add('silicon', -48.6, 48.6, 0, y, -20.8, 20.8);
  for (const [adds, a, c] of STRIPS) {
    const from = a * half, wide = (c - a) * half, n = adds ? Math.round(wide / 4.4) : 3, w = wide / n, high = y + (adds ? 2.3 : 1.1);
    strips[adds].push([from, from + wide, y, high, -20, 20]);
    for (let k = 0; k < LANES; k++) for (let i = 0; i < n; i++) { const x = from + i * w, id = b.add(adds ? 'wait' : 'memory', x + 0.2, x + w - 0.2, y, high, z0(k) + 0.1, z0(k) + 3.7); if (adds) hands.push({ id, k, x: x + w / 2, is: 0 }); }
  }
  for (let k = 0; k < LANES; k++) b.add('copper', -48.4, 48.4, y, y + 0.16, z0(k) + 4.2, z0(k) + 4.6);
  b.done();
  const EACH = 3, run = createBalls(stage, group, LANES * EACH, 'moves'), at = list(LANES * EACH, () => 0), mid = [-1.9, y + 2.3, z0(5) + deep / 2];
  return {
    update(t, { dt = 0, still }) {
      for (let i = 0; i < at.length; i++) { const k = i % LANES, u = (t * 0.055 + Math.floor(i / LANES) / EACH + chance(k, 3)) % 1; at[i] = mix(-48, 48, u); run.put(i, at[i], y + 0.85, z0(k) + 4.4, 0.6 * swell(u)); }
      run.send();
      for (const h of hands) { const on = Math.max(...list(EACH, e => smooth(5.5, 2.4, Math.abs(at[h.k + e * LANES] - h.x)))); h.is += (on - h.is) * (still ? 1 : 1 - Math.exp(-dt / 0.2)); b.tint(h.id, 'wait', 'work', h.is); }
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
function blocks(stage, group, b) {
  const y = 0.7, N = 8, LANES = 4, pitch = 10.8, cx = i => (i - (N - 1) / 2) * pitch, cz = k => -13.6 + k * 10, hands = [], cells = [], way = 2.35, mine = 3, z = cz(3);
  b.add('board', -48.6, 48.6, 0, y, -20.6, 20.6);
  for (let k = 0; k < LANES; k++) {
    b.add('copper', -48.4, 48.4, y, y + 0.2, cz(k) + way - 0.3, cz(k) + way + 0.3);
    for (let i = 0; i < N; i++) { const x = cx(i); cells.push(b.add('memory', x - 2.6, x + 2.6, y, y + 3.4, cz(k) - 4.6, cz(k) - 2.5)); hands.push(b.add('wait', x - 3.7, x + 3.7, y, y + 2.1, cz(k) - 2.4, cz(k) + 1.2)); }
  }
  b.done();
  /* a step: it stands at an adder, and then goes to the next. Between two numbers of a lane lie three steps */
  const STEP = 1.7, GO = 0.42, APART = 3, EACH = 4, run = createBalls(stage, group, LANES * EACH, 'moves'), is = hands.map(() => 0);
  const lanes = (x0, x1, high, z0, z1) => list(LANES, k => [x0, x1, y, y + high, cz(k) + z0, cz(k) + z1]);
  return {
    update(t, { dt = 0, still }) {
      const on = hands.map(() => 0), soft = still ? 1 : 1 - Math.exp(-dt / 0.22);
      for (let k = 0; k < LANES; k++) for (let e = 0; e < EACH; e++) {
        const s = (t / STEP + 1.35 * k + e * APART) % (EACH * APART), i = Math.floor(s) - 1, at = i - 1 + smooth(0, GO, s % 1);   // which adder it stands at, and where it is on its way there
        run.put(k * EACH + e, Math.max(-48, Math.min(48, cx(at))), y + 1.1, cz(k) + way, (0.62 + 0.075 * Math.max(0, at)) * smooth(-0.95, -0.5, at) * smooth(N, N - 0.6, at));
        if (i >= 0 && i < N && s % 1 > GO * 0.7) on[k * N + i] = 1;
      }
      run.send();
      hands.forEach((h, i) => { is[i] += (on[i] - is[i]) * soft; b.tint(h, 'wait', 'work', is[i]); b.tint(cells[i], 'memory', 'moves', 0.3 * is[i]); });
      b.send();
    },
    spots: [
      { id: 'learned', name: 'learned', boxes: lanes(cx(0) - 2.6, cx(7) + 2.6, 3.4, -4.6, -2.5), at: [cx(1), y + 3.4, cz(1) - 3.5] },
      { id: 'adder', name: 'adder', boxes: lanes(cx(0) - 3.7, cx(7) + 3.7, 2.1, -2.4, 1.2), at: [cx(5), y + 2.1, cz(1) - 0.6] },
      { id: 'passes', name: 'passes', boxes: lanes(-44, 42, 2, way - 1, way + 1), at: [cx(1), y + 0.8, z + way], down: true },
      { id: 'out', name: 'out', boxes: lanes(42, 48.6, 2.2, way - 1.2, way + 1.2), at: [45.6, y + 1, cz(2) + way] },
      { id: 'gate', boxes: [[cx(mine) - 2.6, cx(mine) + 2.6, y, y + 2.1, z - 2.4, z + 1.2]], at: [cx(mine), y + 2.1, z - 0.6], door: true }
    ],
    door: { at: [cx(mine), y + 2.1, z - 0.6], wide: 5.4 }
  };
}

export default { machine, package: package_, chip, blocks };
