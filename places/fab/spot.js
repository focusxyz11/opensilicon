/* The spot on the stage: one mesh a material, filled from grow.js at the moment the hand has come to. */

import { build, COUNT, MATTER, HALF, BACK } from './grow.js';
import { lookOf, dress, OWN } from './look.js';
import { createThrown, BRIGHT } from './thrown.js';

const FROM = [-140, -60, -16];   // drawn: from where the light comes to the mask
export function createSpot(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  const looks = {}, meshes = {};
  const thrown = createThrown(THREE, OWN.light); group.add(thrown.mesh);
  for (const m of [...MATTER, 'bright']) {
    const look = looks[m] = m === 'light' ? new THREE.MeshBasicMaterial({ color: '#eebb3c', transparent: true, depthWrite: false, fog: false }) : lookOf(kit, m);
    if (m === 'light') look.userData = { matter: m, side: new THREE.Color() };
    meshes[m] = m === 'light' ? new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), look, COUNT[m]) : kit.mesh(group, COUNT[m], look, m !== 'mask' && m !== 'bright');
    if (m === 'light') { meshes[m].frustumCulled = false; meshes[m].renderOrder = 5; group.add(meshes[m]); } else kit.warm(meshes[m], () => 0.6);
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3();
  let key = '', now = build(0, 0);

  return {
    group,
    now: () => now,
    /* i, p: which step and how much of it; clear: how far the glass has gone clear, 0 to 1; quiet: no mask and no light, while time
       runs by itself; dark: how far the light has gone out, while the mask is looked at closely */
    update({ i, p, clear = 0, quiet = false, dark = 0 }) {
      if (!group.visible) return now;
      const k = `${i}|${p.toFixed(4)}`;
      if (k !== key) {
        key = k;
        now = build(i, p);
        for (const m of [...MATTER, 'bright']) {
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
      /* the mask: what swallows the light, and what throws it on */
      for (const m of ['mask', 'bright']) { looks[m].opacity = (0.9 + 0.1 * dark) * now.hang; meshes[m].position.y = 40 * (1 - now.hang); meshes[m].castShadow = false; }
      looks.bright.color.set(BRIGHT); looks.bright.userData.side.set(BRIGHT);
      thrown.set([-HALF, HALF, BACK, 0], now.from ?? 0, FROM, quiet ? 0 : 0.72 * (1 - dark) * (now.shine ?? 0));
      looks.light.opacity = 0.34 * (1 - dark) * now.shine;
      meshes.bright.visible = !quiet && now.boxes.bright.length > 0; if (quiet) meshes.mask.visible = meshes.light.visible = false; else { meshes.mask.visible = now.boxes.mask.length > 0; meshes.light.visible = now.boxes.light.length > 0; }
      return quiet ? { ...now, hang: 0, hot: 0 } : now;
    },
    /* what can be looked at closely: each matter, all of it. clear: glass that has gone clear is looked through */
    things: clear => MATTER.filter(m => m !== 'light' && now.boxes[m].length).map(m => ({ id: m, boxes: m === 'mask' ? [...now.boxes.mask, ...now.boxes.bright] : now.boxes[m], entire: true, ...((m === 'glass' && clear > 0.5) || (m === 'mask' && now.hang < 0.5) ? { grip: [] } : {}) }))
  };
}
export { HALF, BACK };
