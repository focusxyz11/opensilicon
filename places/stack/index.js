/* The stack: today's computer pulled apart, eight plates, each made of the one below it. It is the lab's home, its map
   and its guide. Seen whole, it is a pile. Go to a plate and the others make room; go on down, and the part of it that is
   the next layer opens, for the plates also lie inside one another: whatever stands at a plate's door is the whole of
   the plate below, small (nested). Every plate is drawn at a scale of its own, and the frame says so.

   Another machine is the same pile with some of its plates exchanged: they are drawn out at one side while its own come in
   from the other, and whatever does not move has not changed (swap).
   The plates: places/stack/upper.js and places/stack/lower.js, and one file for each machine other than today's; what they
   are made of: places/stack/parts.js. */

import { WIDE, X, Z, createBuilder, mix, smooth } from './parts.js';
import { mind, machine, pack, chip } from './upper.js';
import { block, gate, switch_, atom } from './lower.js';
import adds from './adds.js';
import { LAYERS, MACHINES } from '../../lab/atlas.js';
import { INK, HEATS } from '../../kit/styles.js';
import { first, meets } from '../../kit/touch.js';

const BUILD = [mind, machine, pack, chip, block, gate, switch_, atom], OTHER = { adds };
export const COUNT = BUILD.length, PITCH = 18.5, THICK = 2;
export const heightOf = i => (COUNT - 1 - i) * PITCH;
/* how the pile is looked at, and each plate when it stands alone: tilt, turn, and the middle of it. wide, high: how much
   room it takes, so that the page can fit it in whatever room it has (kit/app.js) */
export const PILE = { tilt: 0.36, turn: 0.4, wide: 121, high: 172, center: [0, (heightOf(0) + 5) / 2, 0] };
const VIEWS = [[0.42, 0.3, 5.5, 53], [0.62, 0.42, 1.5, 60], [0.6, 0.4, 1.5, 58], [0.86, 0.36, -0.5, 70], [0.66, 0.38, 0.5, 59], [0.7, 0.4, 1, 66], [0.42, 0.42, 4, 53], [0.42, 0.32, 5, 50]].map(([tilt, turn, y, high]) => ({ tilt, turn, wide: 118, high, center: [0, y, 0] }));
export const viewOf = i => VIEWS[i];

export function createStack(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  /* the plates themselves: a sheet with round corners, and under its front edge a line that says where the problem is */
  const shape = new THREE.Shape(), rx = X + 3.4, rz = Z + 3.4, r = 3;
  shape.moveTo(-rx + r, -rz); shape.lineTo(rx - r, -rz); shape.quadraticCurveTo(rx, -rz, rx, -rz + r); shape.lineTo(rx, rz - r); shape.quadraticCurveTo(rx, rz, rx - r, rz); shape.lineTo(-rx + r, rz); shape.quadraticCurveTo(-rx, rz, -rx, rz - r); shape.lineTo(-rx, -rz + r); shape.quadraticCurveTo(-rx, -rz, -rx + r, -rz);
  const slab = (thick, bevel) => { const g = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0); return g; };
  const sheet = slab(THICK, 0.35), edge = slab(0.9, 0.2), paper = new THREE.MeshStandardMaterial({ color: '#fbf9f4', roughness: 0.95, metalness: 0 });
  const make = build => {
    const g = new THREE.Group(), look = paper.clone(), base = new THREE.Mesh(sheet, look), hot = new THREE.Mesh(edge, new THREE.MeshStandardMaterial({ color: HEATS[1], emissive: HEATS[1], emissiveIntensity: 0.35, roughness: 0.8, transparent: true, opacity: 0 }));
    base.position.y = -THICK; base.castShadow = base.receiveShadow = true;
    hot.position.y = -THICK - 0.95; hot.castShadow = true;
    g.add(base, hot);
    group.add(g);
    return { g, hot, warm: 0, ...build(stage, g, createBuilder(stage, kit, g)) };
  };
  /* sets[m][i]: the plate machine m has at layer i, today's where it has none of its own; warm: how much a plate is
     the problem's. layers: how far whatever lies at a layer is drawn toward the visitor */
  const today = BUILD.map(make), sets = MACHINES.map((x, m) => today.map((p, i) => (m && x.changes.includes(LAYERS[i].id) ? make(OTHER[x.id][LAYERS[i].id]) : p))), layers = BUILD.map(() => ({ out: 0 }));
  /* the four threads that hold the pile together, as in a drawing of a thing taken apart */
  const lineAt = new Float32Array(4 * 6), lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lineAt, 3)), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.25 }));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], k) => lineAt.set([a * (X + 1), 0, b * (Z + 1), a * (X + 1), 1, b * (Z + 1)], k * 6));
  lines.frustumCulled = false;
  group.add(lines);

  let over = null, apartNow = 1, now = 0;
  const yOf = i => heightOf(i) * apartNow, corner = (i, sx, sz) => [sx * (X + 3), yOf(i) - THICK / 2, sz * (Z + 3) + layers[i].out * 5], plate = i => sets[now][i], ease = x => x * x * (3 - 2 * x);
  /* how far aside a machine's plate stands while machines change: made runs from one's number to the other's, the upper
     layers go first; 0 where it lies in the pile, and null when it is not there at all */
  const aside = (m, i, made, far, alone) => {
    const a = Math.floor(made), b = Math.min(sets.length - 1, a + 1), f = made - a;
    if (sets[a][i] === sets[b][i]) return m === a ? 0 : null;
    const turns = MACHINES[b].changes.length ? BUILD.map((_, k) => k).filter(k => sets[a][k] !== sets[b][k]) : [], late = turns.length > 1 && !alone ? (turns.indexOf(i) / (turns.length - 1)) * 0.36 : 0, u = ease(Math.max(0, Math.min(1, (f - late) / (alone ? 1 : 0.64))));
    return m === a ? (u < 1 ? -far * u : null) : m === b ? (u > 0 ? far * (1 - u) : null) : null;
  };
  const near = ([x, y, z, r], o, d) => { const c = [x - o[0], y - o[1], z - o[2]], t = c[0] * d[0] + c[1] * d[1] + c[2] * d[2], q = c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - t * t; return q < r * r ? t : null; };

  return {
    group, sets, layers, yOf,
    /* where a plate's door is, and how much smaller the plate behind it is */
    doorOf: i => ({ at: plate(i).door.at, scale: plate(i).door.wide / WIDE }),
    /* what is seen: open 0, the pile, to 1, the plate `at` alone; only: this plate and nothing else. apart: how far the
       pile is pulled apart. made: which machine, and between two of them while the plates change; far: how far aside a
       plate has to go to be out of the picture */
    show({ open = 0, at = 0, apart = 1, only = null, made = 0, far = 200 }) {
      apartNow = mix(0.3, 1, apart);
      now = Math.round(made);
      sets.forEach((set, m) => set.forEach((p, i) => {
        if (m && p === sets[0][i]) return;
        const seen = only === null ? open < 0.995 || i === at : i === only, x = seen ? p === sets[Math.ceil(made)][i] && p === sets[Math.floor(made)][i] ? 0 : aside(m, i, made, far, open > 0.9) : null;
        p.g.visible = x !== null;
        if (x === null) return;
        p.g.position.set(x, yOf(i) + (only !== null || i === at ? 0 : (i < at ? 130 : -130) * open * open), layers[i].out * 5 * (1 - open));
        p.hot.visible = p.warm > 0.01;
        p.hot.material.opacity = p.warm;
      }));
      lines.visible = only === null && open < 0.5 && apart > 0.05;
      lines.scale.y = Math.max(0.01, heightOf(0) * apartNow);
      lines.material.opacity = 0.24 * (1 - Math.min(1, open * 2)) * smooth(0.1, 0.9, apart);
    },
    /* the two corners of a plate its names stand beside */
    cornersOf: i => [corner(i, -1, 1), corner(i, 1, -1)],
    point(i) { over = i; },
    /* t: seconds; busy: the share of the sums that are done on today's machine, made: and on the other, 0 to 1; which: the
       machine that is in view, so that a plate both have can tell; problems: the layer where it is, in each machine */
    update(t, { dt, still, busy, made = 1, which = 0, problems }) {
      layers.forEach((l, i) => { l.out += ((over === i ? 1 : 0) - l.out) * (still ? 1 : 1 - Math.exp(-dt / 0.11)); });
      sets.forEach((set, m) => set.forEach((p, i) => { const both = p === sets[0][i]; if (m && both) return; p.warm += ((problems[both && set[i] === sets[which][i] ? which : m] === i ? 1 : 0) - p.warm) * (still ? 1 : 1 - Math.exp(-dt / 0.35)); }));
      new Set(sets.flat()).forEach(p => { if (p.g.visible) p.update(t, { dt, still, busy, made, which }); });
    },
    /* what lies under the pointer: a plate of the pile, or a part of the one plate that is open: { plate } or { spot, at } */
    pick(o, d, open, at) {
      if (open < 0.5) {
        let best = null;
        layers.forEach((_, i) => { const t = meets(o, d, [-X - 3, X + 3, yOf(i) - THICK, yOf(i) + 8, -Z - 3, Z + 3]); if (t !== null && (!best || t < best.t)) best = { t, plate: i }; });
        return best;
      }
      const p = plate(at), from = [o[0], o[1] - yOf(at), o[2]];
      let best = null;
      for (const s of p.spots) {
        const hit = s.balls ? s.balls.reduce((m, q) => { const t = near(q, from, d); return t !== null && (m === null || t < m) ? t : m; }, null) : first(from, d, s.boxes)?.t ?? null;
        if (hit !== null && (!best || hit < best.t - (s.door ? 6 : 0))) best = { t: hit, spot: s };   // what leads on is found first
      }
      return best;
    },
    /* the names on an open plate: { id, name or door, at } in the world */
    names: i => plate(i).spots.filter(s => (s.name || s.door) && s.at).map(s => ({ ...s, at: [s.at[0], s.at[1] + yOf(i), s.at[2]] })),
    wordsOn: i => (plate(i).words ?? []).map(w => [w[0], w[1] + yOf(i), w[2]])
  };
}
