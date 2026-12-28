/* What every plate of the stack is made of. A plate is 100 wide and 44 deep, its top at y = 0, and everything on it is a
   box of one plain colour, all in one mesh. The colours mean the same on every plate: cream remembers, blue is a part at
   work, grey is one that waits or only carries, orange is numbers on their way, cyan is electrons, as everywhere,
   deep red has got warm, green has got old. */

import { STYLES, FLOWS, MATTER, ACCENT, HEATS } from '../../kit/styles.js';

export const WIDE = 100, DEEP = 44, X = WIDE / 2, Z = DEEP / 2;
const plain = Object.fromEntries(Object.entries(STYLES.cutaway.materials).map(([k, m]) => [k, m.color]));
export const TONES = { ...plain, memory: MATTER.remembers, work: ACCENT, wait: '#c9c6be', board: '#e6e2d8', dark: '#98948a', moves: FLOWS.heat, electron: FLOWS.electron, warm: HEATS[2], old: MATTER.old };

/* one plate's boxes. add(tone, x0, x1, y0, y1, z0, z1) puts one down and gives its number; set and tint change it later.
   more: tones of a place's own, beside those */
export function createBuilder(stage, kit, group, more = {}) {
  const { THREE } = stage, list = [], colour = new THREE.Color(), tones = Object.fromEntries(Object.entries({ ...TONES, ...more }).map(([k, c]) => [k, new THREE.Color(c)]));
  let mesh = null, moved = false, tinted = false;
  const now = [];
  return {
    add(tone, ...box) { list.push(box.length ? box : null); now.push(tone); return list.length - 1; },
    box: i => list[i],
    /* all of them are down: make the mesh */
    done() {
      mesh = kit.mesh(group, list.length, kit.materials.oxide);
      list.forEach((b, i) => { kit.set(mesh, i, b); mesh.setColorAt(i, tones[now[i]]); });
      kit.sent(mesh);
      return mesh;
    },
    set(i, b) { list[i] = b; kit.set(mesh, i, b); moved = true; },
    /* from one tone toward another, by t */
    tint(i, tone, to = tone, t = 0) { const key = `${tone}${to}${t.toFixed(2)}`; if (now[i] === key) return; now[i] = key; mesh.setColorAt(i, colour.copy(tones[tone]).lerp(tones[to], t)); tinted = true; },
    send() { if (moved) kit.sent(mesh); if (tinted) mesh.instanceColor.needsUpdate = true; moved = tinted = false; }
  };
}

/* n balls of one colour; put(i, x, y, z, r) */
export function createBalls(stage, group, n, tone, glow = 0.25) {
  const { THREE } = stage, c = new THREE.Color(TONES[tone]), m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: glow, roughness: 0.6, metalness: 0 }), n), m4 = new THREE.Matrix4();
  m.frustumCulled = false;
  m.castShadow = glow < 0.2;
  group.add(m);
  return { mesh: m, put(i, x, y, z, r) { m4.makeScale(r, r, r).setPosition(x, y, z); m.setMatrixAt(i, m4); }, send() { m.instanceMatrix.needsUpdate = true; } };
}

/* a way that numbers take: points [x, y, z], walked at an even pace. at(t) for t from 0 to 1 */
export function wayOf(points) {
  const long = points.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - points[i][k]))), all = long.reduce((a, b) => a + b, 0);
  return { long: all, at(t) { let d = Math.max(0, Math.min(1, t)) * all, i = 0; while (i < long.length - 1 && d > long[i]) d -= long[i++]; const u = long[i] ? d / long[i] : 0; return points[i].map((v, k) => v + (points[i + 1][k] - v) * u); } };
}

/* the same number every time for the same place: which part is at work, how tall a block stands */
export const chance = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/* whether one of many parts works just now, 0 to 1, when `share` of them do. Each turns on and off in its own time and
   eases into it, so however many work, the plate never flickers */
export function works(i, t, share) { const u = t * 0.55 + chance(i, 5), k = Math.floor(u), is = n => (chance(i, n) < share ? 1 : 0); return mix(is(k - 1), is(k), smooth(0, 0.35, u - k)); }
/* where a thing lies (kit/things.js): the middle of its boxes, and what of a box lies inside another, or null */
export const middle = boxes => [0, 2, 4].map(k => (Math.min(...boxes.map(b => b[k])) + Math.max(...boxes.map(b => b[k + 1]))) / 2);
export const within = (b, r) => { const c = b.map((v, k) => (k % 2 ? Math.min : Math.max)(v, r[k])); return c[0] < c[1] && c[2] < c[3] && c[4] < c[5] ? c : null; };
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
