/* The Atom, Larger than life: one layer of the crystal, and what in it is free. An atom can be made a guest by hand, with
   five electrons to join with or with three; heat is given at the foot of it (index.js). How many electrons and holes
   there are is the engine's (engines/guests.js), for a whole sheet of the switch; here they are gathered on a few of its
   atoms. An electron out of a bond leaves a ring in it, and the ring moves when a neighbour's electron falls in: so an
   empty place travels, and nothing but electrons ever does.
   Every change goes one way: a guest brings or lacks an electron, there, and an electron that is one too many finds
   the nearest hole and is gone with it. */

import { createMarks } from '../../kit/marks.js';
import { FLOWS } from '../../kit/styles.js';
import { mix, smooth } from '../stack/parts.js';
import { runEngine } from '../../engines/contract.js';
import guests from '../../engines/guests.js';
import { ROOM } from '../../engines/gap.js';
import { layer } from './lattice.js';

export const EXTENT = { wide: [1.95, 0.72], narrow: [0.78, 0.45] };   // nm: how much of the layer is drawn, on a wide page and on a phone
const BALL = 0.062, ROD = 0.021, FREE = 0.041, OVER = 0.15, MOST = 100, HOP = 0.42, FUSE = 0.75;   // nm: an atom, a bond, an electron and how high it runs; seconds a hole takes to the next bond, and an electron to a hole
const staying = x => Math.max(0, Math.round(x - 0.2)), KIND = [null, 'five', 'three'], FIRST = 0.06;

export function createFreed(stage, group) {
  const { THREE } = stage, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), at = new THREE.Vector3(), size = new THREE.Vector3(), tint = new THREE.Color();
  const tone = Object.fromEntries(Object.entries({ silicon: '#a9b0ba', five: FLOWS.heat, three: '#6f9c56', ring: '#1cbdf5', bond: '#aaa89f', gone: '#d2cfc6' }).map(([k, c]) => [k, new THREE.Color(c)]));
  const nets = Object.fromEntries(Object.entries(EXTENT).map(([k, [x, z]]) => [k, layer(x, z)])), many = k => Math.max(...Object.values(nets).map(n => n[k].length));
  const solid = (geo, n, rough = 0.8) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: rough, metalness: 0 }), n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.setColorAt(0, tint); group.add(m); return m; };
  const balls = solid(new THREE.SphereGeometry(1, 26, 18), many('atoms')), rods = solid(new THREE.CylinderGeometry(1, 1, 1, 12), many('bonds'));
  const rings = solid(new THREE.TorusGeometry(1, 0.2, 10, 30).rotateX(Math.PI / 2), MOST * 2, 0.5), cyan = createMarks(stage).electrons(group, MOST * 2);
  rings.castShadow = false;

  let net = nets.wide, kind = [], electrons = [], holes = [], celsius = ROOM, push = 1, clock = 0, wait = 0, churn = 0, law = null, seed = 7, X = 1, Z = 1;
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grown = net => net.atoms.map(() => 0);
  let over = -1, since = 0, lift = grown(net), shown = grown(net), open = net.bonds.map(() => 0), colour = [];
  const count = k => kind.filter(x => x === k).length, told = () => (law ??= runEngine(guests, { five: count(1), three: count(2), celsius }).values);
  /* the atom nearest a place, the middle of the layer first */
  const near = (x, z, ok = () => true) => net.atoms.reduce((m, p, i) => (ok(i) && (m < 0 || Math.hypot(p.x - x, p.z - z) < Math.hypot(net.atoms[m].x - x, net.atoms[m].z - z)) ? i : m), -1);
  const inner = i => net.bondsOf[i].length === 3;

  const free = (x, z) => { const a = roll() * 6.283; electrons.push({ x, z, vx: Math.cos(a) * 0.3, vz: Math.sin(a) * 0.3, age: 0, h: 0, to: null, guest: null }); };
  const hollow = b => holes.push({ b, was: b, u: 1, rest: 0.4 + roll() * 0.8, taken: false, guest: null });
  const unused = list => list.filter(b => !holes.some(h => h.b === b || h.was === b));
  function begin() {
    kind = net.atoms.map(() => 0); electrons = []; holes = []; law = null; clock = wait = churn = 0; shown = grown(net); lift = grown(net); open = net.bonds.map(() => 0); colour = net.atoms.map(() => tone.silicon.clone());
    turn(near(FIRST, 0.1)); shown = kind.map(k => (k ? 1 : 0));
  }
  /* silicon, a guest with five, a guest with three, and silicon again: each step an electron more or fewer */
  function turn(i, to = (kind[i] + 1) % 3) {
    const less = [0, 1, -1], by = less[to] - less[kind[i]], p = net.atoms[i];
    kind[i] = to; law = null;
    if (by > 0) free(p.x, p.z);
    for (let k = 0; k < -by; k++) { const b = unused(net.bondsOf[i])[0] ?? unused(net.bonds.map((_, j) => j)).sort((a, c) => far(a, p) - far(c, p))[0]; if (b !== undefined) hollow(b); }
  }
  const far = (b, p) => Math.hypot(net.bonds[b].x - p.x, net.bonds[b].z - p.z);

  /* what the engine says, one pair at a time */
  function settle(dt, still) {
    const e = told(), wants = [Math.min(MOST - 4, Math.round(e.electrons + e.kept)), Math.min(MOST - 4, Math.round(e.holes + e.open))], loose = electrons.filter(x => !x.to), left = holes.filter(h => !h.taken);
    const fuse = () => { let best = null; for (const x of loose) for (const h of left) { const d = Math.hypot(x.x - net.bonds[h.b].x, x.z - net.bonds[h.b].z); if (!best || d < best.d) best = { d, x, h }; } if (best) { best.x.to = best.h; best.h.taken = true; best.x.for = 0; best.x.from = [best.x.x, best.x.z]; } };
    const part = () => { const b = unused(net.bonds.map((_, j) => j)); const j = b[Math.floor(roll() * b.length)]; if (j !== undefined) { hollow(j); free(net.bonds[j].x, net.bonds[j].z); } };
    if (still) { while (loose.length && left.length && loose.length > wants[0]) { electrons.splice(electrons.indexOf(loose.pop()), 1); holes.splice(holes.indexOf(left.pop()), 1); } while (electrons.length < wants[0] && holes.length < MOST) part(); }
    else if ((wait -= dt) < 0) {
      if (loose.length > wants[0] && left.length) { fuse(); wait = 0.16; }
      else if (loose.length < wants[0]) { part(); wait = 0.22; }
      else if (left.length && loose.length && (churn += 0.2) > 2.6) { churn = 0; fuse(); wait = 0.9; }   // they come and go, as many as before
      else wait = 0.2;
    }
    /* the cold ones stay with a guest */
    const keep = Math.min(staying(e.kept), loose.length), kept = loose.filter(x => x.guest !== null && kind[x.guest] === 1);
    for (const x of electrons) if (x.guest !== null && (x.to || !kept.includes(x) || kept.indexOf(x) >= keep)) x.guest = null;
    for (let k = kept.length; k < keep; k++) { const i = kind.findIndex((n, i) => n === 1 && !electrons.some(x => x.guest === i)), x = loose.filter(x => x.guest === null).sort((a, c) => (i < 0 ? 0 : Math.hypot(a.x - net.atoms[i].x, a.z - net.atoms[i].z) - Math.hypot(c.x - net.atoms[i].x, c.z - net.atoms[i].z)))[0]; if (i >= 0 && x) x.guest = i; }
    const stay = Math.min(staying(e.open), left.length), stays = left.filter(h => h.guest !== null && kind[h.guest] === 2);
    for (const h of holes) if (h.guest !== null && (h.taken || !stays.includes(h) || stays.indexOf(h) >= stay)) h.guest = null;
    for (let k = stays.length; k < stay; k++) { const i = kind.findIndex((n, i) => n === 2 && !holes.some(h => h.guest === i)), h = i < 0 ? null : left.filter(h => h.guest === null).sort((a, c) => far(a.b, net.atoms[i]) - far(c.b, net.atoms[i]))[0]; if (h) h.guest = i; }
  }
  function move(dt) {
    const pace = 0.34 * Math.sqrt((celsius + 273) / 300), calm = 1 - Math.exp(-dt / 0.7);
    for (const x of electrons) {
      x.age += dt; x.h += (1 - x.h) * (1 - Math.exp(-dt / 0.35));
      if (x.to) { x.for += dt; const u = smooth(0, FUSE, x.for), b = net.bonds[x.to.b]; x.x = mix(x.from[0], b.x, u); x.z = mix(x.from[1], b.z, u); x.h = 1 - u; if (x.for >= FUSE) { holes.splice(holes.indexOf(x.to), 1); x.done = true; } continue; }
      if (x.guest !== null) { const g = net.atoms[x.guest], a = clock * 1.1 + x.guest, r = 0.13, t = 1 - Math.exp(-dt / 0.4); x.x += (g.x + Math.cos(a) * r - x.x) * t; x.z += (g.z + 0.09 + Math.sin(a) * r * 0.35 - x.z) * t; continue; }
      if (roll() < dt * 1.5) { const a = roll() * 6.283; x.ax = Math.cos(a) * pace; x.az = Math.sin(a) * pace; }
      x.vx += ((x.ax ?? 0) + 0.36 * push - x.vx) * calm; x.vz += ((x.az ?? 0) - x.vz) * calm;
      x.x += x.vx * dt; x.z += x.vz * dt;
      if (Math.abs(x.z) > Z) { x.z = Math.sign(x.z) * Z; x.vz *= -1; x.az = -(x.az ?? 0); }
      if (Math.abs(x.x) > X + 0.12) x.x = -Math.sign(x.x) * (X + 0.12);   // what runs out at one end comes in at the other
    }
    electrons = electrons.filter(x => !x.done);
    for (const h of holes) {
      if (h.u < 1) { h.u = Math.min(1, h.u + dt / HOP); if (h.u === 1) h.was = h.b; continue; }
      if (h.taken || (h.guest !== null && net.bondsOf[h.guest].includes(h.b)) || (h.rest -= dt) > 0) continue;   // a cold one stays with its guest, too
      h.rest = (0.35 + roll()) / Math.sqrt((celsius + 273) / 300);
      const { a, b } = net.bonds[h.b], here = net.bonds[h.b], ways = unused([...net.bondsOf[a], ...net.bondsOf[b]].filter(j => j !== h.b));
      const edge = here.x < -X + 0.2 ? unused(net.bonds.map((_, j) => j)).filter(j => net.bonds[j].x > X - 0.2) : [];
      const home = h.guest === null ? null : net.atoms[h.guest], score = j => (home ? -far(j, home) * 8 : (here.x - net.bonds[j].x) * 5 * push + roll() * 1.6), to = edge.length && roll() < 0.6 * push ? edge.reduce((m, j) => (far(j, here) < far(m, here) || Math.abs(net.bonds[j].z - here.z) < Math.abs(net.bonds[m].z - here.z) ? j : m)) : ways.reduce((m, j) => (m === undefined || score(j) > score(m) ? j : m), undefined);
      if (to === undefined) continue;
      h.was = h.b; h.b = to; h.u = edge.includes(to) ? 1 : 0; if (h.u) h.was = to;
    }
  }

  /* t: 0 to 1, how far the atoms are there (they go again on the way to the idea); state as in places/own.js */
  function update({ t, leave = 0, warm, volts, dt, still, held, small, camera, slow = 1 }) {
    const own = small ? nets.narrow : nets.wide;
    if (own !== net) { net = own; [X, Z] = [net.X, net.Z]; begin(); }
    if (warm !== celsius) { celsius = warm; law = null; wait = Math.min(wait, 0.1); }
    push = volts;
    if (++since > 8) over = -1;
    const go = held ? 0 : dt * slow;
    clock += go;
    if (t > 0.9 && !held) { settle(go, still); if (!still) move(go); }
    const ease = still ? 1 : 1 - Math.exp(-dt / 0.14), here = t * (1 - leave), shake = 0.0042 * Math.sqrt((celsius + 273) / 300) * (still ? 0 : 1), off = i => [0, 1, 2].map(k => shake * Math.sin(clock * (3.1 + (i * 7 % 11) * 0.3) + i * 2.4 + k * 2.1));
    const places = net.atoms.map((p, i) => { const d = off(i); return [p.x + d[0], p.y + d[1], p.z + d[2]]; });
    net.atoms.forEach((p, i) => {
      shown[i] += ((kind[i] ? 1 : 0) - shown[i]) * ease;
      const r = BALL * (1 + 0.06 * shown[i] + 0.2 * (lift[i] += ((i === over ? 1 : 0) - lift[i]) * ease)) * here;
      balls.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(...places[i])); balls.setColorAt(i, colour[i].lerp(kind[i] ? tone[KIND[kind[i]]] : tone.silicon, ease));
    });
    for (let i = net.atoms.length; i < balls.count; i++) balls.setMatrixAt(i, m4.makeScale(0, 0, 0));
    const empty = new Map(); for (const h of holes) { empty.set(h.b, smooth(0, 0.25, h.u)); if (h.was !== h.b) empty.set(h.was, 1 - smooth(0.75, 1, h.u)); }   // the next bond is empty as soon as its electron has left, and this one full only when it is there
    net.bonds.forEach((b, i) => {
      open[i] += ((empty.get(i) ?? 0) - open[i]) * ease;
      const p = places[b.a], k = places[b.b], thin = ROD * mix(1, 0.32, open[i]) * here; v.set(k[0] - p[0], k[1] - p[1], k[2] - p[2]); const long = v.length();
      rods.setMatrixAt(i, m4.compose(at.set((p[0] + k[0]) / 2, (p[1] + k[1]) / 2, (p[2] + k[2]) / 2), q.setFromUnitVectors(Y, v.normalize()), size.set(thin, long, thin))); rods.setColorAt(i, tint.copy(tone.bond).lerp(tone.gone, open[i]));
    });
    for (let i = net.bonds.length; i < rods.count; i++) rods.setMatrixAt(i, m4.makeScale(0, 0, 0));
    let n = 0;
    cyan.facing(camera);
    for (let i = 0; i < MOST; i++) {
      const h = holes[i], b = h && net.bonds[h.b], o = h && net.bonds[h.was], pale = h?.guest !== null && h && net.bondsOf[h.guest].includes(h.b) ? 0.7 : 0;
      /* a ring where one is missing, pale while a guest holds it */
      for (const [k, q, r] of [[i, b, h ? 0.05 * here * (1 - 0.25 * pale) * smooth(0, 0.25, h.u) : 0], [i + MOST, o, h && h.u < 1 ? 0.05 * here * (1 - smooth(0.75, 1, h.u)) : 0]]) { rings.setMatrixAt(k, m4.makeScale(r, r, r).setPosition(q?.x ?? 0, 0.035, q?.z ?? 0)); rings.setColorAt(k, tint.copy(tone.ring).lerp(tone.gone, pale)); }
      if (h && h.u < 1) { const w = net.bonds[h.was], u = smooth(0, 1, h.u); cyan.put(n++, mix(b.x, w.x, u), 0.04 + 0.05 * Math.sin(Math.PI * u), mix(b.z, w.z, u), FREE * 0.62 * here); }
    }
    for (const x of electrons) cyan.put(n++, x.x, mix(0.03, OVER, x.h), x.z, FREE * here * smooth(X + 0.12, X - 0.04, Math.abs(x.x)));
    for (; n < MOST * 2; n++) cyan.put(n, 0, 0, 0, 0);
    cyan.done(0.16 * here, 0.75 * here, 0.6);
    for (const m of [balls, rods, rings]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
  [X, Z] = [net.X, net.Z]; begin();
  const boxed = (x, y, z, r) => [x - r, x + r, y - r, y + r, z - r, z + r];
  return {
    /* how many run, as it is drawn once all has come to rest */
    running: () => { const e = told(), n = (a, b) => Math.round(a + b) - staying(b); return [n(e.electrons, e.kept), n(e.holes, e.open)]; },
    over: i => { over = i; since = 0; },   // the atom under the hand stands out a little
    update, begin, turn, net: () => net, kinds: () => kind, count, told, electrons: () => electrons, holes: () => holes,
    /* the atom, the electron or the hole a ray comes by first */
    pick(o, d) {
      const by = (x, y, z, r) => { const w = [x - o[0], y - o[1], z - o[2]], s = w[0] * d[0] + w[1] * d[1] + w[2] * d[2]; return w[0] ** 2 + w[1] ** 2 + w[2] ** 2 - s * s < r * r ? s : null; };
      const e = electrons.find(x => by(x.x, OVER * x.h, x.z, 0.07) !== null); if (e) return { electron: e };
      const h = holes.find(h => by(net.bonds[h.b].x, 0.03, net.bonds[h.b].z, 0.07) !== null); if (h) return { hole: h };
      let best = null; net.atoms.forEach((p, i) => { const s = by(p.x, p.y, p.z, 0.088); if (s !== null && (!best || s < best.s)) best = { s, atom: i }; });
      return best;
    },
    electronBox: x => boxed(x.x, OVER * x.h, x.z, 0.085), holeBox: h => boxed(net.bonds[h.b].x, 0.02, net.bonds[h.b].z, 0.15), near, inner
  };
}
