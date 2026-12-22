/* The stack: today's computer pulled apart, eight plates, each made of the one below it. It is the lab's home, its map
   and its guide. Seen whole, it is a pile. Go to a plate and the others make room; go on down, and the part of it that is
   the next layer opens, for the plates also lie inside one another: whatever stands at a plate's door is the whole of
   the plate below, small (nested). Every plate is drawn at a scale of its own, and the frame says so.
   The plates: places/stack/upper.js and places/stack/lower.js; what they are made of: places/stack/parts.js. */

import { WIDE, X, Z, createBuilder, mix, smooth } from './parts.js';
import { mind, machine, pack, chip } from './upper.js';
import { block, gate, switch_, atom } from './lower.js';
import { INK, HEATS } from '../../kit/styles.js';
import { first, meets } from '../../kit/touch.js';

const BUILD = [mind, machine, pack, chip, block, gate, switch_, atom];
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
  const plates = BUILD.map((build, i) => {
    const g = new THREE.Group(), look = paper.clone(), base = new THREE.Mesh(sheet, look), hot = new THREE.Mesh(edge, new THREE.MeshStandardMaterial({ color: HEATS[1], emissive: HEATS[1], emissiveIntensity: 0.35, roughness: 0.8, transparent: true, opacity: 0 }));
    base.position.y = -THICK; base.castShadow = base.receiveShadow = true;
    hot.position.y = -THICK - 0.95; hot.castShadow = true;
    g.add(base, hot);
    group.add(g);
    const made = build(stage, g, createBuilder(stage, kit, g));
    return { g, base, hot, look, ...made, out: 0, warm: 0 };
  });
  /* the four threads that hold the pile together, as in a drawing of a thing taken apart */
  const lineAt = new Float32Array(4 * 6), lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lineAt, 3)), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.25 }));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], k) => lineAt.set([a * (X + 1), 0, b * (Z + 1), a * (X + 1), 1, b * (Z + 1)], k * 6));
  lines.frustumCulled = false;
  group.add(lines);

  let over = null, apartNow = 1;
  const yOf = i => heightOf(i) * apartNow, corner = (i, sx, sz) => [sx * (X + 3), yOf(i) - THICK / 2, sz * (Z + 3) + plates[i].out * 5];
  const near = ([x, y, z, r], o, d) => { const c = [x - o[0], y - o[1], z - o[2]], t = c[0] * d[0] + c[1] * d[1] + c[2] * d[2], q = c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - t * t; return q < r * r ? t : null; };

  return {
    group, plates, yOf,
    /* where a plate's door is, and how much smaller the plate behind it is */
    doorOf: i => ({ at: plates[i].door.at, scale: plates[i].door.wide / WIDE }),
    /* what is seen: open 0, the pile, to 1, the plate `at` alone; only: this plate and nothing else. apart: how far the
       pile is pulled apart */
    show({ open = 0, at = 0, apart = 1, only = null }) {
      apartNow = mix(0.3, 1, apart);
      plates.forEach((p, i) => {
        p.g.visible = only === null ? open < 0.995 || i === at : i === only;
        p.g.position.set(0, yOf(i) + (only !== null || i === at ? 0 : (i < at ? 130 : -130) * open * open), p.out * 5 * (1 - open));
        p.hot.visible = p.warm > 0.01;
        p.hot.material.opacity = p.warm;
      });
      lines.visible = only === null && open < 0.5 && apart > 0.05;
      lines.scale.y = Math.max(0.01, heightOf(0) * apartNow);
      lines.material.opacity = 0.24 * (1 - Math.min(1, open * 2)) * smooth(0.1, 0.9, apart);
    },
    /* the two corners of a plate its names stand beside */
    cornersOf: i => [corner(i, -1, 1), corner(i, 1, -1)],
    point(i) { over = i; },
    /* t: seconds; busy: the share of the sums that are done, 0 to 1; problem: the plate where it is; paused: nothing on
       the plates moves */
    update(t, { dt, still, busy, problem }) {
      plates.forEach((p, i) => {
        p.out += ((over === i ? 1 : 0) - p.out) * (still ? 1 : 1 - Math.exp(-dt / 0.11));
        p.warm += ((problem === i ? 1 : 0) - p.warm) * (still ? 1 : 1 - Math.exp(-dt / 0.35));
        if (p.g.visible) p.update(t, { dt, still, busy });
      });
    },
    /* what lies under the pointer: a plate of the pile, or a part of the one plate that is open: { plate } or { spot, at } */
    pick(o, d, open, at) {
      if (open < 0.5) {
        let best = null;
        plates.forEach((p, i) => { const t = meets(o, d, [-X - 3, X + 3, yOf(i) - THICK, yOf(i) + 8, -Z - 3, Z + 3]); if (t !== null && (!best || t < best.t)) best = { t, plate: i }; });
        return best;
      }
      const p = plates[at], from = [o[0], o[1] - yOf(at), o[2]];
      let best = null;
      for (const s of p.spots) {
        const hit = s.balls ? s.balls.reduce((m, q) => { const t = near(q, from, d); return t !== null && (m === null || t < m) ? t : m; }, null) : first(from, d, s.boxes)?.t ?? null;
        if (hit !== null && (!best || hit < best.t - (s.door ? 6 : 0))) best = { t: hit, spot: s };   // what leads on is found first
      }
      return best;
    },
    /* the names on an open plate: { id, name or door, at } in the world */
    names: i => plates[i].spots.filter(s => (s.name || s.door) && s.at).map(s => ({ ...s, at: [s.at[0], s.at[1] + yOf(i), s.at[2]] })),
    wordsOn: i => (plates[i].words ?? []).map(w => [w[0], w[1] + yOf(i), w[2]])
  };
}
