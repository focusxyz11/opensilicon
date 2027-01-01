/* Atom: silicon, each atom held by four others. One in the crystal is of another kind; it brought an electron it does not
   need, and that one is free to go. Another is an electron short.

   How many guests a sheet has is the hand's (`guests` in lab/sliders.js, engines/strays.js): each that is added is one atom here that turns, and
   turns back. They wait at the edge of the plate, in a row that has their name, those with five at one side and those with three at the other: the hand
   goes along it, and whoever it passes flies to its place in the crystal, and back. (`pinch`, 0 to 1, is the brain's page: from none at all, not even the two that are here; brain/app.js.) With five each lets one more electron go; with three each stands in the way, and fewer get by */

import { chance, createBalls, mix, smooth } from '../stack/parts.js';
import { STRAY, FIVE, THREE as WITH_THREE } from '../../engines/strays.js';

const LACKS = '#6f9c56';   // a guest with three, as inside (places/free)
const EDGE = 13.6;   // of a cell of the crystal, on a plate
/* the atoms of a piece of silicon, those that lie inside; and what holds them: a bond from each to the four beside it, a quarter of the cell's diagonal away */
export function latticeOf(inside) {
  const a = EDGE, atoms = [], basis = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], N = [7, 1, 3];
  for (let i = -1; i <= N[0]; i++) for (let j = 0; j <= N[1]; j++) for (let k = -1; k <= N[2]; k++) for (const [x, y, z] of basis) for (const q of [0, 0.25]) {
    const p = [(i + x + q) * a - 47.6, (j + y + q) * a + 1.9, (k + z + q) * a - 20.4];
    if (inside(p)) atoms.push(p);
  }
  return atoms;
}
export function sticks({ THREE }, group, atoms) {
  const bonds = [], long = EDGE * Math.sqrt(3) / 4;
  atoms.forEach((p, i) => atoms.forEach((q, j) => { if (j > i && Math.abs(Math.hypot(...p.map((v, k) => v - q[k])) - long) < 0.05) bonds.push([p, q]); }));
  const stick = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 10), new THREE.MeshStandardMaterial({ color: '#b9b5aa', roughness: 0.9 }), bonds.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  bonds.forEach(([p, q], i) => { v.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const l = v.length(); q4.setFromUnitVectors(up, v.normalize()); m4.compose(new THREE.Vector3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), q4, new THREE.Vector3(1, l, 1)); stick.setMatrixAt(i, m4); });
  stick.castShadow = true;
  stick.frustumCulled = false;
  group.add(stick);
}

export function atom(stage, group, b) {
  b.done();
  const atoms = latticeOf(p => Math.abs(p[0]) < 48.5 && Math.abs(p[2]) < 20.8 && p[1] < 12.6);
  /* the three that have a name stand in the front row, where nothing hides them and each is seen with the four it holds */
  const at = (x, y, z) => atoms.reduce((m, p, i) => (Math.hypot(p[0] - x, p[1] - y, p[2] - z) < Math.hypot(atoms[m][0] - x, atoms[m][1] - y, atoms[m][2] - z) ? i : m), 0), other = at(30.6, 5.3, 17), first = at(-10.2, 5.3, 17), plain = at(-37.4, 5.3, 17);   // plain: silicon, whatever turns round it
  /* who turns, one after another: never two beside each other while there is room, the first ones in front where they are seen */
  const turns = [other, first];
  while (turns.length < Math.min(atoms.length - 1, WITH_THREE - STRAY + 3)) { let best = 0, far = -1; atoms.forEach((p, i) => { if (i === plain || turns.includes(i)) return; const d = Math.min(...turns.map(j => Math.hypot(...p.map((v, k) => v - atoms[j][k])))) + chance(i, 3) * 4 + p[1] * 0.4; if (d > far) { far = d; best = i; } }); turns.push(best); }
  const balls = createBalls(stage, group, atoms.length, 'silicon', 0.05), odd = createBalls(stage, group, turns.length, 'moves', 0.15), lacks = createBalls(stage, group, turns.length, 'moves', 0.12);
  lacks.mesh.material.color.set(LACKS); lacks.mesh.material.emissive.set(LACKS);
  const now = { five: turns.map((_, i) => (i === 0 ? 1 : 0)), three: turns.map((_, i) => (i === 1 ? 1 : 0)) };
  const spots = [{ id: 'silicon', name: 'silicon', at: [atoms[plain][0], atoms[plain][1] + 1.6, atoms[plain][2]] }, { id: 'other', name: 'gives' }, { id: 'three', name: 'takes', names: ['takes', 'row'] }], named = { id: 'row', name: 'row', down: true, at: null };   // named: the row says what it is, in the middle of those that still wait, and leads to one of them
  /* where they wait: each has its own atom to go to, and an atom of silicon shrinks as the guest lands in its place */
  const PITCH = 95 / (WITH_THREE - FIVE), xOf = n => -47.5 + (n - FIVE) * PITCH, FRONT = 23.6, FLIGHT = 0.7, waits = (k, sign) => { const n = STRAY + sign * (k - 1); return k > 1 && n >= FIVE && n <= WITH_THREE ? [xOf(n), 0.95, FRONT] : null; };   // FLIGHT: s
  let along = STRAY, hand = null, laid = null, here_ = true;   // along: where the hand has come to in the row; here_: whether this machine's guests can be changed
  function fly(balls, k, t, sign) {
    const p = atoms[turns[k]], from = here_ && waits(k, sign), u = smooth(0, 1, t);
    if (from) balls.put(k, ...p.map((v, i) => mix(from[i], v, u) + (i === 1 ? 26 * u * (1 - u) : 0)), mix(0.92, 2.1, u)); else balls.put(k, ...p, 2.1 * u);
  }
  function lie() {
    atoms.forEach((p, i) => { const k = turns.indexOf(i), t = k < 0 ? 0 : Math.max(now.five[k], now.three[k]); balls.put(i, ...p, 1.75 * smooth(0.85, here_ && k > 1 ? 0.6 : 0, t)); });
    turns.forEach((_, k) => { fly(odd, k, now.five[k], -1); fly(lacks, k, now.three[k], 1); });
    [balls, odd, lacks].forEach(q => q.send());
    const of = list => turns.filter((_, k) => list[k] > 0.5).map(i => [...atoms[i], 2.1]), kept = atoms.filter((_, i) => !turns.some((j, k) => j === i && now.five[k] + now.three[k] > 0.5)), on = (q, balls, i) => Object.assign(q, { balls, at: [atoms[i][0], atoms[i][1] + 1.8, atoms[i][2]] });
    spots[0].balls = kept.map(p => [...p, 1.75]);
    on(spots[1], of(now.five), other); on(spots[2], of(now.three), first);
  }
  lie();
  sticks(stage, group, atoms);
  const MOST = 5 + STRAY - FIVE, free = createBalls(stage, group, MOST, 'electron', 0.5), c = atoms[other], here = Array.from({ length: MOST }, (_, i) => (i < 5 ? 1 : 0));
  let moved = 0;
  return {
    grip: { k: 'guests', at: () => [xOf(along), 0.95, FRONT], on: n => [xOf(n), 0.95, FRONT], hold: n => { hand = n; } },
    /* clock: how fast it can go, against its fastest: how fast they get by here */
    update(t, { dt = 0, real = dt, still, clock = 1, set = {}, which = 0 } = {}) {
      const to = hand ?? set.guests ?? STRAY, on = !which && !(set.pinch >= 0);
      along = still || Math.abs(to - along) < 0.01 ? to : along + (to - along) * (1 - Math.exp(-Math.max(real, 0.004) / (hand === null ? 0.16 : 0.05)));
      const pinch = set.pinch, net = set.guests ?? STRAY, more = pinch >= 0 ? Math.round(pinch * (MOST - 5)) : Math.max(0, STRAY - net), less = Math.max(0, net - STRAY), soft = k => (still ? 1 : 1 - Math.exp(-dt / k)), step = still ? 1 : Math.max(real, 0.004) / FLIGHT; let turning = on !== here_;
      here_ = on; if (laid !== along) { laid = along; const x = (Math.max(along, STRAY) + WITH_THREE) / 2; named.x = x < WITH_THREE - 1 ? xOf(x) : null; } named.at = on && named.x !== null ? [named.x, 0.4, FRONT + 1.4] : null;
      turns.forEach((_, k) => { for (const [list, to] of [[now.five, (k === 0 && pinch !== 0) || (k > 1 && k < 2 + more) ? 1 : 0], [now.three, (k === 1 && !(pinch >= 0)) || (k > 1 && k < 2 + less) ? 1 : 0]]) if (list[k] !== to) { list[k] = to > list[k] ? Math.min(to, list[k] + step) : Math.max(to, list[k] - step); turning = true; } });
      if (turning) lie();
      moved += dt * 0.05 * clock ** 1.6;
      for (let i = 0; i < MOST; i++) {
        const goal = i < 5 && i >= 5 * pinch ? 0 : i < 5 ? 1 - smooth(8 + i * 5, 11 + i * 5, less) * (i ? 1 : 0) : i < 5 + more ? 1 : 0, u = (moved + chance(i, 5)) % 1;
        here[i] += (goal - here[i]) * soft(0.4);
        if (i === 0) free.put(0, c[0] + 6.5 * Math.sin(t * 1.1), c[1] + 1.5 + 2 * Math.sin(t * 1.7), c[2] + 4.5 * Math.cos(t * 0.9), Math.max(1e-4, 0.95 * here[0]));
        else free.put(i, mix(-50, 50, u), 6 + 3 * Math.sin(u * 19 + i * 2), -15 + (i * 6.5) % 31 + 3 * Math.sin(u * 13 + i), 0.95 * here[i] * smooth(0, 0.06, u) * smooth(1, 0.94, u));
      }
      free.send();
    },
    spots, beside: [named], door: null
  };
}
