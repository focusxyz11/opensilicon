/* A cut piece as one smooth body: triangles that are laid anew whenever what it shows has changed, each corner with its own
   colour and the way it faces. Used by the two that grow and wear copper (fill.js, polish.js). */

const PALE = '#ece8de';
export function createSheet(stage, most, material = {}) {
  const { THREE } = stage, geometry = new THREE.BufferGeometry(), at = new Float32Array(most * 9), to = new Float32Array(most * 9), by = new Float32Array(most * 9); let n = 0;
  for (const [k, a] of [['position', at], ['normal', to], ['color', by]]) geometry.setAttribute(k, new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage));
  const look = new THREE.MeshStandardMaterial({ roughness: 0.62, vertexColors: true, emissive: PALE, ...material }), mesh = new THREE.Mesh(geometry, look); look.emissiveIntensity = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const corner = (p, q, c) => { at.set(p, n); to.set(q, n); by[n] = c.r; by[n + 1] = c.g; by[n + 2] = c.b; n += 3; };
  /* three corners, the way each of them faces, and one colour; turned so that it is seen from where it faces */
  const tri = (a, b, c, na, nb, nc, color) => {
    if (n + 9 > at.length) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    corner(a, na, color); if ((uy * vz - uz * vy) * na[0] + (uz * vx - ux * vz) * na[1] + (ux * vy - uy * vx) * na[2] >= 0) { corner(b, nb, color); corner(c, nc, color); } else { corner(c, nc, color); corner(b, nb, color); }
  };
  return {
    mesh, tri, quad(a, b, c, d, na, nb, color) { tri(a, b, c, na, nb, nb, color); tri(a, c, d, na, nb, na, color); },   // a and d face one way, b and c another
    /* k: how pale it is: 1 as the factory behind, and so it can be exchanged for the next one */
    pale(k) { look.color.setScalar(1 - 0.94 * k); look.emissiveIntensity = k; },
    begin() { n = 0; }, end() { geometry.setDrawRange(0, n / 3); for (const k of ['position', 'normal', 'color']) { const a = geometry.attributes[k]; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n); a.needsUpdate = true; } }
  };
}
