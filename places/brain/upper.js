/* The brain on the lab's own plates, the upper four: Mind, Machine, Package, Chip. Each is built in the form the plates of every
   machine have (places/stack/upper.js): (stage, group, b) gives { update(t, state), spots, door }, on a plate 100 wide and 44 deep with
   its top at y = 0. The colours mean what they mean there: cream remembers, blue is at work, grey waits or only carries, orange
   is on its way, cyan flows, copper brings power. The body and the brain are from scans (places/brain/data/). */

import { TONES, chance, mix, smooth, createBalls } from '../stack/parts.js';
import { plain, put, random, solid } from './look.js';

/* places on a brain that light up for a while and go out again: drawn, not recorded */
const lamps = (THREE, color, scale) => { const m = plain(THREE, color), u = { uT: { value: 0 }, uOn: { value: new THREE.Color(TONES.work) } }; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; uniform float uT; uniform vec3 uOn;
    float h3(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>\nfloat lamp = smoothstep(0.60, 0.74, n3(vAt * ${scale.toFixed(3)} + vec3(0.0, uT * 0.35, 0.0)) * 0.6 + n3(vAt * ${(scale * 2.7).toFixed(3)} + vec3(uT * 0.5, 3.0, 0.0)) * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, uOn, lamp * 0.88);`); }; m.customProgramCacheKey = () => `lamps${scale}`; return { m, u }; };

export const upper = data => {
  /* Mind: the same words. Behind them no list of layers but a web: every word wakes some of the same places */
  function mind(stage, group, b) {
    const { THREE } = stage, N = 8, step = 11.6, x = i => (i - (N - 1) / 2) * step, words = [], r = random(5);
    for (let i = 0; i < N; i++) words.push(b.add('memory', x(i) - 4.6, x(i) + 4.6, 0, 2.2, 10.5, 17.5));
    b.done();
    const M = 110, at = []; for (let i = 0; i < 6000 && at.length < M; i++) { const p = [(r() - 0.5) * 92, 1.3 + r() * 9.5, -17.5 + r() * 22]; if ((p[0] / 47) ** 2 + ((p[1] - 5) / 8.5) ** 2 + ((p[2] + 6) / 13) ** 2 > 1) continue; if (at.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 3.9)) at.push(p); }
    const n = at.length, joined = [], line = []; at.forEach((p, i) => at.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), j]).sort((a, c) => a[0] - c[0]).slice(1, 4).forEach(([, j]) => { if (!joined.some(([a, c]) => a === j && c === i)) joined.push([i, j]); }));
    const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 6), plain(THREE, '#b9b5ab'), joined.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), S = new THREE.Vector3(); joined.forEach(([i, j], k) => { A.set(...at[i]); B.set(...at[j]); S.copy(B).sub(A); const long = S.length(); q4.setFromUnitVectors(up, S.normalize()); rods.setMatrixAt(k, m4.compose(A.add(B).multiplyScalar(0.5), q4, S.set(1, long, 1))); }); rods.frustumCulled = false; group.add(rods);
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12), plain(THREE, '#ffffff'), n), c = new THREE.Color(), grey = new THREE.Color(TONES.wait), blue = new THREE.Color(TONES.work); at.forEach((p, i) => { dots.setMatrixAt(i, m4.makeScale(0.95, 0.95, 0.95).setPosition(...p)); dots.setColorAt(i, grey); }); dots.castShadow = true; dots.frustumCulled = false; group.add(dots);
    const lit = at.map(() => 0), runs = createBalls(stage, group, 14, 'moves');
    return { update(t) {
      const k = Math.floor(t / 2.6), u = t / 2.6 - k, w = k % N;
      at.forEach((p, i) => { const mine = chance(i, w) < 0.17 ? 1 : 0, want = mine * smooth(0.05, 0.3, u) * (1 - smooth(0.82, 1, u)); lit[i] = want; dots.setColorAt(i, c.copy(grey).lerp(blue, want)); }); dots.instanceColor.needsUpdate = true;
      let m = 0; at.forEach((p, i) => { if (m < 14 && chance(i, w) < 0.17) { const v = smooth(0.35 + 0.15 * chance(i, 3), 0.72, u), e = [x(w), 2.4, 12]; runs.put(m++, mix(p[0], e[0], v), mix(p[1], e[1], v) + 3 * Math.sin(v * 3.14), mix(p[2], e[2], v), 0.42 * smooth(0, 0.1, v) * (1 - smooth(0.93, 1, v))); } }); while (m < 14) runs.put(m++, 0, 0, 0, 0.0001); runs.send();
      words.forEach((q, i) => b.tint(q, 'memory', 'work', i === w ? smooth(0.6, 0.75, u) * (1 - smooth(0.92, 1, u)) : 0)); b.send();
    }, spots: [
      { id: 'words', name: 'words', boxes: [[x(0) - 4.6, x(N - 1) + 4.6, 0, 2.2, 10.5, 17.5]], at: [x(1), 2.4, 14] },
      { id: 'web', name: 'web', boxes: [[-46, 46, 1, 13.5, -19, 6]], at: [-34, 9, -8] },
      { id: 'down', boxes: [[-26, -14, 1, 9, -7, -1]], at: [-20, 9, -4], door: true }
    ], door: { at: [-20, 4, -4], wide: 12 } };
  }

  /* Machine: one person, from scans, lying on the plate. Copper: the vessels that bring the power and take the heat away. In the
     pile it is half as large, whole, and stays under the plate above; on its own plate it is cut off at the edge */
  function machine(stage, group) {
    const { THREE } = stage, all = new THREE.Group(), edge = { value: 47 }, s = 0.071, lay = (x, y, z) => [-(y - 1030) * s, 8.2 + (z - 20) * s, -x * s], P = data.person; group.add(all);
    const ends = m => { const old = m.onBeforeCompile; m.onBeforeCompile = q => { old?.(q); q.uniforms.uEdge = edge; if (!q.vertexShader.includes('vAt = position')) { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;'); } q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEdge;').replace('#include <clipping_planes_fragment>', 'if (vAt.x > uEdge) discard;\n#include <clipping_planes_fragment>'); }; m.customProgramCacheKey = () => 'ends' + (old ? old.toString().length : 0); return m; };
    put(THREE, all, solid(P.blood, lay), ends(plain(THREE, '#c4763f')));
    const top = lamps(THREE, '#e6c3aa', 0.3); put(THREE, all, solid(P.top, lay), top.m); put(THREE, all, solid(P.low, lay), plain(THREE, '#d3ad92'));
    /* the skin is only an edge, as breath on glass */
    const skin = new THREE.ShaderMaterial({ uniforms: { uEdge: edge, uC: { value: new THREE.Color('#7d7568') } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vAt; void main() { vAt = position; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 uC; uniform float uEdge; varying vec3 vN; varying vec3 vV; varying vec3 vAt; void main() { if (vAt.x > uEdge) discard; float e = pow(1.0 - abs(dot(normalize(vN), vV)), 1.7); gl_FragColor = vec4(uC, 0.07 + e * 0.5); }' }), body = put(THREE, all, solid(P.skin, lay), skin, false); body.renderOrder = 4; body.castShadow = true;
    const head = lay(0, 1590, 85);
    return { update(t, { open = 1 }) { top.u.uT.value = t; const k = mix(0.5, 1, open), dx = -16 * (1 - k); all.scale.setScalar(k); all.position.x = dx; edge.value = (47 - dx) / k; }, spots: [
      { id: 'heart', name: 'heart', boxes: [[-30, -2, 3, 17, -9, 9]], at: [-17, 15, 0] },
      { id: 'skin', boxes: [[-2, 47, 0.5, 17, -21, 21], [-30, -2, 0.5, 17, -21, -9], [-30, -2, 0.5, 17, 9, 21]], at: [20, 13, 0] },
      { id: 'down', boxes: [[head[0] - 9, head[0] + 9, 4, 21, head[2] - 6.5, head[2] + 6.5]], at: [head[0] + 2, 17.6, head[2]], door: true }
    ], door: { at: [head[0], 6, 0], wide: 13 } };
  }

  /* Package: the brain cut open at half its height. Between its regions run long fibres. Which region talks with which is drawn */
  const wide = 0.365, front = (x, y, z) => [-z, y, x];
  function pack(stage, group) {
    const { THREE } = stage, all = new THREE.Group(); group.add(all);
    const g = solid(data.cut.cut, (x, y, z) => front(x, y, z)), look = plain(THREE, '#ffffff'), kinds = lamps(THREE, '#dcb9a0', 0.045); kinds.m.onBeforeCompile = (old => s => { old(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float a; varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = a;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;').replace('float lamp =', 'if (vAt.y < -23.0) discard; float lamp =').replace('lamp * 0.88);', 'lamp * 0.88 * (1.0 - vA)); if (vA > 0.5) diffuseColor.rgb = vec3(0.86, 0.80, 0.69);'); })(kinds.m.onBeforeCompile); kinds.m.customProgramCacheKey = () => 'lamps-cut';
    put(THREE, all, g, kinds.m);
    const R = 14, rim = Array.from({ length: R }, (_, i) => { const a = (i + 0.5) / R * 6.28318; return [Math.cos(a) * 71 - 5, 1, Math.sin(a) * 52]; }), r = random(9), ways = [], own = [];
    for (let i = 0; i < R; i++) for (const d of [3, 5, 7]) { if (r() < 0.3) continue; const p = rim[i], q = rim[(i + d) % R], high = 9 + r() * 15, k = 0.12 + r() * 0.2, pts = [p, [mix(p[0], q[0], 0.22) * (1 - k), high, mix(p[2], q[2], 0.22) * (1 - k)], [mix(p[0], q[0], 0.5) * (1 - k * 2), high * 1.25, mix(p[2], q[2], 0.5) * (1 - k * 2)], [mix(p[0], q[0], 0.78) * (1 - k), high, mix(p[2], q[2], 0.78) * (1 - k)], q]; const c = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v)), false, 'centripetal'); ways.push(c); own.push(r()); put(THREE, all, new THREE.TubeGeometry(c, 40, 0.85, 7), plain(THREE, '#cbc6ba')); }
    const run = createBalls(stage, all, ways.length * 2, 'moves'), v = new THREE.Vector3(), ends = createBalls(stage, all, R, 'work', 0.05); rim.forEach((p, i) => ends.put(i, p[0], 2, p[2], 3.4)); ends.send();
    const spots = [
      { id: 'fibres', name: 'fibres', boxes: [[-21, 18, 10, 21, -14, 14]], at: [-11, 15, 3] },
      { id: 'region', name: 'region', balls: rim.map(p => [p[0] * wide, 9.4, p[2] * wide, 2.6]), at: [rim[8][0] * wide, 10.5, rim[8][2] * wide] },
      { id: 'down', boxes: [[-29, -20, 4, 9.5, 5, 13]], at: [-24, 9, 9], door: true }
    ], door = { at: [-24, 8, 9], wide: 8 }, first = structuredClone({ spots, door });
    /* a smaller brain takes everything on it along, and stands more to the left, so that the line does not cut it */
    const LEFT = -17, shrink = k => { const dx = LEFT * (1 - k) / 0.58, to = (v, i) => v * k + (i === 0 ? dx : 0); first.spots.forEach((s, n) => { const now = spots[n]; now.at = s.at.map(to); if (s.boxes) now.boxes = s.boxes.map(b => b.map((v, i) => to(v, i >> 1))); if (s.balls) now.balls = s.balls.map(b => b.map((v, i) => to(v, i))); }); door.at = first.door.at.map(to); door.wide = first.door.wide * k; all.position.x = dx; };
    let near = 1, kept = 1;
    return { spots, door, update(t, { far = 1, dt = 0, still, open = 1 }) { near += (far - near) * (still ? 1 : 1 - Math.exp(-Math.max(dt, 0.004) / 0.25)); kinds.u.uT.value = t; const s = wide * mix(0.42, 1, near), low = s * mix(0.66, 1, open); all.scale.setScalar(low); all.position.y = 23 * low;   // in the pile it stays under the plate above
      if (Math.abs(near - kept) > 1e-3) { kept = near; shrink(s / wide); }
      ways.forEach((c, i) => { for (const e of [0, 1]) { const u = (t * 0.17 / mix(0.3, 1, near) + own[i] + e * 0.5) % 1; c.getPointAt(e ? 1 - u : u, v); run.put(i * 2 + e, v.x, v.y, v.z, 2.5 * smooth(0, 0.06, u) * smooth(1, 0.94, u)); } }); run.send(); } };
  }

  /* Chip: the sheet that thinks, a few folds of it cut open. About 2.5 mm thick in life, its folds deep */
  function chip(stage, group) {
    const { THREE } = stage, NX = 260, NZ = 26, folds = 3, thick = 3.1, half = 45, w = 2 * half / folds;
    const line = (u, z) => { const p = u * folds + 0.045 * Math.sin(z * 0.13 + 1) + 0.02 * Math.sin(z * 0.31), a = p * 6.28318; return [(p - 0) * w - half + 4.6 * Math.sin(2 * a) * 0.72, 8.2 + 5.2 * Math.cos(a) + 0.7 * Math.sin(z * 0.2 + p * 3)]; };
    const both = z => { const o = [], i = []; for (let k = 0; k <= NX; k++) { const u = k / NX, p = line(u, z), q = line(Math.min(1, u + 1e-3), z), m = line(Math.max(0, u - 1e-3), z), dx = q[0] - m[0], dy = q[1] - m[1], l = Math.hypot(dx, dy) || 1; o.push(p); i.push([p[0] + dy / l * thick, Math.max(0.05, p[1] - dx / l * thick)]); } return [o, i]; };
    const pos = [], idx = [], rows = []; for (let j = 0; j <= NZ; j++) { const z = -20 + 40 * j / NZ, [o] = both(z); rows.push(o.map(p => pos.push(Math.max(-47, Math.min(47, p[0])), p[1], z) / 3 - 1)); }
    for (let j = 0; j < NZ; j++) for (let k = 0; k < NX; k++) { const a = rows[j][k], b = rows[j][k + 1], c = rows[j + 1][k], d = rows[j + 1][k + 1]; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); const top = lamps(THREE, '#dcb9a0', 0.2); top.m.side = THREE.DoubleSide; put(THREE, group, g, top.m);
    /* the cut in front: a band of cells, and under it the fibres, cream-white */
    const faces = (z, s) => { const [o, i] = both(z), P = [], T = [], F = [], G = [], cl = v => Math.max(-47, Math.min(47, v)); o.forEach((p, k) => { P.push(cl(p[0]), p[1], z, cl(i[k][0]), i[k][1], z); F.push(cl(i[k][0]), i[k][1], z, cl(i[k][0]), 0, z); if (k) { const a = (k - 1) * 2; T.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); G.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }); for (const [v, t, c, e] of [[F, G, '#efe7d6', 0], [P, T, '#c9967c', 0.06]]) { const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v.map((q, n) => (n % 3 === 2 ? q + e * s : q))), 3)); m.setIndex(t); m.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(v.map((_, n) => (n % 3 === 2 ? s : 0))), 3)); put(THREE, group, m, plain(THREE, c, { both: true })); } }; faces(20, 1); faces(-20, -1);
    /* cells in the cut, a few of very many */
    const [o, i] = both(20), r = random(3), cells = createBalls(stage, group, 330, 'work', 0.02), at = []; for (let k = 0; k < 330; k++) { const n = Math.floor(r() * NX), f = 0.14 + r() * 0.72; at.push([mix(o[n][0], i[n][0], f), mix(o[n][1], i[n][1], f), 20.1, r()]); } cells.mesh.material.color.set('#8d5f4c'); cells.mesh.material.emissiveIntensity = 0; at.forEach((p, k) => cells.put(k, Math.abs(p[0]) > 46.6 ? 0 : p[0], p[1], p[2], Math.abs(p[0]) > 46.6 || p[1] < 0.4 ? 0.0001 : 0.2 + 0.12 * p[3])); cells.send();
    return { update(t) { top.u.uT.value = t; }, spots: [
      { id: 'sheet', name: 'sheet', boxes: [[-47, 47, 7, 16, -20, 19.6]], at: [-30, 14.5, 10] },
      { id: 'cut', name: 'cut', boxes: [[-47, 47, 0, 15, 19.6, 20.8]], at: [-15, 6, 20] },
      { id: 'down', boxes: [[-44 + w * 0.98 - 4, -44 + w * 0.98 + 4, 10, 15.5, 13.6, 20.8]], at: [-44 + w * 0.98, 14, 17], door: true }
    ], door: { at: [-44 + w * 0.98, 13.6, 17], wide: 7 } };
  }
  return [mind, machine, pack, chip];
};
