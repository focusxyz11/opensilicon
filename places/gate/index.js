/* The gate: the smallest one, a NOT. It is two of the switches on the ground the switch's place draws, an n switch
   and a p switch under one gate strip, joined by a little wiring: one input, one output wire, a ground rail and a
   supply rail. This place adds only what makes them a gate: that wiring, the charge on the output wire, and the
   idea. The levels look as they do everywhere (kit/styles.js, kit/marks.js):
     Real              the cell among its neighbours, its wiring on
     Cutaway           cut level through the middle sheets and seen from above, plain colours
     Larger than life  the same view with sizes bent, electrons filling and leaving the output wire
     Idea              two hills that one input moves opposite ways, and the level between them, which is the bit
   IBM's cell layouts are not published: the cell's wiring is drawn, on the lowest wiring layer's tracks. */

import { sizesAt, lidBox, BARED } from '../switch/layout.js';
import { lidHeight } from '../switch/index.js';
import { SIZE } from '../switch/size.js';
import { HILL_OFF, HILL_ON } from '../switch/electrons.js';
import { first, onLevel } from '../../kit/touch.js';
import { say } from '../../words/parts.js';
import { createCharge, reads, NS, NX, OUT, PX, PS, AWAY } from './charge.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const R = 1.5, KT = 2.5, SLAB = 20;        // an electron's drawn size and the paper's depth as at the switch; a kT of height is drawn lower here, to leave room for two hills
const ROW = SIZE.rowPitch;                 // the p switch is one row in front of the n switch
const X_S = -SIZE.gatePitch / 2, X_D = SIZE.gatePitch / 2;   // the middles of the sources and of the drains
const track = k => BARED - SIZE.wirePitch * 0.25 + k * SIZE.wirePitch;   // the lowest wiring layer's tracks (places/chip keeps the same step)
const Z_GND = track(4), Z_IN = track(6), Z_OUT = track(7), Z_SUP = track(9);
const HIGH = 32, DROP = 14;                // Idea: the ground side's height, and how far below it the supply side lies at the highest supply
const A = -20, B = 20;                     // Idea: where the two hills stand

export const view = {
  frames: {
    real: { span: 430, center: [0, 40, ROW / 2], tilt: 0.7, turn: 0.34 },
    cutaway: { span: 260, center: [0, 27, ROW * 0.7], tilt: 1.3, turn: 0 },
    larger: { span: 190, center: [0, 27, ROW * 0.7], tilt: 1.3, turn: 0 },
    idea: { span: 150, center: [0, 24, -6], tilt: 0.27, turn: 0.2 }
  }
};

/* the cell's wiring at true size: boxes by material */
export function wiring() {
  const s = sizesAt(0), y0 = s.rise, y1 = s.rise + s.contact, y2 = y1 + s.wire, w = SIZE.wirePitch / 4 - 0.3;
  return {
    contact: [
      [X_D - 7, X_D + 7, y0, y1, 12, ROW - 12],              // the output: the two drains joined
      [X_S - 7, X_S + 7, y0, y1, Z_GND - w, -12],            // the n source out to the ground rail
      [X_S - 7, X_S + 7, y0, y1, ROW + 12, Z_SUP + w],       // the p source out to the supply rail
      [-5, 5, s.gateTop, y1, Z_IN - 6, Z_IN + 6]             // the input's contact on the gate
    ],
    copper: [
      [-2200, 2200, y1 + 0.3, y2 - 0.3, Z_GND - w, Z_GND + w],   // the ground rail
      [-2200, 2200, y1 + 0.3, y2 - 0.3, Z_SUP - w, Z_SUP + w],   // the supply rail
      [-70, 6, y1 + 0.3, y2 - 0.3, Z_IN - w, Z_IN + w],          // the input, from the left
      [X_D - 7, 92, y1 + 0.3, y2 - 0.3, Z_OUT - w, Z_OUT + w]    // the output, to the right
    ]
  };
}

/* Idea: the height at x. left: the ground side; right: the supply side; middle: the output wire, at `level` between
   them; hills of hA and hB kT */
export function profileAt(x, { supply, level, hA, hB }) {
  const low = HIGH - DROP * supply / 1.8, mid = mix(low, HIGH, level), bump = c => Math.exp(-(((x - c) / 8) ** 2));
  return HIGH + (mid - HIGH) * smooth(A - 5, A + 5, x) + (low - mid) * smooth(B - 5, B + 5, x) + KT * (hA * bump(A) + hB * bump(B));
}

export function createGate(stage, kit, marks) {
  const { THREE, scene } = stage;
  const group = new THREE.Group();
  scene.add(group);

  /* the wiring, which lifts off on the way down to the switch like the layers above it */
  const wires = new THREE.Group();
  group.add(wires);
  const parts = wiring(), looks = { contact: kit.copy('contact'), copper: kit.copy('copper') }, meshes = {};
  for (const name of Object.keys(parts)) { looks[name].transparent = true; meshes[name] = kit.mesh(wires, parts[name].length, looks[name], true); }
  /* the same wiring as ink, for where the cut has taken it away */
  const INKS = [
    [X_D - 0.8, X_D + 0.8, 0, 20, ROW - 20],                                    // the two drains joined (z from, z to)
    [X_S - 0.8, X_S + 0.8, Z_GND, -20], [-70, 70, Z_GND - 0.8, Z_GND + 0.8],    // to the ground rail, and the rail
    [X_S - 0.8, X_S + 0.8, ROW + 20, Z_SUP], [-70, 70, Z_SUP - 0.8, Z_SUP + 0.8],
    [-70, 0, Z_IN - 0.8, Z_IN + 0.8], [X_D, 92, Z_OUT - 0.8, Z_OUT + 0.8]
  ].map(b => (b.length === 5 ? [b[0], b[1], b[3], b[4]] : b));
  const ink = marks.strokes(group, INKS.length);

  const sim = createCharge({});
  const dots = marks.electrons(group, sim.list.length);
  const paper = marks.profile(group, Array.from({ length: 121 }, (_, i) => -75 + i * 1.25), SLAB);
  const beam = marks.block(group), post = marks.strokes(group, 1);

  let lastLid = -1, level = 0, soft = 0;

  /* state: { level, style, on: the input (0 to 1, eased), want: the input now (0 or 1), push, supply, dt, camera,
     shown: 1 while the gate is the place in view, lift: how far its wiring has lifted on the way to the switch,
     height: the camera's, above what it looks at } */
  function update(state) {
    const { style } = state;
    level = state.level;
    const top = smooth(0.4, 0.95, level), bend = smooth(1.05, 1.95, level), melt = Math.max(0, level - 2);
    const s = sizesAt(bend), lidAt = lidHeight(s, top), cutY = lidHeight(s, 1);
    group.visible = state.shown > 0;
    if (!group.visible) return;

    /* the wiring: cut with everything else, and lifted off toward the switch */
    if (top !== lastLid) {
      lastLid = top;
      for (const name of Object.keys(parts)) { parts[name].forEach((b, i) => kit.set(meshes[name], i, top > 0 ? lidBox(b, lidAt) : b)); kit.sent(meshes[name]); }
    }
    const lift = state.lift, fade = 1 - smooth(0.3, 0.8, lift);
    wires.visible = fade > 0 && top < 1;
    wires.position.y = smooth(0, 1, lift) * state.height * 0.42;
    for (const name of Object.keys(looks)) { looks[name].opacity = fade; meshes[name].userData.shade.value = 1 - smooth(0.04, 0.5, lift); }
    const drawn = smooth(0.75, 1, level) * (1 - smooth(0, 0.4, melt));
    INKS.forEach((b, i) => ink.put(i, [b[0], b[1], cutY + 0.2, cutY + 0.6, b[2], b[3]]));
    ink.done(drawn * style.line * 1.6);

    /* the charge: the same electrons in the cut view and on the hills */
    const show = smooth(1.35, 1.9, level);
    dots.show(show > 0.01);
    if (show > 0.01) {
      sim.step(state.dt, state.want, state.push);
      soft += (sim.level() - soft) * Math.min(1, state.dt * 6);
      const k = smooth(0.1, 0.9, melt), b = sizesAt(1), reach = b.reach, side = b.side - 3;
      const hills = { supply: state.supply, level: soft, hA: mix(HILL_OFF, HILL_ON, state.on * state.push), hB: mix(HILL_OFF, HILL_ON, (1 - state.on) * state.push) };
      const on = x => profileAt(x, hills) + R + 0.5;
      const boxX = (mid, u) => mid + (u - 0.5) * (SIZE.gatePitch - 2 * reach - 4), laneZ = l => (l - 1) * 12;
      dots.facing(state.camera);
      sim.list.forEach((p, i) => {
        let x = 0, z = 0, xI = 0, size = 1;
        if (p.state === NS) { x = boxX(X_S, p.u); z = (p.v - 0.5) * 2 * side; xI = mix(-66, -32, p.u); size = p.phase; }
        else if (p.state === NX) { x = mix(-reach, reach, p.phase); z = laneZ(p.lane); xI = mix(-32, -9, p.phase); }
        else if (p.state === OUT) {
          const zs = [(p.v - 0.5) * 2 * side, ROW + (p.v - 0.5) * 2 * side], h = smooth(0, 1, p.hop);
          x = mix(boxX(X_D, p.u), X_D, p.hop < 1 ? Math.sin(Math.PI * h) : 0);   // along the wire that joins the two drains
          z = p.hop < 1 ? mix(zs[1 - p.side], zs[p.side], h) : zs[p.side];
          xI = mix(-8, 8, p.side ? 0.5 + p.u / 2 : p.u / 2);
        } else if (p.state === PX) { x = mix(reach, -reach, p.phase); z = ROW + laneZ(p.lane); xI = mix(9, 32, p.phase); }
        else if (p.state === PS) { x = mix(-reach - 2, X_S, p.phase); z = ROW + laneZ(p.lane) * (1 - p.phase); xI = mix(32, 66, p.phase); size = 1 - p.phase ** 3; }
        else size = 0;
        const yI = on(xI) + (p.state === NS || p.state === OUT ? p.e * KT * 0.45 : 0);
        dots.put(i, mix(x, xI, k), mix(cutY + R + 0.3, yI, k), mix(z, -3.2, k), R * size * show);
      });
      dots.done(smooth(0.2, 0.9, melt), style.glow * (1 - 0.5 * k));

      /* the idea: the paper, and the input as one beam that presses one hill down as it lets the other up */
      const grow = smooth(0.45, 0.95, melt);
      paper.set(x => profileAt(x, hills), HIGH - DROP - 12, grow);
      beam.visible = grow > 0.01;
      if (beam.visible) {
        const ya = profileAt(A, hills) + 2.2, yb = profileAt(B, hills) + 2.2;
        beam.position.set(0, (ya + yb) / 2, -SLAB + 6);
        beam.rotation.z = Math.atan2(yb - ya, B - A);
        beam.scale.set(Math.hypot(B - A, yb - ya) + 10, 2.4, 10);
        beam.material.opacity = grow;
        /* it rocks on a post that stands on the output's own level */
        post.put(0, [-0.5, 0.5, profileAt(0, hills), (ya + yb) / 2 - 1.2, -SLAB + 5.5, -SLAB + 6.5]);
      }
      post.done(grow);
    } else { paper.set(() => 0, 0, 0); beam.visible = false; post.done(0); }
  }

  function labels(w) {
    const t = sizesAt(0), up = t.rise + t.contact + t.wire, cut = lidHeight(t, 1);
    const hills = { supply: 1.8, level: soft, hA: 0, hB: 0 };
    return [
      { text: 'input', at: [-56, up, Z_IN], w: w.real },
      { text: 'output', at: [78, up, Z_OUT], w: w.real },
      { text: 'ground rail', at: [-110, up, Z_GND], w: w.real },
      { text: 'supply rail', at: [110, up, Z_SUP], w: w.real, down: true },
      { text: 'one gate strip', at: [0, cut, ROW / 2], w: w.cutaway, on: true },
      { text: 'n switch', at: [-56, cut, 0], w: w.cutaway, on: true },
      { text: 'p switch', at: [-56, cut, ROW], w: w.cutaway, on: true },
      { text: 'silicon', at: [X_D, cut, 0], w: w.cutaway, on: true, tiny: true },
      { text: 'silicon-germanium', at: [X_D + 44, cut, ROW], w: w.cutaway, on: true, tiny: true },
      { text: 'ground', at: [52, cut, Z_GND], w: w.larger },
      { text: 'supply', at: [52, cut, Z_SUP], w: w.larger, down: true },
      { text: 'input', at: [-52, cut, Z_IN], w: w.larger, on: true },
      { text: 'output wire', at: [64, cut, Z_OUT], w: w.larger, on: true },
      { text: 'ground: reads 0', at: [-52, profileAt(-52, hills) + 9, -3], w: w.idea },
      { text: `output wire: reads ${reads(soft)}`, at: [0, profileAt(0, hills) - 7, 0], w: w.idea, down: true },
      { text: 'supply: reads 1', at: [52, profileAt(52, hills) + 9, -3], w: w.idea },
      { text: 'input', at: [0, profileAt(0, hills) + KT * HILL_OFF + 8, -14], w: w.idea }
    ];
  }
  function bars(w) {
    const t = sizesAt(0);
    return [{ from: [-SIZE.gatePitch, t.gateTop, ROW + 44], to: [-SIZE.gatePitch, t.gateTop, -36], text: `${2 * ROW} nm, the cell`, w: w.real }];
  }
  /* what the output wire reads now, and how full it is */
  const output = () => ({ reads: reads(soft), full: soft });

  /* what lies under the pointer; every part of it that does something flips the input */
  function pick(o, d, v) {
    const flip = { flip: true };
    if (level < 0.5) {
      const hit = first(o, d, parts.copper);
      if (hit) return { ...say(['groundRail', 'supplyRail', 'input', 'output'][hit.i], v), boxes: hit.i === 1 ? [] : [parts.copper[hit.i]], proud: 0.8, act: hit.i === 2 ? flip : null };
      return null;
    }
    if (level > 2.5) return first(o, d, [[A - 24, B + 24, 12, 74, -SLAB, 2]]) ? { ...say('beam', v), boxes: [], act: flip } : null;
    const s = sizesAt(level > 1.5 ? 1 : 0), y = lidHeight(s, 1), p = onLevel(o, d, y);
    if (!p || Math.abs(p[0]) > SIZE.gatePitch * 1.4) return null;
    const mark = (x0, x1, z0, z1) => [[x0, x1, y + 0.1, y + 0.7, z0, z1]], [x, , z] = p;
    if (Math.abs(x) < SIZE.gateLength * 0.7 && z > -30 && z < ROW + 30) return { ...say('input', v), boxes: mark(-s.half, s.half, -s.side, ROW + s.side), act: flip };
    if (Math.abs(z) < s.side + 6) return { ...say('n', v), boxes: mark(-SIZE.gatePitch, SIZE.gatePitch, -s.side, s.side), act: flip };
    if (Math.abs(z - ROW) < s.side + 6) return { ...say('p', v), boxes: mark(-SIZE.gatePitch, SIZE.gatePitch, ROW - s.side, ROW + s.side), act: flip };
    if (Math.abs(z - Z_OUT) < 7 && x > 0) return { ...say('output', v), boxes: [] };
    return null;
  }

  return { group, update, labels, bars, output, pick };
}

export const marks = {
  real: "True size and materials: two switches under one gate strip, wired as the smallest gate, a NOT. The cell's wiring is drawn: IBM's cell layouts are not published.",
  cutaway: 'True size, cut level through the middle sheets and seen from above. One plain colour for each material. Wiring above the cut is drawn as ink lines.',
  larger: 'Bent to be seen: the oxide 2.7× thick. A few dozen electrons stand for the real number, slowed about a trillion times. In the p switch charge moves as gaps between electrons; drawn here as the electrons\' own net motion.',
  idea: 'No size here. Height is energy. One input lowers one hill as it lets the other up, so the middle ends level with one side or the other: that level is the bit.'
};
