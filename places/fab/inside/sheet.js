/* A cut piece as one smooth body: triangles that are laid anew whenever what it shows has changed, each corner with its own
   colour and the way it faces. Used by the two that grow and wear copper (fill.js, polish.js). */

const PALE = '#ece8de', ROUND = [[0, 0], [1, 0], [1, 1], [0, 1]];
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
    /* all of a picture of numbers that is half full or more, laid flat at z, its edge running where it is just half; nx, ny: how many numbers, at: where each of them lies. edge: told of every piece of
       that edge, from one point to the next, with the way it faces at both; */
    patch(f, nx, ny, at, z, color, edge = null) {
      const UP = [0, 0, 1], P = (x, y) => [x, y, z], steep = (i, j) => [f[j * nx + Math.max(0, i - 1)] - f[j * nx + Math.min(nx - 1, i + 1)], f[Math.min(ny - 1, j + 1) * nx + i] - f[Math.max(0, j - 1) * nx + i]], mix = (a, b, t) => a + (b - a) * t;
      for (let j = 0; j < ny - 1; j++) {
        let from = -1;
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i, all = i < nx - 1 && f[k] >= 0.5 && f[k + 1] >= 0.5 && f[k + nx] >= 0.5 && f[k + nx + 1] >= 0.5;
          if (all) { if (from < 0) from = i; continue; }
          if (from >= 0) { const [x0, y0] = at(from, j), [x1, y1] = at(i, j + 1); this.quad(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), UP, UP, color); from = -1; }
          if (i === nx - 1 || (f[k] < 0.5 && f[k + 1] < 0.5 && f[k + nx] < 0.5 && f[k + nx + 1] < 0.5)) continue;
          const pts = [], ways = [];   // ways: how its edge faces there, and whether it goes out; or null where it is a corner of the grid
          for (let c = 0; c < 4; c++) {
            const [a0, a1] = ROUND[c], [b0, b1] = ROUND[(c + 1) % 4], fa = f[k + a0 + a1 * nx], fb = f[k + b0 + b1 * nx], pa = at(i + a0, j + a1), pb = at(i + b0, j + b1);
            if (fa >= 0.5) { pts.push(P(...pa)); ways.push(null); }
            if (fa >= 0.5 !== fb >= 0.5) { const t = (0.5 - fa) / (fb - fa), ga = steep(i + a0, j + a1), gb = steep(i + b0, j + b1), gx = mix(ga[0], gb[0], t), gy = mix(ga[1], gb[1], t), l = Math.hypot(gx, gy) || 1; pts.push(P(mix(pa[0], pb[0], t), mix(pa[1], pb[1], t))); ways.push([gx / l, gy / l, 0, fa >= 0.5]); }
          }
          for (let q = 1; q < pts.length - 1; q++) tri(pts[0], pts[q], pts[q + 1], UP, UP, UP, color);
          if (edge) for (let q = 0; q < pts.length; q++) { const e = (q + 1) % pts.length; if (ways[q]?.[3] && ways[e] && !ways[e][3]) edge(pts[q], pts[e], ways[q], ways[e]); }
        }
      }
    },
    /* k: how pale it is: 1 as the factory behind, and so it can be exchanged for the next one */
    pale(k) { look.color.setScalar(1 - 0.94 * k); look.emissiveIntensity = k; },
    begin() { n = 0; }, end() { geometry.setDrawRange(0, n / 3); for (const k of ['position', 'normal', 'color']) { const a = geometry.attributes[k]; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n); a.needsUpdate = true; } }
  };
}
