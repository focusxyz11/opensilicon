/* The things of the big questions at the foot of the machine, while all of them are asked (kit/deck.js): each on a small sheet, in the order one runs into the next, so that they
   close to a ring. The one whose card is in hand stands in front, on its card's colour, and moves with the hand; from it a thread goes to every piece of the machine that
   raises it (lab/seventeen.js). The same scenes as on the cards (cards/), built one by one once they are asked for. */

import { CHAIN } from '../lab/seventeen.js';
import { createTools, ss, mix } from '../cards/tools.js';

const N = CHAIN.length, STEP = Math.PI * 2 / N, FLOOR = -57, WIDE = 112, DEEP = 88, SEG = 18, MOST = 4, mod = (a, n) => ((a % n) + n) % n;
/* how the machine is looked at with the ring round its foot: as places/stack/index.js says it of the pile alone */
export const RING = { tilt: 0.28, turn: 0.38, wide: 262, high: 242, center: [0, 31, 0] };

export function createRing(stage, cards) {
  const { THREE, RoundedBoxGeometry, scene } = stage, h = createTools(THREE, RoundedBoxGeometry), group = new THREE.Group(), dish = new THREE.CylinderGeometry(22, 22, 1.6, 72), hue = new THREE.Color();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0 })); ground.position.y = FLOOR - 1.7; ground.receiveShadow = true;
  const blue = () => new THREE.MeshBasicMaterial({ color: '#2f66d8' }), threads = h.many(new THREE.CylinderGeometry(0.5, 0.5, 1, 5), blue(), MOST * SEG, group), knots = h.many(h.ball, blue(), MOST, group);
  group.visible = false; group.add(ground); scene.add(group);
  const all = CHAIN.map((id, i) => ({ id, i, g: null, set: null, front: 0, over: 0, a: 0 }));
  let spin = null, goal = 0, speed = 0, grown = 0, was = '';
  function build(o) {
    o.g = new THREE.Group(); const d = o.dish = new THREE.Mesh(dish, new THREE.MeshStandardMaterial({ color: '#e8e5de', roughness: 0.95 })); d.position.y = -0.8; d.castShadow = d.receiveShadow = true; o.g.add(d);
    h.home = new THREE.Group(); o.g.add(h.home); o.set = cards[o.id].hand(h); for (let k = 0; k < 2; k++) o.set(cards[o.id].look.show, 7 + o.i, 5); group.add(o.g); o.born = 0; o.top = new THREE.Box3().setFromObject(o.g).max.y;
  }
  return {
    group,
/* where they stand, which keeps its colours when the machine steps back: rounds, as kit/stage.js takes them */
    rounds: () => all.filter(o => o.g).map(({ g: { position: p, scale: s } }) => [p.x, p.y + 15 * s.x, p.z, 46 * s.x]),

    /* by: how much of it is there; id: the card in hand, null while a layer asks; u: its hand; to: where its threads end; over: the thing under the pointer */
    update(dt, { by, id, held, u, to, over, still }) {
      group.visible = by > 0.01; if (!group.visible) { grown = 0; return; }
      ground.material.opacity = 0.12 * by;
      const next = all.find(o => o.id === held && !o.g) ?? all.find(o => !o.g); if (next) build(next);   // one a frame, so that nothing stands still for them
      const i = CHAIN.indexOf(held); if (spin === null) spin = goal = i; { let d = mod(i - goal, N); if (d > N / 2) d -= N; goal = Math.round(goal + d); }
      if (still) spin = goal; else for (let k = 0; k < 3; k++) { speed = Math.max(-5, Math.min(5, speed + ((goal - spin) * 22 - speed * 9.4) * dt / 3)); spin += speed * dt / 3; }   // a heavy thing: it starts softly and ends softly
      const soft = s => (still ? 1 : 1 - Math.exp(-dt / s)), c = Math.cos(RING.turn), k = Math.sin(RING.turn);
      for (const o of all) {
        if (!o.g) continue;
        const a = o.a = mod(o.i - spin + N / 2, N) - N / 2, w = a * STEP + Math.sign(a) * 0.12 * ss(0, 1, Math.abs(a)), x = Math.sin(w) * WIDE, z = Math.cos(w) * DEEP;
        o.born = Math.min(1, o.born + dt / 0.5); o.front += ((id ? ss(1, 0, Math.abs(a)) : 0) - o.front) * soft(0.2); o.over += ((o.id === over ? 1 : 0) - o.over) * soft(0.12);
        o.g.position.set(x * c + z * k, FLOOR + 3 * o.front, z * c - x * k); o.g.rotation.y = RING.turn + w * 0.4; o.g.scale.setScalar((0.72 + 0.3 * o.front + 0.08 * o.over) * ss(0, 1, (still ? 1 : o.born)) * ss(0, 1, by));
        o.dish.material.color.set('#e8e5de').lerp(hue.set(cards[o.id].look.field[0]), o.front * 0.9);
        if (o.id === held && id) { o.t = (o.t ?? 7) + dt; o.set(u, o.t, dt); }
      }
      /* its threads grow once it stands in front */
      const key = `${id}`; if (key !== was) { was = key; grown = 0; } const at = all[i]; grown = id && at.g && Math.abs(goal - spin) < 0.4 && by > 0.95 ? Math.min(1, grown + dt / 1.1) : 0; if (still && grown) grown = 1;
      let n = 0, m = 0; const g = ss(0, 1, grown);
      if (g > 0.01) { const p = at.g.position, A = [p.x, p.y + at.top * at.g.scale.y + 1, p.z]; for (const B of to.slice(0, MOST)) { const M = [mix(A[0], B[0], 0.1), mix(A[1], B[1], 0.62), mix(A[2], B[2], 0.05) + 26], on = v => [0, 1, 2].map(j => (1 - v) ** 2 * A[j] + 2 * v * (1 - v) * M[j] + v * v * B[j]); let from = A; for (let q = 1; q <= SEG; q++) { const e = on(q / SEG * g); threads.rod(n++, from, e, 0.42); from = e; } const e = ss(0.86, 1, g) * 2.8; if (e > 0.02) knots.put(m++, B, [e, e, e]); } }
      threads.done(n); knots.done(m);
    },
    /* the thing a ray meets first: { id, t }, or null */
    pick(o, d) {
      let best = null; const l = Math.hypot(...d); d = d.map(v => v / l);
      if (group.visible) for (const { id, g } of all) { if (!g) continue; const p = g.position, s = g.scale.x, v = [p.x - o[0], p.y + 18 * s - o[1], p.z - o[2]], t = v[0] * d[0] + v[1] * d[1] + v[2] * d[2], r = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - t * t; if (r < (19 * s) ** 2 && (!best || t < best.t)) best = { id, t }; }
      return best && { id: best.id, t: best.t / l };   // as long as the ray counts
    },
    /* where the name of the one under the pointer stands */
    name: id => { const g = all.find(o => o.id === id)?.g; return g ? [g.position.x, g.position.y - 9, g.position.z] : null; },
    ready: () => all.every(o => o.g)
  };
}
