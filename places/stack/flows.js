/* The plates of the machine where numbers flow: its chips in a long row, one of them alone on its board, that chip from above, and a
   few of its adders. What the mind has learned lies beside the adders and stays there; only the answers move. As in
   places/stack/upper.js: { update(t, state), spots, door }. How many answers find room in so many chips: engines/flows.js. */

import { chance, mix, smooth, wayOf, createBalls, works } from './parts.js';
import { STRIPS, chip, blocks, createWords } from '../plates/flows-chip.js';
import { STAGES, roomFor } from '../../engines/flows.js';

const swell = u => smooth(0, 0.05, u) * smooth(1, 0.95, u), list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Machine: every chip of it. A group of them holds one layer of the mind, and one way winds through all the groups. A word of an
   answer is a light on that way: the group it is in works, and all the others wait. Answers that find no room stand in line at the edge,
   before the first group */
const ACROSS = 12, ROWS = 5, PX = 7.7, PZ = 8, MOST = 16, SHOWN = 95, STAY = 1.15;   // STAY: s in a group
/* where the chips of a group lie, by how many there are: rows at both sides of the way, [how many, how far from it] */
const LIE = { 5: [[3, -1], [2, 1]], 6: [[3, -1], [3, 1]], 8: [[4, -1], [4, 1]], 12: [[2, -2], [4, -1], [4, 1], [2, 2]], 16: [[4, -2], [4, -1], [4, 1], [4, 2]] };
const placesOf = n => LIE[n].flatMap(([many, r]) => list(many, i => [(i - (many - 1) / 2) * 1.86, Math.sign(r) * (1.65 * Math.abs(r) - 0.35)]));
function machine(stage, group, b) {
  const y = 0.8, edge = 47.6, odd = g => Math.floor(g / ACROSS) % 2, cx = g => ((odd(g) ? ACROSS - 1 - g % ACROSS : g % ACROSS) - (ACROSS - 1) / 2) * PX, cz = g => (Math.floor(g / ACROSS) - (ROWS - 1) / 2) * PZ, tiles = [], row = r => cz(r * ACROSS), field = (g, y0, y1) => [cx(g) - 3.4, cx(g) + 3.4, y0, y1, cz(g) - 3.2, cz(g) + 3.2];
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
  const run = createBalls(stage, group, SHOWN, 'moves'), lit = list(STAGES, () => 0), sizes = list(SHOWN, () => 0), line = createBalls(stage, group, SHOWN, 'moves'), stood = list(SHOWN, () => 0), mine = STAGES - 7, open = STAGES - 4, tile = [cx(open) + 0.93, cz(open) + 1.3], light = [0, 0, 0, 0, 0, 0], word = [0, 0, 0];   // the first word: the group it is in, and where it is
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
        if (!k) { light.splice(0, 6, cx(g) - PX / 2, cx(g) + PX / 2, y, y + 2, cz(g) - 3.7, cz(g) + 3.7); word.splice(0, 3, ...p); }
        on[g] = Math.max(on[g], s);
        if (u > 0.8) on[(g + 1) % STAGES] = Math.max(on[(g + 1) % STAGES], s * (u - 0.8) * 5);
      }
      for (let k = 0; k < SHOWN; k++) { stood[k] += ((k < answers - many ? 1 : 0) - stood[k]) * soft(0.4); line.put(k, -47.6 + k * 1.05, y + 0.5, -19.3, stood[k] < 0.01 ? 0 : 0.46 * stood[k]); }
      run.send(); line.send();
      const calm = 1 - 0.3 * smooth(20, 60, many);   // a whole field at work is not to glare
      on.forEach((v, g) => { lit[g] += (v * calm - lit[g]) * soft(0.28); for (let k = 0; k < MOST; k++) b.tint(tiles[g * MOST + k], 'wait', 'work', lit[g]); });
      b.send();
    },
    holds: () => ({ layers: true, places: ways.map((_, g) => ({ over: field(g, 6, 6.4), in: field(g, 0.3, 0.7) })) }),   // a layer each, from the Mind (places/lands/)
    spots: [
      { id: 'chips', name: 'chips', boxes: list(ROWS, r => [-46.2, 46.2, y, y + 1.2, row(r) - 3.2, row(r) + 3.2]), at: [cx(20), y + 1, cz(20)] },
      { id: 'group', name: 'group', boxes: [field(mine, y, y + 1.2)], at: [cx(mine), y + 1, cz(mine) + 1], down: true },
      { id: 'answer', name: 'answer', boxes: [light], now: () => [light], at: word },
      { id: 'chip', boxes: [[tile[0] - 0.9, tile[0] + 0.9, y, y + 1.2, tile[1] - 0.8, tile[1] + 0.8]], at: [tile[0], y + 1, tile[1]], door: true }
    ],
    door: { at: [tile[0], y + 0.9, tile[1]], wide: 3.2 }
  };
}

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
  pale.forEach(n => b.tint(n, 'board', 'wait', 0.4));
  /* a word comes in at the left, for a while the chip has something to do, and it goes on at the right */
  const n = 24, run = createBalls(stage, group, n, 'moves'), words = createWords({ lanes: 6, each: 4, apart: 0.7, all: 2.6, late: k => 0.6 * chance(k, 1), pause: 5, best: 1.4 });
  let busy = 1;
  return {
    update(t, { set, dt = 0, still, real }) {
      words.tick(t, 0.2, { ...set, real, still });
      words.at.forEach((s, i) => { const u = s === null ? 0 : s < 1 ? s : s > 1.6 ? s - 1.6 : 0; run.put(i, (s > 1 ? w + 1.6 : -43) + u * (41.4 - w), y + 0.75, lanes[i % 6], 0.42 * swell(u) * words.seen[i]); });
      run.send();
      busy += ((words.on(0.95, 1.65) ? 1 : 0) - busy) * (still ? 1 : 1 - Math.exp(-dt / 0.5));
      hands.forEach((h, i) => b.tint(h, 'wait', 'work', works(i, t * 0.7, 0.5) * busy));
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

export default { machine, package: package_, chip, blocks };
