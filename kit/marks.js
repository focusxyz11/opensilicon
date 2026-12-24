/* The kit's drawn marks, the same in every place: electrons (a shaded ball, an ink rim for Idea, a soft glow for
   Larger than life), the paper profile of Idea with its ink line, a line by itself, a glow, and the accent block that
   stands for what you set. */

import { FLOWS, INK, PAPER, ACCENT, hexToRgb } from './styles.js';

export function createMarks(stage) {
  const { THREE } = stage;
  const m4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), pos = new THREE.Vector3();
  const tones = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 196, 196, 196, 255, 232, 232, 232, 255, 255, 255, 255, 255]), 4, 1);
  tones.minFilter = tones.magFilter = THREE.NearestFilter;
  tones.needsUpdate = true;

  /* a soft glow in a colour of the kit, as a texture: `strong` within `inner` of its middle (of 64), `weak` at `mid` of the way out, and gone at the edge */
  function glow(hex, inner, strong, mid, weak) {
    const c = document.createElement('canvas'), rgb = hexToRgb(hex).map(v => Math.round(v * 255));
    c.width = c.height = 128;
    const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, inner, 64, 64, 64);
    for (const [at, a] of [[0, strong], [mid, weak], [1, 0]]) grad.addColorStop(at, `rgba(${rgb},${a})`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* n electrons; put(i, x, y, z, r) places one, done(rim, glow, lit) sends them: how strong their ink and their glow are, and how bright they are themselves */
  function electrons(group, n) {
    const ball = new THREE.SphereGeometry(1, 24, 16), cyan = new THREE.Color(FLOWS.electron);
    const balls = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: cyan, emissive: cyan, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0 }), n);
    const rims = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true }), n);
    const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glow(FLOWS.electron, 8, 0.55, 0.45, 0.16), transparent: true, depthWrite: false, toneMapped: false }), n);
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
      done(rim, glow, lit = glow) {
        for (const m of [balls, rims, halo]) m.instanceMatrix.needsUpdate = true;
        rims.material.opacity = rim;
        halo.material.opacity = glow;
        balls.material.emissiveIntensity = 0.25 + 0.35 * lit;
      }
    };
  }

  /* an ink line over the places xs, `half` its thickness and a little in front of what it runs on (`out`); dash(i): whether piece i is drawn */
  function line(group, xs, half = 0.3, out = 0.05, dash = () => true) {
    const geo = new THREE.BufferGeometry(), at = new Float32Array(xs.length * 6), idx = [];
    geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
    for (let i = 0; i < xs.length - 1; i++) if (dash(i)) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK, transparent: true, side: THREE.DoubleSide }));
    mesh.frustumCulled = mesh.visible = false;
    group.add(mesh);
    return {
      mesh,
      set(f, show) {
        mesh.visible = show > 0.01;
        if (!mesh.visible) return;
        xs.forEach((x, i) => {
          const y = f(x), d = (f(x + 0.4) - f(x - 0.4)) / 0.8, n = Math.hypot(1, d), nx = -d / n, ny = 1 / n;
          at.set([x + nx * half, y + ny * half, out, x - nx * half, y - ny * half, out], i * 6);   // drawn across the line, so it keeps its thickness on a slope
        });
        geo.attributes.position.needsUpdate = true;
        mesh.material.opacity = show;
      }
    };
  }

  /* the paper profile of Idea over the places xs, `depth` deep, its front at z = `front`, with an ink line along its top
     from x = `from` on */
  function profile(group, xs, depth = 20, front = 0, from = -Infinity) {
    const geo = new THREE.BufferGeometry(), at = new Float32Array(xs.length * 12), idx = [];
    geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
    for (let i = 0; i < xs.length - 1; i++) {
      const a = i * 4, b = a + 4;
      idx.push(a, a + 1, b + 1, a, b + 1, b, a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
    }
    geo.setIndex(idx);
    const slab = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: PAPER, gradientMap: tones, transparent: true }));
    slab.frustumCulled = slab.visible = false;
    group.add(slab);
    const ink = line(group, xs, 0.3, 0.05, i => xs[i] >= from);
    slab.position.z = ink.mesh.position.z = front;
    return {
      /* f(x): the height at x; bottom: where the slab's front ends; show: 0 to 1 */
      set(f, bottom, show) {
        ink.set(f, show);
        slab.visible = show > 0.01;
        if (!slab.visible) return;
        xs.forEach((x, i) => {
          const y = f(x);
          at.set([x, y, -depth, x, y, 0, x, y, 0, x, bottom, 0], i * 12);
        });
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();
        slab.material.opacity = show;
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

  return { electrons, line, profile, glow, block, strokes };
}
