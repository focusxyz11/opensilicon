/* The machine that fills, cut open: a bath of dissolved copper, a plate of copper on its floor, and a wafer that hangs face down into it and
   turns. A current runs from the plate through a wire to the wafer, and for every two charges that go round, one atom of copper goes through the
   bath. One of them is followed: it leaves the plate, its two charges leave with it by the wire, and they meet again on the wafer. Beside it one
   spot of the wafer, cut through: how copper grows there. All of it is from engines/tools/fill.js. Kept: two charges to an atom, as many
   on their way as the current asks for, how quickly the wafer turns, how the trench fills and in what time, the clock said. Given up: sizes; that there are far
   more atoms; how quickly they come over, and that they drift with the water. Drawn round its own middle, its open side toward +z. */

import { CURRENT, CUT, EACH, WAFER, fillAt, startsAs, GLASSY, WIRED } from '../../../engines/tools/fill.js';
import { PAINT } from '../look.js';

const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const chance = n => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const Z = -1.05, FAR = -3.3, NEAR = 1.2, LOW = 0.35, HIGH = 8.3, LEFT = -0.95, RIGHT = 6.45, T = 0.15;
const MID = 2.55, R = 1.86, PLATE = 0.92, LEVEL = 4.5, FACE = 4.22, UP = 2.05, LEAN = 0.85;   // the wafer, the plate's top, how high the bath stands, where the wafer's face is in it, how far it is lifted and how far it is tipped then
const U = 0.0425, PIECE = { x: -3.95, y: 0.62, z: 2.5, deep: 1.7 };   // how large a nanometre of the cut piece is; where it stands
export const QUICKER = 3;
const OVER = 5, MANY = 130, BEFORE = 1.6, AFTER = 3, CHANGE = 4.6;   // seconds an atom takes to come over, as it is seen: a guess; how many are on their way at the most; how long the full trenches are shown; how long the wafer is out of the bath
const DROPS = 18, SPIN = WAFER.turns / 60 * Math.PI * 2 * QUICKER;

export function createFill(stage) {
  const { THREE } = stage, group = new THREE.Group(), tone = (c, more = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...more });
  const M = { shell: tone(PAINT.shell), cut: tone(PAINT.cut), hollow: tone(PAINT.hollow, { roughness: 1 }), grey: tone(PAINT.grey), dark: tone(PAINT.dark), wafer: tone(PAINT.wafer), copper: tone(PAINT.copper, { roughness: 0.55 }), wire: tone('#2f3643'), ring: tone(PAINT.warm, { emissive: PAINT.warm, emissiveIntensity: 0.4 }) };
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group, shadow = true) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; to.add(m); return m; };
  const box = (material, x0, x1, y0, y1, z0, z1, to = group) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, to);
  const round = (material, x, z, r, y0, y1, to = group, r1 = r) => add(new THREE.CylinderGeometry(r1, r, y1 - y0, 56), material, x, (y0 + y1) / 2, z, to);
  const wall = (x0, x1, y0, y1) => { box(M.shell, x0, x1, y0, y1, FAR, NEAR - 0.03); box(M.cut, x0, x1, y0, y1, NEAR - 0.03, NEAR); };
  /* the room; its lower half is the bath */
  box(M.hollow, LEFT, RIGHT, LOW, HIGH, FAR - 0.1, FAR); box(M.shell, LEFT - 0.07, RIGHT + 0.07, LOW - 0.07, HIGH + 0.07, FAR - 0.25, FAR - 0.1);
  wall(LEFT - T / 2, RIGHT + T / 2, LOW - T / 2, LOW + T / 2); wall(LEFT - T / 2, LEFT + T / 2, LOW, HIGH); wall(RIGHT - T / 2, RIGHT + T / 2, LOW, HIGH); wall(LEFT - T / 2, MID - 0.3, HIGH - T / 2, HIGH + T / 2); wall(MID + 0.3, RIGHT + T / 2, HIGH - T / 2, HIGH + T / 2);
  const water = (c, opacity) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, fog: false });
  { const b = add(new THREE.BoxGeometry(RIGHT - LEFT - T, LEVEL - LOW - T / 2, NEAR - FAR - 0.02), water('#4fa3c4', 0.34), (LEFT + RIGHT) / 2, (LOW + T / 2 + LEVEL) / 2, (FAR + NEAR) / 2, group, false); b.renderOrder = 4; b.receiveShadow = false; const top = add(new THREE.PlaneGeometry(RIGHT - LEFT - T, NEAR - FAR - 0.02), water('#a9dbe8', 0.3), (LEFT + RIGHT) / 2, LEVEL + 0.004, (FAR + NEAR) / 2, group, false); top.rotation.x = -Math.PI / 2; top.renderOrder = 5; top.receiveShadow = false; const line = box(water('#d6f0f4', 0.8), LEFT + T / 2, RIGHT - T / 2, LEVEL - 0.015, LEVEL + 0.02, NEAR - 0.03, NEAR - 0.005); line.castShadow = false; line.renderOrder = 6; }
  /* the plate of copper */
  round(M.dark, MID, Z, R + 0.35, LOW + T / 2, LOW + 0.28); round(M.copper, MID, Z, R + 0.2, LOW + 0.28, PLATE);

  /* the wire: from the plate along the floor, up, and over to the shaft; on its way the box that drives the current */
  const TURN = 0.3, at3 = (x, y, z) => new THREE.Vector3(x, y, z), BACK = Z - 0.1, SIDE = RIGHT - 0.62, OVERHEAD = 7.62, way = new THREE.CurvePath();
  { const P = [at3(MID + R + 0.1, 0.66, BACK), at3(SIDE, 0.66, BACK), at3(SIDE, OVERHEAD, BACK), at3(MID + 0.3, OVERHEAD, BACK)]; let from = P[0]; for (let i = 1; i < P.length - 1; i++) { const a = P[i].clone().sub(P[i - 1]).setLength(TURN), b = P[i + 1].clone().sub(P[i]).setLength(TURN); way.add(new THREE.LineCurve3(from, P[i].clone().sub(a))); way.add(new THREE.QuadraticBezierCurve3(P[i].clone().sub(a), P[i], P[i].clone().add(b))); from = P[i].clone().add(b); } way.add(new THREE.LineCurve3(from, P.at(-1))); }
  const WIRE = 0.085; { const g = new THREE.TubeGeometry(way, 120, WIRE, 10); add(g, M.wire); }
  const LONG = way.getLength(), DOWN = OVERHEAD - FACE - 0.42, ALL = LONG + DOWN;
  box(M.grey, SIDE - 0.42, SIDE + 0.36, 5.3, 6.5, BACK - 0.35, BACK + 0.07); box(M.dark, SIDE - 0.3, SIDE - 0.06, 5.55, 6.25, BACK + 0.07, BACK + 0.09);
  const needle = box(M.ring, SIDE - 0.28, SIDE - 0.08, 5.57, 5.63, BACK + 0.09, BACK + 0.11);

  /* the shaft, the holder that turns, and the wafer in it, its face down */
  const shaft = new THREE.Group(); shaft.position.set(MID, 0, Z); group.add(shaft);
  add(new THREE.CylinderGeometry(0.2, 0.2, 5.2, 40), M.grey, 0, FACE + 0.45 + 2.6, 0, shaft); round(M.dark, MID, Z, 0.36, OVERHEAD - 0.16, OVERHEAD + 0.16);
  const tip = new THREE.Group(); tip.position.set(0, FACE + 0.5, 0); shaft.add(tip); add(new THREE.SphereGeometry(0.3, 28, 20), M.dark, 0, 0, 0, tip);
  const holder = new THREE.Group(); holder.position.y = -0.5; tip.add(holder);
  add(new THREE.CylinderGeometry(R * 0.55, R + 0.16, 0.16, 64), M.grey, 0, 0.3, 0, holder); add(new THREE.CylinderGeometry(R + 0.16, R + 0.16, 0.1, 64), M.dark, 0, 0.17, 0, holder); add(new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.05, 64), M.ring, 0, 0.095, 0, holder); add(new THREE.CylinderGeometry(R, R, 0.07, 64), M.wafer, 0, 0.035, 0, holder);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, m = add(new THREE.BoxGeometry(R * 0.62, 0.1, 0.16), M.dark, Math.cos(a) * R * 0.72, 0.34, -Math.sin(a) * R * 0.72, holder); m.rotation.y = a; m.rotation.z = -0.09; }
  /* its face: the chips, and the copper on them */
  const SHEET = 512, sheet = document.createElement('canvas'); sheet.width = sheet.height = SHEET; const map = new THREE.CanvasTexture(sheet); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  { const g = sheet.getContext('2d'), a = 26 / 300 * SHEET, b = 33 / 300 * SHEET; g.fillStyle = '#ffffff'; g.fillRect(0, 0, SHEET, SHEET); g.fillStyle = '#d9d9d9'; for (let i = -6; i <= 6; i++) g.fillRect(SHEET / 2 + (i + 0.5) * a - 1.5, 0, 3, SHEET); for (let j = -6; j <= 6; j++) g.fillRect(0, SHEET / 2 + j * b - 1.5, SHEET, 3); map.needsUpdate = true; }
  const skin = new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissiveMap: map, emissiveIntensity: 0.5 }), COAT = { bare: new THREE.Color('#dfe5ec'), full: new THREE.Color('#e79a5f') };
  { const f = add(new THREE.CircleGeometry(R * 0.97, 64), skin, 0, -0.006, 0, holder, false); f.rotation.x = Math.PI / 2; }

  /* many small round things of one kind */
  const m4 = new THREE.Matrix4(), many = (count, c, more = {}, fine = [10, 8]) => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, ...fine), tone(c, more), count); q.frustumCulled = false; q.castShadow = false; group.add(q); return q; };
  const atoms = many(MANY, '#ffb066', { emissive: '#e0702a', emissiveIntensity: 0.55 }), charges = many(MANY * EACH, '#ffd9a8', { emissive: PAINT.warm, emissiveIntensity: 0.8 }, [8, 6]), one = many(1 + EACH, '#fff3df', { emissive: '#ffb877', emissiveIntensity: 0.7 }, [20, 14]);
  const put = (q, n, x, y, z, r) => q.setMatrixAt(n, m4.makeScale(r, r, r).setPosition(x, y, z)), here = new THREE.Vector3();
  /* where a charge is when its atom has come so far: both take as long */
  const along = (p, lift) => { const s = p * ALL; if (s <= LONG) { way.getPointAt(clamp(s / LONG), here); here.z += WIRE * 0.75; return here; } return here.set(MID, mix(OVERHEAD, FACE + 0.42 + lift, (s - LONG) / DOWN), Z + 0.2); };

  /* one spot of the wafer, cut through: a row of stuff for every nanometre of its height */
  const ROWS = 1500, piece = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), ROWS), paints = { copper: new THREE.Color(PAINT.copper), glass: new THREE.Color('#cfe0ea'), wire: new THREE.Color('#b07a5c'), hole: new THREE.Color('#23272f') };
  piece.frustumCulled = false; piece.castShadow = piece.receiveShadow = true; piece.setColorAt(0, paints.glass); group.add(piece);
  box(M.shell, PIECE.x - CUT.wide * U / 2 - 0.15, PIECE.x + CUT.wide * U / 2 + 0.15, 0.1, PIECE.y, PIECE.z - PIECE.deep - 0.15, PIECE.z + 0.15);
  const { wide, high, sky, deep } = CUT, N = wide * high, left = PIECE.x - wide * U / 2, v = new Float32Array(N), wet = new Uint8Array(N), stack = new Int32Array(N * 4), X = x => left + x * U, Y = y => PIECE.y + (high - y) * U;
  const kinds = Uint8Array.from({ length: N }, (_, i) => startsAs(i % wide, Math.floor(i / wide)));
  /* behind the trenches stands the bath, so that one sees what of them is still open */
  box(new THREE.MeshBasicMaterial({ color: '#6fb2c8' }), X(0) + 0.02, X(wide) - 0.02, Y(sky + deep), Y(sky + 1), PIECE.z - PIECE.deep - 0.03, PIECE.z - PIECE.deep - 0.005).castShadow = false;
  let drawn = '';
  /* how far the filling has come, in pictures of it (a broken number lies between two) */
  function grow(d, at) {
    const key = `${d.seconds}|${at.toFixed(2)}`; if (key === drawn) return; drawn = key;
    const a = d.shots[Math.floor(at)], b = d.shots[Math.min(d.shots.length - 1, Math.floor(at) + 1)], f = at - Math.floor(at); let n = 0;
    for (let i = 0; i < N; i++) v[i] = mix(a[i], b[i], f);
    /* what the bath still gets to; the rest that is empty is a hole */
    wet.fill(0); let top = 0; for (let x = 0; x < wide; x++) stack[top++] = x;
    while (top) { const i = stack[--top]; if (wet[i] || kinds[i] || v[i] > 0.94) continue; wet[i] = 1; const x = i % wide; if (x) stack[top++] = i - 1; if (x < wide - 1) stack[top++] = i + 1; if (i >= wide) stack[top++] = i - wide; if (i < N - wide) stack[top++] = i + wide; }
    const bar = (x0, x1, y, c, back = 0) => { if (n >= ROWS || x1 - x0 < 0.05) return; m4.makeScale((x1 - x0) * U, U * 1.02, PIECE.deep - back).setPosition(X((x0 + x1) / 2), Y(y + 0.5), PIECE.z - (PIECE.deep + back) / 2); piece.setMatrixAt(n, m4); piece.setColorAt(n++, c); };
    for (let y = 0; y < high; y++) {
      const row = y * wide; let from = 0, is = null;
      for (let x = 0; x <= wide; x++) {
        const i = row + x, c = x === wide ? null : kinds[i] === WIRED ? paints.wire : kinds[i] === GLASSY ? paints.glass : v[i] > (wet[i] ? 0.94 : 0.5) ? paints.copper : !wet[i] ? paints.hole : v[i] > 0.06 ? 'part' : null;
        if (c === is && c !== 'part') continue;
        if (is && is !== 'part') bar(from, x, y, is, is === paints.hole ? 0.1 : 0);
        if (c === 'part') { const l = x > 0 && !wet[i - 1], r = x < wide - 1 && !wet[i + 1]; if (l || !r) bar(x, x + v[i], y, paints.copper); else bar(x + 1 - v[i], x + 1, y, paints.copper); }
        from = x; is = c;
      }
    }
    for (let k = n; k < (piece.userData.used ?? ROWS); k++) piece.setMatrixAt(k, m4.makeScale(0, 0, 0)); piece.userData.used = n;
    piece.instanceMatrix.needsUpdate = piece.instanceColor.needsUpdate = true;
  }
  /* the helpers that sit on the copper, some of them; and copper that comes to where it will lie next */
  const HELP = 320, helpers = many(HELP, '#1f6f78', { roughness: 0.5 }, [10, 8]), drops = many(DROPS, '#ffb066', { emissive: '#e0702a', emissiveIntensity: 0.55 }, [12, 9]);
  const fall = Array.from({ length: DROPS }, (_, n) => ({ s: -n / DROPS, turn: n * 13, to: null }));
  function aim(r, d, k) {
    r.turn += 29; const a = d.shots[k], b = d.shots[Math.min(d.shots.length - 1, k + 1)]; r.to = null;
    for (let n = 0; n < 60 && !r.to; n++) { const i = Math.floor(chance(r.turn + n * 7) * N), x = i % wide, y = Math.floor(i / wide); if (b[i] - a[i] > 0.4) r.to = [x + 0.5, y + 0.5, (Math.floor(x / CUT.pitch) + 0.5) * CUT.pitch, 2 * chance(r.turn + 3) - 1]; }
  }

  let done = 1, rest = BEFORE, last = null, clock = 3.1, out = 0, flow = 1, spun = 0.4;
  return {
    group, onDark: ['bath', 'hung', 'round'],
    /* hand: { current } */
    update(dt, { hand, still = false }) {
      const current = hand.current, d = fillAt(current), go = still ? 0 : Math.min(dt, 0.1), share = current / CURRENT.most;
      /* while the hand pulls, one sees at once what comes of it; then the wafer is lifted out, and the next one is filled from the beginning */
      if (current !== last) { last = current; done = 1; rest = BEFORE; if (out > 0.5) out = 0; }
      if (out > 0) { out += go / CHANGE; if (out >= 1) out = 0; if (out > 0.62 || !out) done = 0; } else if (done < 1) { done = Math.min(1, done + go * QUICKER / d.seconds); if (done >= 1) rest = AFTER; } else if ((rest -= go) <= 0) out = 1e-6;
      if (still) { done = 1; out = 0; }
      const lift = smooth(0, 0.28, out) * (1 - smooth(0.7, 1, out)), lean = smooth(0.14, 0.36, out) * (1 - smooth(0.46, 0.66, out)), dips = lift < 0.06;
      flow += ((dips ? 1 : 0) - flow) * (still ? 1 : 1 - Math.exp(-go / 0.12)); clock += go * flow; spun += go * SPIN * flow;
      const now = done * d.seconds; let k = 0; while (k < d.when.length - 2 && d.when[k + 1] <= now) k++;
      const at = Math.min(d.shots.length - 1, k + clamp((now - d.when[k]) / Math.max(1e-9, d.when[k + 1] - d.when[k])));
      grow(d, at);
      shaft.position.y = lift * UP; tip.rotation.x = -LEAN * lean; holder.rotation.y = spun;
      skin.color.copy(COAT.bare).lerp(COAT.full, smooth(0, 0.6, done)); skin.emissive.copy(skin.color); M.ring.emissiveIntensity = flow * (0.1 + 0.5 * Math.sqrt(share)); M.ring.color.set(PAINT.dark).lerp(new THREE.Color(PAINT.warm), flow); needle.position.y = 5.6 + 0.6 * flow * Math.log(current / CURRENT.least) / Math.log(CURRENT.most / CURRENT.least);

      /* as many on their way as the current asks for, one golden step after another, so that any number of them is spread evenly. The first is the one that is followed */
      for (let n = 0; n < MANY; n++) {
        const turns = clock / OVER + n * 0.618034, p = turns % 1, m = Math.floor(turns) * 7 + n, on = smooth(-0.5, 0.5, share * MANY - n) * smooth(0, 0.05, p) * (1 - smooth(0.985, 1, p)), a = n ? chance(m) * 6.283 : 0.5, r0 = n ? (R - 0.1) * Math.sqrt(chance(m + 41)) : 0.9, r = mix(r0, r0 + 0.1 * Math.sin(p * 9 + m), p * (1 - p) * 4), b = a + 0.5 * Math.sin(p * 2.2 + m) * (1 - p);
        const x = MID + Math.cos(b) * r, z = Z + Math.sin(b) * r, y = mix(PLATE + 0.02, FACE - 0.05, smooth(-0.15, 1.1, p) * 1.06 - 0.03), first = n === 0;
        put(atoms, n, x, y, z, first ? 0 : 0.062 * on); if (first) put(one, 0, x, y, z, 0.13 * on);
        for (let e = 0; e < EACH; e++) { const q = clamp(p + (e - 0.5) * (first ? 0.022 : 0.012)), c = along(q, lift * UP); put(charges, n * EACH + e, c.x, c.y, c.z, first ? 0 : 0.062 * on); if (first) put(one, 1 + e, c.x, c.y, c.z + 0.05, 0.1 * on); }
      }
      atoms.instanceMatrix.needsUpdate = charges.instanceMatrix.needsUpdate = one.instanceMatrix.needsUpdate = true;

      /* who sits where on the copper of the piece; between two pictures each moves straight on */
      const h = d.helpers[Math.floor(at)], i = d.helpers[Math.min(d.helpers.length - 1, Math.floor(at) + 1)], f = at - Math.floor(at);
      for (let n = 0; n < HELP; n++) {
        const a = n * 2, was = a < h.length && h[a] >= 0, will = a < i.length && i[a] >= 0;
        if (!was && !will) { put(helpers, n, 0, 0, 0, 0); continue; }
        const p = was ? h : i, q = will ? i : h, r = was && will ? 1 : was ? 1 - f : f; put(helpers, n, X(mix(p[a], q[a], f) + 0.5), Y(mix(p[a + 1], q[a + 1], f) + 0.5), PIECE.z - 0.01, 0.036 * r);
      }
      helpers.instanceMatrix.needsUpdate = true;
      fall.forEach((r, n) => {
        r.s += go * 0.9; if (r.s >= 1) { r.s = 0; r.to = null; if (done < 1 && !out) aim(r, d, k); }
        if (!r.to || r.s <= 0 || out || done >= 1) { put(drops, n, 0, 0, 0, 0); return; }
        const [x, y, c, e] = r.to, s = r.s, inside = y > sky, mouth = sky - 3; let px, py;
        if (inside) { const u = smooth(0, 0.5, s), w = smooth(0.4, 1, s); py = mix(mix(-16, mouth, clamp(s / 0.45)), y, w); px = mix(mix(c + e * 12, c, u), x, smooth(0.75, 1, s)); } else { py = mix(-16, y, s); px = x + e * 8 * (1 - s) * (1 - s); }
        { const a = Math.floor(px), b = Math.floor(py); if (b >= 0 && a >= 0 && a < wide && !wet[b * wide + a]) { r.s = 1; put(drops, n, 0, 0, 0, 0); return; } }   // it has met the copper
        put(drops, n, X(px), Y(py), PIECE.z + 0.05, 0.05 * smooth(0, 0.15, s) * (1 - smooth(0.96, 1, s)));
      });
      drops.instanceMatrix.needsUpdate = true;
      return { quicker: QUICKER, steady: true };
    },
    parts: () => ({
      plate: [[MID - R - 0.35, MID + R + 0.35, LOW, PLATE + 0.05, Z - R - 0.35, Z + R + 0.3]], hung: [[MID - R - 0.2, MID + R + 0.2, FACE - 0.1, FACE + 0.75, Z - R - 0.2, Z + R + 0.2]], round: [[SIDE - 0.45, SIDE + 0.4, 0.6, OVERHEAD + 0.1, BACK - 0.35, BACK + 0.2], [MID + 0.4, SIDE, OVERHEAD - 0.2, OVERHEAD + 0.2, BACK - 0.2, BACK + 0.2]],
      bath: [[LEFT + 0.1, SIDE - 0.5, PLATE + 0.1, FACE - 0.15, FAR + 0.1, NEAR - 0.05]],
      filled: [[PIECE.x - wide * U / 2 - 0.1, PIECE.x + wide * U / 2 + 0.1, PIECE.y - 0.1, PIECE.y + (high - sky + 14) * U, PIECE.z - PIECE.deep - 0.1, PIECE.z + 0.1]]
    }),
    names: () => [['hung', 1.05, 5.45 - 0.35 * smooth(0.3, 1, shaft.position.y / UP), Z], ['round', SIDE - 0.9, 7.2, Z], ['bath', 0.05, 2.9, NEAR], ['plate', MID, LOW - 0.1, NEAR], ['filled', PIECE.x, 0.02, PIECE.z + 0.9]],
    looks: {
      all: { x: 0.35, y: 3.75, z: 0.4, wide: 15.2, high: 9.6, tilt: 0.24, turn: 0.24 },
      bath: { x: MID, y: 2.9, z: Z, wide: 7.4, high: 5, tilt: 0.1, turn: 0.18 }, plate: { x: MID, y: 1.3, z: Z, wide: 6.4, high: 4, tilt: 0.34, turn: 0.2 }, round: { x: 4, y: 4.3, z: Z, wide: 8.4, high: 8.2, tilt: 0.14, turn: 0.1 }, hung: { x: MID, y: 4.4, z: Z, wide: 6.2, high: 4, tilt: -0.3, turn: 0.2 },
      filled: { x: PIECE.x, y: 2.5, z: PIECE.z, wide: 6.2, high: 4.8, tilt: 0.12, turn: 0.12 }
    }
  };
}
