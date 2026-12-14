/* The chip: a die at true size, in micrometres, and on its top a field of billions of switches. It is the place the
   switch sits in (its slot): zoom into the centre of the die and the focus passes to the switch, at the same camera
   pose, without a cut (kit/app.js). The first build's opening: a chip that runs too hot (docs/ARCHITECTURE.md).

   Only Real and Cutaway are drawn so far, so those are the levels it declares. Every place gets all four in the end;
   until Larger than life and Idea are drawn to the bar they stay greyed here (docs/LEVELS.md, Standard, 14 December
   2026). At those levels it is only the ground the switch stands on.

   Real: the die, its top the switches' field: gate lines at the true 44 nm pitch crossing rows of active strips, drawn
   one by one near the centre (beyond, they are finer than a pixel). Cutaway: the section through the centre, the same
   plane as the switch's, so the cut carries on all the way down: the switches are a skin on the silicon. */

import { SIZE } from './size.js';
import { SIZE as SWITCH_SIZE } from '../switch/size.js';
import { figure, sourceOf, fact } from '../../engines/data/facts.js';

const S = SIZE, H = S.die / 2, TOP = S.thick, CUT = 0;
const NM = 0.001;
/* where the switch sits: its substrate's top just under the die's, so its parts rise out of the die's surface */
const SLOT_AT = [0, TOP - (SWITCH_SIZE.substrate + 0.2) * NM, 0];
/* the switch's own footprint, which the field leaves free: its five gates and their sources and drains */
const KEEP = { x: 0.125, z: 0.026 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };

export default {
  id: 'chip',
  name: 'The chip',
  unit: 'µm',
  question: 'geo',
  engines: [],
  levels: ['real', 'cutaway'],
  view: {
    whole: 14000, detail: 0.3, center: [0, 50, 0], tilt: 1.12, turn: -0.45,
    frames: {
      real: { span: 14000, center: [0, 50, 0], tilt: 1.12, turn: -0.45 },
      cutaway: { span: 14000, center: [0, 50, 0], tilt: 0.38, turn: -0.42 },
      larger: { span: 14000, center: [0, 50, 0], tilt: 0.24, turn: -0.32 },
      idea: { span: 14000, center: [0, 50, 0], tilt: 0.3, turn: -0.22 }
    }
  },
  slots: [{ place: 'switch', at: SLOT_AT, scale: NM }],

  build(ctx) {
    const { THREE, group, shapes, mat, labels, frame } = ctx;
    const root = shapes.group(group, [0, 0, 0], 'chip');

    /* the die: a box over its whole depth; the section moves its front face back to the cut */
    const die = shapes.box(root, [S.die, S.thick, S.die], [0, 0, 0], mat('silicon'), { r: 4 });

    /* the field of switches: drawn only where they would show, a disc round what the camera looks at, once a gate
       pitch is wider than a pixel and a half; finer than that it is the die's plain top, as an eye would see it. The
       pieces sit on a fixed grid (half a micrometre long) so nothing crawls as the disc grows or shrinks, and they
       sink at the disc's edge so it has no rim. Round the switch, the field leaves its footprint free */
    const unit = new THREE.BoxGeometry(1, 1, 1);
    const MAX = { lines: 7200, strips: 3200 };
    const lineMesh = new THREE.InstancedMesh(unit, mat('gate', 'metal'), MAX.lines);
    const stripMesh = new THREE.InstancedMesh(unit, mat('doped'), MAX.strips);
    const field = new THREE.Group();
    root.add(field);
    for (const mesh of [lineMesh, stripMesh]) { mesh.castShadow = mesh.receiveShadow = true; mesh.count = 0; field.add(mesh); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const PIECE = 0.5, RMAX = 6;
    /* the pieces of a run from a to b, with the stretch (k0, k1) left out */
    const pieces = (a, b, k0, k1) => (k1 > a && k0 < b ? [[a, Math.max(a, k0)], [Math.min(b, k1), b]] : [[a, b]]).filter(([u, v]) => v > u + 1e-6);
    let laid = '';
    function lay(R, rise, front) {
      const key = `${R.toFixed(3)}|${rise.toFixed(3)}|${front.toFixed(4)}`;
      if (key === laid) return;
      laid = key;
      const fade = d => { const t = clamp((1 - d / R) / 0.35); return t * t * (3 - 2 * t); };
      let i = 0, j = 0;
      const n = Math.floor(R / S.gatePitch), g0 = Math.floor(-R / PIECE), g1 = Math.ceil(R / PIECE);
      for (let a = -n; a <= n && i < MAX.lines; a++) {
        const x = a * S.gatePitch;
        for (let g = g0; g < g1 && i < MAX.lines; g++) {
          const keep = Math.abs(x) < KEEP.x ? [-KEEP.z, KEEP.z] : [0, 0];
          for (const [z0, z1] of pieces(g * PIECE, (g + 1) * PIECE, ...keep)) {
            const h = S.gateHeight * rise * fade(Math.hypot(x, (z0 + z1) / 2)), b = Math.min(z1, front);
            if (h < 1e-5 || b <= z0 + 1e-6) continue;
            lineMesh.setMatrixAt(i++, m4.compose(p.set(x, TOP + h / 2, (z0 + b) / 2), q, s.set(S.gateLine, h, b - z0)));
          }
        }
      }
      const mm = Math.floor(R / S.row);
      for (let c = -mm; c <= mm && j < MAX.strips; c++) {
        const z = c * S.row, za = z - S.strip / 2, zb = Math.min(z + S.strip / 2, front);
        if (zb <= za + 1e-6) continue;
        for (let g = g0; g < g1 && j < MAX.strips; g++) {
          for (const [x0, x1] of pieces(g * PIECE, (g + 1) * PIECE, ...(c === 0 ? [-KEEP.x, KEEP.x] : [0, 0]))) {
            const h = S.stripHeight * rise * fade(Math.hypot((x0 + x1) / 2, z));
            if (h < 1e-5) continue;
            stripMesh.setMatrixAt(j++, m4.compose(p.set((x0 + x1) / 2, TOP + h / 2, (za + zb) / 2), q, s.set(x1 - x0, h, zb - za)));
          }
        }
      }
      lineMesh.count = i;
      stripMesh.count = j;
      lineMesh.instanceMatrix.needsUpdate = stripMesh.instanceMatrix.needsUpdate = true;
    }

    const names = [
      labels.add(root, [H, TOP, -H], 'a die, a centimetre square', { rank: 2 }),   // a far corner: open space at Real, and on the half the cut keeps
      labels.add(root, [0, TOP, 0], 'one switch, among billions', { rank: 3 })
    ];

    /* its words: the number is a sourced fact; nothing here is computed */
    const heat = figure('heat-cooler-plate', 'limit'), stack = figure('ibm-2nm-nanosheet', 'stack');
    let shown = -1;
    function speak(level) {
      if (level === 0) {
        frame.number({ value: heat.value, digits: 0, unit: 'W a square centimetre, the most a cold plate takes off', label: 'A cold plate', kind: heat.kind, source: sourceOf(fact('heat-cooler-plate')) });
        frame.caption('A chip at true size: a square centimetre of silicon, its top a field of billions of switches.');
      } else {
        frame.number({ value: stack.value, digits: 0, unit: 'nm: the skin every switch lives in', label: 'IBM 2 nm, 2021', kind: stack.kind, source: sourceOf(fact('ibm-2nm-nanosheet')) });
        frame.caption('Cut open: the switches are a skin on the silicon, the top 75 nm of a die drawn 100 µm thick.');
      }
    }

    return {
      update({ dials, weights, focus, view }) {
        const level = Math.round(dials.level);
        if (focus && level !== shown) { speak(Math.min(level, 1)); shown = level; }
        if (!focus) shown = -1;

        /* the section, as in the switch: open at Cutaway and Larger than life, or by the cut dial */
        const open = smooth(Math.max(dials.cut, weights.cutaway + weights.larger));
        const front = H + (CUT - H) * open;
        const z1 = Math.min(H, front);
        die.scale.z = Math.max(1e-6, (z1 + H) / S.die);
        die.position.z = (z1 - H) / 2;
        /* the field: as wide as the picture, once a gate pitch shows; and the count is given up past Cutaway, as the
           switch's neighbours are, so there it sinks into the die */
        const stay = clamp(1 - weights.larger - weights.idea);
        const px = S.gatePitch * view.pxPerUnit, rise = smooth((px - 1.5) / 2.5) * smooth(stay);
        if (rise > 0.001) lay(clamp(view.span * 1.2, 0.4, RMAX), rise, front);
        field.visible = rise > 0.001;
        for (const l of names) l.opacity = clamp(1 - weights.larger - weights.idea);
      }
    };
  }
};
