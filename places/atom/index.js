/* The atoms: the middle sheet of the switch, cut open and seen so close that the crystal shows. Nothing is swapped on the
   way: the switch's own front is cut away (places/switch), the view goes to the upper edge of the sheet, and the solid
   there draws back and leaves the atoms it is made of, each where a silicon crystal has it. Above them lies the skin that
   holds the electrons in. Its measure is a sourced fact. An atom has no edge: each is drawn as a ball that reaches
   halfway to its neighbours. Drawn: which way the crystal is turned, how even its edge is, and where the one guest sits. */

import { figure } from '../../engines/data/facts.js';
import { FLOWS, HEATS, hexToRgb } from '../../kit/styles.js';
import { SIZE } from '../switch/size.js';
import { sizesAt } from '../switch/layout.js';
import { middle, mix } from '../stack/parts.js';
import { part, word } from '../../words/index.js';

export const CELL = figure('silicon-crystal', 'cell').value, BOND = CELL * Math.sqrt(3) / 4, R = BOND / 2;   // nm: one cell of the crystal, from an atom to the four beside it, and halfway
export const BARE = 1.5;   // nm: how deep the solid draws back
const S = sizesAt(0), EDGE = S.sheetY[1] + S.sheetThick, REACH = 3.7, UNDER = 3.1;   // the sheet's upper edge; how far the atoms are drawn, to each side and down

export const view = { span: 2.3, center: [0, EDGE - 0.42, -0.35], tilt: 0.26, turn: 0.34 };

/* every atom of the piece: [x, y, z]. The crystal stands on its cube's face and is turned an eighth round, so that one
   looks along its rows */
export function crystal() {
  const out = [], n = Math.ceil((REACH + UNDER) / CELL) + 2, basis = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], h = Math.SQRT1_2;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= 0; j++) for (let k = -n; k <= n; k++) for (const b of basis) for (const q of [0, 0.25]) {
    const a = (i + b[0] + q) * CELL, y = (j + b[1] + q) * CELL, c = (k + b[2] + q) * CELL, x = (a + c) * h, z = (c - a) * h - R;
    if (Math.abs(x) < REACH && y <= -R * 0.9 && y > -UNDER && z <= -R + 1e-6 && z > -BARE - R) out.push([x, EDGE + y, z]);
  }
  return out;
}

export function createAtom(stage, kit) {
  const { THREE, scene } = stage, atoms = crystal(), far = p => Math.hypot(p[0] - 0.5, p[1] - (EDGE - 0.62), p[2] * 3), guest = atoms.reduce((m, p, i) => (far(p) < far(atoms[m]) ? i : m), 0), left = p => Math.hypot(p[0] + 0.95, p[1] - EDGE + 0.6, p[2] * 3), held = atoms.reduce((m, p, i) => (i !== guest && left(p) < left(atoms[m]) ? i : m), guest ? 0 : 1);   // held: the one of silicon that has the name
  const look = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.08 }), balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), look, atoms.length), m4 = new THREE.Matrix4(), c = new THREE.Color(), warm = new THREE.Color(FLOWS.heat), mixed = new THREE.Color(), solid = new THREE.Color();
  balls.frustumCulled = false;
  balls.castShadow = balls.receiveShadow = true;
  balls.visible = false;
  scene.add(balls);
  const rgb = (col, a) => col.setRGB(a[0], a[1], a[2], THREE.SRGBColorSpace), tones = HEATS.map(t => rgb(new THREE.Color(), hexToRgb(t)));
  const chance = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
  let clock = 0, key = '';

  return {
    /* state: { show: the atoms are bared, 0 to 1, near: from far off they are as dark as the solid they are, close by the light
       falls on each, 0 to 1, style, heat: 0 to 1, dt, still } */
    update({ show, near, style, heat, dt, still }) {
      balls.visible = show > 0;
      if (!balls.visible) return;
      if (!still) clock += dt;
      /* they stand still. Only while heat is followed they tremble, for that is what heat is: far slower than the real
         ones, and further */
      const shake = heat * 0.02, now = `${show.toFixed(3)}${heat.toFixed(2)}${near.toFixed(2)}${style.materials.silicon.color.map(v => v.toFixed(2))}`;   // the colour too: between two levels it is on its way
      if (shake > 0 || now !== key) atoms.forEach((p, i) => {
        const back = -p[2] < BARE * show + R ? 1 : 0, w = 2.6 + 2.2 * chance(i), at = k => (shake ? shake * (0.4 + 0.6 * warmth(p)) * Math.sin(clock * w + 6.28 * chance(i + k * 977)) : 0);
        m4.makeScale(R * back, R * back, R * back).setPosition(p[0] + at(1), p[1] + at(2), p[2] + at(3) - sunk(p));
        balls.setMatrixAt(i, m4);
      });
      if (shake > 0 || now !== key) balls.instanceMatrix.needsUpdate = true;
      if (now !== key) {
        key = now;
        rgb(solid, style.materials.sheet.color).multiplyScalar(0.62);
        /* the deeper in, the darker: light falls in from the front */
        atoms.forEach((p, i) => {
          const deep = Math.min(1, (sunk(p) - p[2]) / BARE), h = warmth(p);
          if (i === guest) c.copy(warm); else rgb(c, style.materials.silicon.color).lerp(new THREE.Color('#aeb6c2'), 0.62 * (1 - heat * 0.5));
          if (i !== guest) c.lerp(mixed.copy(tones[0]).lerp(tones[1], h), heat * (0.4 + 0.55 * h));
          c.multiplyScalar((i === guest ? 0.92 : mix(0.84, 0.8, heat)) * (1 - 0.76 * deep));   // no light on them dazzles, and each stays round
          balls.setColorAt(i, c.lerp(solid, 1 - near));
        });
        balls.instanceColor.needsUpdate = true;
      }
    },
    labels: () => [
      { id: 'skin', text: word('atom.labels.skin'), at: [1.0, EDGE + 0.2, 0], on: true },
      { id: 'silicon', text: word('atom.labels.silicon'), at: [atoms[held][0], atoms[held][1], atoms[held][2] + R], on: true },
      { id: 'other', text: word('atom.labels.other'), at: [atoms[guest][0], atoms[guest][1] + R, atoms[guest][2]] }
    ],
    /* where its things lie (kit/things.js): one atom with the four it holds, the guest, and the skin as far as it is seen */
    spots() {
      const skin = [-2.2, 2.2, EDGE, EDGE + SIZE.oxide, -1, 0];
      return [{ id: 'skin', name: 'skin', boxes: [skin], at: middle([skin]) }, { id: 'silicon', name: 'silicon', at: atoms[held], r: BOND + R }, { id: 'other', name: 'other', at: atoms[guest], r: R * 1.5 }];
    },
    /* one cell, on its side */
    bars: () => [{ from: [1.02, EDGE - 0.1 - CELL, 0], to: [1.02, EDGE - 0.1, 0], text: word('atom.labels.cell', { size: CELL.toFixed(2) }) }],
    /* what lies under the pointer: the nearest atom, or the skin over them */
    pick(o, d, v) {
      let best = null;
      atoms.forEach((p, i) => { const q = p.map((w, k) => w - o[k]), t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - t * t < R * R && (!best || t < best.t)) best = { t, i }; });
      if (best) return { ...part('atom', best.i === guest ? 'other' : 'silicon', v), boxes: [], at: atoms[best.i] };
      const t = -o[2] / d[2], y = o[1] + d[1] * t;
      return t > 0 && y > EDGE && y < EDGE + SIZE.oxide ? { ...part('atom', 'skin', v), boxes: [] } : null;
    }
  };
  /* toward the edge of the piece they lie deeper, until the solid covers them: it has no rim */
  function sunk(p) { const s = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; return (BARE + R) * Math.max(s(REACH - 1.5, REACH, Math.abs(p[0])), s(UNDER - 1.2, UNDER, EDGE - p[1])); }
  /* how warm an atom is while heat is followed: more toward the drain, where the current gives its energy up */
  function warmth(p) { return Math.max(0, Math.min(1, 0.5 + 0.3 * p[0] + 0.08 * Math.sin(p[1] * 3 + p[0] * 2))); }
}
