/* The kit's drawn marks, the same in every place: electrons (a shaded ball, an ink rim for Idea, a soft glow for
   Larger than life), the paper profile of Idea with its ink line, and the accent block that stands for what you
   set. The switch still makes its own copies of these (places/switch/index.js); new places take them from here. */

import { FLOWS, INK, PAPER, ACCENT } from './styles.js';

export function createMarks(stage) {
  const { THREE } = stage;
  const m4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), pos = new THREE.Vector3();
  const tones = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 196, 196, 196, 255, 232, 232, 232, 255, 255, 255, 255, 255]), 4, 1);
  tones.minFilter = tones.magFilter = THREE.NearestFilter;
  tones.needsUpdate = true;

  /* n electrons; put(i, x, y, z, r) places one, done(camera, rim, glow) sends them */
  function electrons(group, n) {
    const ball = new THREE.SphereGeometry(1, 24, 16), cyan = new THREE.Color(FLOWS.electron);
    const balls = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: cyan, emissive: cyan, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0 }), n);
    const rims = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true }), n);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, 'rgba(20,174,232,0.55)');
    grad.addColorStop(0.45, 'rgba(20,174,232,0.16)');
    grad.addColorStop(1, 'rgba(20,174,232,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), n);
    for (const m of [balls, rims, halo]) { m.frustumCulled = false; group.add(m); }
    halo.renderOrder = 2;
    let cam = quat;
    return {
      show(v) { balls.visible = rims.visible = halo.visible = v; },
      facing(camera) { cam = camera.quaternion; },
      put(i, x, y, z, r) {
        pos.set(x, y, z);
        balls.setMatrixAt(i, m4.compose(pos, quat.identity(), scl.setScalar(r)));
        rims.setMatrixAt(i, m4.compose(pos, quat, scl.setScalar(r * 1.16)));
        halo.setMatrixAt(i, m4.compose(pos, cam, scl.setScalar(r * 5.2)));
      },
      done(rim, glow) {
        for (const m of [balls, rims, halo]) m.instanceMatrix.needsUpdate = true;
        rims.material.opacity = rim;
        halo.material.opacity = glow;
        balls.material.emissiveIntensity = 0.25 + 0.35 * glow;
      }
    };
  }

  /* the paper profile of Idea over the places xs, `depth` deep, its front at z = `front`, with an ink line along its top
     from x = `from` on */
  function profile(group, xs, depth = 20, front = 0, from = -Infinity) {
    const geo = new THREE.BufferGeometry(), at = new Float32Array(xs.length * 12), idx = [], lineIdx = [];
    geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
    for (let i = 0; i < xs.length - 1; i++) {
      const a = i * 4, b = a + 4;
      idx.push(a, a + 1, b + 1, a, b + 1, b, a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
      if (xs[i] >= from) lineIdx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    }
    geo.setIndex(idx);
    const slab = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: PAPER, gradientMap: tones, transparent: true }));
    const lineGeo = new THREE.BufferGeometry(), lp = new Float32Array(xs.length * 6);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    lineGeo.setIndex(lineIdx);
    const line = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: INK, transparent: true, side: THREE.DoubleSide }));
    for (const m of [slab, line]) { m.frustumCulled = false; m.visible = false; m.position.z = front; group.add(m); }
    return {
      /* f(x): the height at x; bottom: where the slab's front ends; show: 0 to 1 */
      set(f, bottom, show) {
        slab.visible = line.visible = show > 0.01;
        if (!slab.visible) return;
        xs.forEach((x, i) => {
          const y = f(x), d = (f(x + 0.4) - f(x - 0.4)) / 0.8, n = Math.hypot(1, d), nx = -d / n, ny = 1 / n;
          at.set([x, y, -depth, x, y, 0, x, y, 0, x, bottom, 0], i * 12);
          lp.set([x + nx * 0.3, y + ny * 0.3, 0.05, x - nx * 0.3, y - ny * 0.3, 0.05], i * 6);   // drawn across the line, so it keeps its thickness on a slope
        });
        geo.attributes.position.needsUpdate = lineGeo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();
        slab.material.opacity = line.material.opacity = show;
      }
    };
  }

  /* a block in the accent colour: what you set, at Idea */
  function block(group) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshToonMaterial({ color: ACCENT, gradientMap: tones, transparent: true }));
    m.frustumCulled = false;
    m.visible = false;
    group.add(m);
    return m;
  }

  /* flat ink strokes, for what a cut has taken away but the picture still needs: n of them */
  function strokes(group, n) {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: INK, transparent: true }), n);
    m.frustumCulled = false;
    group.add(m);
    return {
      mesh: m,
      /* stroke i: a box [x0, x1, y0, y1, z0, z1] */
      put(i, b) { m.setMatrixAt(i, m4.compose(pos.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2), quat.identity(), scl.set(b[1] - b[0], b[3] - b[2], b[5] - b[4]))); },
      done(show) { m.instanceMatrix.needsUpdate = true; m.visible = show > 0.01; m.material.opacity = show; }
    };
  }

  return { electrons, profile, block, strokes };
}
