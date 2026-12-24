/* A nerve cell of the thinking part of a brain, grown by rule from known shapes and sizes. Units: micrometres. */
import { THREE } from './look.js';
import { mix } from '../stack/parts.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* a branch as a tube that thins out; far: how far along the cell each point lies from its body */
function limb(out, pts, r0, r1, from, kind, sides = 7) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), long = c.getLength(), n = Math.max(3, Math.round(long / (kind === 2 ? 9 : 7))), f = c.computeFrenetFrames(n), at0 = out.p.length / 3, v = V(0, 0, 0);
  for (let i = 0; i <= n; i++) { const t = i / n, q = c.getPointAt(t), r = mix(r0, r1, Math.pow(t, 0.7)); for (let k = 0; k < sides; k++) { const a = k / sides * 6.28318; v.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)); out.p.push(q.x + v.x * r, q.y + v.y * r, q.z + v.z * r); out.n.push(v.x, v.y, v.z); out.d.push(from + t * long, kind); if (i < n) { const A = at0 + i * sides + k, B = at0 + i * sides + (k + 1) % sides; out.f.push(A, B, A + sides, B, B + sides, A + sides); } } }
  return from + long;
}
export function grow(r, { height = 330, axon = null, hero = false } = {}) {
  const out = { p: [], n: [], d: [], f: [] };
  /* the body: a rounded cone */
  const R = hero ? 9.5 : 7.5 + r() * 2.5, at0 = out.p.length / 3, m = 14, w = 16, prof = t => [Math.sin(Math.PI * Math.pow(t, 0.8)) * R * (1.12 - 0.45 * t), mix(-R * 0.95, R * 1.75, t)];
  for (let i = 0; i <= m; i++) for (let k = 0; k < w; k++) { const t = i / m, [q, y] = prof(t), [q2, y2] = prof(Math.min(1, t + 0.02)), [q0, y0] = prof(Math.max(0, t - 0.02)), a = k / w * 6.28318, s = 1 + 0.05 * Math.sin(a * 3 + t * 5), nx = y2 - y0, ny = q0 - q2, l = Math.hypot(nx, ny) || 1; out.p.push(Math.cos(a) * q * s, y, Math.sin(a) * q * s); out.n.push(Math.cos(a) * nx / l, ny / l, Math.sin(a) * nx / l); out.d.push(0, 0); if (i < m) { const A = at0 + i * w + k, B = at0 + i * w + (k + 1) % w; out.f.push(A, A + w, B, B, A + w, B + w); } }
  const walk = (p, dir, long, bend, step, pull = 0) => { const pts = [p.clone()], d = dir.clone().normalize(); let at = p.clone(); for (let s = 0; s < long; s += step) { d.add(V((r() - 0.5) * bend, (r() - 0.5) * bend + pull, (r() - 0.5) * bend)).normalize(); at = at.clone().addScaledVector(d, step); pts.push(at); } return [pts, d]; };
  /* the long branch up, its side branches and the tuft at its end */
  const [trunk, up] = walk(V(0, R * 1.3, 0), V((r() - 0.5) * 0.1, 1, (r() - 0.5) * 0.1), height, 0.13, 22, 0.05); let end = limb(out, trunk, 2.7, 1.15, R, 1);
  for (let i = 2; i < trunk.length - 2; i++) if (r() < 0.72) { const a = r() * 6.28318, [pts] = walk(trunk[i], V(Math.cos(a), 0.42, Math.sin(a)), 45 + r() * 55, 0.4, 13, 0.04); limb(out, pts, 0.95, 0.32, R + i * 22, 1, 5); }
  for (let i = 0; i < 6; i++) { const a = i + r(), [pts, d] = walk(trunk.at(-1), V(Math.cos(a) * 0.8, 1, Math.sin(a) * 0.8), 60 + r() * 40, 0.4, 13); limb(out, pts, 0.85, 0.32, end, 1, 5); const [q] = walk(pts[2], d.clone().add(V(r() - 0.5, 0.3, r() - 0.5)), 50, 0.45, 13); limb(out, q, 0.6, 0.28, end + 26, 1, 5); }
  /* the short ones round the foot, each forking */
  const feet = 5 + Math.floor(r() * 3);
  for (let i = 0; i < feet; i++) { const a = (i + r() * 0.6) / feet * 6.28318, dir = V(Math.cos(a), -0.32 + r() * 0.25, Math.sin(a)), p = V(Math.cos(a) * R * 0.7, -R * 0.35, Math.sin(a) * R * 0.7), [pts, d] = walk(p, dir, 42 + r() * 30, 0.36, 11), e = limb(out, pts, 1.7, 0.8, R, 1, 6);
    for (const s of [-1, 1]) { const side = V(-d.z, 0, d.x).multiplyScalar(s * 0.75), [q, d2] = walk(pts.at(-1), d.clone().add(side), 55 + r() * 45, 0.36, 12); limb(out, q, 0.8, 0.38, e, 1, 5); const [q3] = walk(q[2], d2.clone().add(side.multiplyScalar(-1.1)), 45 + r() * 30, 0.4, 12); limb(out, q3, 0.6, 0.3, e + 24, 1, 5); } }
  /* the fibre: bare for a little, then wrapped, with gaps */
  const line = axon ?? walk(V(0, -R * 0.8, 0), V((r() - 0.5) * 0.3, -1, (r() - 0.5) * 0.3), 420, 0.12, 30, -0.05)[0];
  limb(out, line, 0.75, 0.4, R, 2, 6);
  const c = new THREE.CatmullRomCurve3(line, false, 'centripetal'), L = c.getLength(), gaps = axon ? axon.gaps(c, L) : [0.12, 0.36, 0.6, 0.84, 1.01].map(t => t * L); if (!axon) gaps.unshift(28);
  for (let i = 0; i < gaps.length - 1; i++) { const a = gaps[i] + 0.8, b = Math.min(L, gaps[i + 1] - 0.8); if (b - a < 4) continue; const pts = []; for (let k = 0; k <= 10; k++) pts.push(c.getPointAt(mix(a, b, k / 10) / L)); limb(out, pts, 0.72, 0.72, R + a, 3, 7); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(out.n), 3)); g.setAttribute('d', new THREE.BufferAttribute(new Float32Array(out.d), 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(out.f), 1)); return g;
}

