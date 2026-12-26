/* One piece of memory that adds, and where its adders are made: between the banks of the memory, or on a chip of their own
   beneath it. The visitor draws them from the one to the other; what follows is worked out by engines/made.js. Kept exact: sixteen
   banks to a piece, how much of its room each part takes, how many ways go down (one is drawn for 64), and how many such pairs lie on
   each other: the uppermost is opened. How thick it all is, and how far apart it stands to be seen, is drawn. */

import { createBuilder, mix, smooth, chance } from '../stack/parts.js';
import { stepsOf } from './way.js';
import { making } from '../../engines/data/making.js';
import { controls, START } from '../../engines/made.js';
import { HIGHEST } from '../../engines/warm.js';

/* beneath, two lines work at once and their wafers are joined; in the memory there is nothing to join */
export const WAY = stepsOf([['lines', 1.8], ['meet', 1.2], ['join', 0.9], ['cut', 1.1], ['works', 2]]), ALONE = stepsOf([['lines', 1.8], ['cut', 1.1], ['works', 2]]);
const COLS = 4, ROWS = 4, X = 48, Z = 31, CELL = [2 * X / COLS, 2 * Z / ROWS], THICK = 3, TALL = 5, LOW = 2.2, LIFT = 36, DRAWN = 64, PAIR = 2.6, POSTS = 16, NX = 7, NZ = 4;
const ROOM = making('adders-in-memory', 'room') / 100, NEAR = [-1, 0, 1].flatMap(i => [-1, 0, 1].map(k => [i, k])).filter(([i, k]) => i || k);
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

export function createAdds(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), b = createBuilder(stage, kit, group, { control: '#8b93a3', pale: '#cfcabd', paleTop: '#dccfa6' }), put = (tone, n) => Array.from({ length: n }, () => b.add(tone)), N = COLS * ROWS;
  scene.add(group);
  const body = b.add('silicon'), floor = b.add('silicon'), banks = put('memory', N), feet = put('control', N), adders = put('work', N * NX * NZ), posts = put('copper', N * POSTS), beads = put('moves', N * POSTS), around = NEAR.map(() => [b.add('pale'), b.add('paleTop'), b.add('pale')]), pairs = Array.from({ length: HIGHEST - 1 }, () => [b.add('memory'), b.add('silicon')]);
  b.done();
  group.visible = false;
  /* what the visitor sets, and what is seen of it, a little later */
  const set = { ...START }, seen = { under: 0, fine: 0, ways: START.ways, high: START.high, held: null };
  let clock = 0, things = [];
  const mid = n => [(n % COLS - (COLS - 1) / 2) * CELL[0], (Math.floor(n / COLS) - (ROWS - 1) / 2) * CELL[1]];
  return {
    group, set, get way() { return set.where ? WAY : ALONE; }, round: () => 0,
    under: () => seen.under, hold(v) { seen.held = v === null ? null : Math.max(0, Math.min(1, v)); }, lift: LIFT,
    things: () => things,
    /* flow: how often each way or each bank is used, 0 to 1 */
    update({ i, p }, { dt = 0, still = false, flow = 0.5 } = {}) {
      const soft = still ? 1 : 1 - Math.exp(-dt / 0.26), id = (set.where ? WAY : ALONE).ids[i];
      clock += still ? 0 : dt;
      seen.under += ((seen.held ?? (set.where ? 1 : 0)) - seen.under) * (seen.held === null ? soft : 1);
      if (Math.abs(seen.under - (set.where ? 1 : 0)) < 0.001 && seen.held === null) seen.under = set.where ? 1 : 0;
      seen.fine += ((set.where === 2 ? 1 : 0) - seen.fine) * soft; seen.ways += (set.ways - seen.ways) * soft; seen.high += (set.high - seen.high) * soft;
      const u = seen.under, at = k => (id === k ? p : 0), done = id === 'works' ? smooth(0, 0.6, p) : 0, e = v => smooth(0, 1, v);
      /* how far each has grown in its line, and how high the memory stands over the other chip */
      const grown = id === 'lines' ? 0.02 + 0.98 * p : 1, high = u * ({ lines: LIFT, meet: mix(LIFT, 4, e(p)), join: mix(4, 0, e(p)), cut: 0, works: mix(0, LIFT, done) }[id]), y0 = LOW + high, wide = id === 'works' ? 0 : id === 'cut' ? 1 - e(Math.min(1, p * 1.9)) : 1;   // the others go first, then the view comes closer
      const cover = smooth(0.15, 0.85, u), share = controls(seen.ways), shown = Math.max(2, Math.round(seen.ways / DRAWN));
      b.set(body, [-X, X, y0, y0 + THICK, -Z, Z]);
      b.set(floor, cover > 0.01 ? [-X * cover, X * cover, 0, LOW * 0.8, -Z * cover, Z * cover] : null);
      const all = { memory: [[-X, X, y0, y0 + THICK, -Z, Z]], adders: [], doors: [], ways: [], silicon: cover > 0.5 ? [[-X, X, 0, LOW * 0.8, -Z, Z]] : [] };
      const w = CELL[0] - 1.6, d = CELL[1] - 1.4, top = y0 + THICK, tops = top + TALL * grown, deck = LOW * 0.8;
      for (let n = 0; n < N; n++) {
        const [cx, cz] = mid(n), x0 = cx - w / 2, z0 = cz - d / 2, strip = d * ROOM, bank = [x0, x0 + w, top, tops, z0, z0 + d - (strip + 0.5) * (1 - e(u))];
        b.set(banks[n], bank); all.memory.push(bank);
        /* beneath: the controls at the back of the cell, the adders in what is left */
        const foot = d * share, foots = [x0, x0 + w, deck, deck + 1.5 * grown * cover, z0, z0 + foot], room = [z0 + foot + 0.5, z0 + d];
        b.set(feet[n], cover > 0.05 ? foots : null); if (cover > 0.5) all.doors.push(foots);
        for (let k = 0; k < NX * NZ; k++) {
          const a = k % NX, c = Math.floor(k / NX), gx = mix(0, 0.7, seen.fine * u), gz = mix(0, 0.5, u), cw = w / NX, inDeep = strip / NZ, outDeep = (room[1] - room[0]) / NZ;
          const inside = [x0 + a * cw, x0 + (a + 1) * cw, top, top + (TALL * 0.72) * grown, z0 + d - strip + c * inDeep, z0 + d - strip + (c + 1) * inDeep];
          const out = [x0 + a * cw + gx, x0 + (a + 1) * cw - gx, deck, deck + mix(1.6, 1.6 + 1.8 * chance(n * 31 + k, 3), seen.fine) * grown, room[0] + c * outDeep + gz, room[0] + (c + 1) * outDeep - gz];
          const q = lerp(inside, out, e(u)); b.set(adders[n * NX * NZ + k], q);
          b.tint(adders[n * NX * NZ + k], 'work', 'silicon', 0.34 * (0.5 + 0.5 * Math.sin(clock * 2.2 * (0.4 + flow) + n * 1.3 + k * 0.7)) * done);
        }
        all.adders.push(lerp([x0, x0 + w, top, top + TALL * 0.72 * grown, z0 + d - strip, z0 + d], [x0, x0 + w, deck, deck + mix(1.6, 3.4, seen.fine) * grown, room[0], room[1]], e(u)));
        /* the ways down, and on each a number falling */
        const joined = id === 'works' ? 1 : id === 'join' ? p : id === 'meet' ? 0.35 : id === 'cut' ? 1 : 0;
        for (let k = 0; k < POSTS; k++) {
          const j = n * POSTS + k, on = k < shown && u > 0.9 && joined > 0, px = x0 + (k % 8 + 0.5) * w / 8, pz = z0 + (Math.floor(k / 8) + 0.5) * Math.max(1.2, foot) / 2, y1 = y0, post = [px - 0.17, px + 0.17, deck + 1.5, Math.max(deck + 1.6, joined < 1 ? deck + 1.5 + 0.6 * joined : y1), pz - 0.17, pz + 0.17];
          b.set(posts[j], on ? post : null); if (on) all.ways.push(post);
          const t = (clock * (0.22 + 0.5 * flow) + chance(j, 7)) % 1, y = mix(y0, deck + 1.5, t);
          if (u > 0.9) b.set(beads[j], on && done > 0.7 ? [px - 0.55, px + 0.55, y - 0.55, y + 0.55, pz - 0.55, pz + 0.55] : null);
          else { const z = mix(z0 + 1, z0 + d - strip, t); b.set(beads[j], u < 0.05 && done > 0.7 && k < 8 ? [px - 0.5, px + 0.5, tops, tops + 0.6, z - 0.5, z + 0.5] : null); }
        }
      }
      /* the wafer round it, until it is cut */
      NEAR.forEach(([i, k], n) => {
        const away = 1 + 0.12 * (1 - wide), cx = i * (2 * X + 2.4) * away, cz = k * (2 * Z + 2.4) * away, s = wide > 0.02 ? Math.min(1, wide * 1.25) : 0, [low, up_, base] = around[n];
        const at = (h0, h1) => (s ? [cx - X * s, cx + X * s, h0, h1, cz - Z * s, cz + Z * s] : null);
        b.set(low, at(y0, y0 + THICK)); b.set(up_, at(top, tops)); b.set(base, cover > 0.5 ? at(0, LOW) : null);
      });
      /* the rest of the pile, under the pair that is opened */
      const under = done * smooth(0.6, 1, u);
      pairs.forEach(([memory, chip], k) => { const s = Math.min(1, Math.max(0, seen.high - 1 - k)) * under, y = -PAIR * (k + 1) + 0.5; b.set(memory, s > 0.01 ? [-X * s, X * s, y + 0.8, y + PAIR - 0.6, -Z * s, Z * s] : null); b.set(chip, s > 0.01 ? [-X * s, X * s, y, y + 0.7, -Z * s, Z * s] : null); });
      const deeper = PAIR * (seen.high - 1) * under;
      b.send();
      things = [{ id: 'memory', boxes: all.memory, entire: true }, { id: 'adders', boxes: all.adders, entire: true }, ...(all.doors.length ? [{ id: 'doors', boxes: all.doors, entire: true }] : []), ...(all.ways.length ? [{ id: 'ways', boxes: all.ways, soft: 1 }] : []), ...(all.silicon.length ? [{ id: 'silicon', boxes: all.silicon, soft: 1, entire: true }] : [])];
      const far = id === 'works' ? 0 : id === 'cut' ? 1 - smooth(0.45, 1, p) : 1;
      return { high: mix(LIFT + 12, LIFT + 30, far) + deeper, broad: mix(2 * X + 34, 6 * X + 70, far), mid: LIFT / 2 + 2 - deeper / 2, deep: mix(2 * Z, 6 * Z, far), tilt: 0.5, turn: 0.34 };
    }
  };
}
