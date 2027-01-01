/* The machine that covers, cut open: two gases take turns. One is let in, lands on a hot wafer and stays wherever there is a place for it;
   the pump draws off the rest; then the other. Beside it the mouth of one trench, cut through, and the film that grows in it,
   molecule by molecule. All of it is from engines/tools/cover.js. Kept: how long each gas is let in and how long one waits, how
   much of one is left when the other comes, where each molecule and each speck of dust has come to lie, and all the clocks, said. Given up: sizes;
   that there are far more molecules; that an arm is a carbon with its hydrogen, drawn as one ball. Drawn round its own middle, its open side toward +z. */

import { WAIT, LETS, EMPTIES, CUT, AIR, startsAs, SEAT, FILMED, DUST, FLIES, coverAt, turnOf, leftAfter } from '../../../engines/tools/cover.js';
import { INK } from '../../../kit/styles.js';
import { PAINT, HEAT } from '../look.js';

const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const chance = n => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const Z = -0.7, FAR = -3.3, NEAR = 1.2, LOW = 0.35, HIGH = 5.1, LEFT = -0.95, RIGHT = 6.45, T = 0.15;
const MID = 2.75, WAFER = 2.2, FLAT = 1.75, PLATE = 3.75, PUMP = [5.5, 2.25], SIDE = 1.5;   // the wafer, the plate with the holes, the pump, and how far from the middle each bottle stands
const U = 0.066, PIECE = { x: -3.95, y: 1.05, z: 2.5 };   // how large a place on the cut piece is; where the bottom of its trench lies
const GASES = ['#5da592', '#efab79'], RING = ['#d5e3dc', '#b3cdc3'], SPECK = '#7d6f68';   // the two gases; the film, every ten turns in another tone; dust
const SEEN = turnOf(WAIT.usual);   // in how many seconds of the visitor a turn of the gases goes by
export const STANDS = 10;   // and for how many it stands beside it: a single one lays down too little to be seen
const DOTS = 64, BACK = 9;   // how many dots a breath of gas is, and of how many breaths some can still be there
/* one molecule after another: how long each part of a turn is looked at, in seconds of the visitor; from how far off one comes, in places, and how long that takes */
const SHOW = [3.6, 5, 2, 1.1, 5, 1.2], STARTS = SHOW.map((_, i) => SHOW.slice(0, i).reduce((a, b) => a + b, 0)), LONG = SHOW.reduce((a, b) => a + b), OFF = 26, FLY = 1;
export const SLOWER = FLIES / (OFF * SEAT * 1e-9 / FLY);

export function createCover(stage) {
  const { THREE } = stage, group = new THREE.Group(), tone = (c, more = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...more });
  const M = { shell: tone(PAINT.shell), cut: tone(PAINT.cut), hollow: tone(PAINT.hollow, { roughness: 1 }), grey: tone(PAINT.grey), dark: tone(PAINT.dark), wafer: tone(PAINT.wafer), hot: tone(HEAT, { emissive: HEAT, emissiveIntensity: 0.25 }), glass: tone('#cfe0ea'), wire: tone('#b98263'), gas: GASES.map(c => tone(c)) };
  const add = (geometry, material, x = 0, y = 0, z = 0, to = group) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  const box = (material, x0, x1, y0, y1, z0, z1, to = group) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, to);
  const round = (material, x, z, r, y0, y1, r1 = r, to = group) => add(new THREE.CylinderGeometry(r1, r, y1 - y0, 48), material, x, (y0 + y1) / 2, z, to);
  const wall = (x0, x1, y0, y1) => { box(M.shell, x0, x1, y0, y1, FAR, NEAR - 0.03); box(M.cut, x0, x1, y0, y1, NEAR - 0.03, NEAR); };
  /* the room: low, so that it is soon empty */
  box(M.hollow, LEFT, RIGHT, LOW, HIGH, FAR - 0.1, FAR); box(M.shell, LEFT - 0.07, RIGHT + 0.07, LOW - 0.07, HIGH + 0.07, FAR - 0.25, FAR - 0.1);
  wall(LEFT - T / 2, RIGHT + T / 2, LOW - T / 2, LOW + T / 2); wall(LEFT - T / 2, LEFT + T / 2, LOW, HIGH); wall(RIGHT - T / 2, RIGHT + T / 2, LOW, HIGH); wall(LEFT - T / 2, MID - 0.3, HIGH - T / 2, HIGH + T / 2); wall(MID + 0.3, RIGHT + T / 2, HIGH - T / 2, HIGH + T / 2);
  /* two bottles on its roof, each with a valve; their pipes meet over the plate with the holes */
  const TEE = HIGH + 0.5, valves = [-1, 1].map((s, n) => {
    const x = MID + s * SIDE;
    round(M.shell, x, Z, 0.74, TEE + 1.0, TEE + 2.5); add(new THREE.SphereGeometry(0.74, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.shell, x, TEE + 2.5, Z).scale.y = 0.55; round(M.gas[n], x, Z, 0.755, TEE + 1.45, TEE + 2.05); round(M.grey, x, Z, 0.3, TEE + 0.85, TEE + 1.0, 0.6);
    round(M.grey, x, Z, 0.13, TEE, TEE + 0.9); box(M.dark, x - 0.3, x + 0.3, TEE + 0.28, TEE + 0.72, Z - 0.3, Z + 0.3);
    { const m = add(new THREE.CylinderGeometry(0.13, 0.13, SIDE, 24), M.grey, MID + s * SIDE / 2, TEE, Z); m.rotation.z = Math.PI / 2; } add(new THREE.SphereGeometry(0.13, 20, 14), M.grey, x, TEE, Z);
    const stem = new THREE.Group(); group.add(stem); { const a = add(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 20), M.grey, x + s * 0.42, TEE + 0.5, Z, stem), b = add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24), M.gas[n], x + s * 0.62, TEE + 0.5, Z, stem); a.rotation.z = b.rotation.z = Math.PI / 2; } stem.userData.s = s;
    return stem;
  });
  round(M.grey, MID, Z, 0.24, PLATE + 0.28, TEE + 0.05); round(M.dark, MID, Z, 2.45, PLATE, PLATE + 0.28);
  const HOLES = []; for (let r = 0; r < 5; r++) for (let k = 0; k < Math.max(1, r * 6); k++) { const a = k / Math.max(1, r * 6) * Math.PI * 2; HOLES.push([MID + Math.cos(a) * r * 0.52, Z + Math.sin(a) * r * 0.52]); }
  const m4 = new THREE.Matrix4(); { const q = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), tone('#2a2f3a'), HOLES.length); HOLES.forEach(([x, z], n) => q.setMatrixAt(n, m4.makeTranslation(x, PLATE - 0.005, z))); group.add(q); }
  /* the way out: a wide hole in the wall behind, where the pump draws */
  { add(new THREE.TorusGeometry(0.52, 0.09, 16, 48), M.grey, PUMP[0], PUMP[1], FAR + 0.06); const q = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ color: '#171b22' })); q.position.set(PUMP[0], PUMP[1], FAR + 0.02); group.add(q); }
  /* the hot table and the wafer */
  round(M.grey, MID, Z, 0.8, LOW, FLAT - 0.5); round(M.dark, MID, Z, WAFER + 0.22, FLAT - 0.5, FLAT - 0.2); round(M.hot, MID, Z, WAFER + 0.1, FLAT - 0.2, FLAT - 0.07); round(M.wafer, MID, Z, WAFER, FLAT - 0.07, FLAT);

  /* a breath of gas: soft, and as strong as there is much of it */
  const hazes = GASES.map(c => {
    const m = new THREE.ShaderMaterial({ uniforms: { uColor: { value: new THREE.Color(c) }, uMuch: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uColor; uniform float uMuch; varying vec3 vN; varying vec3 vV; void main() { float k = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uColor, uMuch * k * k); }' });
    for (const k of [1, 0.72]) { const g = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), m); g.scale.set(3.3 * k, 1.5 * k, 2.3 * k); g.position.set(MID, (FLAT + PLATE) / 2, Z); g.renderOrder = 3; group.add(g); }
    return m.uniforms.uMuch;
  });

  /* very many small balls: each is two triangles turned to the eye, and as round and as deep as a ball */
  const ball = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  ball.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; varying vec4 vDeep;').replace('#include <begin_vertex>', 'vec3 transformed = vec3(0.0);')
      .replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float big = length((modelViewMatrix * instanceMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz); vDeep = vec4(mvPosition.z, big, projectionMatrix[2][2], projectionMatrix[3][2]); vQ = position.xy; mvPosition.xy += position.xy * big; gl_Position = projectionMatrix * mvPosition;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; varying vec4 vDeep;').replace('#include <clipping_planes_fragment>', 'float off = dot(vQ, vQ); if (off > 1.0) discard; float up = sqrt(1.0 - off); { float z = vDeep.x + vDeep.y * up; gl_FragDepth = 0.5 * (vDeep.z * z + vDeep.w) / -z + 0.5; }')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = vec3(vQ, up); vec3 nonPerturbedNormal = normal;');
  };
  const many = count => {
    const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), ball, count), at = q.instanceMatrix.array, hues = new Float32Array(count * 3); q.instanceColor = new THREE.InstancedBufferAttribute(hues, 3);
    q.frustumCulled = false; q.castShadow = false; q.receiveShadow = true; q.count = 0; group.add(q);
    return { begin() { q.count = 0; }, put(x, y, z, r, c, k = 1) { if (q.count >= count || r <= 0.001) return; const o = q.count * 16, h = q.count++ * 3; at[o] = at[o + 5] = at[o + 10] = r; at[o + 15] = 1; at[o + 12] = x; at[o + 13] = y; at[o + 14] = z; hues[h] = c.r * k; hues[h + 1] = c.g * k; hues[h + 2] = c.b * k; }, end() { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; } };
  };
  const paint = c => new THREE.Color(c), GAS = GASES.map(paint), FILM = RING.map(paint), GREY = paint(SPECK), ARM = paint('#2f7565'), hue = paint('#ffffff');
  const loose = many(1600), film = many(14000);

  /* the mouth of a trench, cut through: glass, a wire of copper under it, and what has grown there */
  const px = x => PIECE.x + (x + 0.5 - CUT.wide / 2) * U, py = y => PIECE.y + (y + 0.5) * U, pz = z => PIECE.z - (CUT.deep - z - 0.5) * U, X0 = PIECE.x - CUT.wide * U / 2, X1 = PIECE.x + CUT.wide * U / 2, BEHIND = PIECE.z - CUT.deep * U;
  box(M.shell, X0 - 0.15, X1 + 0.15, 0.1, PIECE.y - 0.5, BEHIND - 0.15, PIECE.z + 0.15); box(M.wire, X0, X1, PIECE.y - 0.5, PIECE.y, BEHIND, PIECE.z);
  box(M.glass, X0, X0 + CUT.left * U, PIECE.y, PIECE.y + CUT.tall * U, BEHIND, PIECE.z); box(M.glass, X1 - CUT.right * U, X1, PIECE.y, PIECE.y + CUT.tall * U, BEHIND, PIECE.z);
  /* it is a spot of the wafer: two fine lines lead from there to here */
  { const spot = [MID - 1.75, FLAT + 0.01, Z + 0.95], m = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.45 }), q = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.1, 24), m); q.rotation.x = -Math.PI / 2; q.position.set(...spot); group.add(q); for (const y of [PIECE.y + CUT.tall * U, 0.14]) group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...spot), new THREE.Vector3(X1 + 0.03, y, PIECE.z)), 1, 0.012, 6), m)); }
  /* when each ball goes out of sight, for others have come before it, over it and beside it */
  const hides = new WeakMap(), hidesOf = r => { if (hides.has(r)) return hides.get(r); const { wide: W, deep: D, high: H } = CUT, when = new Float32Array(W * D * H).fill(Infinity), key = (x, y, z) => (y * D + z) * W + x, c = r.cells, out = new Float32Array(r.at.length).fill(Infinity); for (let n = 0; n < r.at.length; n++) when[key(c[n * 4], c[n * 4 + 1], c[n * 4 + 2])] = r.at[n]; for (let n = 0; n < r.at.length; n++) { const [x, y, z] = [c[n * 4], c[n * 4 + 1], c[n * 4 + 2]]; if (z < D - 1 && y < H - 1) out[n] = Math.max(when[key(x, y + 1, z)], when[key(x, y, z + 1)], x < W - 1 ? when[key(x + 1, y, z)] : 0, when[key(x, y + 1, z + 1)]); } hides.set(r, out); return out; };
  const FIT = 0.64;   // how large a ball is drawn, in places, so that a full film has no gaps
  const ring = at => FILM[Math.floor(at / 10) % 2];
  /* the film as it stood after so many turns; molecules of the first gas that have only just come still have its color */
  let drawn = '';
  function grown(r, s, { one = null, fresh = null } = {}) {
    const key = `${r.seconds}|${s.toFixed(3)}|${one ? one.t.toFixed(3) : ''}|${fresh ? fresh.bare.toFixed(2) : ''}`; if (key === drawn) return; drawn = key;
    const c = r.cells, out = hidesOf(r); film.begin();
    for (let n = 0; n < r.at.length && r.at[n] <= s; n++) {
      if (out[n] <= s) continue;
      const age = s - r.at[n], dust = c[n * 4 + 3] === DUST; hue.copy(dust ? GREY : ring(r.at[n])); if (!dust && fresh && r.at[n] >= fresh.since) hue.lerp(GAS[0], 0.8 * (1 - fresh.bare));
      film.put(px(c[n * 4]), py(c[n * 4 + 1]), pz(c[n * 4 + 2]), U * FIT * (one || !fresh ? 1 : mix(0.4, 1, smooth(0, 0.5, age))), hue);
    }
    if (one) one.more();
    film.end();
  }

  /* ONE MOLECULE. In one turn, slowly: the first lands and stays; the second comes to the same place and finds none; then all the
     others, until every place is taken and all fly off; then nothing; then the other gas, which takes the arms off */
  /* the last turn after which the rim still fits in the near picture: where much dust falls it is soon too high */
  const fits = r => { const c = r.cells; for (let n = 0; n < r.at.length; n++) if (c[n * 4] < CUT.left && c[n * 4 + 1] > CUT.tall + 13) return Math.max(1, Math.floor(r.at[n]) - 1); return r.turns - 1; };
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
  const FOCUS = [CUT.left - 7, CUT.deep - 4];
  const turns = new Map(), turnFor = (r, k) => {
    const key = `${r.seconds}|${k}`; if (turns.has(key)) return turns.get(key);
    const c = r.cells, all = []; for (let n = 0; n < r.at.length; n++) if (Math.floor(r.at[n]) === k && c[n * 4 + 3] === FILMED) all.push([c[n * 4], c[n * 4 + 1], c[n * 4 + 2]]);
    const far = p => Math.hypot(p[0] - FOCUS[0], p[2] - FOCUS[1]) - 2 * p[1], first = all.reduce((a, p) => (far(p) < far(a) ? p : a), all[0]), rest = all.filter(p => p !== first);
    /* its arms lie over the places beside it that are still free */
    const full = new Set(); for (let n = 0; n < r.at.length && r.at[n] < k; n++) full.add(`${c[n * 4]},${c[n * 4 + 1]},${c[n * 4 + 2]}`); const arms = ([x, y, z]) => DIRS.filter(([a, b, d]) => startsAs(x + a, y + b) === AIR && !full.has(`${x + a},${y + b},${z + d}`));
    const t = { first, arms: arms(first), rest: rest.map((p, n) => ({ p, arms: arms(p), lands: STARTS[1] + FLY * 0.4 + SHOW[1] * 0.95 * (n + 1) / rest.length, turns: STARTS[4] + 0.5 + (SHOW[4] - 1) * chance(n + 7), near: p[0] < CUT.left + 16 && p[1] > CUT.tall - 16, way: n })) };
    turns.set(key, t); return t;
  };
  const from = (n, lean = 1) => { const a = (chance(n + 11) - 0.35) * 1.5 * lean, b = (chance(n + 29) - 0.3) * 0.9 * lean, l = Math.hypot(1, a, b); return [a / l, 1 / l, b / l]; };
  const fly = (p, d, u, r, c) => { const k = (1 - u) * OFF; loose.put(px(p[0]) + d[0] * k * U, py(p[1]) + d[1] * k * U, pz(p[2]) + d[2] * k * U, r * smooth(0, 0.14, u), c); };   // u: 0 far off, 1 there
  const CORE = 0.82, ARMS = 0.46, REACH = 0.92;   // how large the middle of a molecule and each of its arms is, and how far an arm reaches, in places
  /* one in flight, with three arms, turning a little */
  const whole = (p, d, u, n) => { fly(p, d, u, U * CORE, GAS[0]); for (let a = 0; a < 3; a++) { const w = a * 2.094 + n + u * 2.5; fly([p[0] + Math.cos(w) * REACH, p[1] + 0.35 * Math.sin(w * 2 + n), p[2] + Math.sin(w) * REACH], d, u, U * ARMS, ARM); } };
  function single(r, k, t, wait) {
    const all = turnFor(r, k), lands = FLY + 0.2, bounces = (p, n, at, c) => { const u = (t - at) / FLY, d = from(n); const one = (q, e, v) => (c === GAS[0] ? whole(q, e, v, n) : fly(q, e, v, U * 0.6, c)); if (u > -1 && u <= 0) one(p, d, 1 + u); else if (u > 0 && u < 1) { const e = from(n + 500, 1.6); one(p, e, 1 - u); } };
    /* one that stays: with its arms until the other gas has come */
    const stays = (p, arms, lands, loses) => { if (t < lands) return; const bare = smooth(loses, loses + 0.4, t); hue.copy(GAS[0]).lerp(ring(k), 0.68 * bare); film.put(px(p[0]), py(p[1]) + (1 - bare) * U * 0.25, pz(p[2]), U * mix(CORE, FIT, bare), hue); if (bare < 1) for (const [a, b, c] of arms) film.put(px(p[0] + a * REACH), py(p[1] + b * REACH), pz(p[2] + c * REACH), U * ARMS * (1 - bare), ARM); };
    const loses0 = STARTS[4] + 0.6;
    const draw = () => { stays(all.first, all.arms, lands, loses0); for (const q of all.rest) stays(q.p, q.arms, q.lands, q.turns); };
    const d0 = from(3, 0.5); if (t < lands && t > lands - FLY) whole(all.first, d0, 1 - (lands - t) / FLY, 3);
    bounces([all.first[0], all.first[1] + 1.5, all.first[2]], 4, lands + FLY + 0.3, GAS[0]);
    const near = all.rest.filter(q => q.near);
    for (const q of near) { const u = (t - q.lands) / FLY; if (u > -1 && u < 0) whole(q.p, from(q.way), 1 + u, q.way); const v = (t - q.turns) / FLY; if (v > -1 && v < 0) fly([q.p[0], q.p[1] + 1, q.p[2]], from(q.way + 90), 1 + v, U * 0.6, GAS[1]); else if (v >= 0 && v < 1) { const e = from(q.way + 700, 1.6); fly([q.p[0], q.p[1] + 1.4, q.p[2]], e, 1 - v, U * 0.42, ARM); } }
    /* and those that come too late */
    if (!near.length) return draw;
    for (let n = 0; n < 30; n++) bounces([near[(n * 7) % near.length].p[0], near[(n * 7) % near.length].p[1] + 1.3, near[(n * 7) % near.length].p[2]], n + 40, STARTS[1] + 2.5 + (SHOW[1] + SHOW[2] - 3.9) * n / 30, GAS[0]); for (let n = 0; n < 8; n++) bounces([near[(n * 11) % near.length].p[0], near[(n * 11) % near.length].p[1] + 1, near[(n * 11) % near.length].p[2]], n + 140, STARTS[4] + SHOW[4] - 1 + n * 0.1, GAS[1]);
    /* where one waits too short, some of the first gas is still there, and what has met in the air falls as dust */
    const some = leftAfter(wait); for (let n = 0; n < 26 * some; n++) bounces([near[(n * 5) % near.length].p[0], near[(n * 5) % near.length].p[1] + 1.3, near[(n * 5) % near.length].p[2]], n + 240, STARTS[3] + 0.3 + (SHOW[4] + 0.8) * n / 26 / some, GAS[0]);
    const lie = g => STARTS[4] + 0.6 + (SHOW[4] - 0.4) * (g.at - k - 0.55) / 0.4, dust = r.grains.filter(g => Math.floor(g.at) === k);
    for (const g of dust) { const u = (lie(g) - t) / 1.6; if (u > 0 && u < 1) loose.put(px(mix(g.x, g.fromX, u * 0.4)), py(g.y + OFF * u), pz(g.z), U * g.r * 1.05 * (1 - smooth(0.85, 1, u)), GREY); }
    return () => { draw(); for (let n = 0; n < r.at.length; n++) if (r.cells[n * 4 + 3] === DUST && Math.floor(r.at[n]) === k && t > lie({ at: r.at[n] })) film.put(px(r.cells[n * 4]), py(r.cells[n * 4 + 1]), pz(r.cells[n * 4 + 2]), U * FIT, GREY); };
  }

  /* where time stands: in the room, in seconds of a real turn; in the film, in turns; in the one turn that is looked at closely */
  const looks = {
    all: { x: 0.35, y: 3.9, z: 0.4, wide: 15.2, high: 9.8, tilt: 0.3, turn: 0.24 },
    shower: { x: MID, y: 5.6, z: Z, wide: 8, high: 6.4, tilt: 0.14, turn: 0.2 }, empty: { x: MID + 0.4, y: 2.6, z: Z, wide: 8.2, high: 5.4, tilt: 0.24, turn: 0.18 }, hot: { x: MID, y: 1.9, z: Z, wide: 7, high: 4.4, tilt: 0.34, turn: 0.2 },
    seat: { x: px(CUT.left - 2), y: py(CUT.tall + 5), z: PIECE.z, wide: 2.5, high: 1.9, tilt: 0.36, turn: 0.26 }, film: { x: PIECE.x, y: 2.5, z: PIECE.z, wide: 6.2, high: 4.8, tilt: 0.2, turn: 0.2 }   // from as far off as all that has fallen there is high
  };
  let clock = 0.9, s = 0, begun = null, cleared = null, since = 0, shownAt = 0, old = true, last = null, one = 0, which = null, wasOne = false, top = CUT.tall; const lifts = [0, 0];
  return {
    group, onDark: ['empty'],
    /* hand: { wait }; part: what is looked at closely, or null */
    update(dt, { hand, part = null, still = false }) {
      const wait = hand.wait, r = coverAt(wait), turn = turnOf(wait), go = still ? 0 : dt, pace = turn / SEEN, close = part === 'seat', end = r.turns;
      if (wait !== last) { { let most = 0; top = 0; for (let n = 0; n < r.at.length; n++) { most = Math.max(most, r.cells[n * 4 + 1]); if (r.cells[n * 4] < CUT.left) top = Math.max(top, r.cells[n * 4 + 1]); } const high = Math.max(4.8, py(most) + 0.7); Object.assign(looks.film, { high, wide: 6.2 * high / 4.8, y: high * 0.52 }); } if (last !== null) clock *= turn / turnOf(last); last = wait; s = end; begun = null; since = Math.floor(clock / turn); shownAt = clock; drawn = ''; }
      clock = (clock + go * pace) % (turn * 1000); if (still) clock = LETS + EMPTIES * 0.5;
      loose.begin();

      /* THE ROOM. Every breath of gas comes out of the holes at once; of what is there the pump takes the same share every moment */
      const now = Math.floor(clock / turn), much = [0, 0], slow = 1 / pace;
      for (let g = 0; g < 2; g++) for (let b = 0; b < BACK * 2; b++) {
        const n = now - b, age = clock - n * turn - g * turn / 2; if (age < 0) continue; if (age > 5 * EMPTIES) break;
        const comes = smooth(0, 0.16, age); much[g] += Math.exp(-age / EMPTIES) * comes;
        if (b === 0 || age < turn) lifts[g] = Math.max(lifts[g] - go * 3, age * slow < Math.max(0.4, LETS * slow) ? 1 : 0);
        for (let k = 0; k < DOTS; k++) {
          const id = (n * 2 + g) * DOTS + k, life = -EMPTIES * Math.log(1 - 0.995 * chance(id)) + 0.06; if (age > life) continue;
          const [hx, hz] = HOLES[Math.floor(chance(id + 0.3) * HOLES.length)], f = 1 - Math.exp(-age / 0.15), x = hx + (chance(id + 0.5) - 0.5) * 2.2 * f, z = hz + (chance(id + 0.6) - 0.5) * 1.2 * f, y = mix(PLATE - 0.05, mix(FLAT + 0.1, PLATE - 0.35, chance(id + 0.7)), f), u = smooth(life - 0.3, life, age), v = u * u;
          loose.put(mix(x, PUMP[0], u), mix(y, PUMP[1], u), mix(z, FAR + 0.1, v), 0.075 * smooth(0, 0.05, age) * (1 - 0.5 * v), GAS[g], 1.1);
        }
      }
      hazes.forEach((h, g) => { h.value = 0.36 * Math.min(0.9, much[g]); });
      valves.forEach((v, g) => { v.position.x = v.userData.s * 0.16 * lifts[g]; });

      /* THE FILM. While the hand pulls one sees at once what comes of it; then it grows from the beginning */
      if (close) {
        if (!wasOne) { which = s >= end ? 21 : Math.max(1, Math.floor(s)); one = 0; }
        const most = fits(r);
        which = Math.min(which, most); one += go; if (one >= LONG) { one = 0; which = which < most ? which + 1 : Math.min(most, Math.max(1, most - 12)); }
        const t = still ? STARTS[3] : one, more = single(r, which, t, wait); s = which; begun = null; since = now; shownAt = clock - turn; old = true;
        grown(r, which - 1e-6, { one: { t: t + which * 100, more } });
      } else {
        /* it grows while the first gas is there, as much as there is of it, and turns into film when the other comes. What has grown stays until the next
           breath of gas, and then makes way for a new trench */
        const age = clock - now * turn, share = (1 - Math.exp(-age / EMPTIES / 1.5)) / (1 - Math.exp(-turn / EMPTIES / 1.5));
        if (still) { s = end; begun = null; } else if (begun === null) { s = end; if (now > since && clock - shownAt > 1.5 * pace) { begun = now; } } else if (now - begun >= Math.ceil(end / STANDS)) begun = now;
        if (begun !== null) s = Math.min(end, STANDS * (now - begun + share));
        if (begun !== null && now === begun && begun !== cleared) { old = true; cleared = begun; } const clears = begun !== null && now === begun && old ? 1 - smooth(0, 0.55, age / pace) : 0; if (begun !== null && !clears) old = false;
        if (clears) { s = end * clears; grown(r, s); } else grown(r, s, { fresh: begun === null ? null : { since: STANDS * (now - begun), bare: smooth(turn / 2, turn / 2 + 0.7 * pace, age) } });
        if (begun === null) old = true;
        /* some of those that come, on their way to where they will lie; then some of the other gas, to where those lie */
        else if (!still) for (let g = 0; g < 2; g++) for (let k = 0; k < 44; k++) {
          const id = (now * 200 + g * 90 + k) * 3.7, lands = g * turn / 2 + 0.3 * pace - 1.5 * EMPTIES * Math.log(1 - 0.97 * (k + chance(id)) / 44), u = 1 + (age - lands) / pace / 0.7; if (u <= 0 || u >= 1) continue;
          const goal = Math.min(end, STANDS * (now - begun + (g ? 0.5 + 0.5 * chance(id + 7) : (1 - Math.exp(-lands / EMPTIES / 1.5)) / (1 - Math.exp(-turn / EMPTIES / 1.5))))); let a = 0, b = r.at.length - 1; while (a < b) { const m = (a + b) >> 1; if (r.at[m] < goal) a = m + 1; else b = m; }
          const [x, y, z] = [r.cells[a * 4], r.cells[a * 4 + 1], r.cells[a * 4 + 2]], sky = [x < CUT.left ? x + 6 * (chance(id + 1) - 0.5) : CUT.left + CUT.open * (0.2 + 0.6 * chance(id + 2)), CUT.tall + 32, z]; loose.put(px(mix(sky[0], x, u)), py(mix(sky[1], y + 1, u)), pz(z), U * 0.95 * smooth(0, 0.25, u), GAS[g]);
        }
      }
      wasOne = close;
      /* dust on its way down to the piece; and in the room, where it lies on the wafer, more of it than here */
      const fell = r.grains.filter(g => g.at <= s).length;
      if (!still && !close && begun !== null) for (const g of r.grains) {
        const u = (g.at - s) / 3.4; if (u <= 0 || u >= 1) continue; const x = px(mix(g.x, g.fromX, u)), y = py(mix(g.y, CUT.high + 4, u)), z = pz(g.z), apart = smooth(0.72, 1, u);
        if (u < 0.74) loose.put(x, y, z, U * g.r * 1.05 * (1 - 0.3 * smooth(0.6, 0.74, u)), GREY); else for (const [q, c] of GAS.entries()) loose.put(x + (q ? 1 : -1) * (0.05 + 0.5 * apart), y + (q ? 0.2 : -0.1) * apart, z, U * 1.5 * (1 - smooth(0.93, 1, u)), c);
      }
      for (let n = 0; n < Math.min(260, fell * 3); n++) { const a = chance(n + 300) * 6.283, q = 0.97 * WAFER * Math.sqrt(chance(n + 600)); loose.put(MID + Math.cos(a) * q, FLAT + 0.02, Z + Math.sin(a) * q, 0.045 + 0.03 * chance(n), GREY); }
      const dusty = Math.min(1, much[0] * 1.2) * Math.min(1, much[1] * 1.2) * smooth(0.002, 0.2, leftAfter(wait));
      for (let n = 0; n < 40; n++) { const u = (clock * slow * 0.22 + chance(n + 900)) % 1, a = chance(n + 930) * 6.283, q = 2.1 * Math.sqrt(chance(n + 960)); loose.put(MID + Math.cos(a) * q, mix(PLATE - 0.4, FLAT + 0.03, u), Z + Math.sin(a) * q, 0.06 * smooth(0, 0.4, u) * (n < 40 * dusty ? 1 : 0), GREY); }
      loose.end();
      return { gas: pace, stands: STANDS, one: SLOWER, turn: Math.min(end, Math.floor(s) + 1), steady: true };
    },
    parts: () => (wasOne ? { seat: [[X0 - 0.1, X1 + 0.1, 0.1, PIECE.y + CUT.high * U, BEHIND - 0.1, PIECE.z + 0.1]] } : {
      shower: [[MID - SIDE - 0.8, MID + SIDE + 0.8, TEE - 0.15, TEE + 3, Z - 0.8, Z + 0.8], [MID - 2.5, MID + 2.5, PLATE - 0.05, PLATE + 0.3, Z - 2.5, Z + 1.9]], hot: [[MID - WAFER - 0.25, MID + WAFER + 0.25, LOW, FLAT + 0.05, Z - WAFER - 0.2, Z + WAFER + 0.25]], empty: [[PUMP[0] - 0.75, PUMP[0] + 0.75, PUMP[1] - 0.75, PUMP[1] + 0.75, FAR, FAR + 0.2], [LEFT + 0.1, RIGHT - 0.1, FLAT + 0.1, PLATE - 0.1, Z - 2.4, Z + 1.8]],
      seat: [[X0, X0 + CUT.left * U + 0.2, PIECE.y + CUT.tall * U, PIECE.y + CUT.tall * U + 0.5, BEHIND, PIECE.z + 0.1]], film: [[X0 - 0.1, X1 + 0.1, 0.1, PIECE.y + CUT.tall * U + 0.35, BEHIND - 0.1, PIECE.z + 0.08]]
    }),
    names: () => [['shower', MID, TEE + 3.35, Z], ['empty', PUMP[0] + 0.12, PUMP[1] - 1.0, FAR + 0.1], ['hot', MID, LOW - 0.1, NEAR], ['seat', X0 + CUT.left * U * 0.5, py(top) + 0.95, PIECE.z], ['film', PIECE.x, 0.02, PIECE.z + 0.9]],
    looks
  };
}
