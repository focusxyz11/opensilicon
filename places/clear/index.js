/* What keeps the gate clear of its many neighbours (places/gate): a sheet of the sky's own colour, open over what is meant, so that
   the rest is quiet under it, a frame round each of a few things, as round a door on the stack, and a wire that has a voltage on it, in blue. */

import { lamps } from '../../kit/boxes.js';
import { PAPER } from '../../kit/styles.js';
import { smooth } from '../stack/parts.js';
import { sizesAt } from '../switch/layout.js';

const FAR = 900, N = 128;   // how far the sheet reaches from its middle, and how finely its opening is drawn

/* a switch that stands at [x, z]: its strip over its sheets */
export const crossing = ([x, z]) => { const s = sizesAt(0); return [x - s.reach, x + s.reach, 0, s.gateTop, z - s.side, z + s.side]; };

export function createClear(stage, group, marks) {
  const { THREE, scene } = stage, over = (v, a, b) => Math.max(a - v, v - b, 0);
  return {
    /* round `mid` [x, z], open over [x0, x1, z0, z1] with an edge that takes `soft` nm; light: how light it is, against the sky.
       What comes back lays it at a height: (show, y) */
    sheet([mx, mz], [x0, x1, z0, z1], soft, light = 1) {
      const veil = new Uint8Array(N * N * 4), at = k => ((k + 0.5) / N - 0.5) * 2 * FAR;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) veil.set([255, 255, 255, 255 * smooth(0, soft, Math.hypot(over(mx + at(i), x0, x1), over(mz + at(j), z0, z1)))], (j * N + i) * 4);
      const map = new THREE.DataTexture(veil, N, N), m = new THREE.Mesh(new THREE.PlaneGeometry(2 * FAR, 2 * FAR).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false })), uv = m.geometry.attributes.uv, p = m.geometry.attributes.position;
      map.magFilter = map.minFilter = THREE.LinearFilter; map.flipY = false; map.needsUpdate = true;
      for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / FAR / 2 + 0.5, p.getZ(i) / FAR / 2 + 0.5);
      m.position.set(mx, 0, mz); m.renderOrder = -1; m.visible = false; group.add(m);
      return (show, y) => { m.material.opacity = show; m.visible = show > 0.01; m.position.y = y; if (m.visible && scene.background) m.material.color.copy(scene.background).multiplyScalar(light); };
    },
    /* boxes of `on` that carry a voltage, a hair larger than what they lie on: (show, power) */
    lit(kit, on, boxes) {
      const { litLook, light } = lamps(THREE, kit), look = litLook(), m = kit.mesh(on, boxes.length, look, false);
      boxes.forEach((b, i) => kit.set(m, i, b.map((v, k) => v + (k % 2 ? 0.3 : -0.3)))); kit.sent(m);
      return (show, power) => { m.visible = show > 0.01; if (m.visible) { light(look, power); look.opacity = show; } };
    },
    /* the ink line of a hill that stands behind another one: only where it is the higher, for lower down the one in front hides it: (its height, that of the one in front, show) */
    ridge(xs, z) { const ink = marks.line(group, xs, 0.3, z); return (y, front, show) => ink.set(x => (x > 4 && y(x) > front(x) + 0.2 ? y(x) : front(x) - 4), show); },
    /* round each [x, z], over whatever lies on it; the first is the one that leads on, and has the strong one. What comes back
       draws them so wide and so deep each way: (show, a, c, y) */
    frames(at) {
      const lines = marks.strokes(group, at.length * 4);
      lines.mesh.material.color.set(PAPER); lines.mesh.material.depthTest = false; lines.mesh.renderOrder = 4;
      return (show, a, c, y) => {
        if (show > 0.01) at.forEach(([x, z], i) => { const t = i ? 0.7 : 1.8; [[x - a, x + a, z - c - t, z - c], [x - a, x + a, z + c, z + c + t], [x - a - t, x - a, z - c - t, z + c + t], [x + a, x + a + t, z - c - t, z + c + t]].forEach(([x0, x1, z0, z1], j) => lines.put(i * 4 + j, [x0, x1, y, y + 0.4, z0, z1])); });
        lines.done(show);
      };
    }
  };
}
