/* The machine that prints with the finest light, cut open along the way the light takes: a drop of tin is hit twice and glows, a
   bowl gathers the glow, four mirrors shape it, the mask takes the drawing out of it, six mirrors make that small, and the wafer
   catches it, one place after another, while the next wafer is measured. What moves, and how fast, is from
   engines/tools/print.js, slowed (slower). Kept: how many mirrors, which way each throws the light, how the mask and the wafer
   move against each other, the 96 places, how much is slowed. Given up: sizes; the inside is drawn several times too large, for
   light a few centimetres wide to be seen; and the light is drawn so that the last of it can still be seen. Drawn round its own middle,
   its open side toward +z. */

import { PLACES, SMALLER, DROPS, MIRRORS, LIGHT, SPOT, speedAt, spotAt, leftAfter } from '../../../engines/tools/print.js';
import { making } from '../../../engines/data/making.js';
import { INK } from '../../../kit/styles.js';
import { PAINT, OWN } from '../look.js';

const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const Z = -0.7, FAR = -2.8, NEAR = 1, LOW = 0.35, HIGH = 8.75, LEFT = -6.5, WALL = -2.1, RIGHT = 6.45, ROOF = 5, T = 0.15;   // the two rooms, and the plane the light lies in
/* the way of the light: the drop, where the bowl gathers it, four mirrors, the mask, six mirrors, the wafer. [x, y, how wide the light is, how large the mirror] */
const AIM = [Math.cos(0.576), Math.sin(0.576)], GATHERS = [-2.3, 3.9], LONG = 2.7, DROP = [GATHERS[0] - LONG * AIM[0], GATHERS[1] - LONG * AIM[1]];
export const WAY = [[...GATHERS, 0.05], [0.385, 5.64, 0.34, 0.46], [-1.4, 6.5, 0.3, 0.42], [-0.1, 7.9, 0.26, 0.38], [1.4, 6.36, 0.22, 0.34], [2, 8.1, 0.17], [3, 5.2, 0.25, 0.36], [3.6, 7.2, 0.23, 0.34], [4.3, 4.9, 0.19, 0.32], [5.1, 7, 0.27, 0.4], [5.5, 2.95, 0.3, 0.44], [4.3, 4.2, 0.46, 0.64], [4.1, 1.34, 0.05]];
export const MASK = 1 + MIRRORS[0];
const R = 0.9, MM = R / 150, LINE = 33 * MM, ACROSS = 26 * MM, TABLE = 1, TOP = 1.33, WATCH = 0.1;   // the wafer, and how large a place on it is
/* the places on the wafer, as many as ASML tries its machines on: those nearest the middle, one column after another */
export const GRID = (() => {
  const all = []; for (let i = -6; i <= 6; i++) for (let j = -7; j <= 7; j++) all.push([i * LINE, (j + 0.5) * ACROSS, i]);
  const near = all.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])).slice(0, PLACES);
  return near.sort((a, b) => a[2] - b[2] || (a[2] % 2 ? b[1] - a[1] : a[1] - b[1]));
})();
export const SLOWER = { all: 10, drop: 150000 };
const TRACE = 0.24, BLOW = 3e-6, HOLD = 0.75;   // what stays of the light between two places, so that its way can be seen; between the two blows, in seconds; how long a flash is held for the eye, in seconds of the visitor

export function createPrint(stage) {
  const { THREE } = stage, group = new THREE.Group(), tone = (c, more = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...more });
  const M = { shell: tone(PAINT.shell), cut: tone(PAINT.cut), hollow: tone(PAINT.hollow, { roughness: 1 }), grey: tone(PAINT.grey), dark: tone(PAINT.dark), pale: tone('#eef2f8', { roughness: 0.35 }), wafer: tone(PAINT.wafer), blue: tone(PAINT.blue), tin: tone('#ffffff', { roughness: 0.35, emissive: '#555a66' }), ink: tone(INK) };
  /* light is thick in its middle and thin at its edge, for one looks through less of it there */
  const shine = (c, opacity) => { const m = new THREE.ShaderMaterial({ uniforms: { uColor: { value: new THREE.Color(c) }, uMuch: { value: opacity } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uColor; uniform float uMuch; varying vec3 vN; varying vec3 vV; void main() { float k = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColor, uMuch * smoothstep(0.0, 1.0, k) ); }' }); m.much = v => { m.uniforms.uMuch.value = v; }; return m; };
  const even = (c, opacity) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false }); m.much = v => { m.opacity = v; }; return m; };
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group, shadow = true) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; to.add(m); return m; };
  const box = (material, x0, x1, y0, y1, z0, z1, to = group) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, to);
  /* a wall from one point to another, and its cut face, in the one quiet tone all cut faces have */
  const wall = (ax, ay, bx, by, t = T, near = NEAR) => { const long = Math.hypot(bx - ax, by - ay) + t, g = new THREE.Group(); g.position.set((ax + bx) / 2, (ay + by) / 2, 0); g.rotation.z = Math.atan2(by - ay, bx - ax); group.add(g); box(M.shell, -long / 2, long / 2, -t / 2, t / 2, FAR, near - 0.03, g); box(M.cut, -long / 2, long / 2, -t / 2, t / 2, near - 0.03, near, g); };
  box(M.hollow, LEFT, WALL, LOW, ROOF, FAR - 0.1, FAR); box(M.hollow, WALL, RIGHT, LOW, HIGH, FAR - 0.1, FAR);
  box(M.shell, LEFT - 0.07, WALL, LOW - 0.07, ROOF + 0.07, FAR - 0.25, FAR - 0.1); box(M.shell, WALL - 0.07, RIGHT + 0.07, LOW - 0.07, HIGH + 0.07, FAR - 0.25, FAR - 0.1);
  wall(LEFT, LOW, RIGHT, LOW); wall(LEFT, LOW, LEFT, ROOF); wall(LEFT, ROOF, WALL, ROOF); wall(WALL, LOW, WALL, GATHERS[1] - 0.38); wall(WALL, GATHERS[1] + 0.38, WALL, HIGH); wall(WALL, HIGH, RIGHT, HIGH); wall(RIGHT, LOW, RIGHT, HIGH);
  wall(WALL, 2.36, WAY[12][0] - 0.5, 2.36, 0.08, Z - 0.5); wall(WAY[12][0] + 0.5, 2.36, RIGHT, 2.36, 0.08, Z - 0.5);

  /* the bowl round the drop, cut through its middle: the glow starts in one of its two points and is gathered in the other */
  const half = LONG / 2, deep = 0.8, a = half + deep, arc = [], outer = [];
  for (let k = 0; k <= 22; k++) { const w = mix(0.2, 1.45, k / 22), r = (a * a - half * half) / (a + half * Math.cos(w)); arc.push(new THREE.Vector2(r * Math.sin(w), -r * Math.cos(w))); outer.push(new THREE.Vector2((r + 0.11) * Math.sin(w), -(r + 0.11) * Math.cos(w))); }
  const bowl = new THREE.Group(); bowl.position.set(DROP[0], DROP[1], Z); bowl.rotation.z = Math.atan2(AIM[1], AIM[0]) - Math.PI / 2; group.add(bowl);
  for (const [pts, m] of [[arc, tone('#aab6ca', { roughness: 0.4 })], [outer, M.dark]]) { const q = m.clone(); q.side = THREE.DoubleSide; add(new THREE.LatheGeometry(pts, 40, Math.PI / 2, Math.PI), q, 0, 0, 0, bowl); }
  { const s = new THREE.Shape([...arc, ...[...outer].reverse()]), t = new THREE.Shape([...arc.map(p => new THREE.Vector2(-p.x, p.y)), ...[...outer].reverse().map(p => new THREE.Vector2(-p.x, p.y))]), q = M.cut.clone(); q.side = THREE.DoubleSide; for (const c of [s, t]) add(new THREE.ShapeGeometry(c), q, 0, 0, 0.005, bowl, false); }

  /* the laser comes up through the floor, and through the hole in the bowl */
  const turnAt = (x => [x, DROP[1] + (x - DROP[0]) * AIM[1] / AIM[0]])(-6.08);
  const beam = (p, q, w0, w1, material, round = 1) => {
    const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], N = 22, at = [], index = [];
    for (const [c, w] of [[p, w0], [q, w1]]) for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2; at.push(c[0] + n[0] * w * Math.cos(t), c[1] + n[1] * w * Math.cos(t), Z + w * round * Math.sin(t)); }
    for (let i = 0; i < N; i++) index.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals();
    { const v = g.attributes.normal; for (const i of [0, N + 1]) { const q = [v.getX(i) + v.getX(i + N), v.getY(i) + v.getY(i + N), v.getZ(i) + v.getZ(i + N)], l = Math.hypot(...q) || 1; for (const j of [i, i + N]) v.setXYZ(j, q[0] / l, q[1] / l, q[2] / l); } }
    const m = new THREE.Mesh(g, material); m.renderOrder = 3; group.add(m); return m;
  };
  const laser = shine(PAINT.warm, 0.8), glow = shine('#ffdf94', 0.3), flash = shine('#ffe9a8', 0.9);
  beam([turnAt[0], -1], turnAt, 0.07, 0.07, laser); beam(turnAt, DROP, 0.07, 0.05, laser);
  { const m = add(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 24), M.pale, turnAt[0] - 0.05, turnAt[1] + 0.03, Z); m.rotation.z = (Math.atan2(AIM[1], AIM[0]) + Math.PI / 2) / 2 - Math.PI / 2 + Math.PI / 2; }
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 24), M.grey, turnAt[0], LOW + 0.3, Z);

  /* the drops: they fly across the way of the laser, as far apart as they come; what is left of them is caught */
  const ACROSS_ = [AIM[1], -AIM[0]], APART = 1.25, drops = Array.from({ length: 4 }, () => add(new THREE.SphereGeometry(1, 18, 14), M.tin, 0, 0, Z)), cloud = add(new THREE.SphereGeometry(1, 24, 18), flash, DROP[0], DROP[1], Z, group, false), stream = beam([DROP[0] - ACROSS_[0] * 1.9, DROP[1] - ACROSS_[1] * 1.9], DROP, 0.035, 0.035, even('#dfe3ea', 0.9));
  cloud.renderOrder = 4;
  { const g = new THREE.Group(); g.position.set(DROP[0] - ACROSS_[0] * 2.05, DROP[1] - ACROSS_[1] * 2.05, Z); g.rotation.z = Math.atan2(ACROSS_[1], ACROSS_[0]) + Math.PI / 2; group.add(g); add(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 20), M.dark, 0, 0.12, 0, g); add(new THREE.CylinderGeometry(0.04, 0.16, 0.2, 20), M.grey, 0, -0.22, 0, g); }
  const first = beam(DROP, GATHERS, 1.1, WAY[0][2], glow);

  /* the mirrors, and the light from each to the next, a third less every time */
  const rays = WAY.slice(1).map((q, n) => { const p = WAY[n]; return beam(p, q, p[2], q[2], shine('#ffdc80', 0.8), n + 1 === MASK || n === MASK || n === WAY.length - 2 ? 1.5 : 1); });
  const mirrors = WAY.flatMap((p, n) => {
    if (!p[3]) return [];
    const back = WAY[n - 1], on = WAY[n + 1], u = (q => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; }), v = u(back), w = u(on), s = [v[0] + w[0], v[1] + w[1]], l = Math.hypot(...s), g = new THREE.Group();
    g.position.set(p[0], p[1], Z); g.rotation.z = Math.atan2(s[1] / l, s[0] / l) - Math.PI / 2; group.add(g);
    add(new THREE.CylinderGeometry(p[3], p[3], 0.05, 40), M.pale, 0, -0.025, 0, g); add(new THREE.CylinderGeometry(p[3] * 0.97, p[3] * 0.82, 0.17, 40), M.dark, 0, -0.135, 0, g);
    if (n < 3) for (let i = -3; i <= 3; i++) { const h = Math.sqrt(p[3] ** 2 - (i * p[3] / 3.6) ** 2) * 0.96; box(M.grey, i * p[3] / 3.6 - 0.008, i * p[3] / 3.6 + 0.008, 0, 0.012, -h, h, g); }
    return [[p[0] - p[3] - 0.06, p[0] + p[3] + 0.06, p[1] - p[3] * 0.9 - 0.06, p[1] + p[3] * 0.9 + 0.06, Z - p[3] - 0.03, Z + p[3] + 0.03]];
  });

  /* the mask, its drawing toward the floor, and the table it hangs from */
  const paint = (wide, high, draw) => { const c = document.createElement('canvas'); c.width = wide; c.height = high; draw(c.getContext('2d'), wide, high); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const mask = new THREE.Group(), SIDE = 0.46; group.add(mask);
  box(M.grey, -0.72, 0.72, 0.1, 0.34, -0.62, 0.62, mask); box(M.ink, -SIDE, SIDE, 0.02, 0.1, -SIDE, SIDE, mask);
  { const drawn = paint(256, 256, (g, w, h) => { g.fillStyle = '#eef2f8'; g.fillRect(0, 0, w, h); g.fillStyle = INK; for (let n = 0; n < 11; n++) { const y = 12 + n * 22; for (let x = 8; x < w - 8;) { const l = 30 + 90 * Math.abs(Math.sin(n * 3.1 + x)); g.fillRect(x, y, Math.min(l, w - 8 - x), 10); x += l + 14; } } }), p = add(new THREE.PlaneGeometry(SIDE * 1.8, SIDE * 1.5), new THREE.MeshStandardMaterial({ map: drawn, roughness: 0.6 }), 0, 0.015, 0, mask, false); p.rotation.x = Math.PI / 2; }

  /* two tables with a wafer each: on one it is printed, on the other measured */
  box(M.dark, WALL + 0.1, RIGHT - 0.1, LOW + 0.08, LOW + 0.3, FAR + 0.1, NEAR - 0.1);
  const disc = new THREE.CylinderGeometry(R, R, 0.05, 64);
  const table = () => { const g = new THREE.Group(); group.add(g); box(M.grey, -TABLE, TABLE, LOW + 0.34, TOP - 0.06, -TABLE, TABLE, g); box(M.cut, -TABLE - 0.02, TABLE + 0.02, LOW + 0.5, LOW + 0.58, -TABLE - 0.02, TABLE + 0.02, g); add(disc, M.wafer, 0, TOP - 0.025, 0, g); return g; };
  const one = table(), two = table(), SHEET = 640, sheet = document.createElement('canvas'); sheet.width = sheet.height = SHEET;
  const pen = sheet.getContext('2d'), map = new THREE.CanvasTexture(sheet); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  { const p = add(new THREE.CircleGeometry(R * 0.985, 64), new THREE.MeshStandardMaterial({ map, roughness: 0.6 }), 0, TOP + 0.004, 0, one, false); p.rotation.x = -Math.PI / 2; const q = add(new THREE.CircleGeometry(R * 0.985, 64), tone('#d3b3b6'), 0, TOP + 0.004, 0, two, false); q.rotation.x = -Math.PI / 2; }
  let printed = -1;
  /* how many of its places have had their light; what has not is the bare film */
  function cover(n) {
    if (n === printed) return; printed = n;
    const k = SHEET / (2 * R), at = (x, z) => [(x + R) * k, (z + R) * k];
    pen.fillStyle = '#d3b3b6'; pen.fillRect(0, 0, SHEET, SHEET);
    GRID.slice(0, n).forEach(([x, z]) => { const [u, v] = at(x - LINE / 2, z - ACROSS / 2); pen.fillStyle = '#f2d27a'; pen.fillRect(u + 0.8, v + 0.8, LINE * k - 1.6, ACROSS * k - 1.6); });
    map.needsUpdate = true;
  }
  const now = box(new THREE.MeshStandardMaterial({ color: '#f2d27a', roughness: 0.6 }), -0.5, 0.5, 0, 0.006, -ACROSS / 2, ACROSS / 2, one), slit = box(even('#fff3c4', 1), -0.03, 0.03, TOP + 0.01, TOP + 0.02, -ACROSS * 0.62, ACROSS * 0.62); slit.position.x = WAY[12][0]; slit.position.z = Z; slit.castShadow = false;
  /* what measures the next one: a head, and a line of blue light that runs over the wafer */
  box(M.dark, WATCH - 0.32, WATCH + 0.32, 1.95, 2.32, Z - 0.3, Z + 0.3); const feel = box(even(PAINT.blue, 0.75), WATCH - 0.03, WATCH + 0.03, TOP, 1.95, Z - 0.03, Z + 0.03);

  /* one spot of the film, before the machine: what comes of so much light, each grain counted */
  const CARD = [4.55, 2.6], spot = new THREE.Group(), leaf = document.createElement('canvas'); leaf.width = SPOT.wide * 2; leaf.height = SPOT.high * 2;
  spot.position.set(-3.75, 0.86, 3.75); spot.rotation.x = -0.96; group.add(spot);
  box(M.shell, -CARD[0] / 2 - 0.12, CARD[0] / 2 + 0.12, -CARD[1] / 2 - 0.12, CARD[1] / 2 + 0.12, -0.12, -0.01, spot);
  const ink = leaf.getContext('2d'), seen = new THREE.CanvasTexture(leaf); seen.colorSpace = THREE.SRGBColorSpace; seen.anisotropy = 8;
  add(new THREE.PlaneGeometry(...CARD), new THREE.MeshStandardMaterial({ map: seen, roughness: 0.7 }), 0, 0, 0.002, spot, false);
  let drawnAt = null;
  function develop(light) {
    if (light === drawnAt) return; drawnAt = light;
    const s = spotAt(light), W = SPOT.wide, H = SPOT.high, im = ink.createImageData(leaf.width, leaf.height), v = (x, y) => { const X = Math.min(W - 1.001, Math.max(0, x)), Y = Math.min(H - 1.001, Math.max(0, y)), i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, k = j * W + i, d = i + 1 < W ? 1 : 0, e = j + 1 < H ? W : 0; return (s[k] * (1 - f) + s[k + d] * f) * (1 - g) + (s[k + e] * (1 - f) + s[k + e + d] * f) * g; }, tall = a => smooth(0.9, 1.1, a);
    for (let y = 0; y < leaf.height; y++) for (let x = 0; x < leaf.width; x++) {
      const at = tall(v(x / 2, y / 2)), lean = tall(v(x / 2 + 0.9, y / 2 + 0.5)) - tall(v(x / 2 - 0.9, y / 2 - 0.5)), lit = clamp(0.5 - lean * 0.55), o = (y * leaf.width + x) * 4;
      for (let c = 0; c < 3; c++) im.data[o + c] = mix([106, 112, 126][c], [242, 210, 122][c], at) * mix(0.72, 1.12, lit);
      im.data[o + 3] = 255;
    }
    ink.putImageData(im, 0, 0); seen.needsUpdate = true;
  }

  /* where time stands: places printed, drops flown; slower: how many times slower than it is, going over from one clock to the other */
  let at = 37.1, flown = 0.3, slower = SLOWER.all, board = 1, held = 0, was = 0, lit = 1;
  const state = { one: [0, 0], two: [0, 0], mask: 0 };
  const spanOf = (id, x, z) => [x - TABLE - 0.05, x + TABLE + 0.05, LOW + 0.3, TOP + 0.05, z - TABLE - 0.05, z + TABLE + 0.05];
  return {
    group, onDark: ['drop', 'mirrors', 'drawing'],   // the names that are written over the dark room
    /* hand: { light }, in mJ/cm²; part: what is looked at closely, or null */
    update(dt, { hand, part = null, still = false }) {
      const { place, lit: shines } = speedAt(hand.light), goal = part === 'drop' ? SLOWER.drop : SLOWER.all;
      slower = still ? goal : Math.exp(mix(Math.log(slower), Math.log(goal), 1 - Math.exp(-dt / 0.35)));
      if (Math.abs(slower / goal - 1) < 0.01) slower = goal;
      const pass = still ? 0 : dt / slower, one_by_one = smooth(4.3, 4.9, Math.log10(slower));
      at = (at + pass / place) % PLACES;
      /* light while the mask runs; then both tables go on to where the next place begins */
      const n = Math.floor(at), f = at - n, share = shines / place, u = clamp(f / share), v = smooth(share, 1, f), way = k => ((k % PLACES) % 2 ? -1 : 1), run = k => way(k) * (LINE + 0.05) / 2;
      const a = GRID[n], b = GRID[(n + 1) % PLACES], x = f < share ? a[0] + mix(-run(n), run(n), u) : mix(a[0] + run(n), b[0] - run(n + 1), v), z = mix(a[1], b[1], f < share ? 0 : v);
      one.position.set(state.one[0] = WAY[12][0] - x, 0, state.one[1] = Z - z);
      mask.position.set(WAY[MASK][0] + (state.mask = f < share ? mix(-run(n), run(n), u) * SMALLER : mix(run(n), -run(n + 1), v) * SMALLER), WAY[MASK][1], Z);
      cover(f < share ? n : n + 1);
      { const s = way(n), x0 = a[0] - s * LINE / 2, x1 = a[0] + mix(-s, s, u) * LINE / 2; now.visible = f < share && u > 0.02; now.scale.x = Math.max(0.001, Math.abs(x1 - x0)); now.position.set((x0 + x1) / 2, TOP + 0.005, a[1]); }
      /* the next wafer goes to and fro under the head that measures it */
      { const m = at / PLACES * 11, row = Math.floor(m), q = m - row, side = row % 2 ? 1 : -1; two.position.set(state.two[0] = WATCH + side * mix(-0.72, 0.72, smooth(0, 1, q)), 0, state.two[1] = Z - mix(-0.72, 0.72, (row + smooth(0.8, 1, q)) / 11)); }

      /* the drops, one by one where time is slow enough, else a thread */
      const D = flown = (flown + (one_by_one > 0.02 ? Math.min(0.2, pass * DROPS) : 0)) % 1, blow = BLOW * DROPS, hit = D >= 1 - blow ? (D - (1 - blow)) / blow : 0;
      if (D < was && one_by_one > 0.5) held = HOLD; was = D; held = Math.max(0, held - (still ? 0 : dt));
      drops.forEach((m, k) => {
        /* drop k is k turns away from the place where it is hit */
        const far = (k + 1 - D) * APART - 0.0001, last = k === 0, flat = last ? hit : 0, r = 0.1;
        m.visible = one_by_one > 0.05 && far < 1.9; if (!m.visible) return;
        m.position.set(DROP[0] - ACROSS_[0] * far, DROP[1] - ACROSS_[1] * far, Z); m.rotation.z = Math.atan2(AIM[1], AIM[0]);
        m.scale.set(mix(r, 0.025, flat), mix(r, 0.3, flat), mix(r, 0.3, flat));
      });
      stream.visible = one_by_one < 0.95; stream.material.much(0.85 * (1 - one_by_one));
      const burst = Math.min(1, 1.6 * held / HOLD), on = mix(f < share ? 1 : TRACE, burst, one_by_one), strikes = Math.max(hit > 0 && hit < 0.5 ? 1 : 0, burst > 0.66 ? 1 : 0);
      lit = still ? 1 : mix(lit, on, 1 - Math.exp(-dt / mix(0.16, 0.03, one_by_one)));
      laser.much(0.85 * mix(lit * lit, still ? 1 : strikes, one_by_one));
      cloud.scale.setScalar(mix(0.2, 0.34, lit)); flash.much(0.95 * lit); cloud.visible = lit > 0.02;
      glow.much(0.5 * lit); first.visible = lit > 0.01;
      rays.forEach((m, k) => { m.material.much(Math.min(1, 1.15 * leftAfter(0.36 * k)) * lit); m.visible = lit > 0.01; });
      slit.material.much(f < share ? lit : 0); feel.material.much(0.7);
      develop(Math.round(hand.light));
      board += ((part === 'drop' ? 0 : 1) - board) * (still ? 1 : 1 - Math.exp(-dt / 0.18)); spot.scale.setScalar(Math.max(0.001, board)); spot.visible = board > 0.02;   // it would lie before the drop
      return { slower, place: n + 1, steady: slower === goal };
    },
    /* what can be looked at closely in it, each in boxes, and how it is looked at */
    parts: () => ({
      drop: [[DROP[0] - 1.45, GATHERS[0] - 0.2, DROP[1] - 1.5, DROP[1] + 2.1, Z - 1.5, Z + 0.35]],
      mirrors, drawing: [[mask.position.x - 0.76, mask.position.x + 0.76, WAY[MASK][1] - 0.02, WAY[MASK][1] + 0.38, Z - 0.66, Z + 0.66]],
      stage: [spanOf('one', ...state.one)], next: [spanOf('two', ...state.two), [WATCH - 0.35, WATCH + 0.35, 1.5, 2.3, Z - 0.33, Z + 0.33]],
      spot: [[spot.position.x - 2.42, spot.position.x + 2.42, -0.1, 1.85, 2.45, 5]]
    }),
    /* their names, and where each is written: over what is dark, or before it on the floor */
    names: () => [['drop', DROP[0] + 0.2, LOW + 0.42, Z], ['mirrors', -0.35, 4.3, Z], ['drawing', 3.35, 8.35, Z, 1], ['next', WATCH, LOW - 0.02, NEAR], ['stage', 4.1, LOW - 0.02, NEAR], ['spot', -3.75, 0.02, 5.25]],
    looks: {
      all: { x: 0.95, y: 3.7, z: 0.4, wide: 16.4, high: 9.8, tilt: 0.3, turn: 0.24 },
      drop: { x: -4.3, y: 2.75, z: Z, wide: 5.4, high: 4.4, tilt: 0.2, turn: 0.16 }, mirrors: { x: 2.1, y: 5.3, z: Z, wide: 9.2, high: 7, tilt: 0.24, turn: 0.2 }, drawing: { x: 2.1, y: 7.5, z: Z, wide: 4.6, high: 3.4, tilt: -0.34, turn: 0.3 },
      stage: { x: 4.1, y: 1.9, z: Z, wide: 5, high: 3.9, tilt: 0.52, turn: 0.2 }, next: { x: 0.2, y: 1.7, z: Z, wide: 4.8, high: 3.6, tilt: 0.45, turn: 0.2 }, spot: { x: -3.75, y: 0.9, z: 3.75, wide: 5.6, high: 3.2, tilt: 0.62, turn: 0 }
    }
  };
}
