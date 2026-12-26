/* Atom: salt in water. A grain of sodium drags a coat of water with it, and the others make way. state.pinch, 0 to 1: how much of the salt is there;
   without it nothing here carries. The water is a clear body, of which only some molecules are drawn. Far too much salt for so little water, and chloride, its other half, is left out (words/en/brain.js says so) */

import { chance, createBalls, mix, smooth } from '../stack/parts.js';
import { plain, put as lay, random } from './look.js';

const GRAINS = 13, COAT = 4.9, WHITE = '#f4f1e9', GREY = '#d6d2c8';
export function salt(stage, group) {
  const { THREE } = stage, r = random(77), home = [], free = [], body = plain(THREE, '#a9c9d6'); Object.assign(body, { transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.25 });
  { const shape = new THREE.Shape(), X = 46.5, Z = 18.8, q = 3; shape.moveTo(-X + q, -Z); shape.lineTo(X - q, -Z); shape.quadraticCurveTo(X, -Z, X, -Z + q); shape.lineTo(X, Z - q); shape.quadraticCurveTo(X, Z, X - q, Z); shape.lineTo(-X + q, Z); shape.quadraticCurveTo(-X, Z, -X, Z - q); shape.lineTo(-X, -Z + q); shape.quadraticCurveTo(-X, -Z, -X + q, -Z); const g = new THREE.ExtrudeGeometry(shape, { depth: 10.6, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 4, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.7, 0); const m = lay(THREE, group, g, body); m.castShadow = m.receiveShadow = false; m.renderOrder = 3; }
  for (let i = 0; i < 6000 && home.length < GRAINS; i++) { const p = [(r() - 0.5) * 86, 5.2 + r() * 1.6, (r() - 0.5) * 28]; if (home.every(q => Math.hypot(q[0] - p[0], q[2] - p[2]) > 11)) home.push(p); }
  for (let i = 0; i < 12000 && free.length < 84; i++) { const p = [(r() - 0.5) * 88, 2 + r() * 7.4, (r() - 0.5) * 34]; if (free.every(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > 5)) free.push(p); }
  const coat = [[0.4, 0.1], [1.7, -0.2], [2.9, 0.25], [4.1, -0.1], [5.3, 0.3], [1, 1.35]].map(([a, h]) => [Math.cos(a) * Math.cos(h), Math.sin(h), Math.sin(a) * Math.cos(h)]), some = home.length * coat.length, N = free.length + some;
  const big = createBalls(stage, group, N, 'memory', 0.05), small = createBalls(stage, group, N * 2, 'memory', 0.05), grains = createBalls(stage, group, home.length, 'electron', 0.3);
  for (const [b, color] of [[big, WHITE], [small, GREY]]) { b.mesh.material.color.set(color); b.mesh.material.emissive.set(color); }
  /* a water: one large ball and two small ones, which look away from n */
  const way = Array.from({ length: N }, (_, i) => { const a = chance(i, 1) * 6.28, h = chance(i, 2) * 2 - 1, w = Math.sqrt(1 - h * h); return [w * Math.cos(a), h, w * Math.sin(a)]; });
  const water = (i, x, y, z, n, k) => { const s = [n[1] * 0.9 + 0.1, -n[0] * 0.9, n[2] * 0.2 + 0.4], l = Math.hypot(...s); big.put(i, x, y, z, Math.max(1e-4, 1.45 * k)); for (const q of [0, 1]) { const e = (q ? 1.05 : -1.05) / l * k; small.put(i * 2 + q, x + n[0] * 0.95 * k + s[0] * e, y + n[1] * 0.95 * k + s[1] * e, z + n[2] * 0.95 * k + s[2] * e, Math.max(1e-4, 0.82 * k)); } };
  const now = home.map(p => [...p, 0]), sodium = { id: 'salt', name: 'salt', balls: home.map(p => [...p, 2.6]), at: [-20, 8, 0] }, coats = { id: 'coat', name: 'coat', balls: home.map(p => [...p, 4.6]), at: [-17, 7, 2] }, wet = { id: 'water', name: 'water', boxes: [[-47, 47, 0, 11.8, -19.3, 19.3]], at: [-40, 11.6, 12] }, spots = [sodium, coats, wet];
  let gone = 0, named = -1;
  return { update(t, { pinch = 1, dt = 0, still }) {
    gone += dt * 0.011;
    home.forEach((p, i) => { const u = (p[0] / 88 + 0.5 + gone) % 1, there = smooth(i, i + 1, pinch * (GRAINS + 0.001)), k = there * smooth(0, 0.05, u) * smooth(1, 0.95, u), j = still ? 0 : 0.5; now[i] = [mix(-44, 44, u) + j * Math.sin(t * 1.3 + i * 2), p[1] + j * Math.sin(t * 1.7 + i), p[2] + j * Math.cos(t * 1.1 + i * 3), k]; const [x, y, z] = now[i]; grains.put(i, x, y, z, Math.max(1e-4, 1.55 * k)); coat.forEach((c, m) => { const turn = still ? 0 : 0.25 * Math.sin(t * 0.7 + i + m), v = [c[0] * Math.cos(turn) - c[2] * Math.sin(turn), c[1], c[0] * Math.sin(turn) + c[2] * Math.cos(turn)]; water(free.length + i * coat.length + m, x + v[0] * 3.1, y + v[1] * 3.1, z + v[2] * 3.1, v, k); }); });
    free.forEach((p, i) => {
      let [x, y, z] = p; if (!still) { x += 0.3 * Math.sin(t * 1.9 + i * 1.3); y += 0.3 * Math.sin(t * 2.3 + i * 2.1); z += 0.3 * Math.cos(t * 1.7 + i * 0.7); }
      for (const [a, b, c, k] of now) { if (k < 0.02) continue; const dx = x - a, dy = y - b, dz = z - c, d = Math.hypot(dx, dy, dz) || 1, room = COAT * k; if (d < room * 1.5) { const f = (room + d * (1 - room / (room * 1.5))) / d; x = a + dx * f; y = Math.max(1.4, b + dy * f); z = c + dz * f; } }
      water(i, x, y, z, way[i], 1);
    });
    big.send(); small.send(); grains.send();
    const seen = now.filter(q => q[3] > 0.6), fits = q => q && q[3] > 0.6 && q[0] < -7 && q[0] > -40;
    if (!fits(now[named])) named = now.reduce((m, q, i) => (fits(q) && q[0] < -14 && (m < 0 || q[2] > now[m][2]) ? i : m), -1);   // the name stays with one for as long as it can
    const left = now[named];
    sodium.balls = seen.map(q => [q[0], q[1], q[2], 2.6]); coats.balls = seen.map(q => [q[0], q[1], q[2], 4.6]);
    if (left) { sodium.at = [left[0], left[1] + 1.5, left[2]]; coats.at = [left[0] + 3.2, left[1] + 0.6, left[2] + 2]; }
    const want = left ? [sodium, coats, wet] : [wet]; if (want.length !== spots.length) spots.splice(0, 9, ...want);
  }, spots, door: null };
}
