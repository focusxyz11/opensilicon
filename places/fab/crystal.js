/* The ground of every chip: one crystal, pulled out of melted silicon, sawn into thin round slices. Drawn, in centimetres: a
   wafer is 30 across, as real ones are; how long the crystal is, and how many slices are seen, is drawn. What stands where at a
   moment depends on the moment alone (step i of STEPS, p done). */

import { stepsOf } from './way.js';
import { OWN } from './look.js';
import { HEATS } from '../../kit/styles.js';

export const WAY = stepsOf([['melt', 1.2], ['dip', 1], ['pull', 2.6], ['saw', 1.6], ['wafer', 1.4]]);
const R = 15, LONG = 62, SLICES = 22, NECK = 9, POT = 20, RIM = 24;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

export function createCrystal(stage) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  const look = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, transparent: true, ...more });
  const add = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = shadow; group.add(m); return m; };
  const wall = [[0, -18], [14, -17.4], [19, -14], [POT, -9], [POT, 4], [POT + 1.4, 4], [POT + 1.4, -9.6], [20, -15], [14.6, -18.8], [0, -19.4]].map(([x, y]) => new THREE.Vector2(x, y));
  const pot = add(new THREE.LatheGeometry(wall, 72), look(OWN.glass, { side: THREE.DoubleSide, opacity: 0.13, depthWrite: false }), false);
  const outer = add(new THREE.LatheGeometry([[RIM, -22], [RIM, 1], [RIM + 3, 1], [RIM + 3, -22]].map(([x, y]) => new THREE.Vector2(x, y)), 72, Math.PI * 0.42, Math.PI * 1.36), look('#98948a', { side: THREE.DoubleSide }));
  const hot = new THREE.Color(HEATS[1]), cold = new THREE.Color(OWN.silicon), grey = new THREE.Color('#b3b9c1');
  const melt = add(new THREE.CylinderGeometry(POT - 0.3, POT - 5, 15, 72), look('#c9551c', { emissive: hot, emissiveIntensity: 0.35 }), false);
  /* the lumps it was melted from: always the same ones */
  const LUMPS = 46, lumps = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), look(OWN.silicon, { roughness: 0.4, metalness: 0.3 }), LUMPS), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), size = new THREE.Vector3(), r = (n, k) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  lumps.castShadow = lumps.receiveShadow = true; lumps.frustumCulled = false; group.add(lumps);
  const rod = add(new THREE.CylinderGeometry(0.7, 0.7, 60, 16), look('#6d717a', { metalness: 0.4 })), seed = add(new THREE.CylinderGeometry(0.7, 0.7, 6, 16), look('#4b5059', { metalness: 0.4 }));
  const steel = look('#b3b9c1', { roughness: 0.4, metalness: 0.1 }), neck = add(new THREE.CylinderGeometry(0.7, R, NECK, 72), steel);
  const slices = Array.from({ length: SLICES }, () => add(new THREE.CylinderGeometry(R, R, 1, 72), steel.clone()));
  const glow = add(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 1, 72, 1, true), new THREE.MeshBasicMaterial({ color: HEATS[1], transparent: true, opacity: 0.4, depthWrite: false }), false);
  group.visible = false;
  let lies = {};

  return {
    group, way: WAY,
    /* what can be looked at closely, and where it lies just now. The pot and the heater are looked through: they are taken at their rims */
    things() {
      const { level, top, wide, body, gone, melted, saw, from, to } = lies, out = [], add = (id, boxes, more) => out.push({ id, boxes, ...more }), round = (r, y0, y1, n = 10) => Array.from({ length: n }, (_, k) => { const a = Math.PI / 2 * (k + 1) / n, w = r * Math.sin(a), d = r * Math.cos(a - Math.PI / 4 / n); return [-w, w, y0, y1, -d, d]; }), wall = r => [[-r, r, -r, -r + 4], [-r, r, r - 4, r], [-r, -r + 4, -r, r], [r - 4, r, -r, r]];
      if (gone < 0.5) {
        add('pot', round(POT + 1.6, -19.4, 4.1), { grip: wall(POT + 1.4).map(([a, b, c, d]) => [a, b, level + 1, 4, c, d]), soft: 1, entire: true });
        add('heater', [[-RIM - 3, RIM + 3, -22, 1, -RIM - 3, RIM + 3]], { grip: wall(RIM + 3).filter(w => w[3] < RIM).map(([a, b, c, d]) => [a, b, -22, 1, c, d]), soft: 2, entire: true });
        if (melted < 0.85) add('lumps', [[-14.5, 14.5, -18, 1, -14.5, 14.5]]); else add('melt', round(POT - 0.2, -17.2, level + 0.1), { soft: 0.5 });
        add('seed', [[-0.8, 0.8, top, top + 6, -0.8, 0.8]], { grip: [[-2, 2, top, top + 12, -2, 2]], least: 0.5 });
        if (body > 3) { add('edge', round(15.3 * wide, level + 0.6, level + 1 + Math.min(4, body))); add('crystal', round((R + 0.1) * wide, level + 1, level + 1 + body + NECK * wide)); }
      }
      if (saw > 0.1) { const r = 1.55 * R; add('wafer', round(r, from, to)); }
      return out;
    },
    update({ i, p }) {
      const on = k => (i > k ? 1 : i === k ? p : 0), melted = smooth(0.1, 0.95, on(0)), dip = smooth(0, 0.9, on(1)), long = smooth(0, 1, on(2)) * LONG, saw = smooth(0, 1, on(3)), one = smooth(0, 1, on(4)), gone = smooth(0, 0.28, on(3));
      for (const m of [pot, outer, melt]) m.visible = gone < 1;
      pot.material.opacity = 0.13 * (1 - gone); outer.material.opacity = 1 - gone;
      /* it gets less as the crystal takes it up */
      const level = mix(-1, -9, long / LONG), deep = level + 17;
      melt.scale.y = Math.max(0.01, deep / 15 * mix(0.5, 1, melted)); melt.position.y = -17 + deep * mix(0.5, 1, melted) / 2;
      melt.material.opacity = (1 - gone) * smooth(0.05, 0.5, melted); melt.visible &&= melted > 0.04;
      lumps.visible = melted < 1;
      for (let n = 0; n < LUMPS; n++) { const a = r(n, 1) * 6.283, d = Math.sqrt(r(n, 2)) * 14.5, s = mix(3.4, 1.4, r(n, 3)) * (1 - smooth(0.2 + 0.4 * r(n, 4), 0.55 + 0.45 * r(n, 4), melted)); lumps.setMatrixAt(n, m4.compose(at.set(Math.cos(a) * d, -14 + r(n, 5) * 13 - 4 * melted, Math.sin(a) * d), q.setFromEuler(e.set(r(n, 6) * 6, r(n, 7) * 6, 0)), size.setScalar(Math.max(0.001, s)))); }
      lumps.instanceMatrix.needsUpdate = true;
      lumps.material.color.copy(cold).lerp(hot, melted);
      /* the seed comes down, touches, and is drawn up again with all that grows under it */
      const top = mix(26, level + 1, dip) + long + (long > 0 ? NECK * smooth(0, 0.12, long / LONG) : 0), hang = 1 - gone;
      for (const m of [rod, seed]) { m.visible = hang > 0.01; m.material.opacity = hang; }
      seed.position.y = top + 3; rod.position.y = top + 36;
      const grown = long / LONG, wide = smooth(0, 0.14, grown), neckH = NECK * wide, body = Math.max(0, long - 0.01);
      neck.visible = wide > 0.01 && gone < 1; neck.scale.set(wide, Math.max(0.01, wide), wide); neck.position.y = level + 1 + body + neckH / 2; neck.material.opacity = 1 - gone;
      /* the crystal is its slices from the start, only not yet apart */
      const each = body / SLICES, apart = saw * 2.4, base = mix(level + 1, 6, saw), middle = Math.floor(SLICES / 2);
      slices.forEach((s, k) => {
        s.visible = body > 0.05 && !(one > 0.995 && k !== middle);
        const thin = mix(each, 0.5, smooth(0.15, 0.9, saw)), y = base + (k + 0.5) * each + (k - middle) * (apart * 0.35), mine = k === middle;
        s.scale.set(wide, Math.max(0.01, thin), wide);
        s.position.set(0, mine ? mix(y, 30, one) : y + Math.sign(k - middle) * one * 60, 0);
        s.material.opacity = mine ? 1 : 1 - smooth(0.05, 0.6, one);
        s.material.roughness = mine ? mix(0.4, 0.25, one) : 0.4; s.material.metalness = 0.1;
        s.material.color.copy(grey);
        s.scale.x = s.scale.z = wide * (mine ? mix(1, 1.55, one) : 1);
      });
      glow.visible = body > 1 && gone < 1; glow.scale.y = Math.min(7, body); glow.position.y = level + 1 + glow.scale.y / 2; glow.scale.x = glow.scale.z = wide; glow.material.opacity = 0.42 * (1 - gone);
      { const k = [...slices.keys()].filter(k => slices[k].visible && slices[k].material.opacity > 0.3).map(k => slices[k].position.y); lies = { level, top, wide, body, gone, melted, saw, from: Math.min(...k, 1e3) - 0.6, to: Math.max(...k, -1e3) + 0.6 }; }
      const high = mix(mix(58, 116, smooth(0, 1, grown)), mix(86, 34, one), gone), mid = mix(mix(4, 30, smooth(0, 1, grown)), 36 - 6 * one, gone);
      return { high, broad: mix(60, 56, one), mid, deep: 40, tilt: mix(0.3, 0.62, one), turn: 0.4 };
    }
  };
}
