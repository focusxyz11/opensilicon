/* The gate: a NAND, the one that stands on the stack. It is four of the switches on the ground the switch's place draws, under
   two gate strips: two n switches one after the other toward the ground rail, two p switches side by side toward the supply
   rail. This place adds what makes them a gate: the wiring, the charge on the output wire, and the idea:
     Real              the cell among its neighbours, its wiring on
     Cutaway           cut level through the middle sheets, seen from above; the neighbours rest
     Larger than life  the same with sizes bent, electrons filling and leaving the output wire
     Idea              two hills one after the other, two hills side by side, and the level between them, which is the bit
   IBM's cells are not published: the wiring is drawn, on the lowest wiring layer's tracks. */

import { V_TOP } from '../../engines/clock.js';
import { sizesAt, lidBox, BARED } from '../switch/layout.js';
import { lidHeight } from '../switch/index.js';
import { SIZE } from '../switch/size.js';
import { hillAt } from '../switch/electrons.js';
import { first, onLevel } from '../../kit/touch.js';
import { ACCENT, PAPER } from '../../kit/styles.js';
import { middle, within } from '../stack/parts.js';
import { part, word } from '../../words/index.js';
import { POSE } from '../fold/state.js';
import { createCharge, reads, NS, N1, MID, N2, OUT, PX, PS } from './charge.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const R = 1.5, KT = 2.5, LANE = 14;        // an electron as large as at the switch; a kT of height, lower here, to leave room for the hills; how deep each of the paper's two lanes is
const ROW = SIZE.rowPitch;                 // the p switches are one row in front of the n switches
/* along the current: the two strips, and what lies left, between and right of them */
const STRIPS = [0, SIZE.gatePitch], X_L = -SIZE.gatePitch / 2, X_M = SIZE.gatePitch / 2, X_R = SIZE.gatePitch * 1.5;
const ROWS_AT = X_R + 13;                  // where the names of its two rows stand
const track = k => BARED - SIZE.wirePitch * 0.25 + k * SIZE.wirePitch;   // the lowest wiring layer's tracks (places/chip keeps the same step)
const Z_GND = track(4), Z_B = track(6), Z_A = track(7), Z_OUT = Z_A, Z_SUP = track(9);   // the first input and the output share a track, end to end
const HIGH = 32, DROP = 14, FOOT = HIGH - DROP - 9;   // Idea: how high the ground side lies, how far under it the supply side, and the paper's foot
const H1 = -38, H2 = -13, H3 = 27;         // Idea: where the hills stand: two one after the other, then two side by side
const ON = [-LANE / 2, -LANE * 1.5];       // Idea: the middle of each lane, front and back: the first input's, the other's

export const view = {
  frames: {
    real: { get span() { return globalThis.innerWidth < globalThis.innerHeight ? 270 : 380; }, center: [X_M, 40, ROW / 2 + 12], tilt: 1.22, turn: 0.2 },   // from so high that each row of switches lies open between two wires
    cutaway: { span: 236, center: [X_M, 27, ROW * 0.66], tilt: 1.3, turn: 0 },
    larger: { span: 206, center: [X_M, 27, ROW * 0.66], tilt: 1.3, turn: 0 },
    idea: { span: 158, center: [0, 35, -10], tilt: 0.34, turn: 0.2 }
  }
};
/* what the page has to have room for (places/gate/hand.js fits it): the cut cell with its two rails, at Idea the paper with
   both its beams. Points, and the middle of them */
const cellAt = y => ({ center: [X_M, y, ROW * 0.6], points: [-84, 128].flatMap(x => [Z_GND - 9, Z_SUP + 6].map(z => [x, y, z])) });
export const HOLDS = {
  cell: cellAt(lidHeight(sizesAt(0), 1)), bent: cellAt(lidHeight(sizesAt(1), 1)),
  idea: { center: [0, 42, -LANE], points: [[-80, HIGH + 9, -2 * LANE], [-80, FOOT, 0], [80, HIGH - DROP + 6, -2 * LANE], [80, FOOT, 0], [H1, 70, ON[0]], [H2, 80, ON[1]], [H3, 73, ON[1]]] }
};
/* what of the ground belongs to the gate: a part at x along the current and z along the strips */
export const SWITCHES = STRIPS.flatMap(x => [0, ROW].map(z => [x, z]));   // the first of them is the one the way down leads to (places/switch)
const isOurs = (x, z) => x > X_L - 12 && x < X_R + 12 && z > -36 && z < ROW + 22;

/* a switch as large as its strip over its sheets, at true size */
export const crossing = ([x, z]) => { const s = sizesAt(0); return [x - s.reach, x + s.reach, 0, s.gateTop, z - s.side, z + s.side]; };

/* the cell's wiring at true size: boxes by material */
export function wiring() {
  const s = sizesAt(0), y0 = s.rise, y1 = s.rise + s.contact, y2 = y1 + s.wire, w = SIZE.wirePitch / 4 - 0.3, over = [y1 + 0.3, y2 - 0.3];
  return {
    contact: [
      [X_M - 7, X_M + 7, y0, y1, Z_OUT - w, ROW - SIZE.plug],          // the output: the p switches' shared end, up to the wire
      [X_R - 7, X_R + 7, y0, y1, SIZE.plug, Z_OUT - w + 6],            // and the last n switch's
      [X_L - 7, X_L + 7, y0, y1, Z_GND - w, -SIZE.plug],               // the first n switch out to the ground rail
      [X_L - 7, X_L + 7, y0, y1, ROW + SIZE.plug, Z_SUP + w],          // both p switches out to the supply rail
      [X_R - 7, X_R + 7, y0, y1, ROW + SIZE.plug, Z_SUP + w],
      [STRIPS[0] - 5, STRIPS[0] + 5, s.gateTop, y1, Z_A - 6, Z_A + 6], // each input's contact on its strip
      [STRIPS[1] - 5, STRIPS[1] + 5, s.gateTop, y1, Z_B - 6, Z_B + 6]
    ],
    copper: [
      [-2200, 2200, ...over, Z_GND - w, Z_GND + w],                    // the ground rail
      [-2200, 2200, ...over, Z_SUP - w, Z_SUP + w],                    // the supply rail
      [-96, STRIPS[0] + 6, ...over, Z_A - w, Z_A + w],                 // two inputs, from the left
      [-96, STRIPS[1] + 6, ...over, Z_B - w, Z_B + w],
      [X_M - 7, 150, ...over, Z_OUT - w, Z_OUT + w]                    // the output, to the right
    ]
  };
}

/* Idea: the height at x. left: the ground side; right: the supply side; between them the output wire, at `level` between
   the two, and before it the piece between the two n switches, at `middle`; hills of h1, h2 and h3 kT */
export function profileAt(x, { supply, level, middle = level, h1, h2, h3 }) {
  const low = HIGH - DROP * supply / V_TOP, out = mix(low, HIGH, level), mid = mix(low, HIGH, middle), bump = c => Math.exp(-(((x - c) / 7) ** 2));
  return HIGH + (mid - HIGH) * smooth(H1 - 5, H1 + 5, x) + (out - mid) * smooth(H2 - 5, H2 + 5, x) + (low - out) * smooth(H3 - 5, H3 + 5, x) + KT * (h1 * bump(H1) + h2 * bump(H2) + h3 * bump(H3));
}

/* an ink stroke [x0, x1, z0, z1], lying on a cut at y */
const flat = (b, y) => [b[0], b[1], y + 0.2, y + 0.6, b[2], b[3]];

export function createGate(stage, kit, marks) {
  const { THREE, scene } = stage;
  const group = new THREE.Group();
  scene.add(group);

  /* the wiring, which lifts off on the way down to the switch */
  const wires = new THREE.Group();
  group.add(wires);
  const parts = wiring(), looks = { contact: kit.copy('contact'), copper: kit.copy('copper') }, meshes = {};
  for (const name of Object.keys(parts)) { looks[name].transparent = true; meshes[name] = kit.mesh(wires, parts[name].length, looks[name], true); }
  /* the same wiring as ink, for where the cut has taken it away: lines, and a dot where one joins a part. [x0, x1, z0, z1] */
  const T = 0.8, ACROSS = (z, a, b) => [a, b, z - T, z + T], ALONG = (x, a, b) => [x - T, x + T, a, b], DOT = (x, z) => [x - 2.6, x + 2.6, z - 2.6, z + 2.6];
  const INKS = [
    ACROSS(Z_GND, -80, 124), ALONG(X_L, Z_GND, 0), DOT(X_L, 0)
  ];
  const FED = [ACROSS(Z_SUP, -80, 124), ALONG(X_L, ROW, Z_SUP), DOT(X_L, ROW), ALONG(X_R, ROW, Z_SUP), DOT(X_R, ROW)], OUTS = [ACROSS(Z_OUT, X_M, 124), ALONG(X_M, Z_OUT, ROW), DOT(X_M, ROW), ALONG(X_R, 0, Z_OUT), DOT(X_R, 0)];
  const INPUTS = [[ACROSS(Z_A, -80, STRIPS[0]), DOT(STRIPS[0], Z_A)], [ACROSS(Z_B, -80, STRIPS[1]), DOT(STRIPS[1], Z_B)]];
  const ink = marks.strokes(group, INKS.length), feed = marks.strokes(group, FED.length), wire = marks.strokes(group, OUTS.length), inputs = INPUTS.map(l => marks.strokes(group, l.length)), dark = new THREE.Color(), blue = new THREE.Color(ACCENT);
  dark.copy(ink.mesh.material.color);

  /* a sheet of the sky's own colour lies on the cut, open over the cell: what is no part of the gate is quiet under it. At true size
     another lies under the wires, open over the four switches alone */
  const FAR = 900, N = 128, over = (v, a, b) => Math.max(a - v, v - b, 0), sheetOver = ([x0, x1, z0, z1], soft, light = 1) => {
    const veil = new Uint8Array(N * N * 4), m = new THREE.Mesh(new THREE.PlaneGeometry(2 * FAR, 2 * FAR).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.DataTexture(veil, N, N), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const at = k => ((k + 0.5) / N - 0.5) * 2 * FAR; veil.set([255, 255, 255, 255 * smooth(0, soft, Math.hypot(over(X_M + at(i), x0, x1), over(ROW / 2 + at(j), z0, z1)))], (j * N + i) * 4); }
    const map = m.material.map; map.magFilter = map.minFilter = THREE.LinearFilter; map.flipY = false; map.needsUpdate = true;
    const uv = m.geometry.attributes.uv, p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / FAR / 2 + 0.5, p.getZ(i) / FAR / 2 + 0.5);
    m.position.set(X_M, 0, ROW / 2); m.renderOrder = -1; m.visible = false; group.add(m);
    return (show, y) => { m.material.opacity = show; m.visible = show > 0.01; m.position.y = y; if (m.visible && scene.background) m.material.color.copy(scene.background).multiplyScalar(light); };
  }, quiet = sheetOver([-92, 136, Z_GND - 9, Z_SUP + 9], 55), hush = sheetOver([X_L - 4, X_R + 4, -26, ROW + 26], 30, 0.62);
  /* and a frame round each of them, as round a door on the stack: the one that is gone into has the strong one */
  const doors = marks.strokes(group, 16); doors.mesh.material.color.set(PAPER); doors.mesh.material.depthTest = false; doors.mesh.renderOrder = 4;

  const sim = createCharge({});
  /* what the hand has taken away: one of two switches, or a piece of the way to a rail; and how far each has gone */
  const out = { n: false, p: false, ground: false, supply: false }, gone = { n: 0, p: 0, ground: 0, supply: 0 }, HOLE = { n: 0, p: ROW };
  const holes = kit.mesh(group, 2, kit.copy('silicon'), false), rim = marks.strokes(group, 8);
  const act = k => ({ do() { out[k] = !out[k]; }, says: () => word(`gate.does.${k === 'n' || k === 'p' ? 'one' : 'way'}${out[k] ? 'Back' : 'Out'}`) }), acts = Object.fromEntries(Object.keys(out).map(k => [k, act(k)]));
  let tipped = null, tilt = [0, 0], was = 0;   // at Idea the inputs are the hand's alone
  const tip = i => ({ do() { tipped[i] = 1 - tipped[i]; }, i });
  const dots = marks.electrons(group, sim.list.length);
  const xs = Array.from({ length: 129 }, (_, i) => -80 + i * 1.25), papers = [marks.profile(group, xs, LANE, 0), marks.profile(group, xs, LANE, -LANE, 4)];
  /* the inputs at Idea: a beam each, with a foot on one of the first two hills and a foot on its own of the last two */
  const beams = [0, 1].map(() => ({ bar: marks.block(group), feet: [marks.block(group), marks.block(group)] })), stems = marks.strokes(group, 4), LONG = [15, 25];

  [beams[1].bar, ...beams[1].feet].forEach(m => m.material.color.lerp(new THREE.Color('#ffffff'), 0.45));   // the one behind is paler: whose foot is whose
  let asked = [0, 0], lastLid = -1, level = 0, soft = 0, half = 0, hillsNow = [{}, {}];
  /* the hills input i presses on, [x, y] each; and the paper with its hills away */
  const feetOf = i => [[H1, H2][i], H3].map(x => [x, hillsNow[i].h1 === undefined ? HIGH : profileAt(x, hillsNow[i])]);
  const levelOf = x => profileAt(x, { supply: hillsNow[0].supply ?? V_TOP, level: soft, middle: half, h1: 0, h2: 0, h3: 0 });

  POSE.gate = { group, whole() { was = 0; tipped = null; for (const k of Object.keys(out)) out[k] = false; }, hills: () => hillsNow, pick: (...a) => pick(...a), spots: () => spots(3), telling: () => tipped && { on: soft < 0.2, text: word('lab.frame.input', { a: tipped[0], b: tipped[1], reads: said(reads(soft)) }) } };
  /* state: { level, style, on: the two inputs (each 0 to 1, eased), want: the two inputs now (0 or 1), push, supply, dt,
     camera, shown: 1 while the gate is the place in view, lift: how far its wiring has lifted on the way to the switch,
     height: the camera's, above what it looks at } */
  function update(state) {
    const { style } = state;
    level = state.level; asked = state.want;
    /* at Idea nothing moves until it is touched: as one came, or, straight from elsewhere, one input on and the other off, long settled */
    if (level <= 2.5) tipped = null;
    else if (!tipped) { tipped = was > 1.9 ? state.want.map(v => (v > 0.5 ? 1 : 0)) : [1, 0]; tilt = was > 1.9 ? [...state.on] : [1, 0]; if (was <= 1.9) for (let i = 0; i < 240; i++) { sim.step(1 / 60, tipped, 1); soft = sim.level(); half = sim.middle(); } }
    was = level;
    tilt = tilt.map((v, i) => v + ((tipped ?? tilt)[i] - v) * (1 - Math.exp(-state.dt / 0.14)));
    const on = tipped ? tilt : state.on, want = tipped ?? state.want;
    for (const k of Object.keys(out)) { if (level < 1.3 || level > 2.5 || !state.shown) out[k] = false; gone[k] += ((out[k] ? 1 : 0) - gone[k]) * (1 - Math.exp(-state.dt / 0.16)); }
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
    const drawn = smooth(0.75, 1, level) * (1 - smooth(0, 0.4, melt)), held = smooth(0.75, 1, level) * (1 - smooth(0.4, 0.75, melt)), show = smooth(1.35, 1.9, level);
    quiet(0.86 * drawn, cutY + 0.15);
    const bare = smooth(0.4, 0.05, level) * smooth(1500, 950, state.height / Math.max(1, 1.45 / (state.camera.aspect ?? 2)));   // as one comes near, whatever the window
    hush(0.8 * bare * (1 - smooth(0, 0.35, lift)), s.rise + s.contact + 0.2);
    SWITCHES.forEach(([x, z], i) => { const t = i ? 0.7 : 1.8, a = s.reach + 2, c = s.side + 2, y = [s.gateTop + 0.2, s.gateTop + 0.6]; [[x - a, x + a, z - c - t, z - c], [x - a, x + a, z + c, z + c + t], [x - a - t, x - a, z - c - t, z + c + t], [x + a, x + a + t, z - c - t, z + c + t]].forEach((b, j) => doors.put(i * 4 + j, [b[0], b[1], ...y, b[2], b[3]])); });
    doors.done(bare * (1 - smooth(0.35, 0.7, lift)));   // until the wires are off, and the one that is gone into stands clear by itself
    INKS.forEach((b, i) => ink.put(i, flat(i === 1 ? ALONG(X_L, Z_GND + 18 * gone.ground, 0) : b, cutY)));
    FED.forEach((b, i) => feed.put(i, flat(i === 1 || i === 3 ? ALONG(i === 1 ? X_L : X_R, ROW, Z_SUP - 16 * gone.supply) : b, cutY)));
    OUTS.forEach((b, i) => wire.put(i, flat(b, cutY)));
    ['n', 'p'].forEach((k, i) => {
      const g = gone[k] * show, hx = s.half + 1, hz = (s.side + 5) * g, x = STRIPS[1], z = HOLE[k], edge = [[x - hx, x + hx, z - hz, z - hz + 0.9], [x - hx, x + hx, z + hz - 0.9, z + hz], [x - hx, x - hx + 0.9, z - hz, z + hz], [x + hx - 0.9, x + hx, z - hz, z + hz]];
      kit.set(holes, i, g > 0.02 ? [x - hx, x + hx, cutY - 0.5, cutY + 0.12, z - hz, z + hz] : null);
      edge.forEach((b, j) => rim.put(i * 4 + j, g > 0.02 ? flat(b, cutY) : [0, 0.01, -9, -8.9, 0, 0.01]));
    });
    kit.sent(holes); holes.visible = show > 0.02 && gone.n + gone.p > 0.02;
    rim.done(holes.visible ? 0.7 : 0);
    ink.done(drawn * style.line * 1.6);
    /* at work a wire is blue while a voltage is on it: the supply always, the output once its electrons are gone */
    for (const [s, lit] of [[feed, show], [wire, show * (1 - soft)]]) { s.mesh.material.color.copy(dark).lerp(blue, lit); s.done(drawn * style.line * (1.6 + 0.4 * lit)); }
    /* an input is ink too. On the way to the idea both turn blue, until the beams they become are there */
    INPUTS.forEach((l, k) => { l.forEach((b, i) => inputs[k].put(i, flat(b, cutY))); const lit = Math.max(show * on[k], smooth(0, 0.3, melt)); inputs[k].mesh.material.color.copy(dark).lerp(blue, lit); inputs[k].done(held * Math.max(style.line * (1.6 + 0.4 * lit), 0.6 * smooth(0, 0.3, melt))); });

    /* the charge: the same electrons in the cut view and on the hills */
    dots.show(show > 0.01);
    if (show > 0.01) {
      sim.step(state.dt, want, state.push, out);
      soft += (sim.level() - soft) * Math.min(1, state.dt * 6);
      half += (sim.middle() - half) * Math.min(1, state.dt * 6);
      const k = smooth(0.1, 0.9, melt), b = sizesAt(1), reach = b.reach, side = b.side - 3, n = i => hillAt(on[i], state.push), p = i => hillAt(1 - on[i], state.push);
      hillsNow = [0, 1].map(i => ({ supply: state.supply, level: soft, middle: half, h1: n(0), h2: n(1), h3: p(i) }));
      const boxX = (mid, u) => mid + (u - 0.5) * (SIZE.gatePitch - 2 * reach - 4), laneZ = l => (l - 1) * 12, across = (c, way, t) => c + way * mix(-reach, reach, t);
      dots.facing(state.camera);
      sim.list.forEach((q, i) => {
        let x = 0, z = 0, xI = 0, size = 1, zI = mix(-3.5, -2 * LANE + 4, q.v);
        const c = STRIPS[q.by];
        if (q.state === NS) { x = boxX(X_L, q.u); z = (q.v - 0.5) * 2 * side; xI = mix(-74, -48, q.u); size = q.phase; }
        else if (q.state === N1) { x = across(STRIPS[0], 1, q.phase); z = laneZ(q.lane); xI = mix(-48, -29, q.phase); }
        else if (q.state === MID) { x = boxX(X_M, q.u); z = (q.v - 0.5) * 2 * side; xI = mix(-29, -22, q.u); }
        else if (q.state === N2) { x = across(STRIPS[1], 1, q.phase); z = laneZ(q.lane); xI = mix(-22, -3, q.phase); }
        else if (q.state === OUT) {
          /* along the wire that joins the two ends: up from the one, across, and down to the other */
          const at = [[boxX(X_R, q.u), (q.v - 0.5) * 2 * side], [boxX(X_M, q.u), ROW + (q.v - 0.5) * 2 * side]], h = q.hop;
          const way = q.side ? [at[0], [X_R, 20], [X_R, Z_OUT], [X_M, Z_OUT], at[1]] : [at[1], [X_M, Z_OUT], [X_R, Z_OUT], [X_R, 20], at[0]], g = Math.min(3.999, h * 4), j = Math.floor(g);
          [x, z] = h < 1 ? way[j].map((v, m) => mix(v, way[j + 1][m], g - j)) : at[q.side];
          xI = mix(-3, 17, q.side ? 0.5 + q.u / 2 : q.u / 2);
        } else if (q.state === PX) { x = across(c, q.by ? 1 : -1, q.phase); z = ROW + laneZ(q.lane); xI = mix(17, 37, q.phase); zI = ON[q.by]; }
        else if (q.state === PS) { x = mix(across(c, q.by ? 1 : -1, 1), q.by ? X_R : X_L, q.phase); z = ROW + laneZ(q.lane) * (1 - q.phase); xI = mix(37, 72, q.phase); zI = ON[q.by]; size = 1 - q.phase ** 3; }
        else size = 0;
        const yI = profileAt(xI, hillsNow[zI > -LANE ? 0 : 1]) + R + 0.5 + (q.state === NS || q.state === OUT || q.state === MID ? q.e * KT * 0.4 : 0);
        dots.put(i, mix(x, xI, k), mix(cutY + R + 0.3, yI, k), mix(z, zI, k), R * size * show);
      });
      dots.done(smooth(0.2, 0.9, melt), style.glow * (1 - 0.5 * k));

      /* the idea: the paper in two lanes, and each input as a beam that presses one hill down as it lets the other up */
      const grow = smooth(0.35, 0.8, melt), sheet = smooth(0.45, 0.95, melt);
      papers.forEach((q, i) => q.set(x => profileAt(x, hillsNow[i]), FOOT, sheet));
      beams.forEach(({ bar, feet }, i) => {
        bar.visible = grow > 0.01;
        const at = feetOf(i), z = ON[i], tops = at.map(([, y]) => y + 5 + LONG[i]);
        feet.forEach((f, j) => { f.visible = bar.visible; f.position.set(at[j][0], at[j][1] + 2.9, z); f.scale.set(9, 5, 9); f.material.opacity = grow; });
        bar.position.set((at[0][0] + H3) / 2, (tops[0] + tops[1]) / 2, z);
        bar.rotation.z = Math.atan2(tops[1] - tops[0], H3 - at[0][0]);
        bar.scale.set(Math.hypot(H3 - at[0][0], tops[1] - tops[0]) + 6, 2.2, 5);
        bar.material.opacity = grow;
        at.forEach(([x, y], j) => stems.put(i * 2 + j, [x - 0.45, x + 0.45, y + 5, tops[j], z - 0.45, z + 0.45]));
      });
      stems.done(grow);
    } else { papers.forEach(q => q.set(() => 0, 0, 0)); beams.forEach(({ bar, feet }) => [bar, ...feet].forEach(m => { m.visible = false; })); stems.done(0); }
  }

  const said = r => (r === 'neither' ? word('lab.numbers.neither') : r);
  /* once something is taken away its name says what the output makes of that, and a click on it puts it back */
  const cutOf = k => (out[k] ? { text: word(`gate.labels.${k === 'n' || k === 'p' ? 'oneOut' : 'wayOut'}`, { bit: said(reads(soft)) }), at: [k === 'n' || k === 'p' ? ROWS_AT : -60, lidHeight(sizesAt(1), 1), { n: 0, p: ROW, ground: Z_GND, supply: Z_SUP }[k]], on: true, is: 'does', do: acts[k].do } : {});
  function labels(w) {
    const t = sizesAt(0), up = t.rise + t.contact + t.wire, cut = lidHeight(t, 1), bent = lidHeight(sizesAt(1), 1), plain = { supply: V_TOP, level: soft, middle: half, h1: 0, h2: 0, h3: 0 };
    const name = (id, fill) => ({ id, text: word(`gate.labels.${id}`, fill) }), foot = (i, j) => feetOf(i)[j][1] + 5, tips = i => ({ is: 'does', do: () => tipped && tip(i).do() });
    return [
      { ...name('inputs'), at: [-66, up, (Z_A + Z_B) / 2], w: w.real },
      { ...name('out'), at: [120, up, Z_OUT], w: w.real },
      { ...name('groundRail'), at: [118, up, Z_GND], w: w.real },
      { ...name('switch'), at: [0, t.gateTop, -t.side - 3], w: w.real },
      { ...name('supplyRail'), at: [128, up, Z_SUP], w: w.real, down: true },
      { ...name('inputs'), at: [-66, cut, (Z_A + Z_B) / 2], w: w.cutaway, on: true },
      { ...name('out'), at: [104, cut, Z_OUT], w: w.cutaway, on: true },
      { ...name('ground'), at: [-60, cut, Z_GND], w: w.cutaway, on: true },
      { ...name('supply'), at: [-60, cut, Z_SUP], w: w.cutaway, on: true },
      { ...name('n'), at: [ROWS_AT, cut, 0], w: w.cutaway, on: true, beside: true },
      { ...name('p'), at: [ROWS_AT, cut, ROW], w: w.cutaway, on: true, beside: true },
      { ...name('ground'), at: [-60, bent, Z_GND], w: w.larger, on: true, ...cutOf('ground') },
      { ...name('supply'), at: [-60, bent, Z_SUP], w: w.larger, on: true, ...cutOf('supply') },
      { ...name('inputs'), at: [-62, bent, (Z_A + Z_B) / 2], w: w.larger, on: true },
      { ...name('out'), at: [100, bent, Z_OUT], w: w.larger, on: true },
      { ...name('n'), at: [ROWS_AT, bent, 0], w: w.larger, on: true, beside: true, ...cutOf('n') },
      { ...name('p'), at: [ROWS_AT, bent, ROW], w: w.larger, on: true, beside: true, ...cutOf('p') },
      { ...name('ground0'), at: [-58, profileAt(-58, plain) - 6.5, 0], w: w.idea, on: true },
      { ...name('wireReads'), at: [7, profileAt(7, plain) - 6.5, 0], w: w.idea, on: true },
      { ...name('supply1'), at: [57, profileAt(57, plain) - 5, 0], w: w.idea, on: true },
      /* each beam has its name at its free end: the first one's over it, the second one's beside it, where it takes none of the height */
      { ...name('one'), at: [H1, foot(0, 0) + LONG[0] - 1, ON[0]], w: w.idea, ...tips(0) },
      { ...name('other'), at: [H3 + 3, foot(1, 1) + LONG[1], ON[1]], w: w.idea, on: true, beside: true, ...tips(1) }
    ];
  }
  function bars(w) {
    const t = sizesAt(0);
    return [{ from: [-SIZE.gatePitch * 3, t.gateTop, ROW + 44], to: [-SIZE.gatePitch * 3, t.gateTop, -36], text: word('gate.labels.cell', { size: 2 * ROW }), w: w.real }];
  }
  /* what the output wire reads now, and how full it is */
  const output = () => ({ reads: reads(soft), full: soft });

  /* the boxes of one beam: its two feet and stems, and the bar */
  const beamOf = i => {
    const [a, b] = feetOf(i), z = ON[i], rise = LONG[i] + 5, long = b[0] - a[0], y = t => mix(a[1], b[1], t) + rise;   // the bar leans: in short pieces
    return [...[a, b].flatMap(([x, h]) => [[x - 4.5, x + 4.5, h + 0.4, h + 5.4, z - 4.5, z + 4.5], [x - 0.45, x + 0.45, h + 5, h + rise, z - 0.45, z + 0.45]]),
      ...[0, 1, 2, 3, 4, 5].map(k => { const t = k / 6, u = (k + 1) / 6; return [a[0] + long * t - (k ? 0 : 3), a[0] + long * u + (k < 5 ? 0 : 3), Math.min(y(t), y(u)) - 1.1, Math.max(y(t), y(u)) + 1.1, z - 2.5, z + 2.5]; })];
  };

  /* what lies under the pointer */
  function pick(o, d, v) {
    /* a click flips where things move; elsewhere it is looked at closely */
    const flip = i => (level > 1.5 ? { flip: i } : null), said = id => { const p = part('gate', id, v); return level > 1.5 ? { ...p, line: `${p.line} ${word('gate.does.flip')}` } : p; };
    if (level < 0.5) {
      const hit = first(o, d, parts.copper);
      const b = parts.copper[hit?.i], at = k => o[k] + d[k] * hit.t, high = (y, z) => stage.project?.(at(0), y, z)?.[1] ?? 0;   // its words stand over all of it
      const below = first(o, d, SWITCHES.map(crossing));
      if (below && !(hit && hit.t < below.t)) return { ...part('gate', 'switch', v), boxes: [crossing(SWITCHES[below.i])], proud: 0.8, act: { go: 'switch/real' } };
      if (hit) return { ...part('gate', ['groundRail', 'supplyRail', 'input', 'input', 'output'][hit.i], v), lift: Math.max(0, high(at(1), at(2)) - high(b[3], b[4])), boxes: hit.i === 1 ? [] : [parts.copper[hit.i]], proud: 0.8, act: hit.i === 2 || hit.i === 3 ? flip(hit.i - 2) : null };
      return null;
    }
    if (level > 2.5) {   // the beam itself, or else what lies about it
      const beam = first(o, d, [0, 1].flatMap(beamOf)), hit = beam ? { i: beam.i < 10 ? 0 : 1 } : first(o, d, [[H1 - 6, H2 - 7, 12, 60, -2 * LANE, 1], [H2 - 7, 8, 12, 74, -2 * LANE, 1], [8, H3 + 12, 12, 78, -LANE, 1], [8, H3 + 12, 12, 78, -2 * LANE, -LANE]]);
      return hit ? { ...part('gate', 'beam', v), boxes: [], act: tip(hit.i % 2) } : null;
    }
    const s = sizesAt(level > 1.5 ? 1 : 0), y = lidHeight(s, 1), p = onLevel(o, d, y);
    if (!p || p[0] < -90 || p[0] > 130) return null;
    const mark = (x0, x1, z0, z1) => [[x0, x1, y + 0.1, y + 0.7, z0, z1]], [x, , z] = p, near = x < X_M ? 0 : 1;
    const strip = STRIPS.findIndex((c, i) => (Math.abs(x - c) < SIZE.gateLength * 0.8 && z > -30 && z < ROW + 30) || (x < c && Math.abs(z - [Z_A, Z_B][i]) < 6));
    if (strip >= 0) return { ...said('input'), boxes: level > 1.5 ? [] : mark(STRIPS[strip] - s.half, STRIPS[strip] + s.half, -s.side, ROW + s.side), act: flip(strip) };   // at work blue is on
    for (const [k, id, at] of [['ground', 'groundRail', Z_GND], ['supply', 'supplyRail', Z_SUP]]) if (Math.abs(z - at) < 8) return { ...part('gate', id, v), boxes: [], act: level > 1.5 ? acts[k] : null };
    if (Math.abs(z - Z_OUT) < 7 && x > X_M) return { ...part('gate', 'output', v), boxes: [] };
    if (x < X_L - 14 || x > X_R + 14) return null;
    if (Math.abs(z) < s.side + 6) return { ...said('n'), boxes: mark(X_L - 11, X_R + 11, -s.side, s.side), act: flip(near) };
    if (Math.abs(z - ROW) < s.side + 6) return { ...said('p'), boxes: mark(X_L - 11, X_R + 11, ROW - s.side, ROW + s.side), act: flip(near) };
    return null;
  }

  /* what rests on the ground while the gate is looked at (places/switch): all but its own parts, and where time shows, a
     strip that is off */
  const rests = on => { const dim = on.map(v => (level > 1 ? Math.round(12 * smooth(1.3, 1.9, level) * (1 - v)) / 12 * 0.72 : 0)); return { key: `gate${dim}`, of: (name, x, z) => (!isOurs(x, z) ? 1 : name === 'gate' ? dim[Math.abs(x) < 6 ? 0 : 1] : 0) }; };

  /* where its things lie (kit/things.js); flip: the input the output hangs on just now */
  function spots(at = level) {
    const box = (id, name, boxes, act) => ({ id, name, boxes, at: middle(boxes), act }), round = (id, name, x) => ({ id, name, at: [x, levelOf(x), -LANE], r: 14 });
    const flip = { get flip() { return asked[1] ? 0 : 1; } }, w = parts, rail = b => within(b, [X_M - 160, X_M + 160, -1e3, 1e3, -1e3, 1e3]);
    if (at > 2.5) {
      const own = box('beam', ['one', 'other'], [0, 1].flatMap(beamOf));   // with the hills, where a tip is seen
      return [{ ...own, boxes: [...own.boxes, [-80, 80, FOOT, HIGH + 18, -2 * LANE, 1]], entire: true, act: { ...tip(0), says: () => word('gate.does.tip') } }, round('output', 'wireReads', 7), round('groundRail', 'ground0', -61), round('supplyRail', 'supply1', 56)];
    }
    if (at < 0.5) return [
      box('input', 'inputs', [w.copper[2], w.copper[3], w.contact[5], w.contact[6]]), box('output', 'out', [w.copper[4], w.contact[0], w.contact[1]]),
      box('groundRail', 'groundRail', [rail(w.copper[0]), w.contact[2]]), box('supplyRail', 'supplyRail', [rail(w.copper[1]), w.contact[3], w.contact[4]]),
      { ...box('switch', 'switch', SWITCHES.map(crossing), { go: 'switch/real' }), at: [0, sizesAt(0).gateTop, 0] }
    ];
    /* cut: the parts up to the cut, and the ink of the wires over it */
    const s = sizesAt(at > 1.5 ? 1 : 0), y = lidHeight(s, 1), inked = l => l.map(b => flat(b, y)), end = SIZE.gatePitch / 2 - s.reach, row = z => [X_L - 11, X_R + 11, 0, y, z - s.side, z + s.side];
    const input = box('input', 'inputs', [...STRIPS.map(c => [c - s.half, c + s.half, 0, y, -36, ROW + 22]), ...inked(INPUTS.flat())], flip);
    if (at > 1.5) input.boxes.push(...[0, ROW].map(z => [...row(z).slice(0, 3), y + 5, ...row(z).slice(4)]), ...inked(OUTS));   // and what a flip sets going
    return [
      input, box('output', 'out', [[X_M - end, X_M + end, 0, y, ROW - s.side, ROW + s.side], [X_R - end, X_R + end, 0, y, -s.side, s.side], ...inked(OUTS)]),
      box('n', 'n', [row(0)], at > 1.5 ? acts.n : flip), box('p', 'p', [row(ROW)], at > 1.5 ? acts.p : flip),
      box('groundRail', 'ground', inked(INKS), at > 1.5 ? acts.ground : undefined), box('supplyRail', 'supply', inked(FED), at > 1.5 ? acts.supply : undefined)
    ];
  }

  return { group, update, labels, bars, output, pick, spots, rests };
}
