/* An empty ground, where a visitor makes a machine of their own out of matter (lab/made.js). It is the city's own floor,
   cleared. A piece is a small block; if it holds several kinds of matter it is cut into as many slices, since they share
   its room. Orange is numbers on their way, as much of it as the engine says moves; numbers that go by light go along a
   beam; a piece too hot to work glows. What the ground cannot hold lies in the memory outside, at its right. */

import { SIDE, FLOORS, NEEDS, KINDS, KIND_IDS, pieceOf } from '../../lab/made.js';
import { inside } from '../../engines/ground.js';
import { MATTER, MOVES, HEATS, INK } from '../../kit/styles.js';
import { first, onLevel } from '../../kit/touch.js';
import { word } from '../../words/index.js';

const M = 1e6, CELL = 1.36 * M, WIDE = 0.55 * M, TALL = 0.92 * M, HALF = (SIDE / 2) * CELL, STORE = { x0: HALF + 1.5 * M, x1: HALF + 5.1 * M, z: 3.4 * M, floors: 5 };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const at = i => [((i % SIDE) - (SIDE - 1) / 2) * CELL, (Math.floor(i / SIDE) - (SIDE - 1) / 2) * CELL];
const boxOf = (i, y, s = 1) => { const [x, z] = at(i), w = WIDE * s; return [x - w, x + w, y * TALL, y * TALL + (TALL - 0.05 * M) * s, z - w, z + w]; };
const MOST = SIDE * SIDE * 2, RUNNERS = 130, BEAMS = 60;

export function createInvent(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const look = () => { const m = kit.copy('silicon'); m.transparent = true; return m; };
  const made = (n, l, order = 0) => { const m = kit.mesh(group, n, l, false); m.renderOrder = order; m.receiveShadow = false; return m; };
  const looks = Object.fromEntries(KIND_IDS.map(k => [k, look()])), floorLook = look(), storeLook = look(), orange = look(), glow = look();
  const floor = made(1, floorLook), store = made(STORE.floors, storeLook), parts = Object.fromEntries(KIND_IDS.map(k => [k, made(MOST, looks[k])])), runners = made(RUNNERS, orange, 3), hots = made(MOST, glow, 2);
  glow.depthWrite = false;
  /* light, from lamp to lamp */
  const beamLook = new THREE.MeshBasicMaterial({ color: MATTER.light, transparent: true, depthWrite: false, toneMapped: false }), beams = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), beamLook, BEAMS);
  beams.frustumCulled = false; beams.renderOrder = 3;
  group.add(beams);
  /* ink: the ground's places, and every piece's edges */
  const ink = (n, a) => { const g = new THREE.BufferGeometry(), v = new Float32Array(n * 3), m = new THREE.LineBasicMaterial({ color: INK, transparent: true }); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 4; group.add(l); return { g, v, m, a, n: 0 }; };
  const grid = ink((SIDE + 1) * 4, 0.2), edges = ink((MOST + STORE.floors + 1) * 24, 0.6);
  const outline = b => { if (edges.n + 72 > edges.v.length) return; const [x0, x1, y0, y1, z0, z1] = b, p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { edges.v.set(p[i], edges.n); edges.v.set(p[j], edges.n + 3); edges.n += 6; } };

  const tone = new THREE.Color(), quiet = new THREE.Color('#dcd8ce'), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const age = new Map();   // how far each piece has arrived, so one that is put down lands
  let clock = 0, last = null, boxes = [], ground = -1, reach = SIDE, moving = 0;

  /* state: made { need, columns, judged }; show: how much of Idea there is; heat: how far heat is followed; dt; still */
  function update({ made: m, show, heat, dt, still }) {
    group.visible = show > 0.01;
    if (!group.visible) return;
    last = m;
    clock += still ? 0 : dt;
    const need = NEEDS[m.need], r = m.judged, ease = still ? 1 : 1 - Math.exp(-dt / 0.09);
    reach += (need.ground - reach) * (still ? 1 : 1 - Math.exp(-dt / 0.25));
    const paint = (l, c, a = 1) => { l.color.set(c); l.userData.side.copy(l.color).multiplyScalar(0.88); l.roughness = 1; l.metalness = 0; l.opacity = a * smooth(0, 0.7, show); };
    for (const k of KIND_IDS) { paint(looks[k], MATTER[k]); looks[k].color.lerp(quiet, 0.7 * heat); looks[k].userData.side.lerp(quiet, 0.7 * heat); }
    paint(floorLook, '#e9e6dd'); paint(storeLook, tone.set(MATTER.remembers).lerp(quiet, 0.45).getStyle()); paint(orange, MOVES);
    const pulse = 0.68 + 0.14 * Math.sin(clock * 5); paint(glow, HEATS[1], pulse); glow.emissive.set(HEATS[1]); glow.emissiveIntensity = 0.5;
    grid.m.opacity = grid.a * smooth(0.5, 1, show); edges.m.opacity = edges.a * smooth(0.4, 1, show);

    edges.n = 0;
    const h = (reach / 2) * CELL + 0.12 * M, b = [-h, h, -0.42 * M, -0.02 * M, -h, h];
    kit.set(floor, 0, b); outline(b);
    if (ground !== reach) { ground = reach; let n = 0; grid.v.fill(0); const lines = Math.round(reach), half = (lines / 2) * CELL; if (Math.abs(reach - lines) < 0.02) for (let k = 0; k <= lines; k++) { const c = -half + k * CELL; grid.v.set([c, 0, -half, c, 0, half, -half, 0, c, half, 0, c], n); n += 12; } grid.g.attributes.position.needsUpdate = true; }
    for (let k = 0; k < STORE.floors; k++) { const f = [STORE.x0, STORE.x1, -0.4 * M + k * 0.42 * M, -0.08 * M + k * 0.42 * M, -STORE.z, STORE.z]; kit.set(store, k, f); outline(f); }

    /* the pieces, cut into as many slices as they hold kinds */
    const n = Object.fromEntries(KIND_IDS.map(k => [k, 0])), warmth = Object.fromEntries(KIND_IDS.map(k => [k, []])), seen = new Set();
    boxes = []; let hot = 0;
    for (const p of r.pieces) {
      const key = p.i * FLOORS + p.y, s = Math.min(1, (age.get(key) ?? (still ? 1 : 0.35)) + (1 - (age.get(key) ?? 0.35)) * ease), full = boxOf(p.i, p.y), box = boxOf(p.i, p.y, s), kinds = KIND_IDS.filter(k => p.v & KINDS[k]), w = (box[1] - box[0]) / kinds.length;
      age.set(key, s); seen.add(key);
      boxes.push({ p, box: full });
      kinds.forEach((k, j) => { if (n[k] < MOST) { warmth[k].push(p.warm ?? 27); kit.set(parts[k], n[k]++, [box[0] + j * w, box[0] + (j + 1) * w, box[2], box[3], box[4], box[5]]); } });
      outline(box);
      if (p.warm > need.cool && hot < MOST) { const e = 0.05 * M; kit.set(hots, hot++, [box[0] - e, box[1] + e, box[2], box[3] + e, box[4] - e, box[5] + e]); }
    }
    for (const k of age.keys()) if (!seen.has(k)) age.delete(k);
    for (const k of KIND_IDS) { for (let i = n[k]; i < (parts[k].userData.n ?? MOST); i++) kit.set(parts[k], i, null); parts[k].userData.n = n[k]; if (heat > 0) kit.warm(parts[k], i => Math.max(0, Math.min(1, ((warmth[k][i] ?? 27) - 30) / (need.cool - 27)))); }
    for (let i = hot; i < (hots.userData.n ?? MOST); i++) kit.set(hots, i, null);
    hots.userData.n = hot;

    /* numbers on their way: as much orange as energy moves, its root taken, since a good machine moves so little */
    const goes = r.ways.filter(w => w.by !== 'place').map(w => ({ w, e: w.much * w.cost * w.go })).sort((a, b) => b.e - a.e).slice(0, 48), all = goes.reduce((s, g) => s + g.e, 0);
    moving += ((all > 0 ? Math.min(RUNNERS - 10, 6 + 6.2 * Math.sqrt(all)) : 0) - moving) * (still ? 1 : 1 - Math.exp(-dt / 0.3));
    let k = 0, beam = 0;
    const roof = p => (p.y + 1) * TALL + 0.16 * M, head = p => { const [x, z] = at(p.i); return [x, roof(p), z]; }, gate = z => [STORE.x0, 0.9 * M, Math.max(-STORE.z, Math.min(STORE.z, z))];
    for (const { w, e } of goes) {
      const to = head(w.to), from = w.from ? head(w.from) : gate(to[2]), light = w.by === 'light' || w.by === 'farlight', share = (e / all) * moving;
      const l0 = light ? (w.lamps[0] ? head(w.lamps[0]) : from) : null, l1 = light ? head(w.lamps[1]) : null;
      const bend = (a, b) => { const y = Math.max(a[1], b[1]); return [a, [a[0], y, a[2]], [b[0], y, a[2]], [b[0], y, b[2]], b]; };
      const path = light ? null : bend(from, to);
      if (light && beam < BEAMS) {
        s3.set(l1[0] - l0[0], l1[1] - l0[1], l1[2] - l0[2]); const far = s3.length() || 1; q4.setFromUnitVectors(up, v3.copy(s3).divideScalar(far)); p3.set((l0[0] + l1[0]) / 2, (l0[1] + l1[1]) / 2, (l0[2] + l1[2]) / 2);
        const thick = (0.035 + 0.05 * Math.min(1, w.much * 6)) * M; beams.setMatrixAt(beam++, m4.compose(p3, q4, s3.set(thick, far, thick)));
      }
      if (!path) continue;
      const legs = path.slice(1).map((p, i) => Math.hypot(...p.map((c, j) => c - path[i][j]))), whole = legs.reduce((a, c) => a + c, 0), many = Math.max(1, Math.ceil(share - 0.2));
      if (whole < 1) continue;
      for (let j = 0; j < many && k < RUNNERS; j++) {
        const size = Math.max(0.55, Math.min(1, share - j)), long = Math.min(0.5 * M, whole * 0.5), thin = 0.105 * M * size;
        let s = ((j / many + (w.to.i * 7 % 13) / 13 + clock * (2.3 * M) / whole) % 1) * whole, i = 0;
        while (i < legs.length - 1 && s > legs[i]) s -= legs[i++];
        const a = path[i], c = path[i + 1], L = legs[i] || 1, p = Math.max(0, s - long / 2) / L, q = Math.min(L, s + long / 2) / L;
        kit.set(runners, k++, a.flatMap((v, d) => { const e0 = mix(v, c[d], p), e1 = mix(v, c[d], q); return [Math.min(e0, e1) - thin, Math.max(e0, e1) + thin]; }));
      }
    }
    for (let i = k; i < (runners.userData.n ?? RUNNERS); i++) kit.set(runners, i, null);
    runners.userData.n = k;
    for (let i = beam; i < BEAMS; i++) beams.setMatrixAt(i, m4.makeScale(0, 0, 0));
    beams.instanceMatrix.needsUpdate = true;
    beamLook.opacity = (0.72 + 0.12 * Math.sin(clock * 9)) * smooth(0.5, 1, show) * (1 - 0.6 * heat);
    if (heat > 0) kit.warm(runners, () => 0.6);
    for (const x of [floor, store, runners, hots, ...Object.values(parts)]) kit.sent(x);
    edges.v.fill(0, edges.n); edges.g.attributes.position.needsUpdate = true;
  }

  /* where the camera stands: over the ground and the memory outside it */
  const frame = () => ({ span: 22.4 * M, center: [(STORE.x1 - HALF) / 2 - 0.2 * M, 0.9 * M, 0.2 * M], tilt: 0.64, turn: 0.16, page: 0.94 });

  /* what is under a ray: a piece, or a free place on the ground. `tool`, `how`: what would be put there, and where it
     would stand is lit */
  function pick(o, d, { tool, how } = {}) {
    if (!last) return null;
    const hit = first(o, d, boxes.map(b => b.box)), floorAt = hit ? null : onLevel(o, d, 0);
    let i, piece = null;
    if (hit) { piece = boxes[hit.i].p; i = piece.i; }
    else {
      if (!floorAt) return null;
      const x = Math.floor(floorAt[0] / CELL + SIDE / 2), z = Math.floor(floorAt[2] / CELL + SIDE / 2);
      if (x < 0 || z < 0 || x >= SIDE || z >= SIDE) { const s = first(o, d, [[STORE.x0, STORE.x1, -0.4 * M, STORE.floors * 0.42 * M, -STORE.z, STORE.z]]); return s ? { name: word('blocks.labels.outside'), line: word('blocks.made.outsideIs'), boxes: [] } : null; }
      i = z * SIDE + x;
    }
    if (!inside(i, NEEDS[last.need])) return null;
    const c = last.columns[i], top = c.length - 1, into = tool !== 'away' && how === 'in' && top >= 0, y = tool === 'away' || into ? Math.max(0, top) : Math.min(FLOORS - 1, top + 1), b = boxOf(i, y);
    const said = c.length ? pieceOf(c[piece ? piece.y : top]) : { name: '', line: '' };
    return { ...said, boxes: tool === 'away' && top < 0 ? [] : [into || tool === 'away' ? b : [b[0], b[1], b[2], b[2] + 0.12 * M, b[4], b[5]]], proud: 0.03 * M, lift: 84, act: { ground: i } };
  }
  const labels = show => [{ id: 'outside', text: word('blocks.labels.outside'), at: [(STORE.x0 + STORE.x1) / 2, 1.8 * M, -STORE.z * 0.3], w: smooth(0.8, 1, show) * (last?.judged.held < 1 || !last?.judged.pieces.length ? 1 : 0.0) }];
  return { update, frame, pick, labels };
}
