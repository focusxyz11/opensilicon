/* The switch: one transistor, the reference place every other place copies (docs/ARCHITECTURE.md, "The first
   build"). It is drawn at true size in nanometres from a measured section (./size.js): three sheets of silicon carry
   the current from the source to the drain, and the gate holds each sheet from every side, through a skin of
   insulator. Its neighbours stand a gate pitch away, as they do on a chip.

   One object, every dial:
     zoom    from the row of switches to the sheets at the cut face     apart   the layers lift off one another
     cut     the section sweeps in from the front, through the row      time    one flip slowed to seconds, or years of wear
     level   Real keeps the surface and the neighbours; Cutaway opens the section in plain colours; Larger than life
             lets the electrons show, bigger, fewer and slower than they are, and says so; Idea keeps only the law:
             the hill the gate lowers. What each level keeps is a proposal (docs/LEVELS.md, #32): this is its prototype.

   The frame: its question, fight physics or use it (kit/questions.js), stays; the number is what the level keeps exact (a measured size at Real and Cutaway, the
   rough model at Larger than life, the law at Idea); one control, the supply; break it: a billion copies for ten
   years, judged by engines/copies.js. */

import { SIZE, SOURCE, FACT as FACT_ID } from './size.js';
import { figure, sourceOf } from '../../engines/data/facts.js';
import { wearShift } from '../../engines/copies.js';
import { duration } from '../../kit/time.js';

const S = SIZE;
const Y0 = S.substrate;                                                     // the top of the substrate
const SHEET_Y = Array.from({ length: S.sheets }, (_, i) => Y0 + S.sheetGap + i * (S.sheetThick + S.sheetGap));
const TOP = Y0 + S.stack;
const HALF_W = S.sheetWidth / 2, GATE_Z = HALF_W + S.wrap, SD_Z = HALF_W + 2;
const G = S.gateLength / 2, SP = G + S.innerSpacer, SD = S.gatePitch / 2;  // x: gate edge, spacer edge, mid-pitch
const CUT = 0;                                                              // the section: through the middle of the sheets
const SINK = TOP + 20;                                                      // how far a part sinks to leave the picture
const SUPPLY = { min: 0.9, max: 1.3, step: 0.01, start: 1.2 };
const HILL = { kT: 8, start: 2, max: 6, half: 60, width: 14 };            // the idea: kT in scene units, heights in kT
const V_SAT = 1e5;                                                          // m/s, electrons' top speed in silicon (Sze & Ng, 2007)
const CROSS = (2 * SD * 1e-9) / V_SAT;                                      // s: one electron from source to drain, about 0.44 ps
const YEAR = 365.25 * 24 * 3600;
const TRAPS = 24;                                                           // charges drawn trapped in the skin when wear is full

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };

/* a block the sheets pass through, as boxes that leave room for them: slabs between the sheets, and pieces at each
   side of every sheet. margin: the gap left round a sheet (the gate leaves room for its skin of insulator) */
function around(x0, x1, y0, y1, zHalf, margin) {
  const out = [], holes = SHEET_Y.map(y => [y - margin, y + S.sheetThick + margin]);
  let y = y0;
  for (const [lo, hi] of holes) {
    out.push([x0, x1, y, lo, -zHalf, zHalf]);
    out.push([x0, x1, lo, hi, HALF_W + margin, zHalf], [x0, x1, lo, hi, -zHalf, -HALF_W - margin]);
    y = hi;
  }
  out.push([x0, x1, y, y1, -zHalf, zHalf]);
  return out;
}

/* one switch at x: [role, kind, x0, x1, y0, y1, z0, z1, layer]; layer: how far it lifts when pulled apart */
function switchAt(x, { source = true, drain = true } = {}) {
  const at = (role, kind, layer) => b => [role, kind, x + b[0], x + b[1], b[2], b[3], b[4], b[5], layer];
  const parts = [
    ...SHEET_Y.map(y => ['silicon', 'solid', x - SP, x + SP, y, y + S.sheetThick, -HALF_W, HALF_W, 2]),
    ...around(-G, G, Y0, TOP, GATE_Z, S.oxide).map(at('gate', 'metal', 4)),
    ...around(-SP, -G, Y0, TOP, GATE_Z, 0).map(at('plain', 'solid', 3)),
    ...around(G, SP, Y0, TOP, GATE_Z, 0).map(at('plain', 'solid', 3)),
    ...SHEET_Y.flatMap(y => [
      [-G, G, y + S.sheetThick, y + S.sheetThick + S.oxide, -HALF_W - S.oxide, HALF_W + S.oxide],
      [-G, G, y - S.oxide, y, -HALF_W - S.oxide, HALF_W + S.oxide],
      [-G, G, y, y + S.sheetThick, HALF_W, HALF_W + S.oxide],
      [-G, G, y, y + S.sheetThick, -HALF_W - S.oxide, -HALF_W]
    ]).map(at('oxide', 'glass', 3))
  ];
  for (const [on, s] of [[source, -1], [drain, 1]]) {
    if (!on) continue;
    const a = x + s * SP, b = x + s * (S.gatePitch - SP);
    parts.push(['doped', 'solid', Math.min(a, b), Math.max(a, b), Y0, Y0 + S.rise, -SD_Z, SD_Z, 1]);
    parts.push(['contact', 'metal', x + s * SD - 7, x + s * SD + 7, Y0 + S.rise, TOP, -12, 12, 5]);
  }
  return parts;
}

export default {
  id: 'switch',
  name: 'The switch',
  unit: 'nm',
  question: 'physics',
  engines: ['toy', 'swing', 'copies'],
  view: {
    whole: 280, detail: 34, center: [0, 40, 0], focus: [0, SHEET_Y[1] + 2, CUT], tilt: 0.42, turn: -0.42,
    frames: {
      real: { span: 235, center: [0, 26, 0], tilt: 1.12, turn: -0.45 },
      cutaway: { span: 160, center: [0, 56, 0], tilt: 0.38, turn: -0.42 },
      larger: { span: 118, center: [0, 56, 0], tilt: 0.24, turn: -0.32 },
      idea: { span: 135, center: [0, 30, 0], tilt: 0.3, turn: -0.22 }
    }
  },
  /* time: from one flip slowed into seconds (0.1 ps a second) to ten years in about ten seconds; bent only where the
     level lets it be (the prototype's reading of docs/LEVELS.md): real time at Real and Cutaway */
  time: { slowest: 1e-13, fastest: 3e7, horizon: 10 * YEAR, start: 0 },
  truth: { sizeTrue: ['real', 'cutaway'], timeBent: ['larger', 'idea'] },
  source: SOURCE,

  /* the one control, and the challenge the stage runs on it (kit/place.js) */
  control: { name: 'Supply', unit: 'V', digits: 2, ...SUPPLY },
  challenge: {
    label: 'Break it: a billion copies, ten years',
    undo: 'Back to today',
    engine: 'copies',
    input: supply => ({ supply }),
    number: r => ({ value: r.values.alive, digits: 0, unit: 'of 100 chips still work', label: 'SkyWater 130 nm spreads', kind: 'modeled' })
  },

  build(ctx) {
    const { THREE, group, shapes, mat, labels, frame, run } = ctx;
    const root = shapes.group(group, [0, 0, 0], 'switch');
    const body = shapes.group(root, [0, 0, 0], 'transistor');

    /* a part is a box over its whole depth; the section moves its front face back. The gate, the spacers and the
       skin are built of pieces round the sheets, so they are sharp and carry no outline: they read as one block */
    const PIECES = new Set(['gate', 'plain', 'oxide']);
    const make = (parent, [role, kind, x0, x1, y0, y1, z0, z1, layer]) => {
      const h = y1 - y0, w = x1 - x0, d = z1 - z0, piece = PIECES.has(role);
      const mesh = shapes.box(parent, [w, h, d], [(x0 + x1) / 2, y0, (z0 + z1) / 2], mat(role, kind),
        { r: piece ? 0 : Math.min(0.8, Math.min(w, h, d) / 4), outline: !piece });
      return { mesh, y: mesh.position.y, z0, z1, layer, role };   // y: its resting centre
    };
    const own = [
      ...switchAt(0).map(p => make(body, p)),
      make(body, ['silicon', 'solid', -125, 125, 0, Y0, -40, 40, 0])
    ];
    const gates = own.filter(p => p.role === 'gate');

    /* the neighbours, a gate pitch apart each way: the count at Real and Cutaway is true, so they stay there */
    const near = shapes.group(root, [0, 0, 0], 'neighbours');
    const theirs = [-2, -1, 1, 2].flatMap(k => switchAt(k * S.gatePitch, { source: k < 0, drain: k > 0 }).map(p => make(near, p)));
    const parts = [...own, ...theirs];

    /* electrons: what flows. Seen only where the level lets what happens inside show: drawn as balls a few
       nanometres across (an electron has no size you could draw), one for many, and crossing in seconds, not in
       the quarter of a picosecond it takes */
    const N_E = 36;
    const electrons = new THREE.InstancedMesh(new THREE.SphereGeometry(1.15, 16, 12), mat('electron', 'flow'), N_E);
    electrons.castShadow = false;
    body.add(electrons);
    const PER = N_E / S.sheets;   // evenly spaced along each sheet, each sheet a little behind the one above
    const seeds = Array.from({ length: N_E }, (_, i) => ({ sheet: i % S.sheets, u: (Math.floor(i / S.sheets) + (i % S.sheets) / S.sheets) / PER, dz: (i % 2) * 0.8 }));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let phase = 0;

    /* wear, at Larger than life: charge trapped in the insulating skin of the sheets, which raises the threshold
       (engines/copies.js, its size a guess). Drawn at the cut face, one dot for many charges */
    const traps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 10, 8), mat('electron', 'flow'), TRAPS);
    traps.castShadow = false;
    body.add(traps);
    const trapAt = Array.from({ length: TRAPS }, (_, i) => {
      const sheet = i % S.sheets, above = Math.floor(i / S.sheets) % 2 === 0;
      const y = SHEET_Y[sheet] + (above ? S.sheetThick + S.oxide / 2 : -S.oxide / 2);
      return [-G + 0.8 + (((i * 0.618) % 1) * (2 * G - 1.6)), y, CUT + 0.3];
    });

    /* the idea: no transistor, only the hill the gate lowers. Heights are in kT, the energy heat gives an electron;
       the electrons' energies are the exact quantiles of the Boltzmann spread, so the share that clears the hill is
       e^(−height/kT), and every 59.5 mV the gate lowers the hill lets ten times more across */
    const idea = shapes.group(root, [0, 0, 0], 'idea');
    const N_B = 60;
    const energies = Array.from({ length: N_B }, (_, i) => -Math.log(1 - (i + 0.5) / N_B));
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(2.2, 18, 14), mat('electron', 'flow'), N_B);
    idea.add(balls);
    let hill = null, barrier = HILL.start;
    const hillY = (x, b) => Y0 + HILL.kT * b * Math.exp(-((x / HILL.width) ** 2));
    function shapeHill(b) {
      const shape = new THREE.Shape();
      shape.moveTo(-HILL.half, 0);
      for (let i = 0; i <= 160; i++) { const x = -HILL.half + (2 * HILL.half * i) / 160; shape.lineTo(x, hillY(x, b)); }
      shape.lineTo(HILL.half, 0);
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: 2 * HALF_W, bevelEnabled: false, curveSegments: 4 });
      geometry.translate(0, 0, -HALF_W);
      if (hill) { idea.remove(hill); hill.geometry.dispose(); }
      hill = new THREE.Mesh(geometry, mat('plain'));
      hill.castShadow = hill.receiveShadow = true;
      shapes.outline(hill, geometry);
      idea.add(hill);
    }

    /* names over the parts they name, fading with the levels that keep shapes */
    const gateName = labels.add(body, [0, TOP, GATE_Z], 'gate', { rank: 3 });
    const sdNames = [labels.add(body, [-SD, Y0 + S.rise * 0.55, SD_Z], 'source', { rank: 2 }), labels.add(body, [SD, Y0 + S.rise * 0.55, SD_Z], 'drain', { rank: 2 })];
    const names = [gateName, ...sdNames];
    const inside = [labels.add(body, [-SP + 1, SHEET_Y[2] + S.sheetThick, CUT], 'silicon sheet', { rank: 1 })];
    const ideaNames = [
      labels.add(idea, [0, Y0, HALF_W], 'the hill the gate lowers', { rank: 3 }),
      labels.add(idea, [-HILL.half + 6, Y0, HALF_W], 'electrons, by their energy', { rank: 2 })
    ];

    let supply = SUPPLY.start, shown = -1, dirty = true, aged = '', shift = 0;
    const law = run('swing', { temperature: 300 }).values.swing / 1000;     // V per tenfold, from the law's engine
    /* the hill's height in kT: the gate lowers it by ln 10 kT every 59.5 mV, and wear raises it as the threshold creeps */
    const setBarrier = () => {
      const b = clamp(HILL.start + (Math.LN10 * (SUPPLY.start - supply + shift / 1000)) / law, 0, HILL.max);
      if (Math.abs(b - barrier) > 0.01 || !hill) { barrier = b; shapeHill(barrier); }
    };
    setBarrier();

    /* the frame's words for the level the picture holds most of; while the challenge runs, the stage shows its
       judge's words instead */
    function speak(level) {
      if (level === 0) {
        frame.number({ value: S.gatePitch, digits: 0, unit: 'nm from one gate to the next', label: 'IBM 2 nm, 2021', kind: figure(FACT_ID, 'gatePitch').kind, source: sourceOf(SOURCE) });
        frame.caption('One switch among its neighbours, at true size. A chip holds billions, each a little different.');
      } else if (level === 1) {
        frame.number({ value: S.gateLength, digits: 0, unit: 'nm of gate round three sheets', label: 'IBM 2 nm, 2021', kind: figure(FACT_ID, 'gateLength').kind, source: sourceOf(SOURCE) });
        frame.caption('Cut open: three sheets of silicon, 5 nm thick, and a gate that holds each one from every side.');
      } else if (level === 2) {
        const t = run('toy', { voltage: clamp(supply, 0.3, 1.2), length: S.gateLength }).values.tenfolds;
        frame.number({ text: '~' + t.toFixed(1), unit: 'tenfolds between off and on', label: 'A rough model', kind: 'rough' });
        frame.caption(aged ? `After ${aged}, charge trapped in the skin has raised the threshold ${shift.toFixed(0)} mV (its size is a guess).`
          : 'Larger than life: one ball for many electrons, each drawn a few nanometres wide.');
      } else {
        frame.number({ value: law * 1000, unit: 'mV per tenfold', label: 'At room temperature', kind: 'law' });
        frame.caption(aged ? `After ${aged} the hill stands ${shift.toFixed(0)} mV higher, and fewer electrons have the energy to cross.`
          : 'Only the law: every 59.5 mV the gate lowers the hill, ten times more electrons have the energy to cross.');
      }
    }

    function section(part, front) {
      const z1 = Math.min(part.z1, front);
      part.mesh.visible = z1 > part.z0 + 0.01;
      if (!part.mesh.visible) return;
      part.mesh.scale.z = (z1 - part.z0) / (part.z1 - part.z0);
      part.mesh.position.z = (part.z0 + z1) / 2;
    }

    return {
      update({ dials, weights, seconds, dt, pace, age, control, challenge }) {
        if (control !== supply) { supply = control; dirty = true; setBarrier(); }
        /* wear: only a switch that has aged a day or more shows it, and the words say how old it is */
        shift = wearShift(age / YEAR);
        const nowAged = age >= 86400 ? duration(age) : '';
        if (nowAged !== aged) { aged = nowAged; dirty = true; }
        setBarrier();
        const level = Math.round(dials.level);
        if (level !== shown || dirty) { speak(level); shown = level; dirty = false; }

        /* open at Cutaway and Larger than life, or by the cut dial at any level */
        const open = smooth(Math.max(dials.cut, weights.cutaway + weights.larger));
        const front = 45 + (CUT - 45) * open;
        const lift = dials.apart * 9;
        for (const part of parts) {
          section(part, front);
          part.mesh.position.y = part.y + part.layer * lift;
        }

        /* the worst of a billion copies, somewhere on the chip, is a switch like this one */
        const fails = challenge && !challenge.result.passes;
        for (const g of gates) g.mesh.material = mat(fails ? 'accent' : 'gate', fails ? 'solid' : 'metal');

        /* nothing is squashed or cut away: the neighbours sink into the ground where the level gives the count up,
           and at Idea the switch sinks as the hill rises in its place */
        const stay = clamp(1 - weights.larger - weights.idea), shape = clamp(1 - weights.idea);
        near.position.y = -smooth(1 - stay) * SINK;
        near.visible = stay > 0.005;
        body.position.y = -smooth(weights.idea) * SINK;
        body.visible = shape > 0.005;
        idea.position.y = -smooth(1 - weights.idea) * (Y0 + HILL.kT * HILL.max);
        idea.visible = weights.idea > 0.005;

        /* electrons cross in their own time: about 0.44 ps each, at the pace the time dial sets. Past a couple of
           crossings a second they blur, and fade */
        phase = (phase + (pace * dt) / CROSS) % 1;
        const crossings = pace / CROSS;
        const see = clamp(weights.larger * 1.5) * shape * clamp(1 - (Math.log10(Math.max(crossings, 1e-9)) - 0.3) / 1.5);
        seeds.forEach((e, i) => {
          const u = (e.u + phase) % 1;
          p.set(-SD - 8 + u * (2 * SD + 16), SHEET_Y[e.sheet] + S.sheetThick / 2 + 2 * lift, CUT + 0.9 + e.dz);
          s.setScalar(Math.max(0.0001, see));
          electrons.setMatrixAt(i, m4.compose(p, q, s));
        });
        electrons.instanceMatrix.needsUpdate = true;
        electrons.visible = see > 0.01;

        const trapped = Math.round((TRAPS * shift) / 30), showTraps = clamp(weights.larger * 1.5) * shape;
        trapAt.forEach(([x, y, z], i) => {
          p.set(x, y + 2 * lift, z);
          s.setScalar(i < trapped ? Math.max(0.0001, showTraps) : 0.0001);
          traps.setMatrixAt(i, m4.compose(p, q, s));
        });
        traps.instanceMatrix.needsUpdate = true;
        traps.visible = showTraps > 0.01 && trapped > 0;

        /* each electron climbs the hill as far as its energy takes it; the ones with more energy than the hill
           cross, and come round again */
        const L = HILL.half - 4;
        energies.forEach((E, i) => {
          const z = -HALF_W + 4 + ((i * 0.618) % 1) * (2 * HALF_W - 8);
          let x;
          if (E > barrier) x = -L + (((seconds * 0.12 + i * 0.37) % 1) * 2 * L);
          else {
            const turn = -HILL.width * Math.sqrt(Math.log(barrier / Math.max(E, 1e-3)));
            const foot = -L + ((i * 0.29) % 1) * 8;
            x = foot + (Math.max(foot, turn) - foot) * (0.5 - 0.5 * Math.cos(seconds * (0.9 + (i % 5) * 0.13) + i));
          }
          p.set(x, hillY(x, barrier) + 2.2, z);
          s.setScalar(1);
          balls.setMatrixAt(i, m4.compose(p, q, s));
        });
        balls.instanceMatrix.needsUpdate = true;

        /* each name sits on the face it names, which the section moves */
        gateName.offset.z = Math.min(GATE_Z, front);
        for (const n of sdNames) n.offset.z = Math.min(SD_Z, front) + 0.2;
        for (const n of names) n.opacity = clamp(1 - 2 * weights.idea) * clamp(1 - weights.larger * 0.5);
        for (const n of inside) n.opacity = clamp(1 - 2 * weights.idea) * clamp(open * 1.2) * clamp(1 - weights.larger * 0.3);
        for (const n of ideaNames) n.opacity = clamp(2 * weights.idea - 1);
      }
    };
  }
};
