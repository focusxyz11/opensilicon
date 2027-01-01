/* Light that comes from one side and strikes a mask from below, all of it: the mask throws only its drawing on. Used where a chip is
   printed (spot.js, wafer.js). The light is drawn as one slanted piece that is thinnest where it comes from, so that it covers nothing. */

export const BRIGHT = '#8fa6d6';   // what a mask throws light back with: a mirror, and no hole

export function createThrown(THREE, colour) {
  const g = new THREE.BufferGeometry(), at = new Float32Array(24), c = new THREE.Color(colour), tone = new Float32Array(32);
  for (let n = 0; n < 8; n++) tone.set([c.r, c.g, c.b, n < 4 ? 0.12 : 1], n * 4);
  g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('color', new THREE.BufferAttribute(tone, 4)); g.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  mesh.renderOrder = 4; mesh.frustumCulled = false; mesh.visible = false;
  return {
    mesh,
    /* r: what it strikes, [x0, x1, z0, z1] at the height y; from: where it comes from, [x, y, z] away; much: how bright */
    set([x0, x1, z0, z1], y, [dx, dy, dz], much) {
      mesh.visible = much > 0.01; if (!mesh.visible) return;
      [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(([x, z], n) => { at.set([x + dx, y + dy, z + dz], n * 3); at.set([x, y, z], n * 3 + 12); });
      g.attributes.position.needsUpdate = true; mesh.material.opacity = much;
    }
  };
}
