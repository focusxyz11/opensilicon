/* The spot on the stage: one mesh a material, filled from grow.js at the moment the hand has come to. */

import { build, COUNT, MATTER, HALF, BACK } from './grow.js';
import { lookOf, dress } from './look.js';
import { first } from '../../kit/touch.js';

export function createSpot(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  const looks = {}, meshes = {};
  for (const m of MATTER) {
    const look = looks[m] = m === 'light' ? new THREE.MeshBasicMaterial({ color: '#eebb3c', transparent: true, depthWrite: false, fog: false }) : lookOf(kit, m);
    if (m === 'light') look.userData = { matter: m, side: new THREE.Color() };
    meshes[m] = m === 'light' ? new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), look, COUNT[m]) : kit.mesh(group, COUNT[m], look, m !== 'mask');
    if (m === 'light') { meshes[m].frustumCulled = false; meshes[m].renderOrder = 5; group.add(meshes[m]); } else kit.warm(meshes[m], () => 0.6);
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3();
  let key = '', now = build(0, 0);

  return {
    group,
    now: () => now,
    /* i, p: which step and how much of it; clear: how far the glass has gone clear, 0 to 1; quiet: no mask and no light, while time
       runs by itself */
    update({ i, p, clear = 0, quiet = false }) {
      if (!group.visible) return now;
      const k = `${i}|${p.toFixed(4)}`;
      if (k !== key) {
        key = k;
        now = build(i, p);
        for (const m of MATTER) {
          const list = now.boxes[m];
          meshes[m].visible = list.length > 0;
          if (m === 'light') { for (let n = 0; n < COUNT[m]; n++) { const b = list[n]; meshes[m].setMatrixAt(n, b ? m4.compose(at.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2), q, size.set(b[1] - b[0], b[3] - b[2], b[5] - b[4])) : m4.makeScale(0, 0, 0)); } meshes[m].instanceMatrix.needsUpdate = true; continue; }
          for (let n = 0; n < COUNT[m]; n++) kit.set(meshes[m], n, list[n] ?? null);
          kit.sent(meshes[m]);
        }
      }
      for (const m of MATTER) if (m !== 'light') dress(looks[m], THREE);
      const g = looks.glass;
      g.opacity = 1 - 0.86 * clear;
      g.depthWrite = clear < 0.02;
      meshes.glass.castShadow = clear < 0.5;
      meshes.glass.renderOrder = clear > 0.02 ? 3 : 0;
      looks.mask.opacity = 0.9 * now.hang;
      meshes.mask.position.y = 40 * (1 - now.hang);
      meshes.mask.castShadow = false;
      looks.light.opacity = 0.34 * now.shine;
      if (quiet) meshes.mask.visible = meshes.light.visible = false; else { meshes.mask.visible = now.boxes.mask.length > 0; meshes.light.visible = now.boxes.light.length > 0; }
      return quiet ? { ...now, hang: 0, hot: 0 } : now;
    },
    /* what lies under a ray: the matter, or null */
    pick(o, d, clear) {
      let best = null;
      for (const m of MATTER) { if (m === 'light' || (m === 'glass' && clear > 0.5) || (m === 'mask' && now.hang < 0.5)) continue; const hit = first(o, d, now.boxes[m]); if (hit && (!best || hit.t < best.t)) best = { t: hit.t, matter: m, box: now.boxes[m][hit.i] }; }
      return best;
    }
  };
}
export { HALF, BACK };
