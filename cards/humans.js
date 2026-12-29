/* Vases by the hundred, of which one person can look at sixty; and the same question in a chip, in AI and far from chips (cards/tools.js says how a scene is written). */
import { LOOKS, nearestOf, outline, vaseAt } from '../engines/looking.js';
import { FIRST, SHOWN, planAt, unbeaten } from '../engines/plans.js';
import { mix, rnd, S, PALE, WHITE, WOOD, AMBER, BLUE, GLOW, slab, rods, boxes } from './tools.js';

/* the vases are those of the question itself, in the order they were made (engines/looking.js). A person has sixty looks: they go to the first sixty, which stand in the light; the others stand in the dark.
   Blue is the one that comes nearest to the wish, of all that are made by now. The plans are those of engines/plans.js: blue are the ones that no other beats */
const SLIM = 0.8, TIMES = 10, vases = u => Math.round(LOOKS * TIMES ** u), plans = u => Math.round(FIRST * (SHOWN / FIRST) ** u), ALL = vases(1), IN = LOOKS / 5;   // IN: so many stand in a row in the light, five rows of them
/* where each one stands: the first in the middle, in front, and round them, as one goes on, all the others: [across, back] */
const places = (n, wide, deep) => { const l = []; for (let x = -40; x < 40; x++) for (let z = 0; z < 40; z++) l.push([x + 0.5, z, Math.max(Math.abs(x + 0.5) / wide, (z + 0.5) / deep)]); return l.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]).slice(0, n); };

export default {
  works: { hand: u => ({ made: vases(u) / LOOKS, near: nearestOf(LOOKS).off / nearestOf(vases(u)).off }), chip: u => ({ plans: plans(u) / FIRST, left: unbeaten(plans(u)).length / unbeaten(FIRST).length }) },
  look: { field: ['#a65b3f', '#c07c5d'], dark: true, zoom: 0.98, up: -8, tilt: 0.42, turn: 0.2, show: 0.5 },
  /* they stand on steps, so that each is seen; with more of them one stands farther off. All of them are one body, of which so much is drawn as is made */
  hand: h => {
    const { T } = h, g = h.group(), L = places(ALL, IN / 2, 5), RISE = 0.78, DEEP = 1.1, ROUND = 10, high = i => 1.05 + 0.2 * (i * 0.618 % 1);
    const body = (list, big) => {
      const p = [], q = [], at = [], tint = new T.Color(), c = [];
      list.forEach((n, j) => { const [x, z] = L[n], half = outline(vaseAt(n)).filter((_, k) => k % 3 === 0), s = high(n) * big; tint.set(n < LOOKS ? ['#fff6e4', '#f6e7cc', '#fffaf0'][n % 3] : ['#7d4a38', '#744231', '#86513e'][n % 3]);
        half.forEach(([w, t]) => { for (let k = 0; k <= ROUND; k++) { const a = k / ROUND * 2 * Math.PI; p.push(x + S(a) * w * SLIM * s, z * RISE + t * s, -z * DEEP + Math.cos(a) * w * SLIM * s); c.push(tint.r, tint.g, tint.b); } });
        const row = ROUND + 1, from = j * half.length * row; for (let y = 0; y < half.length - 1; y++) for (let k = 0; k < ROUND; k++) { const a = from + y * row + k; q.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); } at[j] = q.length; });
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setAttribute('color', new T.Float32BufferAttribute(c, 3)); b.setIndex(q); b.computeVertexNormals(); return [b, at];
    };
    /* the nearest of all, the nearest of those made before it, and so on, back into the light */
    const bests = [nearestOf(ALL).one]; while (bests.at(-1) >= LOOKS) bests.push(nearestOf(bests.at(-1)).one);
    const [every, ends] = body(L.map((_, i) => i), 1), some = h.mat('#ffffff', { rough: 0.6, two: true }); some.vertexColors = true; const crowd = h.mesh(every, some, g); crowd.frustumCulled = false;
    const ones = new Map(bests.map(n => [n, h.mesh(body([n], 1.2)[0], h.mat(BLUE, { rough: 0.4, two: true, glow: BLUE }), g)])), steps = boxes(h, g, 40, { rough: 0.95 });
    for (const m of ones.values()) m.material.emissiveIntensity = 0.25;
    return u => {
      const n = vases(u), { one } = nearestOf(n), now = LOOKS * TIMES ** u, wide = Math.sqrt(now / LOOKS), s = 36 / (IN * wide); crowd.geometry.setDrawRange(0, ends[n - 1]); for (const [k, m] of ones) m.visible = k === one;
      const rows = 1 + Math.max(...L.slice(0, n).map(p => p[1])); for (let z = 0; z < rows; z++) steps.put(z, [0, z * RISE / 2 - 0.3, -z * DEEP], [IN * wide + 1, z * RISE + 0.6, DEEP], null, z % 2 ? '#9d5840' : '#a65f46'); steps.done(rows);
      g.scale.setScalar(s); g.position.set(0, 0.6 * s, 0.5 * rows * DEEP * s);
    };
  },
  chip: h => {
    const g = h.group(), b = boxes(h, g, SHOWN * 7), L = places(SHOWN, 1, 2);
    return u => {
      const n = plans(u), side = Math.sqrt(FIRST * (SHOWN / FIRST) ** u), pitch = 32 / (side + 4 * u * (1 - u)), good = new Set(unbeaten(n)); let c = 0;
      for (let i = 0; i < n; i++) { const [x, z] = L[i], W = pitch * 0.84, up = good.has(i) ? 1 : 0, y = up * pitch * 0.14, X = x * pitch, Z = (side / 2 - 0.5 - z) * pitch; b.put(c++, [X, (y + pitch * 0.07) / 2, Z], [W, y + pitch * 0.07, W], null, up ? BLUE : h.ink);
        planAt(i).at.forEach(([bx, bz, w, d], k) => { const hi = pitch * (k < 2 ? 0.2 : 0.11); b.put(c++, [X + (bx + w / 2 - 0.5) * W * 0.94, y + pitch * 0.07 + hi / 2, Z + (bz + d / 2 - 0.5) * W * 0.94], [w * W * 0.94 - pitch * 0.025, hi, d * W * 0.94 - pitch * 0.025], null, up ? (k < 2 ? AMBER : k === 2 ? WHITE : '#dfe6f7') : k < 2 ? '#a8886a' : k === 2 ? '#8d8a84' : '#77746e'); }); }
      b.done(c);
    };
  },
  /* what somebody asked for stands on its easel, half done; what nobody asked for is finished, and there is more of it */
  ai: h => {
    const g = h.group(), n = 66, r = rnd(15), b = boxes(h, g, n * 2), P = [...Array(n)].map((_, i) => [i % 2 ? 11.5 : 0.4, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6, (r() - 0.5) * 0.22, i]), e = h.group(g);
    /* a vase as it is painted: flat, from its foot up to so much of its height */
    const half = outline(vaseAt(nearestOf(ALL).one)), paint = (to, col, from, upto, high) => h.mesh(new h.T.LatheGeometry(half.slice(from, upto).map(([w, t]) => new h.T.Vector2(w * SLIM * high, t * high)), 28), h.mat(col, { two: true }), to), top = [0, 1].map(() => { const v = paint(g, '#8f3f26', 0, 25, 6); v.scale.z = 0.05; return v; });
    e.position.set(-12.5, 0, 3); e.rotation.y = 0.5; const legs = rods(h, e, 3, WOOD); legs.rod(0, [-5, 0, 2.4], [-1, 25, -1.4], 0.8); legs.rod(1, [5, 0, 2.4], [1, 25, -1.4], 0.8); legs.rod(2, [0, 0, -8], [0, 24, -1.6], 0.8); legs.done(); const f = h.group(e); f.position.set(0, 7, 1.7); f.rotation.x = -0.155;
    slab(h, f, 0, -0.4, 0.5, 13, 0.8, 1.8, WOOD); slab(h, f, 0, 6, 0.3, 12.4, 12, 0.7, WHITE); for (const v of [paint(f, BLUE, 0, 13, 10), paint(f, '#dbe3f5', 12, 25, 10)]) { v.position.set(0, 0.8, 0.6); v.scale.z = 0.05; }
    return u => {
      const k = 2 + Math.round(u ** 1.2 * (n - 2)); for (let i = 0; i < k; i++) { const [x, dx, dz, a] = P[i], y = 0.4 + Math.floor(i / 2) * 0.72; b.put(i * 2, [x + dx, y, dz - 2], [10.6, 0.66, 8.6], [0, a, 0], WHITE); b.put(i * 2 + 1, [x + dx, y + 0.12, dz - 2], [9.4, 0.62, 7.4], [0, a, 0], ['#d98f6b', '#d39a72', '#dc9a77'][i % 3]); } b.done(k * 2);
      top.forEach((v, j) => { const i = k - 1 - (k - 1 - j) % 2, [x, dx, dz, a] = P[i]; v.position.set(x + dx + 3 * S(a), 0.4 + Math.floor(i / 2) * 0.72 + 0.46, dz - 2 + 3 * Math.cos(a)); v.rotation.set(-Math.PI / 2, 0, a); });
    };
  },
  beyond: h => {
    const g = h.group(), r = rnd(27), n = 15, ONE = 12, b = boxes(h, g, n * 20), P = [...Array(n)].map((_, i) => [((i % 5) - 2) * 8.2 + (r() - 0.5) * 1.2, (Math.floor(i / 5) - 1) * 8.6 + (r() - 0.5) * 1.2, 7 + r() * 10]), [X, Z] = P[ONE], cone = h.mesh(new h.T.ConeGeometry(5.4, 13, 40, 1, true), h.mat('#ffd98a', { see: 0.3, glow: GLOW, two: true }), g), arm = rods(h, g, 2, h.ink); cone.castShadow = false;
    cone.position.set(X, 8.6, Z); arm.rod(0, [X, 15, Z], [X + 9, 25, Z - 9], 0.8); arm.rod(1, [X + 9, 25, Z - 9], [X + 13, 0, Z - 21], 0.9); arm.done();
    return u => { let c = 0; P.forEach(([x, z, m], i) => { const k = i === ONE ? 2 : Math.round(mix(2, i > 9 ? m * 0.45 : m, u)); for (let j = 0; j < k; j++) b.put(c++, [x + S(i * 7 + j) * 0.4, 0.5 + j, z], [6.4, 0.86, 7.2], [0, S(j * 3 + i) * 0.12, 0], i === ONE ? '#fff3d0' : j % 5 === 2 ? '#c98b6a' : j % 4 ? WHITE : PALE); }); b.done(c); };
  }
};
