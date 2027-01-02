/* The machine that carves, cut open: gas comes in through a plate with holes, comes apart and glows, and out of the glow charged
   atoms fall on the wafer, pulled by the volts under it. Beside it one spot of the wafer, cut through: what they dig there. All of it is
   from engines/tools/carve.js. Kept: how far each atom falls off the straight way, how quickly it gets faster, how the trench
   grows and in what time, both clocks said. Given up: sizes; that there are far more atoms; how high the dark space is over the wafer. Drawn
   round its own middle, its open side toward +z. */

import { VOLTS, CUT, digAt, leanAt, speedAt, startsAs, FILMED, WIRED } from '../../../engines/tools/carve.js';
import { PAINT } from '../look.js';

const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const chance = n => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); }, bell = n => Math.sqrt(-2 * Math.log(1 - 0.999 * chance(n))) * Math.cos(6.2832 * chance(n + 0.37));
const Z = -0.7, FAR = -3.3, NEAR = 1.2, LOW = 0.35, HIGH = 8.3, LEFT = -0.95, RIGHT = 6.45, T = 0.15;
const MID = 2.75, WAFER = 2.2, FLAT = 1.98, EDGE = 3.75, GLOW = 6.15, PLATE = 6.75;   // the wafer, where the glow begins and ends, and the plate with the holes
const U = 0.0425, PIECE = { x: -3.95, y: 0.62, z: 2.5, deep: 1.7 };   // how large a nanometre of the cut piece is; where it stands
export const SLOWER = 1e7, QUICKER = 5, DARK = 0.003;   // the two clocks; and the dark space over the wafer, in metres, a guess
const ATOMS = 11, DOTS = 8, RAIN = 16, GAS = 16;

export function createCarve(stage) {
  const { THREE } = stage, group = new THREE.Group(), tone = (c, more = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...more });
  const M = { shell: tone(PAINT.shell), cut: tone(PAINT.cut), hollow: tone(PAINT.hollow, { roughness: 1 }), grey: tone(PAINT.grey), dark: tone(PAINT.dark), wafer: tone(PAINT.wafer), pull: tone(PAINT.warm, { emissive: PAINT.warm }) };
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group, shadow = true) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; to.add(m); return m; };
  const box = (material, x0, x1, y0, y1, z0, z1, to = group) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, to);
  const round = (material, x, z, r, y0, y1, r1 = r) => add(new THREE.CylinderGeometry(r1, r, y1 - y0, 56), material, x, (y0 + y1) / 2, z);
  const wall = (x0, x1, y0, y1) => { box(M.shell, x0, x1, y0, y1, FAR, NEAR - 0.03); box(M.cut, x0, x1, y0, y1, NEAR - 0.03, NEAR); };
  /* the room, in which there is almost no air */
  box(M.hollow, LEFT, RIGHT, LOW, HIGH, FAR - 0.1, FAR); box(M.shell, LEFT - 0.07, RIGHT + 0.07, LOW - 0.07, HIGH + 0.07, FAR - 0.25, FAR - 0.1);
  wall(LEFT - T / 2, RIGHT + T / 2, LOW - T / 2, LOW + T / 2); wall(LEFT - T / 2, LEFT + T / 2, LOW, HIGH); wall(RIGHT - T / 2, RIGHT + T / 2, LOW, HIGH); wall(LEFT - T / 2, MID - 0.3, HIGH - T / 2, HIGH + T / 2); wall(MID + 0.3, RIGHT + T / 2, HIGH - T / 2, HIGH + T / 2);
  /* gas comes in at the top, and through many small holes; what is used is drawn off below */
  round(M.grey, MID, Z, 0.24, PLATE + 0.3, HIGH + 0.55); round(M.dark, MID, Z, 2.45, PLATE, PLATE + 0.3);
  { const holes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), tone('#2a2f3a'), 61), m = new THREE.Matrix4(); let n = 0; for (let r = 0; r < 5; r++) for (let k = 0; k < Math.max(1, r * 6); k++) { const a = k / Math.max(1, r * 6) * Math.PI * 2; holes.setMatrixAt(n++, m.makeTranslation(MID + Math.cos(a) * r * 0.52, PLATE - 0.005, Z + Math.sin(a) * r * 0.52)); } group.add(holes); }
  round(M.grey, RIGHT - 0.75, Z - 1.3, 0.48, LOW, LOW + 0.5, 0.62); round(M.dark, RIGHT - 0.75, Z - 1.3, 0.5, LOW + 0.5, LOW + 0.56);
  /* the table, and the wire that brings the volts */
  round(M.grey, MID, Z, 0.8, LOW, FLAT - 0.5); round(M.dark, MID, Z, WAFER + 0.22, FLAT - 0.5, FLAT - 0.2); round(M.pull, MID, Z, WAFER + 0.1, FLAT - 0.2, FLAT - 0.07); round(M.wafer, MID, Z, WAFER, FLAT - 0.07, FLAT);
  { const way = new THREE.CatmullRomCurve3([[MID, -0.9], [MID, LOW + 0.3], [MID, FLAT - 0.4]].map(([x, y]) => new THREE.Vector3(x, y, Z + 0.84))); add(new THREE.TubeGeometry(way, 24, 0.075, 10), M.pull); }

  /* the glow: thick in its middle, soft above and below */
  const glow = new THREE.ShaderMaterial({ uniforms: { uColor: { value: new THREE.Color('#a993ff') }, uMuch: { value: 0.5 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uColor; uniform float uMuch; varying vec3 vN; varying vec3 vV; void main() { float k = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColor, uMuch * k * k * (1.6 - 0.6 * k)); }' });
  for (const k of [1, 0.78, 0.55]) { const g = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), glow); g.scale.set(2.75 * k, (GLOW - EDGE) / 2 * 1.16 * k, 2.3 * k); g.position.set(MID, (GLOW + EDGE) / 2, Z); g.renderOrder = 3; group.add(g); }

  /* many small round things of one kind */
  const m4 = new THREE.Matrix4(), many = (count, c, more = {}) => { const q = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), tone(c, more), count); q.frustumCulled = false; q.castShadow = false; group.add(q); return q; };
  const atoms = many(ATOMS * DOTS, '#d9ccff', { emissive: '#8a6cf0', emissiveIntensity: 0.85 }), gas = many(GAS, '#dfe5ee', { emissive: '#5a6270' });
  const put = (q, n, x, y, z, r) => q.setMatrixAt(n, m4.makeScale(r, r, r).setPosition(x, y, z));
  const falls = Array.from({ length: ATOMS }, (_, n) => ({ p: n / ATOMS, turn: n }));

  /* one spot of the wafer, cut through: a row of stuff for every nanometre of its height */
  const ROWS = 1400, piece = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), ROWS), paints = { film: new THREE.Color('#f2d27a'), glass: new THREE.Color('#cfe0ea'), wire: new THREE.Color('#b98263') };
  piece.frustumCulled = false; piece.castShadow = piece.receiveShadow = true; piece.setColorAt(0, paints.film); group.add(piece);
  box(M.shell, PIECE.x - CUT.wide * U / 2 - 0.15, PIECE.x + CUT.wide * U / 2 + 0.15, 0.1, PIECE.y, PIECE.z - PIECE.deep - 0.15, PIECE.z + 0.15);
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#7d5fe6' }), RAIN); rain.frustumCulled = false; group.add(rain);
  let drawn = '';
  /* volts and how far the digging has come, in pictures of it (a broken number lies between two) */
  function carve(d, at) {
    const key = `${d.seconds}|${at.toFixed(2)}`; if (key === drawn) return; drawn = key;
    const a = d.shots[Math.floor(at)], b = d.shots[Math.min(d.shots.length - 1, Math.floor(at) + 1)], f = at - Math.floor(at), { wide, high, sky } = CUT; let n = 0;
    const left = PIECE.x - wide * U / 2, bar = (x0, x1, y, c) => { if (n >= ROWS || x1 - x0 < 0.05) return; m4.makeScale((x1 - x0) * U, U * 1.02, PIECE.deep).setPosition(left + (x0 + x1) / 2 * U, PIECE.y + (high - y - 0.5) * U, PIECE.z - PIECE.deep / 2); piece.setMatrixAt(n, m4); piece.setColorAt(n++, c); };
    for (let y = sky; y < high; y++) {
      const kind = startsAs(wide / 4 / 2, y), c = kind === WIRED ? paints.wire : startsAs(CUT.pitch / 2, y) === FILMED ? paints.film : paints.glass; let from = -1;
      for (let x = 0; x <= wide; x++) {
        const v = x < wide ? mix(a[y * wide + x], b[y * wide + x], f) : 0;
        if (v > 0.06) { if (from < 0) from = x + (x ? 1 - v : 0); if (v < 0.94 && x + 1 < wide && mix(a[y * wide + x + 1], b[y * wide + x + 1], f) <= 0.06) { bar(from, x + v, y, c); from = -1; } } else if (from >= 0) { bar(from, x, y, c); from = -1; }
      }
    }
    for (let k = n; k < ROWS && k < (piece.userData.used ?? ROWS); k++) piece.setMatrixAt(k, m4.makeScale(0, 0, 0)); piece.userData.used = n;
    piece.instanceMatrix.needsUpdate = piece.instanceColor.needsUpdate = true;
  }
  /* an atom that falls on the piece: where it starts, and where it lands in the trench as that is just now */
  const drops = Array.from({ length: RAIN }, (_, n) => ({ n, s: -chance(n) * 3, turn: n * 17, x: 0, slope: 0, long: 0 }));
  function aim(r, shot, spread) { const { wide, high } = CUT, top = -26; r.turn += 31; r.x = chance(r.turn) * wide; r.slope = spread * bell(r.turn + 5); let y = top, x = r.x; while (y < high) { y += 0.5; x += r.slope * 0.5; const i = Math.floor(y), j = Math.floor(x); if (j < 0 || j >= wide) break; if (i >= 0 && shot[i * wide + j] > 0.35) break; } r.long = (x < 0 || x >= wide) ? 0 : y - top; }

  let dug = 1, rest = 2.5, last = null, clock = 0;
  return {
    group, onDark: ['gas', 'glow'],
    /* hand: { volts } */
    update(dt, { hand, still = false }) {
      const volts = hand.volts, d = digAt(volts), spread = Math.tan(leanAt(volts) * Math.PI / 180), strong = Math.log(volts / VOLTS.least) / Math.log(VOLTS.most / VOLTS.least), go = still ? 0 : dt;
      clock += go;
      /* while the hand pulls, one sees at once what comes of it; then it is dug from the beginning */
      if (volts !== last) { last = volts; dug = 1; rest = 1.6; }
      if (rest > 0) { rest -= go; if (rest <= 0 && dug >= 1) dug = 0; } else if (dug < 1) { dug = Math.min(1, dug + go * QUICKER / d.seconds); if (dug >= 1) rest = 3.2; }
      if (still) dug = 1;
      /* which two pictures of the digging this moment lies between */
      const now = dug * d.seconds; let k = 0; while (k < d.when.length - 2 && d.when[k + 1] <= now) k++;
      const at = Math.min(d.shots.length - 1, k + clamp((now - d.when[k]) / Math.max(1e-9, d.when[k + 1] - d.when[k])));
      carve(d, at);
      M.pull.emissiveIntensity = 0.12 + 0.75 * strong; M.pull.color.set(PAINT.dark).lerp(new THREE.Color(PAINT.warm), 0.25 + 0.75 * strong);
      glow.uniforms.uMuch.value = 0.5;

      /* they start with no speed down and a little to one side, and get faster all the way: each dot is one moment later than the last */
      const takes = 2 * DARK / (speedAt(volts) * 1000) * SLOWER, high = EDGE - FLAT;
      falls.forEach((a, n) => {
        a.p += go / takes; if (a.p > 1.16) { a.p = 0; a.turn += ATOMS; }
        const r = 1.75 * Math.sqrt(chance(a.turn)), w = chance(a.turn + 50) * 6.283, sx = spread * bell(a.turn + 9), sz = spread * bell(a.turn + 23), x = MID + Math.cos(w) * r, z = Z + Math.sin(w) * r * 0.8;
        for (let k = 0; k < DOTS; k++) { const p = a.p - k * 0.075, on = p > 0 && p <= 1 && a.p <= 1.16; put(atoms, n * DOTS + k, x + 2 * high * sx * p, EDGE - high * p * p, z + 2 * high * sz * p, on ? mix(0.085, 0.022, k / DOTS) * (a.p > 1 ? 1 - smooth(1, 1.16, a.p) : 1) : 0); }
      });
      atoms.instanceMatrix.needsUpdate = true;
      /* gas drifts down into the glow; what the glass has become is gas too, and goes to the pump */
      for (let n = 0; n < GAS; n++) {
        const out = n % 3 === 0, u = (clock * (out ? 0.16 : 0.2) + chance(n)) % 1, w = chance(n + 40) * 6.283, r = 2 * Math.sqrt(chance(n + 80));
        if (out) { const x0 = MID + 1.2 + chance(n + 3), y0 = FLAT + 0.15; put(gas, n, mix(x0, RIGHT - 0.75, smooth(0, 0.75, u)), u < 0.55 ? y0 + 0.25 * Math.sin(u / 0.55 * 3.14) : mix(y0, LOW + 0.5, smooth(0.55, 1, u)), mix(Z, Z - 1.3, u), 0.06 * smooth(0, 0.1, u) * (1 - smooth(0.9, 1, u))); } else put(gas, n, MID + Math.cos(w) * r, mix(PLATE - 0.05, GLOW - 0.5, u), Z + Math.sin(w) * r * 0.8, 0.055 * (1 - smooth(0.7, 1, u)));
      }
      gas.instanceMatrix.needsUpdate = true;
      /* and on the piece they come as streaks, off the straight way by as much as above */
      const shot = d.shots[Math.round(at)], digs = dug < 1 || rest > 0;
      drops.forEach((r, n) => {
        r.s += go * 1.5; if (r.s >= 1) { r.s = 0; aim(r, shot, spread); }
        const y = r.s * r.long - 26, len = 7, show = digs && !still && r.s > 0 && r.long > 0 && y + len / 2 < r.long - 26 ? 1 : 0;
        m4.makeRotationZ(Math.atan(r.slope)).scale(new THREE.Vector3(0.028, len * U, 0.028)).setPosition(PIECE.x + (r.x + r.slope * (y + 26) - CUT.wide / 2) * U, PIECE.y + (CUT.high - y) * U, PIECE.z + 0.03); if (!show) m4.makeScale(0, 0, 0); rain.setMatrixAt(n, m4);
      });
      rain.instanceMatrix.needsUpdate = true;
      return { slower: SLOWER, quicker: QUICKER, steady: true };
    },
    parts: () => ({
      gas: [[MID - 2.5, MID + 2.5, GLOW + 0.25, HIGH + 0.5, Z - 2.5, Z + 1.9]], glow: [[MID - 2.5, MID + 2.5, FLAT + 0.1, GLOW + 0.2, Z - 2.4, Z + 1.9]], pull: [[MID - WAFER - 0.25, MID + WAFER + 0.25, LOW, FLAT + 0.08, Z - WAFER - 0.2, Z + WAFER + 0.25]],
      trench: [[PIECE.x - CUT.wide * U / 2 - 0.1, PIECE.x + CUT.wide * U / 2 + 0.1, PIECE.y - 0.1, PIECE.y + (CUT.high - CUT.sky) * U + 0.1, PIECE.z - PIECE.deep - 0.1, PIECE.z + 0.1]]
    }),
    names: () => [['gas', MID + 0.45, HIGH - 0.3, Z, 1], ['glow', MID, (GLOW + EDGE) / 2 + 0.35, Z + 2.4], ['pull', MID, LOW - 0.1, NEAR], ['trench', PIECE.x, 0.02, PIECE.z + 0.9]],
    looks: {
      all: { x: 0.35, y: 3.75, z: 0.4, wide: 15.2, high: 9.6, tilt: 0.3, turn: 0.24 },
      gas: { x: MID, y: 6.5, z: Z, wide: 8, high: 5, tilt: 0.12, turn: 0.2 }, glow: { x: MID, y: 4, z: Z, wide: 7.6, high: 5.6, tilt: 0.16, turn: 0.16 }, pull: { x: MID, y: 2.1, z: Z, wide: 7, high: 4.4, tilt: 0.3, turn: 0.2 }, trench: { x: PIECE.x, y: 2.6, z: PIECE.z, wide: 6.4, high: 5, tilt: 0.16, turn: 0.2 }
    }
  };
}
