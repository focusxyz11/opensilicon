/* The stack: a computer pulled apart, eight plates. It is the lab's home, its map and its guide. Every plate is what one
   small piece of the plate above looks like when it is opened, and the pile shows it: a frame round that piece, its door,
   grows until it is the edge of the plate below (links). Go to a plate and the others make room; go on down, and the
   door opens, for the plates also lie inside one another. Every plate is drawn at a scale of its own.

   Another machine is the same pile with some of its plates exchanged, told layer by layer (which).

   Every layer has a clock of its own, so that one of them can move while the others wait (tick).
   The plates: places/stack/upper.js and places/stack/lower.js, and one file for each machine other than today's; what they
   are made of: places/stack/parts.js. */

import { WIDE, DEEP, X, Z, createBuilder, mix, smooth } from './parts.js';
import { mind, machine, pack, chip } from './upper.js';
import { block, gate, switch_, atom } from './lower.js';
import adds from './adds.js';
import beneath from './beneath.js';
import flows from './flows.js';
import { LAYERS, MACHINES } from '../../lab/atlas.js';
import { INK, HEATS } from '../../kit/styles.js';
import { first, meets } from '../../kit/touch.js';

const OTHER = { adds, beneath, flows };
export const TODAY = [mind, machine, pack, chip, block, gate, switch_, atom];
export const COUNT = TODAY.length, PITCH = 18.5, THICK = 2;
export const heightOf = i => (COUNT - 1 - i) * PITCH;
/* how the pile is looked at, and each plate when it stands alone: tilt, turn, and the middle of it. wide, high: how much
   room it takes, so that the page can fit it in whatever room it has (kit/app.js) */
export const PILE = { tilt: 0.36, turn: 0.4, wide: 118, high: 172, center: [0, (heightOf(0) + 5) / 2, 0] };
const VIEWS = [[0.42, 0.3, 5.5, 53], [0.62, 0.42, 1.5, 60], [0.6, 0.4, 1.5, 58], [0.86, 0.36, -0.5, 70], [0.66, 0.38, 0.5, 59], [0.7, 0.4, 1, 66], [0.42, 0.42, 4, 53], [0.42, 0.32, 5, 50]].map(([tilt, turn, y, high]) => ({ tilt, turn, wide: 118, high, center: [0, y, 0] }));
export const viewOf = i => VIEWS[i];
/* the layers where two machines have other plates, from the top */
export const between = (a, b) => LAYERS.map((p, i) => i).filter(i => MACHINES[a].changes.includes(LAYERS[i].id) !== MACHINES[b].changes.includes(LAYERS[i].id) || (a !== b && a && b && MACHINES[a].changes.includes(LAYERS[i].id)));

export function createStack(stage, kit, BUILD = TODAY) {   // other plates: brain/app.js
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
     the problem's. layers: how far whatever lies at a layer is drawn toward the visitor, and its clock */
  const today = BUILD.map(make), sets = (BUILD === TODAY ? MACHINES : [0]).map((x, m) => today.map((p, i) => (m && x.changes.includes(LAYERS[i].id) ? make(OTHER[x.id][LAYERS[i].id]) : p))), layers = BUILD.map(() => ({ out: 0, t: 0, pace: 0 }));

  /* the links: a frame round the door of a plate, that grows on its way down until it is the edge of the plate below, and
     four rays that hold it to the door. Drawn over everything, one at a time. And the threads that make it one pile */
  const links = BUILD.slice(1).map(() => {
    const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthTest: false, depthWrite: false }), 12);
    mesh.frustumCulled = false;
    mesh.renderOrder = 9;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, show: 0, grow: 0 };
  });
  const m4 = new THREE.Matrix4(), turn = new THREE.Quaternion(), upright = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), mid = new THREE.Vector3(), size = new THREE.Vector3();
  const rod = (mesh, k, p, q, thick) => { way.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const long = way.length() || 1e-3; turn.setFromUnitVectors(upright, way.divideScalar(long)); mesh.setMatrixAt(k, m4.compose(mid.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), turn, size.set(thick, long + thick, thick))); };
  const lineAt = new Float32Array(4 * 6), threads = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lineAt, 3)), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.25 }));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], k) => lineAt.set([a * (X + 1), 0, b * (Z + 1), a * (X + 1), 1, b * (Z + 1)], k * 6));
  threads.frustumCulled = false;
  group.add(threads);

  let over = [], far = 5, apartNow = 1, which = BUILD.map(() => 0);
  const yOf = i => heightOf(i) * apartNow, corner = (i, sx, sz, out = layers[i].out) => [sx * (X + 3), yOf(i) - THICK / 2, sz * (Z + 3) + out * far], plate = i => sets[which[i]][i];
  const up = (b, i) => [b[0], b[1], b[2] + yOf(i), b[3] + yOf(i), b[4], b[5]];
  const near = ([x, y, z, r], o, d) => { const c = [x - o[0], y - o[1], z - o[2]], t = c[0] * d[0] + c[1] * d[1] + c[2] * d[2], q = c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - t * t; return q < r * r ? t : null; };

  return {
    group, sets, layers, links, yOf,
    /* where a plate's door is, and how much smaller the plate behind it is */
    doorOf: i => ({ at: plate(i).door.at, scale: plate(i).door.wide / WIDE }),
    /* what is seen: open 0, the pile, to 1, the plate `at` alone; only: this plate and nothing else. apart: how far the
       pile is pulled apart. frame: how much the frame round a door shows, for it steps back while another thing stands forward. of: for each layer, which machine's plate lies there */
    show({ open = 0, at = 0, apart = 1, only = null, of = which, frame = 1 }) {
      apartNow = mix(0.3, 1, apart);
      which = of;
      sets.forEach((set, m) => set.forEach((p, i) => {
        if (m && p === sets[0][i]) return;
        p.g.visible = p === plate(i) && (only === null ? open < 0.995 || i === at : i === only);
        if (!p.g.visible) return;
        p.g.position.set(0, yOf(i) + (only !== null || i === at ? 0 : (i < at ? 130 : -130) * open * open), layers[i].out * far * (1 - open));
        p.hot.visible = p.warm > 0.01;
        p.hot.material.opacity = p.warm;
      }));
      threads.visible = only === null && open < 0.5 && apart > 0.05;
      threads.scale.y = Math.max(0.01, heightOf(0) * apartNow);
      threads.material.opacity = 0.24 * (1 - Math.min(1, open * 2)) * smooth(0.1, 0.9, apart);
      const alone = only ?? (open > 0.6 ? at : null);   // on an open plate its door is framed, and the frame is what opens
      links.forEach((l, i) => {
        const show = alone === null ? l.show * smooth(0.4, 0, open) : alone === i ? (only === null ? smooth(0.7, 1, open) : 1) : 0, grow = alone === null ? l.grow : 0;
        l.mesh.visible = show > 0.01 && plate(i).g.visible;
        if (!l.mesh.visible) return;
        const { at: [x, y, z], wide } = plate(i).door, a = plate(i).g.position, b = plate(i + 1).g.position, w = wide / 2, d = w * DEEP / WIDE, corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]], thick = alone === null ? 0.32 : Math.max(0.3, wide * 0.006 + 0.08);   // a small door among many small things needs a frame as strong as a large one
        const from = corners.map(([sx, sz]) => [a.x + x + sx * w, a.y + y + 0.2, a.z + z + sz * d]), to = corners.map(([sx, sz], k) => { const e = [b.x + sx * (X + 3), b.y + 0.1, b.z + sz * (Z + 3)]; return from[k].map((v, n) => mix(v, e[n], grow)); });
        for (let k = 0; k < 4; k++) { rod(l.mesh, k, from[k], from[(k + 1) % 4], thick); rod(l.mesh, 4 + k, to[k], to[(k + 1) % 4], grow > 0.01 ? thick * 1.25 : 0); rod(l.mesh, 8 + k, from[k], to[k], grow > 0.01 ? thick * 0.42 : 0); }
        l.mesh.instanceMatrix.needsUpdate = true;
        l.mesh.material.opacity = show * 0.86 * frame;
      });
    },
    /* the two corners of a plate its names stand beside */
    cornersOf: i => [corner(i, -1, 1), corner(i, 1, -1)],
    edgeOf: i => corner(i, 1, -1, 0),   // its right corner, at rest
    /* which plate is drawn toward the visitor, or which ones, or null */
    point(i, by = 5) { over = i === null ? [] : [i].flat(); far = by; },
    /* one step in time. pace: for each layer how fast its clock goes, 0 to 1; linked: { i, show, grow }, the link that
       shows, how much, and how far its frame has grown, or null; of: every list of plates that will be shown now; troubles: in
       each machine, the layer that holds it up; work: what the engines say of the machines, for the plates, and
       `set`, what every slider is set to (lab/sliders.js) */
    tick(dt, { still, pace, linked, of, troubles, ...work }) {
      const soft = k => (still ? 1 : 1 - Math.exp(-dt / k));
      layers.forEach((l, i) => { l.out += ((over.includes(i) ? 1 : 0) - l.out) * soft(0.2); l.pace += (pace[i] - l.pace) * soft(0.4); if (!still) l.t += dt * l.pace; });
      links.forEach((l, i) => { const on = linked?.i === i; l.show += ((on ? linked.show : 0) - l.show) * soft(0.22); if (on) l.grow = linked.grow; });
      const done = new Set();
      for (const list of of) list.forEach((m, i) => {
        const p = sets[m][i];
        if (done.has(p)) return;
        done.add(p);
        p.warm += ((troubles[m] === i ? 1 : 0) - p.warm) * soft(0.5);
        p.update(layers[i].t, { road: 1, push: 1, clock: 1, ...work, dt: dt * layers[i].pace, real: dt, still, which: m });   // real: what a hand has set is taken up even where a layer's own clock rests
      });
    },
    grip: i => plate(i).grip,
    timeOf: i => layers[i].t,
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
    /* the names on an open plate: { id, name or door, at } */
    names: i => plate(i).spots.concat(plate(i).beside ?? []).filter(s => (s.name || s.door) && s.at).map(s => ({ ...s, at: [s.at[0], s.at[1] + yOf(i), s.at[2]] })),
    /* and all its things, where they lie (kit/things.js); now: for one that grows or shrinks under the hand */
    spots: i => plate(i).spots.map(s => ({ ...s, at: [s.at[0], s.at[1] + yOf(i), s.at[2]], boxes: s.boxes?.map(b => up(b, i)), ...(s.now && { now: () => s.now().map(b => up(b, i)) }), balls: s.balls?.map(([x, y, z, r]) => [x, y + yOf(i), z, r]) })),
    wordsOn: i => (plate(i).words ?? []).map(w => [w[0], w[1] + yOf(i), w[2]])
  };
}
