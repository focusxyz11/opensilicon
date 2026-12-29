/* While heat is followed over the hill of the Switch: what each electron has of it, as a glow behind it. Whoever glows most gets over. */

import { FLOWS } from '../../kit/styles.js';

export function createShare(THREE, marks, group, n) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: marks.glow(FLOWS.heat, 10, 0.95, 0.5, 0.4), transparent: true, depthWrite: false, fog: false }), n), m4 = new THREE.Matrix4(), size = new THREE.Vector3(), at = new THREE.Vector3();
  m.renderOrder = 1; m.frustumCulled = m.visible = false; group.add(m);
  let now = 0;
  return {
    /* how far it is followed (to), and how much of the hill is there; what comes back is how strongly it glows */
    show(to, hill, dt) { now += (to - now) * (1 - Math.exp(-dt / 0.3)); m.visible = now * hill > 0.01; m.material.opacity = now * hill; m.instanceMatrix.needsUpdate = true; return now * hill; },
    /* electron i, of radius r, with the energy e in kT */
    put(i, x, y, z, r, e, camera) { if (m.visible) m.setMatrixAt(i, m4.compose(at.set(x, y, z), camera.quaternion, size.setScalar(r * (1.6 + 2.4 * Math.min(e, 4))))); }
  };
}
