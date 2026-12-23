/* The floors of a chip, pulled apart, in the order the visitor has put them. Each is built up from the ground in turn, and the
   heat it takes goes down through all that lies under it; what cannot stand it is spoiled (engines/pile.js judges, this only
   draws). The first two are the lab's own switches and wires, cut from the finished spot (grow.js). */

import { build, HALF, BACK, UNDER, less } from './grow.js';
import { lookOf, dress } from './look.js';
import { STEPS } from '../../engines/steps.js';
import { FLOORS, judgeOrder } from '../../engines/pile.js';
import { SIZE } from '../switch/size.js';
import { hash } from '../chip/blocks.js';
import { meets } from '../../kit/touch.js';

const TOP = SIZE.rise + SIZE.contact, AREA = [-HALF, HALF, BACK, 0], APART = 26, FLAT = 0.56;   // drawn: how far the floors stand apart, and how flat each is pressed then, as every plate in the lab is
const done = build(STEPS.length - 1, 1).boxes;
const part = (keep, down) => Object.fromEntries(Object.entries(done).map(([m, list]) => [m, list.filter(b => keep(b)).map(b => [b[0], b[1], b[2] - down, b[3] - down, b[4], b[5]])]).filter(([, l]) => l.length));
const put = (r, y0, y1) => [r[0], r[1], y0, y1, r[2], r[3]];
const grid = (xs, zs, w, d) => xs.flatMap(x => zs.map(z => [Math.max(-HALF, x - w / 2), Math.min(HALF, x + w / 2), Math.max(BACK, z - d / 2), Math.min(0, z + d / 2)])).filter(r => r[1] > r[0] && r[3] > r[2]);
const steps = (from, to, by) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);

/* the floors that are drawn only here, not to scale: pits full of charge in the ground's own crystal; a film that remembers
   where two wires cross; and larger switches, tubes under a wide gate */
const PIT = grid(steps(-88, 88, 44), steps(-180, 0, 45), 20, 20), LOW = grid([0], steps(-185, -10, 35), 2 * HALF, 13), HIGH = grid(steps(-93, 93, 31), [BACK / 2], 13, -BACK), CELL = steps(-93, 93, 31).flatMap(x => steps(-185, -10, 35).map(z => [x - 6.5, x + 6.5, z - 6.5, z + 6.5]));
const SHAPES = {
  switches: { tall: TOP - UNDER, parts: part(b => b[3] <= TOP + 0.1, UNDER) },
  wires: { tall: Math.max(...done.copper.map(b => b[3])) - TOP, parts: part(b => b[2] >= TOP - 0.1, TOP) },
  pits: { tall: 104, parts: { silicon: [...less(AREA, PIT).map(r => put(r, 16, 104)), put(AREA, 0, 16)], memory: PIT.map(r => put(r, 16, 104)) } },
  film: { tall: 52, parts: { glass: [put(AREA, 0, 8), ...less(AREA, LOW).map(r => put(r, 8, 20)), ...less(AREA, CELL).map(r => put(r, 20, 32)), ...less(AREA, HIGH).map(r => put(r, 32, 44)), put(AREA, 44, 52)], copper: [...LOW.map(r => put(r, 8, 20)), ...HIGH.map(r => put(r, 32, 44))], memory: CELL.map(r => put(r, 20, 32)) } },
  cold: { tall: 58, parts: { glass: [put(AREA, 0, 14)], tube: steps(-190, -10, 12).map(z => [-HALF, HALF, 14, 19, z - 2, z + 2]), gate: [-55, 55].map(x => [x - 21, x + 21, 14, 44, BACK, 0]).flatMap(b => [[b[0], b[1], 19, 44, b[4], b[5]]]), contact: [-110, 0, 110].map(x => [Math.max(-HALF, x - 20), Math.min(HALF, x + 20), 19, 58, BACK, 0]) } }
};
export const tallOf = kind => SHAPES[kind].tall;
/* where each floor of an order stands, from the ground up, and how tall it all is */
export const flatAt = apart => 1 - (1 - FLAT) * apart;
export function heights(order, apart = 1) { let y = 0; const at = order.map(k => { const a = y; y += tallOf(k) * flatAt(apart) + APART * apart; return a; }); return { at, tall: Math.max(0, y - APART * apart) }; }

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createPile(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), spare = {};
  scene.add(group);
  group.visible = false;

  /* the ground, for as long as nothing stands on it */
  const groundLook = lookOf(kit, 'silicon'), ground = kit.mesh(group, 1, groundLook);
  kit.set(ground, 0, [-HALF, HALF, -16, 0, BACK, 0]);
  kit.sent(ground);

  function make(kind) {
    const f = spare[kind]?.pop() ?? (() => {
      const g = new THREE.Group(), looks = [], meshes = [];
      for (const [m, list] of Object.entries(SHAPES[kind].parts)) {
        const look = lookOf(kit, m), mesh = kit.mesh(g, list.length, look);
        looks.push(look); meshes.push({ mesh, list, m });
        if (m === 'glass') mesh.renderOrder = 3;
      }
      return { kind, g, looks, meshes };
    })();
    Object.assign(f, { y: null, rise: 0, ruin: 0, heat: 0, key: '', held: null, aside: 0, away: false });
    group.add(f.g);
    return f;
  }
  const drop = f => { group.remove(f.g); (spare[f.kind] ??= []).push(f); };

  /* what heat did: edges run, and everything settles */
  function shape(f) {
    const key = `${f.rise.toFixed(3)}|${f.ruin.toFixed(3)}`;
    if (key === f.key) return;
    f.key = key;
    const tall = SHAPES[f.kind].tall * f.rise, r = f.ruin;
    for (const { mesh, list, m } of f.meshes) {
      list.forEach((b, i) => {
        if (b[2] >= tall) { kit.set(mesh, i, null); return; }
        const soft = m === 'glass' || m === 'silicon' ? 0 : r, h = hash(i, b[0], b[4]), g = hash(i, b[1], b[5]), w = soft * (3 + 9 * h), sink = soft * (3 + 12 * g) * Math.min(1, b[2] / 30);
        kit.set(mesh, i, [Math.max(-HALF - 3, b[0] - w), Math.min(HALF + 3, b[1] + w), Math.max(0, b[2] - sink), Math.max(0.5, Math.min(b[3], tall) - sink * 1.4), Math.max(BACK, b[4] - w), Math.min(3 * soft, b[5] + w * 0.5)]);
      });
      kit.sent(mesh);
    }
  }

  let floors = [];
  return {
    group,
    floors: () => floors,
    make,
    /* the order as things: floors that stay are the same ones */
    set(list) { for (const f of floors) if (!list.includes(f)) drop(f); for (const f of list) if (!floors.includes(f) && f.g.parent !== group) group.add(f.g); floors = list; },
    /* making: how many floors have been made, 0 to all of them; apart: 0 shut, 1 pulled apart */
    /* calm: while one is in the hand, nothing is judged. A floor that is away from the pile is not part of it */
    tick(dt, { making, apart, still, calm = false }) {
      if (!group.visible) return;
      const inside = floors.filter(f => !f.away), order = inside.map(f => f.kind), { at } = heights(order, apart), { by } = judgeOrder(order), n = Math.min(inside.length - 1, Math.floor(making)), q = making - n;
      const glow = n >= 0 && q > 0.42 && q < 1 ? Math.sin(Math.PI * (q - 0.42) / 0.58) : 0, soft = still ? 1 : 1 - Math.exp(-dt / 0.16);
      ground.visible = !inside.length;
      dress(groundLook, THREE);
      floors.forEach(f => {
        const i = inside.indexOf(f), to = f.held ?? at[i];
        f.y = f.y === null || apart < 0.999 ? to : f.y + (to - f.y) * soft;
        f.rise = making >= i + 1 || f.held !== null ? 1 : smooth(i, i + 0.4, making);
        const bad = !calm && by[i] >= 0 && making > by[i] + 0.6 && f.held === null ? 1 : 0;
        f.ruin += (bad - f.ruin) * (still ? 1 : 1 - Math.exp(-dt / 0.3));
        if (Math.abs(bad - f.ruin) < 0.004) f.ruin = bad;
        f.heat = i >= 0 && i <= n && !calm ? glow * FLOORS[order[n]].made / FLOORS.switches.made : 0;
        f.g.position.set(f.aside, f.y, 0);
        f.g.scale.y = flatAt(apart);
        f.g.visible = f.rise > 0.01;
        shape(f);
        for (const { mesh } of f.meshes) if (mesh.userData.hot !== f.heat) { mesh.userData.hot = f.heat; kit.warm(mesh, () => f.heat); }
        f.looks.forEach(l => { dress(l, THREE, l.userData.matter === 'glass' || l.userData.matter === 'silicon' ? f.ruin * 0.35 : f.ruin); if (l.userData.matter === 'glass') { l.opacity = 0.14 + 0.3 * f.heat; l.depthWrite = false; } });
      });
    },
    pick(o, d) {
      let best = null;
      floors.forEach((f, i) => { const t = meets(o, d, [-HALF + f.aside, HALF + f.aside, f.y, f.y + tallOf(f.kind) * FLAT, BACK, 0]); if (t !== null && (!best || t < best.t)) best = { t, i, f }; });
      return best;
    }
  };
}
