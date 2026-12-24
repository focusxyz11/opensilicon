/* The brain on the lab's own plates, the lower four: Block, Gate, Switch, Atom (places/brain/upper.js says how they are built). The
   gate in the cell's skin is atom by atom as it was measured, shut and open; the branch and the cell are grown by rule. */

import { TONES, mix, smooth, createBalls } from '../stack/parts.js';
import { balls, ints, plain, put, random, tube } from './look.js';
import { grow } from './cell.js';

export const lower = data => {
  /* Block: one branch and its contact points. Each keeps how strong it is, and uses it where it is kept */
  function block(stage, group) {
    const { THREE } = stage, r = random(23), N = 22, wood = plain(THREE, '#d9c3ae'), grey = plain(THREE, '#cbc6ba'), cream = plain(THREE, TONES.memory), pts = Array.from({ length: 9 }, (_, i) => [-49 + i * 12.25, 6 + 0.9 * Math.sin(i * 1.7), 1.6 * Math.sin(i * 1.1)]), branch = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    put(THREE, group, new THREE.TubeGeometry(branch, 90, 2.3, 14), wood);
    const flash = [], ways = []; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, c = branch.getPointAt(u), a = [-0.35, 0.55, 1.35, 2.15, 3.35][i % 5] + (r() - 0.5) * 0.3, dir = [0.25 * (r() - 0.5), Math.sin(a), Math.cos(a)], size = 1.05 + r() * r() * 2.1, neck = 4.6, h = [c.x + dir[0] * neck, c.y + dir[1] * neck, c.z + dir[2] * neck];
      put(THREE, group, tube(THREE, [[c.x, c.y, c.z], h], 0.5), wood); const head = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 16), cream.clone()); head.position.set(...h); head.castShadow = head.receiveShadow = true; group.add(head);
      const off = size + 1.25, e = [h[0] + dir[0] * off, h[1] + dir[1] * off, h[2] + dir[2] * off], side = dir[2] >= 0 ? 1 : -1, end = [e[0] + (r() - 0.5) * 9, Math.max(1.2, e[1] + 1 + r() * 3), side * 21.5], end0 = [mix(e[0], end[0], 0.5), Math.max(e[1], end[1]) + 1.6, mix(e[2], end[2], 0.55)], cup = new THREE.Mesh(new THREE.SphereGeometry(size * 0.86, 20, 14), grey); cup.position.set(...e); cup.castShadow = true; group.add(cup);
      const way = new THREE.CatmullRomCurve3([end, end0, e].map(p => new THREE.Vector3(...p)), false, 'centripetal'); put(THREE, group, new THREE.TubeGeometry(way, 26, 0.42, 7), grey); flash.push({ head, u, size, own: r(), cup: e }); ways.push(way); }
    const come = createBalls(stage, group, N, 'moves'), go = createBalls(stage, group, N, 'work'), v = new THREE.Vector3(), base = new THREE.Color(TONES.memory), on = new THREE.Color(TONES.work), high = flash.reduce((a, f) => (f.head.position.x < 0 && f.head.position.y > a.head.position.y ? f : a)), top = { at: [high.head.position.x, high.head.position.y + high.size, high.head.position.z] };
    return { update(t) { flash.forEach((f, i) => { const k = (t * 0.22 + f.own) % 1; ways[i].getPointAt(Math.min(1, k / 0.42), v); come.put(i, v.x, v.y, v.z, k < 0.42 ? 0.78 : 0.0001); const hit = k > 0.42 ? Math.max(0, 1 - (k - 0.42) / 0.22) : 0; f.head.material.color.copy(base).lerp(on, hit * 0.9); const q = f.u + (k - 0.46) * 1.1; if (k > 0.46 && q < 1) { branch.getPointAt(q, v); go.put(i, v.x, v.y + 2.35, v.z, 0.25 + 0.3 * f.size * (1 - (k - 0.46) * 1.2)); } else go.put(i, 0, 0, 0, 0.0001); }); come.send(); go.send(); },
      spots: [
      { id: 'contact', name: 'contact', balls: flash.map(f => [...f.head.position.toArray(), f.size * 1.9]), at: top.at },
      { id: 'ending', balls: flash.map(f => [...f.cup, f.size * 1.6]), at: flash[3].cup },
      { id: 'branch', name: 'branch', boxes: [[-41, 49, 3, 9.6, -4.4, 4.4]], at: [-31, 8.4, 0] },
      { id: 'down', boxes: [[-49, -41, 2.4, 9.6, -4.4, 4.4]], at: [-45, 8.4, 0], door: true }
    ], door: { at: [-46, 5.6, 0], wide: 8 } };
  }

  /* Gate: one nerve cell, laid along the plate: it listens at the left, decides in its body, and speaks to the right */
  function gate(stage, group) {
    const { THREE } = stage, g = grow(random(37), { height: 250, hero: true }), p = g.attributes.position, s = 0.118; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, -y * s * (y < 0 ? 0.92 : 1) - 13, 5.4 + Math.max(-4.6, Math.min(6, x * s * 0.55)), z * s * 1.25); } g.computeVertexNormals();
    /* where its fibre runs, from beyond the gate that is gone into to its end */
    const kind = g.attributes.d, run = [[1e9, -1e9], [1e9, -1e9]]; let mid = null; for (let i = 0; i < p.count; i++) if (kind.getY(i) > 1.5 && p.getX(i) > 11.5) { [p.getY(i), p.getZ(i)].forEach((v, k) => { run[k] = [Math.min(run[k][0], v - 0.4), Math.max(run[k][1], v + 0.4)]; }); if (!mid || Math.abs(p.getX(i) - 26) < Math.abs(mid[0] - 26)) mid = [p.getX(i), p.getY(i), p.getZ(i)]; }
    let gap = null; for (let i = 0; i < p.count; i++) if (kind.getY(i) > 1.5 && (!gap || Math.abs(p.getX(i) - 9) < Math.abs(gap[0] - 9))) gap = [p.getX(i), p.getY(i), p.getZ(i)];
    const u = { uT: { value: 0 }, uOn: { value: new THREE.Color(TONES.work) }, uGo: { value: new THREE.Color(TONES.moves) } }, m = plain(THREE, '#d9c3ae', { both: true }); m.onBeforeCompile = q => { Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 d; varying vec2 vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = d; if (d.y > 0.5) transformed += normal * 0.26;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vD; uniform float uT; uniform vec3 uOn; uniform vec3 uGo;').replace('#include <color_fragment>', `#include <color_fragment>
      /* what comes in walks toward the body; when enough has come, it fires, and the pulse walks out along the fibre */
      float k = fract(uT * 0.3), fibre = step(1.5, vD.y), limb_ = step(0.5, vD.y) * (1.0 - fibre), fat = step(2.5, vD.y); if (fat > 0.5) diffuseColor.rgb = vec3(0.90, 0.86, 0.77);
      float in_ = 330.0 * (1.0 - smoothstep(0.0, 0.42, k)), a = limb_ * exp(-pow((vD.x - in_) / 22.0, 2.0)) * smoothstep(0.42, 0.36, k), soma = (1.0 - step(0.5, vD.y)) * smoothstep(0.30, 0.44, k) * (1.0 - smoothstep(0.52, 0.72, k)), out_ = (k - 0.44) / 0.5 * 420.0, b = fibre * step(0.44, k) * exp(-pow((vD.x - out_) / 20.0, 2.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, uGo, clamp(a + b, 0.0, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, uOn, soma);`); }; put(THREE, group, g, m);
    return { update(t) { u.uT.value = t; }, spots: [
      { id: 'body', name: 'body', balls: [[-13, 5.4, 0, 4.2]], at: [-13, 8, 0] },
      { id: 'listens', name: 'listens', boxes: [[-48, -15, 0.4, 12, -20, 20]], at: [-36, 9, 5] },
      { id: 'speaks', name: 'speaks', boxes: [[11.5, 60, ...run[0], ...run[1]]], at: [mid[0], mid[1] + 0.6, mid[2]] },
      { id: 'down', boxes: [[6.5, 11.5, gap[1] - 2, gap[1] + 2, gap[2] - 2.5, gap[2] + 2.5]], at: [9, gap[1] + 1, gap[2]], door: true }
    ], door: { at: [9, gap[1], gap[2]], wide: 5 } };
  }

  /* Switch: the gate in the cell's skin, atom by atom as measured, shut and open (Protein Data Bank 6P6W and 5VB8) */
  function switch_(stage, group) {
    const { THREE } = stage, d = data.gate, all = new THREE.Group(), s = 2.5, r = random(17); all.scale.setScalar(s); all.position.set(0, 7.6, 6); group.add(all);
    const a = ints(d.a, Int16Array), e = ints(d.b, Int16Array), kind = ints(d.g, Uint8Array), da = ints(d.da, Uint8Array), db = ints(d.db, Uint8Array), any = c => c[Math.floor(r() * c.length)], atoms = [], hands = [], fat = [];
    for (let i = 0; i < kind.length; i++) { const p = [0, 1, 2].map(k => a[i * 3 + k] / 1000), q = [0, 1, 2].map(k => e[i * 3 + k] / 1000), z = Math.max(p[2], q[2]), x = Math.min(Math.abs(p[0]), Math.abs(q[0])), arm = x >= 2.5, face = arm ? (p[0] > 0 ? -0.2 : 0.18) : 0.12; if (z > face && (kind[i] !== 2 || !arm)) continue; atoms.push({ at: p, to: q, r: 0.19, color: any(kind[i] === 1 ? ['#f6e8c6', '#f0dfb8'] : ['#4d80e8', '#5f8eec', '#4376dd']), deep: da[i] / 255 * 0.5, deepTo: db[i] / 255 * 0.5 }); }
    for (const t of d.tips) if (!(t[2] > 0.12 && Math.abs(t[0]) < 2.5)) hands.push({ at: t.slice(0, 3), to: t.slice(3), r: 0.36, color: '#ffffff' });
    const inside = (x, z) => { const u = Math.abs(x), v = Math.abs(z); return (u < 2.4 && v < 2.4) || (u < 5.1 && v < 1.55) || (v < 5.1 && u < 1.55); }; for (let j = 0; j < 14; j++) for (let i = -23; i <= 23; i++) { const x = (i + (j % 2) / 2) * 0.82, z = -0.2 - j * 0.71; if (Math.abs(x) > 18.4 || inside(x, z)) continue; for (const k of [1, -1]) { fat.push({ at: [x + (k < 0 ? 0.3 : 0), k * 1.95, z], r: 0.43, color: any(['#c9c5ba', '#c2beb2', '#d0ccc2']) }); if (j < 2) for (const h of [-0.17, 0.17]) for (let n = 0; n < 7; n++) fat.push({ at: [x + h + (k < 0 ? 0.3 : 0), k * (1.53 - n * 0.215), z], r: 0.155, color: '#dedacf' }); } }
    const body = balls(atoms, { gloss: 0.08 }), own = balls(hands, { gloss: 0.2 }); all.add(balls(fat, { gloss: 0.06 }).mesh, body.mesh, own.mesh); const under = put(THREE, all, new THREE.BoxGeometry(37, 3.4, 9).translate(0, 0, -5.4), plain(THREE, '#d3cfc4')); under.castShadow = true;
    const n = 34, salt = createBalls(stage, all, n, 'electron'), home = Array.from({ length: n }, (_, i) => [i < 12 ? (r() - 0.5) * 6 : (r() - 0.5) * 34, 3 + r() * 2.6, i < 12 ? -r() * 1.6 : -r() * 8]);
    return { update(t) { const c = (t * 0.22) % 1, on = smooth(0.12, 0.2, c) * (1 - smooth(0.62, 0.7, c)); body.morph.value = own.morph.value = on; home.forEach((h, i) => { const k = i < 12 ? (c - 0.2 - i * 0.03) / 0.16 : -1; if (k > 0 && k < 1) salt.put(i, mix(h[0], 0, Math.min(1, k * 3)), mix(h[1], -4.6, k), mix(h[2], 0.05, Math.min(1, k * 3)), 0.3); else salt.put(i, h[0] + 0.15 * Math.sin(t * 1.7 + i), h[1] + 0.15 * Math.cos(t * 1.3 + i * 2), h[2], k >= 1 ? 0.3 * smooth(0.9, 1, c) + 1e-4 : 0.3); }); salt.send(); },
      spots: [
      { id: 'arm', name: 'arm', boxes: [[-13, -6.2, 1.6, 14.6, -8, 7], [6.2, 13, 1.6, 14.6, -8, 7]], at: [-10.5, 9, 6] },
      { id: 'middle', boxes: [[-6.2, 6.2, 1.6, 12.6, -8, 7]], at: [0, 9, 6] },
      { id: 'fat', name: 'fat', boxes: [[-46, -13, 1.6, 13.6, -17, 7], [13, 46, 1.6, 13.6, -17, 7]], at: [-32, 8, 6] },
      { id: 'down', boxes: [[-5, 5, 12.6, 17, 1, 9]], at: [0, 15, 5], door: true }
    ], door: { at: [0, 13.4, 5], wide: 9 } };
  }

  /* Atom: salt in water. Each grain wears a coat of water; it has to slip out of most of it to pass the gate */
  function atom(stage, group) {
    const r = random(77), list = [], ions = [], free = p => ions.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 7.4);
    for (let i = 0; i < 4000 && ions.length < 15; i++) { const p = [(r() - 0.5) * 88, 5 + r() * 3.6, (r() - 0.5) * 32]; if (free(p)) ions.push(p); }
    const drop = (p, toward) => { const a = r() * 6.28, h = r() * 2 - 1, f = toward ? toward.map((v, k) => p[k] - v) : [Math.cos(a), h, Math.sin(a)], l = Math.hypot(...f) || 1, n = f.map(v => v / l), side = [n[1] * 0.9 + 0.1, -n[0] * 0.9, n[2] * 0.2 + 0.4], w = Math.hypot(...side); list.push({ at: p, r: 1.45, color: '#f4f1e9' }); for (const s of [-1, 1]) list.push({ at: p.map((v, k) => v + n[k] * 0.95 + s * side[k] / w * 1.05), r: 0.82, color: '#d6d2c8' }); };
    const left = ions.reduce((a, p) => (p[0] < -8 && p[0] > -34 && p[2] > a[2] ? p : a), [-20, 6, -99]), near = []; for (const c of ions) for (const [a, h] of [[0.4, 0.1], [1.7, -0.2], [2.9, 0.25], [4.1, -0.1], [5.3, 0.3], [1, 1.35]]) { const p = [c[0] + Math.cos(a) * Math.cos(h) * 3.1, c[1] + Math.sin(h) * 3.1, c[2] + Math.sin(a) * Math.cos(h) * 3.1]; near.push(p); drop(p, c); }
    const far = []; for (let i = 0; i < 9000 && far.length < 150; i++) { const p = [(r() - 0.5) * 96, 1.6 + r() * 8.5, (r() - 0.5) * 40]; if (near.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 2.9) && ions.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 3.4) && far.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 3.3)) { far.push(p); drop(p); } }
    group.add(balls(list, { gloss: 0.08, wander: 0.16 }).mesh, balls(ions.map(at => ({ at, r: 1.55, color: '#2fc2fa' })), { gloss: 0.4, wander: 0.16 }).mesh);
    return { update() {}, spots: [
      { id: 'salt', name: 'salt', balls: ions.map(p => [...p, 2.6]), at: [left[0], left[1] + 1.5, left[2]] },
      { id: 'coat', name: 'coat', balls: ions.map(p => [...p, 4.6]), at: [left[0] + 3.2, left[1] + 0.6, left[2] + 2] },
      { id: 'water', boxes: [[-48, 48, 0, 11.5, -21, 21]], at: [30, 9, 10] }
    ], door: null };
  }
  return [block, gate, switch_, atom];
};
