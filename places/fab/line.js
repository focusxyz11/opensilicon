/* The line as it stands on the ground: the house that makes the masks, the line where wafers go round and round between five
   kinds of machine, and the house that packs and tests. Everything seen comes from the engine (engines/lap.js): how many boxes
   wait before each machine, how full a box is, how far the houses lie, and where the one wafer is that is followed. How large
   things are, and that a round is shown for many, is drawn. */

import { lookOf, OWN } from './look.js';
import { TONES } from '../stack/parts.js';
import { lapOf, BOX, TODAY, LAYERS } from '../../engines/lap.js';
import { INK } from '../../kit/styles.js';

const FAB = [36, 25], HOUSE = [12, 17], GAP = 3, AWAY = 25, RING = [25, 16], KINDS = 5, MOST = 60, ROUNDS = 4;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const houseAt = far => FAB[0] + HOUSE[0] + mix(0, AWAY, far) + (far > 0 ? GAP * Math.min(1, far * 8) : 0), farOf = x => Math.max(0, Math.min(1, (x - FAB[0] - HOUSE[0] - GAP) / AWAY));
const angle = k => (k / KINDS) * Math.PI * 2 - Math.PI / 2, on = a => [Math.cos(a) * RING[0], Math.sin(a) * RING[1]];
/* before a machine: the places where boxes wait, the nearest first, a few beside each other and then one on another */
const SPOTS = 10, queueSpot = (k, n) => { const col = Math.floor((n % SPOTS) / 2), row = n % 2, a = angle(k) - 0.36 - col * 0.145, [x, z] = on(a), out = row ? 1.115 : 0.965; return [x * out, z * out, Math.floor(n / SPOTS)]; };

export function createLine(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), C = c => new THREE.Color(c);
  scene.add(group);
  const N = KINDS * MOST, waits = kit.mesh(group, N, lookOf(kit, 'glass')), solid = kit.mesh(group, 90, lookOf(kit, 'glass')), tone = new THREE.Color();
  const PAPER = C('#fbf9f4'), GREY = C(TONES.wait), DARK = C(TONES.dark), BLUE = C(TONES.work), ROAD = C('#d9d4c7'), WARM = C(TONES.moves), CREAM = C(TONES.memory), ROOF = C(INK), PLATE = C(OWN.mask);
  for (let n = 0; n < N; n++) waits.setColorAt(n, GREY);
  let k = 0;
  const put = (c, ...b) => { solid.setColorAt(k, c); kit.set(solid, k++, b[1] > b[0] ? b : null); };
  const ref = lapOf(TODAY).waiting;
  group.visible = false;
  let clock = 0;
  const foot = far => mix(FAB[1] + 4, HOUSE[1] + 3, smooth(0, 0.12, far));   // a name stands before its house, or before the ground they share
  const heldAt = {};

  /* where the followed wafer is, d days into its lap: what it is in, and its place */
  function follow(l, d, xM, xP) {
    const { masks, line, pack } = l.parts, half = r => r / 2;
    let t = d % l.days;
    if (t < masks.days) { const inside_ = masks.days - half(masks.road); if (t < half(masks.road)) return { x: mix(xP, xM, 0) - (xP - xM) * smooth(0, 1, t / half(masks.road)), z: -FAB[1] - 8, layer: 7, mask: true }; if (t < inside_) return { x: xM, z: 0, layer: 7, mask: true }; const u = (t - inside_) / half(masks.road); return { x: mix(xM + HOUSE[0], -FAB[0] + 3, u), z: 6, layer: 7, mask: true }; }
    t -= masks.days;
    if (t < line.days) { const u = t / line.days, turns = u * ROUNDS * KINDS, i = Math.floor(turns), f = turns - i, a0 = angle(i % KINDS) + 0.02, a = a0 + smooth(0.12, 0.62, f) * (Math.PI * 2 / KINDS - 0.02), [x, z] = on(a); return { x, z, layer: 7 - 4 * u, round: 1 + Math.floor(u * LAYERS), machine: f > 0.62 || f < 0.12 ? (i + (f > 0.62 ? 1 : 0)) % KINDS : null }; }
    t -= line.days;
    const u = t / pack.days, r = half(pack.road) / pack.days;
    return { x: u < r ? mix(FAB[0] - 3, xP - HOUSE[0], u / r) : xP, z: u < r ? 6 : 0, layer: u < 0.5 ? 2 : 1, packed: true };
  }

  return {
    group, follow,
    update(state, { dt = 0, still = false, day = 0 } = {}) {
      clock += still ? 0 : dt;
      const l = lapOf(state), xM = -houseAt(state.masks), xP = houseAt(state.pack), tall = 0.4 + 2.1 * state.together / BOX, step = tall + 0.22;
      k = 0;
      /* one roof: what stands beside the line stands on the same dark ground */
      const x0 = state.masks > 0 ? -FAB[0] : xM - HOUSE[0], x1 = state.pack > 0 ? FAB[0] : xP + HOUSE[0];
      put(ROOF, x0 - 1.6, x1 + 1.6, -3.2, -1.6, -FAB[1] - 1.6, FAB[1] + 1.6);
      put(PAPER, -FAB[0], FAB[0], -1.6, 0, -FAB[1], FAB[1]);
      for (const x of [xM, xP]) put(PAPER, x - HOUSE[0], x + HOUSE[0], -1.6, 0, -HOUSE[1], HOUSE[1]);
      /* the roads: out in front, and behind them the way back for what was learned */
      put(ROAD, xM + HOUSE[0], -FAB[0], -1.5, -0.9, 4, 8); put(ROAD, FAB[0], xP - HOUSE[0], -1.5, -0.9, 4, 8);
      const back = -FAB[1] - 8;
      put(ROAD, xM - 0.7, xP + 0.7, -1.5, -0.9, back - 0.7, back + 0.7); put(ROAD, xM - 0.7, xM + 0.7, -1.5, -0.9, back, -HOUSE[1]); put(ROAD, xP - 0.7, xP + 0.7, -1.5, -0.9, back, -HOUSE[1]);
      const me = follow(l, day, xM, xP);
      /* five kinds of machine: blue while they work, and they rest as often as the line is not full */
      for (let m = 0; m < KINDS; m++) {
        const [x, z] = on(angle(m)), busy = me.machine === m || ((clock / 1.7 + m * 0.37) % 1) < state.full;
        put(DARK, x - 4, x + 4, 0, 4.6, z - 3.4, z + 3.4); put(DARK, x - 1.4, x + 1.4, 4.6, 7.4, z - 2.4, z + 2.4); put(busy ? BLUE : GREY, x - 3.2, x + 3.2, 4.6, 5.1, z + 0.6, z + 2.9);
      }
      /* the houses: masks on their shelves; packages and what tries them */
      for (let n = 0; n < 6; n++) { const x = xM - 7 + (n % 3) * 7, z = n < 3 ? -9 : -1.5; put(PLATE, x - 2.4, x + 2.4, 0, 0.6, z - 2.4, z + 2.4); put(CREAM, x - 1, x + 1, 0.6, 0.7, z - 1, z + 1); }
      put(DARK, xM - 8, xM + 8, 0, 6, 8.5, 14.5); put(BLUE, xM - 6.5, xM - 2, 6, 6.4, 9.5, 13.5);
      for (let n = 0; n < 6; n++) { const x = xP - 7 + (n % 3) * 7, z = n < 3 ? -9 : -1.5; put(GREY, x - 2.6, x + 2.6, 0, 0.6, z - 2.2, z + 2.2); put(DARK, x - 1, x + 1, 0.6, 1.2, z - 1.3, z + 1.3); for (const s of [-1, 1]) put(CREAM, x + s * 1.9 - 0.6, x + s * 1.9 + 0.6, 0.6, 1.4, z - 1.6, z + 1.6); }
      put(DARK, xP - 8, xP + 8, 0, 4.4, 8.5, 14.5); put(BLUE, xP - 1, xP + 6.5, 4.4, 4.8, 9.5, 13.5);
      /* the followed one: a mask, then a wafer in its box, then a package */
      { const s = me.mask ? 2.4 : me.packed ? 2.2 : 1.9, h = me.mask ? 0.8 : me.packed ? 1.2 : Math.max(0.9, tall), y = me.machine !== null && me.machine !== undefined ? 7.6 : me.z < -FAB[1] ? -0.9 : me.z === 0 ? 1.6 : 0.2; heldAt.y = heldAt.y === undefined || still ? y : heldAt.y + (y - heldAt.y) * (1 - Math.exp(-dt / 0.12)); put(WARM, me.x - s, me.x + s, heldAt.y, heldAt.y + h, me.z - s, me.z + s); }
      while (k < 90) put(PAPER, 1, 0);
      kit.sent(solid); solid.instanceColor.needsUpdate = true;
      /* what waits before each machine: as many wafers as the law of queues says, in boxes as full as they are filled */
      const many = 9 * (l.waiting / ref) * (BOX / state.together);
      for (let m = 0; m < KINDS; m++) for (let n = 0; n < MOST; n++) {
        const s = smooth(0, 1, Math.min(1, many - n)), [x, z, up] = queueSpot(m, n);
        kit.set(waits, m * MOST + n, s > 0.02 ? [x - 1.45 * s, x + 1.45 * s, up * step, up * step + tall * s, z - 1.45 * s, z + 1.45 * s] : null);
      }
      kit.sent(waits); waits.instanceColor.needsUpdate = true;
      for (const m of [solid.material, waits.material]) { m.color.set('#ffffff'); m.userData.side.set('#e6e3da'); m.opacity = 1; }
      return { high: 34, broad: 2 * (houseAt(1) + HOUSE[0]) + 6, mid: 2, deep: 74, tilt: 0.74, turn: 0.0, at: { masks: [xM, 0, foot(state.masks)], line: [0, 0, FAB[1] + 4], pack: [xP, 0, foot(state.pack)], back: [0, 0, back - 9] }, me };
    }
  };
}
