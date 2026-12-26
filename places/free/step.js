/* The Atom as an idea: what makes a solid a metal, silicon or glass. Every electron that joins atoms has its seat; over them lies a
   floor where electrons may run; and between the two is a step, the gap. The floor is lifted and lowered by hand. The seats
   tremble with the heat, each by chance, and an electron that is thrown high enough comes to run: nothing is played, the
   throws are drawn by the law itself (exp(-height / 2kT)), and all heights are to one scale. So with silicon's step
   the upper floor is empty, and that is the truth of it: how large a piece has one electron up there is said in words
   (engines/gap.js). */

import { createMarks } from '../../kit/marks.js';
import { FLOWS, INK } from '../../kit/styles.js';
import { createBuilder, createBalls, mix, smooth } from '../stack/parts.js';
import { SILICON, LOWEST, HIGHEST, kT, ROOM, sunk } from '../../engines/gap.js';
import { figure } from '../../engines/data/facts.js';

/* the solids by the step they have; a metal has none, for there the two floors overlap (how far is drawn) */
export const SOLIDS = { metal: -2, silicon: SILICON, diamond: figure('diamond-gap', 'gap').value, glass: figure('glass-gap', 'gap').value };
const ROWS = 5, N = ROWS * 10, HALF = 0.4, R = 0.052, THICK = 0.05, EVERY = 1.3, OVER = 0.7;   // seconds from one throw of an electron to its next, and that one takes to come up
const SHAPE = { wide: { COLS: 10, SEATS: [-1.62, -0.12], ROAD: [0.02, 1.62] }, narrow: { COLS: 6, SEATS: [-1.02, -0.12], ROAD: [0.02, 1.02] } };   // nm: how many seats stand in a row, and how far they and the floor reach, on a wide page and on a phone
const PALE = { block: '#dcd8cd', seat: '#c6c1b4', slab: '#e2ded3' };

export function createStep(stage, kit, group) {
  let { COLS, SEATS, ROAD } = SHAPE.wide, POLE = ROAD[1] + 0.07, n = ROWS * COLS;   // n: how many of them there are
  const { THREE } = stage, m4 = new THREE.Matrix4(), own = new THREE.Group(), b = createBuilder(stage, kit, own, PALE);
  group.add(own);
  const block = b.add('block'), slab = b.add('slab'), edge = b.add('work'), post = b.add('work'), pole = b.add('dark');
  const marks = Object.keys(SOLIDS).map(() => b.add('dark'));
  const mesh = b.done();
  mesh.castShadow = false;
  const seatAt = i => [mix(...SEATS, (i % COLS + 0.5) / COLS), -HALF + (Math.floor(i / COLS) + 0.5) * 2 * HALF / ROWS];
  const flat = (geo, color) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color }), N); m.frustumCulled = false; own.add(m); return m; };
  const cups = flat(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), PALE.seat), rings = flat(new THREE.TorusGeometry(1, 0.17, 8, 32).rotateX(Math.PI / 2), FLOWS.electron);
  const held = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color(FLOWS.electron).lerp(new THREE.Color('#ffffff'), 0.45), roughness: 0.6, metalness: 0 }), N), ink = new THREE.InstancedMesh(held.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(INK).lerp(new THREE.Color('#ffffff'), 0.35), side: THREE.BackSide }), N);
  for (const m of [held, ink]) { m.frustumCulled = false; own.add(m); }
  const grip = createBalls(stage, own, 1, 'work', 0.1), cyan = createMarks(stage).electrons(own, N);

  let gap = SILICON, shown = SILICON, celsius = ROOM, seed = 11, tall = 0.115, narrow = false, clock = 0;
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const all = Array.from({ length: N }, (_, i) => ({ i, up: false, since: 9, t: roll() * EVERY, high: 0, x: 0, z: 0, vx: 0, vz: 0, back: 1 }));
  const now = () => sunk(gap, celsius), share = () => 1 / (1 + Math.exp(Math.min(700, now() / 2 / kT(celsius))));   // now: the step as high as it is at this heat
  const place = p => { p.x = mix(ROAD[0] + 0.15, ROAD[1] - 0.1, roll()); p.z = (roll() - 0.5) * 2 * (HALF - R); const a = roll() * 6.283; p.vx = Math.cos(a) * 0.34; p.vz = Math.sin(a) * 0.34; };
  /* as many up as the law says, at once */
  function calm() { const most = Math.round(share() * n); all.forEach((p, k) => { const up = k < n && (k * 7) % n < most; if (up !== p.up) { p.up = up; if (up) place(p); } p.since = 9; }); }

  function move(dt) {
    clock += dt;
    const heat = 2 * kT(celsius), high = now(), run = all.filter(p => p.up && p.since > OVER);
    /* two that meet push each other away */
    run.forEach((p, i) => { for (let k = i + 1; k < run.length; k++) { const q = run[k], x = p.x - q.x, z = p.z - q.z, d = Math.hypot(x, z) || 1e-3; if (d < 2.3 * R) { const by = (2.3 * R - d) / d * 0.5 * Math.min(1, dt * 12); p.x += x * by; p.z += z * by; q.x -= x * by; q.z -= z * by; } } });
    for (const p of all.slice(0, n)) {
      p.since += dt; p.t -= dt;
      if (p.up) {
        p.x += p.vx * dt; p.z += p.vz * dt;
        if (p.x > ROAD[1] - R || p.x < ROAD[0] + R) p.vx = Math.abs(p.vx) * (p.x < ROAD[0] + R ? 1 : -1);
        if (Math.abs(p.z) > HALF - R) p.vz = -Math.sign(p.z) * Math.abs(p.vz);
      }
      if (p.t > 0) continue;
      p.t = EVERY * (0.6 + 0.8 * roll());
      const thrown = -Math.log(1 - roll()) * heat;   // how high this one goes, in eV
      if (!p.up) { p.high = thrown; p.since = 0; p.from = null; if (thrown > Math.max(0, high)) { p.up = true; place(p); } }
      else if (high >= 0 || thrown > -high) { p.up = false; p.high = 0; p.since = 0; p.from = [p.x, p.z]; }
    }
  }
  const step = v => { gap = Math.max(LOWEST, Math.min(HIGHEST, v)); };
  const box = (y0, y1, [x0, x1], half = HALF) => [x0, x1, y0, y1, -half, half];
  /* t: 0 with the electrons still in their bonds (from: where, [x, y, z] each), to 1 here */
  function update({ t, from, warm, dt, still, held: stop, small, page = 0, camera, slow = 1 }) {
    own.visible = t > 0;
    tall = small ? mix(0.2, 0.125, page) : mix(0.115, 0.2, page);
    if (small !== narrow) { narrow = small; ({ COLS, SEATS, ROAD } = SHAPE[small ? 'narrow' : 'wide']); POLE = ROAD[1] + 0.07; n = ROWS * COLS; all.forEach(p => { p.up = false; p.from = null; }); }
    if (!own.visible) return;
    celsius = warm;
    shown += (now() - shown) * (still ? 1 : 1 - Math.exp(-dt / 0.09));
    if (still) calm(); else if (!stop && t === 1) move(dt * slow);
    const stand = smooth(0.35, 0.95, t), y = shown * tall, base = LOWEST * tall - 0.12;
    b.set(block, stand > 0 ? box(mix(-0.02, base, stand), 0, [SEATS[0] - 0.05, SEATS[1] + 0.05]) : null);
    b.set(slab, stand > 0 ? box(y - THICK, y, [ROAD[0], mix(ROAD[0] + 0.02, ROAD[1], stand)]) : null);
    b.set(edge, stand > 0.5 ? [ROAD[0], ROAD[1], y - THICK - 0.004, y + 0.004, HALF - 0.004, HALF + 0.022] : null);
    grip.put(0, (ROAD[0] + ROAD[1]) / 2, y - THICK / 2, HALF + 0.03, stand > 0.5 ? (small ? 0.08 : 0.05) * smooth(0.5, 1, stand) : 0); grip.send();   // what a hand may take hold of ends in a ball, as the heat does
    b.set(post, stand > 0.5 && y > 0.012 ? [-0.052, -0.018, 0, y, HALF - 0.09, HALF - 0.056] : null);
    marks.forEach((m, k) => { const at = Object.values(SOLIDS)[k] * tall; b.set(m, stand > 0.5 ? [POLE, POLE + 0.05, at - 0.005, at + 0.005, HALF, HALF + 0.01] : null); });
    b.set(pole, stand > 0.5 ? [POLE - 0.005, POLE + 0.005, SOLIDS.metal * tall, mix(0, SOLIDS.glass * tall, smooth(0.5, 1, stand)), HALF, HALF + 0.01] : null);
    b.send();
    const fly = smooth(0.12, 0.9, t);
    cyan.facing(camera);
    all.forEach((p, i) => {
      const [sx, sz] = seatAt(i), rise = smooth(0, OVER, p.since), there = i < n ? 1 : 0, empty = p.up ? smooth(0, 0.3, p.since) : p.from ? 1 - smooth(OVER * 0.7, OVER, p.since) : 0;
      let x = sx, z = sz, h = R * 0.72, big = R;
      if (fly < 1) { const f = from[Math.floor(i * from.length / n)] ?? [0, 0, 0], u = smooth(0.15 * (i % 7) / 7, 0.85 + 0.15 * (i % 7) / 7, fly); x = mix(f[0], sx, u); z = mix(f[2], sz, u); h = mix(f[1], h, u) + 0.22 * Math.sin(Math.PI * u); big = R * smooth(0, 0.25, t); }
      if (p.up && fly === 1) {
        const top = Math.max(0, y, Math.min(p.high, HIGHEST + 0.5) * tall) + 0.03, u = rise;
        x = mix(sx, p.x, u); z = mix(sz, p.z, u); h = (u < 0.45 ? mix(0, top, Math.sin(u / 0.45 * Math.PI / 2)) : mix(top, y, 1 - Math.cos((u - 0.45) / 0.55 * Math.PI / 2))) + R;
      } else if (p.from && p.since < OVER && fly === 1) { x = mix(p.from[0], sx, rise); z = mix(p.from[1], sz, rise); h = mix(y, 0, rise * rise) + R * 0.8 + 0.06 * Math.sin(Math.PI * rise); }
      else if (fly === 1) { const u = Math.min(1, p.since / 0.42); h += p.high * tall * 4 * u * (1 - u); }
      const free = p.up && fly === 1, r = free ? 0 : big * there;
      held.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(x, h, z)); ink.setMatrixAt(i, m4.makeScale(r * 1.12, r * 1.12, r * 1.12).setPosition(x, h, z));
      cyan.put(i, x, h, z, free ? R : 0);
      const c = R * 0.95 * there * smooth(0.8, 1, stand), o = fly === 1 ? R * 0.8 * empty : 0;
      cups.setMatrixAt(i, m4.makeScale(c, c, c).setPosition(sx, 0.003, sz)); rings.setMatrixAt(i, m4.makeScale(o, o, o).setPosition(sx, 0.008, sz));
    });
    cyan.done(1, 0.5, 0.5);
    for (const m of [held, ink, cups, rings]) m.instanceMatrix.needsUpdate = true;
  }
  const slabBox = () => box(shown * tall - THICK, shown * tall + 0.02, ROAD, HALF + 0.03), seats = () => box(0, 0.2, SEATS);
  return {
    update, share, gap: () => gap, now, tall: () => tall, seats, slabBox, all, height: () => shown * tall,
    /* the hand sets how high it stands now */
    lift(v) { step(v + gap - now()); },
    set: step,
    begin() { gap = shown = SILICON; seed = 11; all.forEach(p => { p.up = false; p.from = null; p.since = 9; }); },
    up: () => all.filter(p => p.up), marksAt: () => Object.entries(SOLIDS).map(([id, e]) => [id, [POLE + 0.05, e * tall, HALF]]),
    ruler: () => [POLE - 0.02, POLE + 0.07, (SOLIDS.metal - 0.15) * tall, (SOLIDS.glass + 0.15) * tall, HALF - 0.01, HALF + 0.02],
    base: () => LOWEST * tall - 0.12, get size() { return { SEATS, ROAD, HALF, R }; }
  };
}
