/* The plates of a machine whose contacts do the sums, as a nerve cell does: its package, one of its many chips, one sheet of contacts, one line of
   that sheet, and one contact (engines/cells.js). In the form of every plate (places/stack/upper.js), with the same colours: cream remembers, blue
   is at work, grey only carries, orange is on its way, cyan flows. */

import { TONES, chance, mix, smooth, createBalls, wayOf } from '../stack/parts.js';
import { plain, random } from './look.js';
import { chipsFor } from '../../engines/cells.js';
import { LOWEST } from '../../engines/warm.js';

/* Package: the big chip, what has been said beside it, and round them all the chips it takes to hold one mind, drawn to one scale. The closer the
   contacts, the fewer they are, and the nearer one can come. A word goes through all of them once, from the inside out */
const tray = v => Math.sign(v) * Math.floor((Math.abs(v) + 4) / 8) * 0.34;   // eight by eight they stand on a tray, for the eye to rest on
const WIDER = 2.4, KEPT = { x: 3, z: 1 };   // the field is so many times wider than deep; the places round the middle that the big chip and its memory need
function pack(stage, group, b) {
  const { THREE } = stage, MOST = chipsFor.cells(0), at = [], ring = (i, j) => Math.max(Math.abs(i) / WIDER, Math.abs(j));
  for (let i = -75; i <= 75; i++) for (let j = -32; j <= 32; j++) if (Math.abs(i) > KEPT.x || Math.abs(j) > KEPT.z) at.push([i, j, ring(i, j)]);
  /* ring by ring, and round each: so a ring that is not full has one gap, not many */
  at.sort((p, q) => Math.ceil(p[2]) - Math.ceil(q[2]) || Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
  const reach = []; at.reduce((m, q, k) => (reach[k] = Math.max(m, q[2])), 0);
  b.add('board', -48.5, 48.5, 0, 0.5, -20.8, 20.8); b.done();
  const field = new THREE.Group(), u = { uWave: { value: 0 }, uOn: { value: new THREE.Color(TONES.work) }, uWide: { value: 1 }, uFill: { value: 1 } }, m = plain(THREE, TONES.memory), tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.22, 1), m, MOST), m4 = new THREE.Matrix4(), rings = new Float32Array(MOST);
  m.onBeforeCompile = q => { Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRing; varying float vRing; uniform float uFill;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRing = aRing; transformed.xz *= uFill;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRing; uniform float uWave; uniform float uWide; uniform vec3 uOn;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uOn, 0.85 * smoothstep(uWide, uWide * 0.35, abs(vRing - uWave)));'); };
  m.customProgramCacheKey = () => 'field';
  for (let k = 0; k < MOST; k++) { tiles.setMatrixAt(k, m4.makeTranslation(at[k][0] + tray(at[k][0]), 0.11, at[k][1] + tray(at[k][1]))); rings[k] = at[k][2]; }
  tiles.geometry.setAttribute('aRing', new THREE.InstancedBufferAttribute(rings, 1)); tiles.frustumCulled = false; tiles.receiveShadow = true; field.add(tiles); group.add(field);
  const box = (tone, x0, x1, h, z0, z1) => { const g = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), plain(THREE, TONES[tone])); g.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); g.castShadow = g.receiveShadow = true; field.add(g); return g; };
  const big = box('wait', -1.2, 1.2, 0.3, -1.2, 1.2); for (const s of [-1, 1]) for (const k of [-0.62, 0.62]) box('memory', s * 2.3 - 0.45, s * 2.3 + 0.45, 0.62, k - 0.45, k + 0.45);
  const run = createBalls(stage, field, 26, 'moves'), grey = new THREE.Color(TONES.wait), blue = new THREE.Color(TONES.work);
  let shown = null;
  const spots = [
    { id: 'field', name: 'field', boxes: [], at: [0, 1, 0] },
    { id: 'big', name: 'big', boxes: [], at: [0, 1, 0] },
    { id: 'said', name: 'said', boxes: [], at: [0, 1, 0] },
    { id: 'one', boxes: [], at: [0, 1, 0], door: true }
  ], door = { at: [0, 0.6, 0], wide: 3 };
  /* laid on each other, two for each piece, they stand on so many fewer places, and are as much higher */
  const lay = (close, piled = 0) => {
    const n = Math.ceil(chipsFor.cells(close) / (2 * piled || 1)), tall = 1 + 0.35 * piled, last = reach[n - 1], p = 20.2 / (last + tray(last) + 0.5), y = 0.5;
    tiles.count = n; u.uFill.value = mix(0.985, 0.86, smooth(0.9, 3, p));   // from far off no gaps, only trays
     field.scale.set(p, p, p); tiles.scale.y = tall; field.position.y = y; u.uWide.value = Math.max(0.55, last * 0.085); shown = { close, piled, n, last, p };
    const put = (s, boxes, x, h, z) => { s.boxes = boxes; s.at = [x, h, z]; }, d = [5 * p, 0], w = Math.max(p, 2.4) / 2;
    const side = 48, inner = 3.6 * p;
    put(spots[0], [[-side, -inner, y, y + 0.22 * tall * p, -20.4, 20.4], [inner, side, y, y + 0.3 * p, -20.4, 20.4], [-inner, inner, y, y + 0.3 * p, -20.4, -1.6 * p], [-inner, inner, y, y + 0.3 * p, 1.6 * p, 20.4]], -30, y + 0.22 * tall * p, -7);
    put(spots[1], [[-1.2 * p, 1.2 * p, y, y + 0.3 * p, -1.2 * p, 1.2 * p]], 0, y + 0.3 * p, 0);
    put(spots[2], [-1, 1].map(s => [s * 2.3 * p - 0.5 * p, s * 2.3 * p + 0.5 * p, y, y + 0.62 * p, -1.1 * p, 1.1 * p]), -2.3 * p, y + 0.62 * p, 0.6 * p);
    put(spots[3], [[d[0] - w, d[0] + w, y, y + 0.5 * p, d[1] - w, d[1] + w]], d[0], y + 0.22 * tall * p, d[1]);
    door.at = [d[0], y + 0.1 * p, d[1]]; door.wide = w * 2;
  };
  lay(0);
  return { update(t, { room = 0, folded = false, piled = LOWEST }) {
    const on = folded ? piled : 0; if (!shown || Math.abs(room - shown.close) > 1e-4 || on !== shown.piled) lay(room, on);
    /* out to the last ring, and home with the next word */
    const k = t / 4.4 % 1, out = smooth(0.08, 0.72, k), wave = mix(1.2, shown.last + tray(shown.last), out);
    u.uWave.value = k < 0.74 ? wave : -99;
    big.material.color.copy(grey).lerp(blue, smooth(0.86, 0.95, k) + smooth(0.1, 0.02, k));
    for (let i = 0; i < 26; i++) { const a = (i + 0.5) / 26 * 6.2832, c = Math.cos(a), s = Math.sin(a), far = 1 / Math.max(Math.abs(c) / WIDER, Math.abs(s)), back = smooth(0.7, 0.88, k), d = k < 0.72 ? wave : mix(shown.last + tray(shown.last), 0.8, back), r = Math.max(0.16, 0.27 / shown.p) * (k < 0.72 ? smooth(0.06, 0.12, k) * smooth(0.72, 0.69, k) : smooth(0.72, 0.75, k) * (1 - smooth(0.86, 0.89, k))); run.put(i, c * far * d, 0.22 * (1 + 0.35 * shown.piled) + 0.2, s * far * d, Math.max(1e-4, r)); }
    run.send();
  }, spots, door };
}

/* Chip: one of them. Sixty-four sheets of contacts, all at the same step at the same time; beside each what reads it, and lanes that carry results on.
   Laid on each other, others lie on it: three of them are drawn, each cut further back than the one it lies on, like stairs, so that one looks into all */
function chip(stage, group, b) {
  const base = 1, N = 8, px = 12, pz = 5.15, x = i => (i - 3.5) * px, z = k => (k - 3.5) * pz, reads = [], sheets = [];
  b.add('dark', -49, 49, 0, base, -21, 21);
  for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) {
    b.add('memory', x(i) - 5.1, x(i) + 3, base, base + 0.8, z(k) - 2, z(k) + 2);
    for (let q = 0; q < 4; q++) reads.push(b.add('work', x(i) + 3.4, x(i) + 5, base, base + 1.3, z(k) - 2 + q * 1.02, z(k) - 2 + q * 1.02 + 0.86));
    sheets.push([x(i) - 5.1, x(i) + 3, base, base + 0.9, z(k) - 2, z(k) + 2]);
  }
  const UP = 4, none = [0, 0, 0, 0, 0, 0], stairs = [];
  for (let j = 0; j < 3; j++) { const i = 2 - j, y = base + UP * (j + 1); stairs.push(['dark', -49, x(i) + 5.6, y - 0.7, y, -21, 21]); for (let k = 0; k < N; k++) stairs.push(['memory', x(i) - 5.1, x(i) + 3, y, y + 0.8, z(k) - 2, z(k) + 2], ['work', x(i) + 3.4, x(i) + 5, y, y + 1.2, z(k) - 2, z(k) + 2]); }
  const laid = stairs.map(([tone]) => b.add(tone, ...none)), lights = laid.filter((_, i) => stairs[i][0] === 'work');
  b.done(); let up = 0;
  const run = createBalls(stage, group, 42, 'moves'), mine = 27, m = sheets[mine];
  return { update(t, { folded = false } = {}) {
    if (up !== +folded) { up = +folded; laid.forEach((l, i) => b.set(l, up ? stairs[i].slice(1) : none)); }
    lights.forEach(l => b.tint(l, 'wait', 'work', smooth(0.02, 0.16, t / 2.6 % 1) * smooth(0.6, 0.4, t / 2.6 % 1)));
    const u = t / 2.6 % 1, on = smooth(0.02, 0.16, u) * smooth(0.6, 0.4, u);
    reads.forEach(r => b.tint(r, 'wait', 'work', on)); b.send();
    /* between two steps every sheet hands on what it found */
    for (let i = 0; i < 42; i++) { const v = smooth(0.55, 0.98, (t / 2.6 + 0.02 * chance(i, 2)) % 1), lane = Math.floor(chance(i, 3) * 7), from = Math.floor(chance(i, 4) * 7), flat = i % 3; run.put(i, flat ? mix(x(from) + 5.6, x(from + 1) - 5.6 + 12, v) : x(from) + 6, base + 0.7, flat ? z(lane) + pz / 2 : mix(z(lane), z(lane + 1), v), 0.36 * smooth(0, 0.1, v) * smooth(1, 0.9, v) + 1e-4); }
    run.send();
  }, spots: [
    { id: 'sheets', name: 'sheets', boxes: sheets.filter((_, i) => i !== mine), at: [x(1) - 1, base + 0.8, z(1)] },
    { id: 'reads', name: 'reads', boxes: sheets.map(s => [s[1] + 0.3, s[1] + 2.1, base, base + 1.4, s[4], s[5]]), at: [x(5) + 4.2, base + 1.3, z(1)] },
    { id: 'one', boxes: [[m[0], m[1] + 2.1, base, base + 1.4, m[4], m[5]]], at: [x(3) - 1, base + 0.9, z(3)], door: true }
  ], door: { at: [x(3), base + 0.5, z(3)], wide: 10.8 } };
}

/* what a contact remembers, 0 to 1: how much it lets through */
const letsBy = (i, j) => 0.12 + 0.88 * chance(i + 3, j + 11);

/* Block: a corner of one sheet. Across, the lines that push, all at once; under them the lines that gather. Where two cross stands a contact, and
   how wide it is, is the number it remembers. Every sum is there at the same moment, at the feet of the gathering lines */
function blocks(stage, group, b) {
  const { THREE } = stage, NX = 15, NZ = 8, x = i => (i - 7) * 5.5 + 2, z = k => -17.6 + k * 4.05, y = 0.6, low = 1.6, high = 6.2, mine = 5;
  b.add('board', -48, 48, 0, y, -20.5, 20.5);
  const push = [], gather = [], read = [];
  for (let k = 0; k < NZ; k++) { b.add('wait', -43, 46.5, high, high + 0.55, z(k) - 0.28, z(k) + 0.28); push.push(b.add('wait', -47.4, -43, y, high + 1, z(k) - 1.3, z(k) + 1.3)); }
  for (let i = 0; i < NX; i++) { gather.push(b.add('wait', x(i) - 0.35, x(i) + 0.35, low - 0.5, low, -19.6, 14.2)); read.push(b.add('wait', x(i) - 2.1, x(i) + 2.1, y, y + 1, 14.4, 19.8)); }
  b.done();
  const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, high - low, 18), plain(THREE, TONES.memory), NX * NZ), m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const r = 0.32 + 0.92 * letsBy(i, k); posts.setMatrixAt(n++, m4.makeScale(r, 1, r).setPosition(x(i), (low + high) / 2, z(k))); }
  posts.castShadow = posts.receiveShadow = true; posts.frustumCulled = false; group.add(posts);
  const drops = 5, run = createBalls(stage, group, NX * NZ, 'electron'), sum = Array.from({ length: NX }, (_, i) => Array.from({ length: NZ }, (_, k) => letsBy(i, k)).reduce((a, c) => a + c, 0) / NZ);
  let heights = '';
  return { update(t) {
    const u = t / 3.6 % 1, on = smooth(0.02, 0.1, u) * smooth(0.86, 0.76, u);
    push.forEach(p => b.tint(p, 'wait', 'moves', on));
    /* all contacts let go together: a charge down each, and along the line to its foot */
    let q = 0; for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const v = (u * 3.4 + k * 0.021) % 1, fall = smooth(0, 0.24, v), walk = smooth(0.2, 1, v); run.put(q++, x(i), mix(high, low + 0.35, fall), mix(z(k), 14.6, walk), Math.max(1e-4, (0.24 + 0.4 * letsBy(i, k)) * on * smooth(0, 0.08, v) * smooth(1, 0.93, v))); }
    run.send();
    const key = on.toFixed(2); if (key !== heights) { heights = key; read.forEach((r, i) => { b.set(r, [x(i) - 2.1, x(i) + 2.1, y, y + 1 + 9 * sum[i] * on, 14.4, 19.8]); b.tint(r, 'wait', 'work', on); }); }
    b.send();
  }, spots: [
    { id: 'push', name: 'push', boxes: [[-47.5, -43, y, high + 1, z(0) - 1.4, z(NZ - 1) + 1.4]], at: [-45, high + 1, z(2)] },
    { id: 'cross', name: 'cross', boxes: [[x(0) - 1.5, x(mine) - 3, low, high + 0.6, z(0) - 1.4, z(NZ - 1) + 1.4], [x(mine) + 3, x(NX - 1) + 1.5, low, high + 0.6, z(0) - 1.4, z(NZ - 1) + 1.4]], at: [x(11), high + 0.5, z(1)] },
    { id: 'feet', name: 'feet', boxes: [[x(0) - 2.2, x(NX - 1) + 2.2, y, y + 7, 14.3, 20]], at: [x(12), y + 6, 17] },
    { id: 'line', boxes: [[x(mine) - 2.6, x(mine) + 2.6, y, high + 0.6, z(0) - 1.4, 14.2]], at: [x(mine), high + 0.5, z(3)], door: true }
  ], door: { at: [x(mine), low, z(4)], wide: 16 } };
}

/* Gate: one line of it. Seven contacts of different width, each pushed by a line of its own; what they let through falls onto one line and runs on
   together. Nothing adds here: it is one line, so it is one flow */
export const LINE = [{ lets: 0.9, push: 0.8 }, { lets: 0.25, push: 1 }, { lets: 0.6, push: 0.35 }, { lets: 1, push: 0.6 }, { lets: 0.15, push: 0.9 }, { lets: 0.7, push: 1 }, { lets: 0.45, push: 0.5 }];
function gate(stage, group, b) {
  const { THREE } = stage, N = LINE.length, x = i => -40 + i * 10.6, low = 4, high = 15, y = 0.6, end = 34, mine = 3, F = 6;
  b.add('board', -48, 48, 0, y, -20.5, 20.5);
  const level = b.add('work', 37, 46, y, 2, F - 4.5, F + 4.5); b.add('wait', 36, 47, y, 1.6, F - 5.5, F + 5.5);
  LINE.forEach((q, i) => { b.add('wait', x(i) - 1, x(i) + 1, high, high + 1.6, -15.5, 10.5); b.add('moves', x(i) - 2.3, x(i) + 2.3, y, y + 1.5 + 14 * q.push, -18.6, -15.2); });
  b.done();
  const grey = plain(THREE, '#cfcabd', { clear: 0.2 }), cream = plain(THREE, TONES.memory, { clear: 0.42 }), wide = i => 1 + LINE.slice(0, i + 1).reduce((a, q) => a + q.lets * q.push, 0) * 0.42;
  const add = (g, m, px, py, pz, turn) => { const o = new THREE.Mesh(g, m); o.position.set(px, py, pz); if (turn) o.rotation.z = -Math.PI / 2; o.castShadow = true; o.renderOrder = 3; o.frustumCulled = false; group.add(o); };
  LINE.forEach((q, i) => { const r = 0.5 + 2.5 * q.lets; add(new THREE.CylinderGeometry(r, r, high - low, 26), cream, x(i), (high + low) / 2, F); const to = i < N - 1 ? x(i + 1) : end + 2.5; add(new THREE.CylinderGeometry(wide(i), i ? wide(i - 1) : wide(i), 2, 22), grey, x(i), low, F, true); add(new THREE.CylinderGeometry(wide(i), wide(i), to - x(i) - 2, 22), grey, (x(i) + 1 + to - 1) / 2, low, F, true); });
  /* a steady flow: through each contact as much as its width and its push together let */
  const way = LINE.map((q, i) => { const r = (0.5 + 2.5 * q.lets) * 0.62, w = wayOf([[x(i), high, 0], [x(i), low, 0], [end + 2, low, 0]]), n = Math.max(1, Math.round(w.long * q.lets * q.push * 0.62)); return { w, n, r, i }; }), all = way.reduce((a, q) => a + q.n, 0), run = createBalls(stage, group, all, 'electron'), total = LINE.reduce((a, q) => a + q.lets * q.push, 0);
  return { update(t) {
    let k = 0;
    for (const { w, n, r, i } of way) for (let j = 0; j < n; j++) {
      const s = (t * 9 / w.long + (j + chance(j, i) * 0.7) / n) % 1, p = w.at(s), a = chance(j, i + 20) * 6.2832, d = Math.sqrt(chance(j, i + 40)), fall = 1 - smooth(low + 0.2, low + 3, p[1]), rr = mix(r, wide(Math.min(N - 1, Math.max(i, Math.floor((p[0] + 40) / 10.6)))) * 0.72, fall);
      run.put(k++, p[0] + (fall < 1 ? Math.cos(a) * d * r * (1 - fall) : 0), p[1] + (fall > 0 ? Math.cos(a) * d * rr * fall : 0), F + Math.sin(a) * d * rr, 0.62 * smooth(0, 0.03, s) * smooth(1, 0.98, s) + 1e-4);
    }
    run.send();
    b.set(level, [37, 46, y, 1.6 + 3.6 * total * (1 + 0.012 * Math.sin(t * 5.1) + 0.01 * Math.sin(t * 8.7)), F - 4.5, F + 4.5]); b.send();   // never twice quite the same
  }, spots: [
    { id: 'pushes', name: 'pushes', boxes: LINE.map((q, i) => [x(i) - 2.4, x(i) + 2.4, y, y + 1.6 + 14 * q.push, -18.7, -15.1]), at: [x(1), y + 15.5, -17] },
    { id: 'lets', name: 'lets', boxes: LINE.map((q, i) => [x(i) - 0.6 - 2.5 * q.lets, x(i) + 0.6 + 2.5 * q.lets, low + 2.4, high, F - 3, F + 3]).filter((_, i) => i !== mine), at: [x(5), high - 3, F + 2] },
    { id: 'sum', name: 'sum', boxes: [[x(0) - 1, end + 2, low - 2.1, low + 2.6, F - 2.6, F + 2.6]], at: [30, low + 2, F + 1.5] },
    { id: 'level', name: 'level', boxes: [[36, 47, y, 14, F - 5.5, F + 5.5]], at: [41.5, 12.5, F] },
    { id: 'one', boxes: [[x(mine) - 3.2, x(mine) + 3.2, low + 2.4, high + 1.6, F - 3.2, F + 3.2]], at: [x(mine), high, F + 3], door: true }
  ], door: { at: [x(mine), 9, F], wide: 9 } };
}

/* Switch: one contact, cut open. Over a small foot lies a stuff whose atoms stand in rows where current passes, and in no order where it hardly does.
   How far the disorder reaches is the number: anything between, not on or off. After the phase-change glass of the HERMES chip */
function contact(stage, group, b) {
  const { THREE } = stage, y = 9, top = 24.4, COLS = 24, ROWS = 7, DEEP = 4, gap = 2.35, n = COLS * ROWS * DEEP, r = random(5);
  b.add('spacer', -32, -3.4, 0, y - 1.4, -10, 6); b.add('spacer', 3.4, 32, 0, y - 1.4, -10, 6); b.add('copper', -3.1, 3.1, 0, y - 1.2, -10, 6.1); b.add('wait', -32, 32, top, top + 4, -10, 6); b.done();
  const geo = new THREE.SphereGeometry(1.02, 16, 12), mesh = new THREE.InstancedMesh(geo, plain(THREE, '#ffffff'), n), m4 = new THREE.Matrix4(), c = new THREE.Color(), rows = new THREE.Color(TONES.memory), none = new THREE.Color('#a9a499'), home = [];
  for (let k = 0; k < DEEP; k++) for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) home.push({ at: [(i - (COLS - 1) / 2) * gap * 1.12, y + j * 2.33, 4.6 - k * 2.6], off: [r() - 0.5, r() - 0.5, r() - 0.5].map(v => v * 2.3) });
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh);
  let was = -1, reach = 0;
  const lay = open => { was = open; reach = mix(17.5, 3.2, open); home.forEach((h, i) => { const d = Math.hypot(h.at[0], (h.at[1] - y + 1) * 1.05, (h.at[2] - 4) * 0.6), wild = smooth(reach + 0.9, reach - 0.9, d); mesh.setMatrixAt(i, m4.makeTranslation(...h.at.map((v, k) => v + h.off[k] * wild))); mesh.setColorAt(i, c.copy(rows).lerp(none, wild)); }); mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; };
  lay(0.5);
  const MOST = 46, run = createBalls(stage, group, MOST, 'electron');
  return { update(t, { lets = 0.5 }) {
    if (Math.abs(lets - was) > 2e-3) lay(lets);
    /* from the foot out through whatever stands in its way; the wider the disorder, the less gets through */
    for (let i = 0; i < MOST; i++) { const on = smooth(i / MOST - 0.02, i / MOST + 0.04, 0.05 + 0.95 * lets), u = (t * 0.32 + chance(i, 1)) % 1, a = (chance(i, 2) - 0.5) * 2.5, d = u * 24, px = Math.sin(a) * d, py = y - 3 + Math.cos(a) * d; run.put(i, px + Math.sin(u * 19 + i) * 0.5, Math.min(top + 2, py), 6.6 + chance(i, 6) * 0.8, Math.max(1e-4, 0.78 * on * smooth(0, 0.08, u) * smooth(1, 0.9, u) * smooth(top + 1.8, top + 0.4, py))); }
    run.send();
  }, spots: [
    { id: 'rows', name: 'rows', boxes: [[-31, -17, y - 1.2, top, -6, 6], [17, 31, y - 1.2, top, -6, 6]], at: [24, top - 1, 5] },
    { id: 'wild', name: 'wild', boxes: [[-9, 9, y - 1.2, y + 9, -6, 6]], at: [-5, y + 6, 6] },
    { id: 'foot', name: 'foot', boxes: [[-3.2, 3.2, 0, y - 1.2, -10, 6.2]], at: [2.4, 4, 6.2] },
    { id: 'down', boxes: [[-17, -9, y - 1.2, top, -6, 6]], at: [-13, y + 4, 6], door: true }
  ], door: { at: [-13, y + 4, 4], wide: 8 } };
}
export default { package: pack, chip, blocks, gate, switch: contact };
