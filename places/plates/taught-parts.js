/* What the plates of a net that teaches itself have in common (places/stack/taught.js): the things it can be asked, a glowing lamp, and a layer where nothing is. */

import { FLOWS } from '../../kit/styles.js';
import { ALL } from '../../lab/lessons.js';
import { PIECES, WIDE, piece } from '../../engines/taught.js';
import { mix, smooth } from '../stack/parts.js';

export const TURN = 1.12, WARM = '#f5b52e', COLD = '#cfc9ba', INK = '#2a2e36';   // rad: how far a needle goes to a side
const LOW = 0.02, HIGH = 0.415, wrap = s => Math.max(-1, Math.min(1, s));
export const brightOf = v => Math.max(0, Math.min(1, (v - LOW) / (HIGH - LOW)));

/* a needle: from its foot at [x, z] to the left for 1, to the right for -1. put(i, at, y, long, thick, says) */
export function createNeedles(stage, group, n) {
  const { THREE } = stage, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, metalness: 0 }), n), c = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
  m.frustumCulled = false; m.castShadow = true; group.add(m); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(INK));
  return {
    put(i, [x, z], y, long, thick, says, tone = INK) { const a = TURN * wrap(says); m.setMatrixAt(i, m4.compose(at.set(x - Math.sin(a) * long / 2, y, z - Math.cos(a) * long / 2), q.setFromAxisAngle(up, a), size.set(thick, 0.7, long))); m.setColorAt(i, c.set(tone)); },
    send() { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  };
}
/* balls, each of a colour of its own */
export function createGlows(stage, group, n) {
  const { THREE } = stage, m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, metalness: 0 }), n), a = new THREE.Color(COLD), b = new THREE.Color(WARM), c = new THREE.Color(), m4 = new THREE.Matrix4();
  m.frustumCulled = false; m.castShadow = true; group.add(m); for (let i = 0; i < n; i++) m.setColorAt(i, a);
  return { put(i, x, y, z, r, t, tone = null) { m.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(x, y, z)); m.setColorAt(i, tone ? c.set(tone) : c.copy(a).lerp(b, t)); }, send() { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
}

/* the eight things it can be asked, each on a tile: two lamps, and a needle that says what the net says to them. Where that is wrong the tile has the colour of the problem, and the needle leans to the darker lamp;
   those that it is shown just now have the blue of what is at work.
   at: [x, z] for each; half: how wide and how deep; big: how large its lamps are */
export function createThings(stage, group, b, at, [w, d], big, y) {
  const tiles = at.map(([x, z]) => b.add('board', x - w, x + w, y, y + 0.5, z - d, z + d)), lamps = createGlows(stage, group, 16), needles = createNeedles(stage, group, 8), says = at.map(() => 0), wrong = at.map(() => 0), shown = at.map(() => 0), top = y + 0.5;
  at.forEach(([x, z], i) => ALL[i].reads.forEach((v, j) => lamps.put(2 * i + j, x + (j ? 1 : -1) * w * 0.62, top + big * 0.8, z - d * 0.42, big, brightOf(v)))); lamps.send();
  return {
    boxes: at.map(([x, z]) => [x - w, x + w, y, top + big * 1.8, z - d, z + d]),
    update({ knows, shows, silent, says: right }, real, still) {
      const soft = still ? 1 : 1 - Math.exp(-Math.min(0.1, real) / 0.14);
      at.forEach(([x, z], i) => {
        const s = knows.each[i], says_ = s * ALL[i].kind, bad = silent || right(i) ? 0 : 1; says[i] += (says_ - says[i]) * soft; wrong[i] += (bad - wrong[i]) * soft; shown[i] += ((ALL[i].kind === shows ? 1 : 0) - shown[i]) * soft;
        if (wrong[i] > 0.15) b.tint(tiles[i], 'board', 'moves', 0.62 * wrong[i]); else b.tint(tiles[i], 'board', 'work', 0.3 * shown[i]);
        needles.put(i, [x, z + d * 0.72], top + 0.4, d * 0.95, big * 0.42, says[i], silent ? '#9b978c' : INK);
      });
      needles.send();
    }
  };
}

/* the net from above, one box for a piece, two where it leads round the edge. at: where its crossings lie; put(i, how far open) */
export function createNet(b, { x, z, dx, dz, y, wide, high, thin = 0.3 }) {
  const at = i => [x + (i % WIDE) * dx, z + Math.floor(i / WIDE) * dz], parts = PIECES.map(([p, q], i) => {
    const along = i % 2 === 0, [ax, az] = at(p), [bx, bz] = at(q), round = along ? bx < ax : bz < az, long = along ? dx : dz, S = 0.4;
    return { along, round, long, a: [ax, az], ends: round ? [[ax, az, 0, S], [bx, bz, -S, 0]] : [[ax, az, 0, 1]] };
  });
  const boxOf = (p, [px, pz, s, e], o) => { const w = mix(thin, wide, o) / 2, h = mix(thin, high, o); return p.along ? [px + s * p.long, px + e * p.long, y, y + h, pz - w, pz + w] : [px - w, px + w, y, y + h, pz + s * p.long, pz + e * p.long]; };
  const ns = parts.map(p => p.ends.map(q => b.add('wait', ...boxOf(p, q, 0.35)))), of = parts.map(() => 0.35);
  return {
    at, ends: i => parts[i].ends, boxes: i => parts[i].ends.map(q => boxOf(parts[i], q, of[i])),
    top: i => y + mix(thin, high, of[i]),
    put(i, o) { if (Math.abs(o - of[i]) < 0.002 && of.done?.has(i)) return; (of.done ??= new Set()).add(i); of[i] = o; parts[i].ends.forEach((q, k) => { b.set(ns[i][k], boxOf(parts[i], q, o)); b.tint(ns[i][k], 'wait', 'work', smooth(0.08, 0.85, o)); }); },
    /* where on a piece something is that has gone so much of its way, 0 to 1, or null: round the edge nobody sees it */
    way(i, u) { const p = parts[i], far = p.round && u > 0.5, v = far ? u - 1 : u, [px, pz] = far ? p.ends[1] : p.ends[0]; return p.round && u > 0.4 && u < 0.6 ? null : p.along ? [px + v * p.long, pz] : [px, pz + v * p.long]; }
  };
}
export const opened = o => piece(o, 0, 0).open;
export const FLOW = FLOWS.electron;

/* a layer that this machine does without: on the ground the outlines of what stands here in today's, [x0, x1, z0, z1] each, and in the midst what goes on through it, so small as it is at this size */
export const nothing = (outlines, half, tone = 'work', high = 1.2) => (stage, group, b) => {
  const y = 0.9, w = 0.5, rim = 0.3, lines = [];
  b.add('board', -49, 49, 0, y, -21, 21);
  for (const [x0, x1, z0, z1] of outlines) for (const q of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0 + w, z1 - w], [x1 - w, x1, z0 + w, z1 - w]]) lines.push(b.add('board', q[0], q[1], y, y + rim, q[2], q[3]));
  const [hx, hz] = half, it = [-hx, hx, y, y + high, -hz, hz]; b.add(tone, ...it);
  b.done(); lines.forEach(n => b.tint(n, 'board', 'dark', 0.38)); b.send();
  const first = outlines[0];
  return {
    update() {},
    spots: [
      { id: 'empty', name: 'empty', boxes: outlines.map(([x0, x1, z0, z1]) => [x0, x1, y, y + rim, z0, z1]), at: [(first[0] + first[1]) / 2, y + rim, first[2]] },
      { id: 'speck', name: 'speck', boxes: [it], at: [0, y + high, 0], door: true, down: true }
    ],
    door: { at: [0, y + 0.1, 0], wide: Math.max(6, 2.6 * hx) }
  };
};
