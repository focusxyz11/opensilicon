/* Today's Switch with a part from a nerve: in the face of its gate, and along every sheet under it, lies a row of charges that are joined and so
   move as one, as the charges in the arms of a nerve's gate do. It is the lab's own plate (places/stack/lower.js), and only this is added. `fit`, 0 to 1, is
   how far it has come in. Nobody has built one: it is an idea. */

import { createBalls, smooth, mix } from '../stack/parts.js';
import { plain } from './look.js';

export const ROW = 7;   // as many as there are, rounded: engines/borrow.js, JOINED
const HOME = 0.9, SHIFT = 0.7;   // where the plate begins, and how far the rows move when it opens
const TODAY = { beat: 2.6, rows: [{ y: HOME + 10.9, z: 4, r: 0.95 }, ...[1, 0].map(f => ({ y: HOME + 2.95 + f * 3 + 0.65, z: 8.6, r: 0.6 }))] };
/* in a memory's switch (places/stack/adds.js): in the face of its gate, over the thick skin. beat: how long its plate takes from on to on; aside: so that no name lies over it */
export const KEEPS = { beat: 5.2, own: true, aside: -5.5, rows: [{ y: HOME + 9.6, z: 2.1, r: 1 }] };
export const joined = (build, { beat, rows, own: hurries, aside = 0 } = TODAY) => (stage, group, b) => {
  const { THREE } = stage, p = build(stage, group, b), x = i => (i - (ROW - 1) / 2) * 1.95 + aside, balls = createBalls(stage, group, rows.length * ROW, 'sheet', 0.3), white = new THREE.Color('#ffffff');
  balls.mesh.material.color.copy(white); balls.mesh.material.emissive.copy(white); balls.mesh.castShadow = true;
  const rods = rows.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, x(ROW - 1) - x(0), 8).rotateZ(Math.PI / 2), plain(THREE, '#2456bd')); m.visible = false; group.add(m); return m; });
  const own = { id: 'joined', name: 'joined', boxes: rows.map(({ y, z, r }) => [x(0) - r, x(ROW - 1) + r, y - r - SHIFT / 2, y + r + SHIFT / 2, z - r, z + r]), at: [x(1), rows[0].y + 1, rows[0].z] }, first = p.spots, with_ = [own, ...p.spots];
  let turn = 0, on = 1, time = 0;
  return { ...p, spots: first, update(t, state) {
    const { dt = 0, still, clock = 1, fit = 0, quick = 1 } = state, pace = mix(1, quick, fit);
    if (hurries) { time += still ? 0 : dt * pace; p.update(time, { ...state, dt: dt * pace }); } else p.update(t, state);   // a memory's switch goes as much quicker as it is calculated
    this.spots = fit > 0.9 ? with_ : first;
    balls.mesh.visible = fit > 0.001;
    if (!balls.mesh.visible) { rods.forEach(r => { r.visible = false; }); return; }
    turn = hurries ? time / beat : turn + dt / (beat * (1 + 1.3 * (1 - clock))); on += ((turn % 1 < 0.7 ? 1 : 0) - on) * (still ? 1 : 1 - Math.exp(-dt / 0.1));   // the plate's own rhythm
    rows.forEach(({ y, z, r }, f) => {
      const by = SHIFT * (on - 0.5) * r;
      for (let i = 0; i < ROW; i++) { const k = smooth(0, 1, Math.min(1, Math.max(0, fit * 1.9 - (i + f * 1.5) * 0.08))); balls.put(f * ROW + i, mix(x(i) - 30, x(i), k), mix(y + 13 + f * 2, y, k) + by, mix(z + 6, z, k), r * smooth(0, 0.25, k)); }
      const tied = smooth(0.8, 1, fit); rods[f].visible = tied > 0.01; rods[f].position.set(aside, y + by, z); rods[f].scale.set(Math.max(0.01, tied), r, r);
    });
    balls.send();
  } };
};
