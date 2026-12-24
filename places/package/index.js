/* The package round the chip, as it is: one chip, memory in stacks beside it, and so close that there is hardly anything
   between them. The road runs underneath, in the silicon both of them stand on. It is one thing at both levels. At Real it
   lies whole on the table; a stack can be taken off, and silicon lets the road shine through when it is asked for. At
   Cutaway its front half is gone, and the view has gone to the seam, where all of it is in sight at true size: thin chips
   of memory on each other with wires straight through them, the road, the bumps, the board. On the way down the chip is
   taken out, turned face up, and lies where the chip's own place has it (places/chip). Sizes: size.js. */

import { CHIP, NEAR, SMALL, LARGE, FLOOR, UNDER, BOARD, FOOT, STACK, TOP, FLOORS, PLACES, ROAD_LONG, SEAM } from './size.js';
import { DIE, VIEW } from '../chip/size.js';
import { focusAt, poseAt } from '../chip/index.js';
import { BLOCKS, hash } from '../chip/blocks.js';
import { MATTER } from '../../kit/styles.js';
import { first } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';
import { mix, smooth } from '../stack/parts.js';
import { runEngine } from '../../engines/contract.js';
import pack, { SIDE } from '../../engines/pack.js';
import { PLACES as ATLAS } from '../../lab/atlas.js';

const UM = 1e3, MM = 1e6, LAST = ATLAS.find(p => p.id === 'chip').zoom, HERE = ATLAS.find(p => p.id === 'package').zoom;
const UP = 8 * MM, APART = 0.17 * MM;       // drawn: how far a stack is lifted off, and how far a stack is pulled apart at the cut
const AROUND = 3.6 * MM;                   // drawn: how far to either side of the seam what is fine is drawn
const LANES = 8;                           // drawn: the lanes a road is shown in
const LINE = 4.4 * UM, STEP = 10 * UM;     // drawn: how thick a wire looks in the cut, four times the real one, and how far the layers lie apart

/* how it is looked at, whole and at the seam */
export const FRAMES = { real: { span: 69 * MM, center: [0, -1.2 * MM, 4 * MM], tilt: 0.62, turn: 0.38 }, cutaway: { span: 2.05 * MM, center: [SEAM + 0.03 * MM, -0.56 * MM, 0], tilt: 0.17, turn: 0.15 } };

/* the way from the package to its chip, 0 to 1, in turns: what stands round the chip sinks away while the chip is turned over
   in the air, and its neighbours on the next table come in round it */
export const wayAt = zoom => {
  const t = Math.max(0, Math.min(1, (zoom - HERE) / (LAST - HERE)));
  return { t, sinks: smooth(0.1, 0.62, t), turns: smooth(0.16, 0.74, t), alone: 1 - smooth(0.76, 0.97, t), looks: smooth(0, 1, t) };
};

export function createPackage(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group(), rest = new THREE.Group(), turner = new THREE.Group();
  scene.add(group);
  group.add(rest, turner);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.scale.setScalar(1600 * MM);
  floor.receiveShadow = true;
  group.add(floor);

  /* what it is made of: every part is a box with a name, cut where the cut is. A list for each material */
  const looks = {}, parts = [], lists = {};
  const look = name => { if (looks[name]) return looks[name]; const m = looks[name] = kit.copy(name); m.transparent = true; return m; };
  const add = (material, id, box, more = {}) => { const p = { material, id, box, now: box, ...more }; (lists[material] ??= []).push(p); parts.push(p); return p; };
  const W = CHIP.wide / 2, D = CHIP.deep / 2, S = STACK.side / 2, B = BOARD.side / 2, U = [UNDER.wide / 2, UNDER.deep / 2], EDGE = W + NEAR + STACK.side;
  add('spacer', 'board', [-B, B, FOOT, BOARD.top, -B, B]);
  add('sheet', 'silicon', [-U[0], U[0], FLOOR - UNDER.thick, FLOOR, -U[1], U[1]]);
  /* the frame that keeps the board flat: drawn */
  const F0 = 1.3 * MM, FT = BOARD.top + 0.7 * MM;
  for (const b of [[-B, B, B - F0, B], [-B, B, -B, F0 - B], [-B, F0 - B, F0 - B, B - F0], [B - F0, B, F0 - B, B - F0]]) add('contact', 'frame', [b[0], b[1], BOARD.top, FT, b[2], b[3]]);
  /* small stores of charge in front of and behind the silicon, in loose groups: drawn */
  for (const s of [-1, 1]) for (let g = 0; g < 7; g++) { const n = 2 + Math.floor(hash(g, s, 1) * 3), x = -21 * MM + g * 6.6 * MM + hash(g, s, 2) * 2 * MM; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const z = s * (20.6 * MM + j * 1.9 * MM); add(j ? 'doped' : 'contact', 'charge', [x + i * 0.95 * MM, x + i * 0.95 * MM + 0.52 * MM, BOARD.top, BOARD.top + 0.36 * MM, z - 0.45 * MM, z + 0.45 * MM]); } }
  /* what is poured between them, a little lower than what it holds */
  const fill = (x0, x1, z0, z1) => add('coat', 'fill', [x0, x1, FLOOR, TOP - 60 * UM, z0, z1]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-EDGE, -W - NEAR] : [W + NEAR, EDGE], [c, d] = s < 0 ? [-W - NEAR, -W] : [W, W + NEAR], out = PLACES[2].z + S;
    fill(c, d, -out, out);
    for (const k of [-0.5, 0.5]) fill(a, b, k * PLACES[2].z * 2 - (PLACES[2].z - 2 * S) / 2 - PLACES[2].z / 2 * Math.sign(k), k * PLACES[2].z * 2 + (PLACES[2].z - 2 * S) / 2 - PLACES[2].z / 2 * Math.sign(k));
  }
  /* the memory: thin chips, one on another; at one place plain silicon as high as they are */
  PLACES.forEach((p, i) => {
    const at = (y0, y1) => [p.x - S, p.x + S, y0, y1, p.z - S, p.z + S];
    if (p.blank) { add('silicon', 'blank', at(-CHIP.thick, TOP), { stack: i }); return; }
    FLOORS.forEach(([y0, y1], f) => add(f ? 'doped' : 'logic', f ? 'memory' : 'base', at(y0, y1), { stack: i, f }));
    /* and the feet it stands on, seen when it is off: too fine to be drawn one by one */
    add('contact', 'feet', [p.x - S * 0.96, p.x + S * 0.96, FLOOR, FLOOR + 6 * UM, p.z - S * 0.96, p.z + S * 0.96], { feet: i });
  });
  looks.logic = kit.copy('spacer'); looks.logic.transparent = true;   // the chip at the foot of a stack remembers nothing, so it has another colour

  /* at the seam, in the face of the cut: wires, bumps, and the skin of the chip */
  const inlay = [], put = (material, id, box, more) => add(material, id, [box[0], box[1], box[2], box[3], -1, 2 * UM], { fine: true, ...more });
  const west = SEAM - AROUND, east = SEAM + AROUND, own = 1;   // own: which stack is cut at the seam
  put('oxide', 'smallBumps', [west, east, FLOOR, -CHIP.thick]);
  put('oxide', 'largeBumps', [west, east, BOARD.top, FLOOR - UNDER.thick]);
  put('gate', 'skin', [-W, east, -CHIP.thick, -CHIP.thick + CHIP.skin]);
  /* wires straight through the chips, in groups, and none in the topmost, for there is nothing above it */
  const columns = [];
  for (let x = -W - NEAR - 0.17 * MM, n = 0; x > west; n++) { columns.push(x); x -= SMALL.pitch * (n % 4 === 3 ? 5 : 1); }
  for (const x of columns) for (let f = 0; f < STACK.chips; f++) put('copper', 'through', [x - 5 * UM, x + 5 * UM, FLOORS[f][0], FLOORS[f][1]], { stack: own, f });
  for (const x of columns) for (let f = 1; f <= STACK.chips; f++) put('contact', 'through', [x - 9 * UM, x + 9 * UM, FLOORS[f][0] - STACK.between, FLOORS[f][0]], { stack: own, f });
  /* and through the silicon under both, down to the large bumps */
  for (let i = -Math.floor(AROUND / LARGE.pitch); i <= AROUND / LARGE.pitch; i++) { const x = SEAM + (i + 0.4) * LARGE.pitch; put('copper', 'under', [x - 6 * UM, x + 6 * UM, FLOOR - UNDER.thick, FLOOR - 75 * UM]); }
  /* the board has layers of its own; the uppermost few are in sight */
  for (let i = 0; i < 5; i++) for (let k = 0, x = west; x < east; k++) { const l = (0.35 + 1.1 * hash(i, k, 5)) * MM; put('copper', 'board', [x, Math.min(east, x + l), BOARD.top - (70 + i * 95) * UM - 16 * UM, BOARD.top - (70 + i * 95) * UM]); x += l + (0.05 + 0.12 * hash(i, k, 6)) * MM; }
  /* the road: a wire goes down from a bump under the memory, along, and up to one under the chip. The nearest pair is joined
     in the highest layer. As many layers as the road needs */
  const MOST = 8, wires = [];
  for (let l = 0; l < MOST; l++) for (let i = 0; i < 2; i++) {
    const far = (l * 2 + i) / (MOST * 2 - 1), a = SEAM - NEAR / 2 - (0.1 * MM + far * (ROAD_LONG / 2 - 0.1 * MM)), b = SEAM + NEAR / 2 + (0.1 * MM + (0.12 + 0.88 * ((far * 7.3) % 1)) * 0.9 * (ROAD_LONG / 2 - 0.1 * MM)), y = FLOOR - 7 * UM - l * STEP;
    const boxes = [[a, b, y - LINE, y], [a, a + LINE, y, FLOOR], [b - LINE, b, y, FLOOR]];
    wires.push({ l, a, b, y, parts: boxes.map(q => put('copper', 'road', q, { layer: l })) });
  }

  const meshes = Object.fromEntries(Object.entries(lists).map(([name, list]) => [name, { list, m: kit.mesh(rest, list.length, look(name)) }]));
  /* bumps, cut through: round, in the face of the cut */
  const disc = new THREE.CylinderGeometry(0.5, 0.5, 1, 28), bumpLook = new THREE.MeshStandardMaterial({ transparent: true }), rows = [[SMALL, FLOOR], [LARGE, BOARD.top]].map(([k, y]) => { const n = Math.floor(AROUND * 2 / k.pitch), m = new THREE.InstancedMesh(disc, bumpLook, n), at = new THREE.Object3D(); at.rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const x = west + (i + 0.5) * k.pitch, off = k === SMALL && Math.abs(x - SEAM) < NEAR / 2 + 8 * UM; at.position.set(x, y + k.tall / 2, 0); at.scale.set(off ? 0 : k.across, 6 * UM, k.tall * 0.98); at.updateMatrix(); m.setMatrixAt(i, at.matrix); } m.frustumCulled = false; rest.add(m); return m; });

  /* the road once more, over what lies on it: silicon lets some light through, and this is what it would show. It fades
     toward its ends, being laid over itself a few times, each a little shorter */
  const shine = kit.copy('copper'); shine.transparent = true; shine.depthTest = shine.depthWrite = false;
  const SOFT = [1, 0.78, 0.56, 0.34], through = kit.mesh(rest, 5 * LANES * SOFT.length, shine, false), bare = kit.mesh(rest, 5 * LANES, look('copper'), false);
  through.renderOrder = 3;

  /* the chip, in a group of its own, which turns: its body, and its face, which lies underneath */
  const chipLook = kit.copy('silicon'), faceLook = kit.copy('copper');
  const body = kit.mesh(turner, 1, chipLook), face = kit.mesh(turner, 1, faceLook, false);
  /* on its face the plan of the chip, as its own place has it, plain: it grows into that one */
  const plan = new THREE.Group(), PAINT = { logic: 'copper', memory: 'contact', io: 'coat', other: 'doped' }, paints = {};
  turner.add(plan);
  for (const [kind, name] of Object.entries(PAINT)) { const list = BLOCKS.filter(b => b[4] === kind && b[5] === (kind === 'logic' ? 1 : 0) || (kind === 'memory' && b[4] === kind && b[5] === 2 && b[1] - b[0] > 2e5)), m = kit.mesh(plan, list.length, paints[kind] = kit.copy(name), false); list.forEach((b, i) => kit.set(m, i, [b[0], b[1], 0, 14 * UM, b[2], b[3]])); kit.sent(m); }
  const faces = PLACES.map((p, i) => i).filter(i => !PLACES[i].blank);

  /* what the hand has done: how far each stack is lifted off, 0 to 1, and from which chip up the one at the seam is pulled
     apart, and how far. A click takes it all the way; a hand that holds it, as far as it likes */
  const off = PLACES.map(() => 0), lift = PLACES.map(() => 0), OFF = 0.12;
  let split = null, wideOpen = 1, opened = 0, openAt = 0, glass = 0, asked = 0, edge = 0, layers = 2, level = 0, zoomNow = -1, lit = null, values = {}, key = '', little = false;   // little: a small page, which has room for fewer names
  const tone = new THREE.Color(), pale = new THREE.Color();

  /* how a box is cut and moved now, or null */
  const boxOf = (p, cut) => {
    const b = p.box, up = p.stack === undefined ? 0 : lift[p.stack] * UP + (p.stack === own && p.f !== undefined && openAt && p.f >= openAt ? opened * APART : 0), z1 = Math.min(b[5], cut + (p.fine ? 2 * UM : 0));
    return z1 <= b[4] ? null : [b[0], b[1], b[2] + up, b[3] + up, b[4], z1];
  };

  function update(s) {
    if (s.zoom < HERE - 0.2) { group.visible = false; zoomNow = s.zoom; return null; }
    floor.visible = s.zoom > HERE - 0.02;   // in the machine it stands on a board
    zoomNow = s.zoom; level = s.level; values = s.values; little = s.small;
    const way = wayAt(s.zoom), { t } = way;
    group.visible = s.zoom < LAST && way.alone > 0;
    /* its camera holds to the very end, and brings the chip to where the chip's own place has it */
    if (s.zoom >= LAST) { off.fill(0); lift.fill(0); split = null; opened = 0; return null; }
    const ease = tau => (s.still ? 1 : 1 - Math.exp(-s.dt / tau)), cutaway = smooth(0, 1, s.level), fine = smooth(0.35, 0.8, s.level);
    if (s.level > 0.5) off.fill(0); else split = null;
    lift.forEach((v, i) => { lift[i] += (off[i] - v) * ease(0.22); if (Math.abs(off[i] - lift[i]) < 1e-4) lift[i] = off[i]; });
    if (split) openAt = split;
    opened += ((split ? wideOpen : 0) - opened) * ease(0.2);
    /* the road's own hand: while it is being changed the silicon turns clear */
    const r = runEngine(pack, { road: s.set.road }).values;
    if (Math.abs(r.edge * r.layers - asked) > 1e-6) { if (asked) glass = 3.2; asked = r.edge * r.layers; }
    glass = Math.max(0, glass - s.dt);
    const clear = Math.max(smooth(0, 0.7, glass), lit === 'road' ? 1 : 0), e0 = edge;
    edge += (r.edge - edge) * (edge ? ease(0.14) : 1); layers += (r.layers - layers) * ease(0.2);
    if (Math.abs(edge - r.edge) < 1e-3) edge = r.edge;

    /* the cut comes from the front to the middle */
    const cut = mix(BOARD.side / 2 + 1, 0, smooth(0, 0.72, s.level)), now = [cut, lift.join(), opened.toFixed(4), fine > 0, r.layers, layers.toFixed(2)].join('|');
    if (now !== key || e0 !== edge) {
      key = now;
      for (const { list, m } of Object.values(meshes)) { list.forEach((p, i) => { p.now = p.fine && !fine ? null : p.feet !== undefined && lift[p.feet] < 0.002 ? null : p.layer !== undefined && p.layer >= layers - 0.5 ? null : boxOf(p, cut); kit.set(m, i, p.now); }); kit.sent(m); }
      /* the lanes: as wide as the edge they take */
      faces.forEach((i, n) => { const p = PLACES[i], x = p.s * (CHIP.wide / 2 + NEAR / 2), w = edge * MM / LANES; for (let l = 0; l < LANES; l++) { const z = p.z + (l - LANES / 2) * w, z1 = Math.min(z + w * 0.86, cut), q = z1 > z + w * 0.14 ? [x - ROAD_LONG / 2, x + ROAD_LONG / 2, FLOOR, FLOOR + 9 * UM, z + w * 0.14, z1] : null; kit.set(bare, n * LANES + l, q); SOFT.forEach((f, j) => kit.set(through, (n * LANES + l) * SOFT.length + j, q && [x - ROAD_LONG / 2 * f, x + ROAD_LONG / 2 * f, ...q.slice(2)])); } });
      kit.sent(through); kit.sent(bare);
    }

    /* what stands round the chip sinks and is gone; the chip rises, turns over, and lies face up */
    const shown = 1 - smooth(0.55, 1, way.sinks);
    rest.visible = shown > 0.004;
    rest.position.y = -45 * MM * way.sinks ** 1.6;
    for (const m of Object.values(looks)) { m.opacity = shown; m.depthWrite = shown > 0.5; }
    bumpLook.opacity = shown * fine; rows.forEach(m => { m.visible = fine > 0; m.position.z = Math.min(cut, 0) + 3 * UM; });
    bumpLook.color.setRGB(...s.style.materials.contact.color, THREE.SRGBColorSpace); bumpLook.roughness = s.style.materials.contact.rough; bumpLook.metalness = s.style.materials.contact.metal;
    shine.opacity = shown * (1 - smooth(0, 0.5, s.level)) * (1 - smooth(0, 0.08, way.turns)) * mix(0.1, 0.42, clear) * (1 - 0.6 * s.heat);
    /* the more layers, the deeper its colour */
    shine.color.multiplyScalar(1.12 - 0.07 * layers); shine.metalness *= 0.3; shine.userData.side.copy(shine.color);
    through.visible = shine.opacity > 0.01;
    /* only what matters keeps its light at the cut: the board and the filling step back */
    for (const c of [looks.coat.color, looks.coat.userData.side]) c.lerp(pale.setRGB(...s.style.sky, THREE.SRGBColorSpace), 0.35 * cutaway);
    for (const m of [looks.doped]) for (const c of [m.color, m.userData.side]) c.lerp(tone.set(MATTER.remembers), 0.85 * cutaway);   // what remembers has one colour, wherever a machine is drawn
    for (const c of [looks.sheet.color, looks.sheet.userData.side]) c.lerp(tone.set('#dcd6c8'), 0.6 * cutaway);
    for (const c of [looks.oxide.color, looks.oxide.userData.side]) c.lerp(tone.set('#cfc9bc'), 0.8 * cutaway);

    /* the back of a chip is polished like a mirror */
    for (const m of [chipLook, looks.silicon]) { m.roughness = mix(0.2, m.roughness, cutaway); m.metalness = mix(0.82, m.metalness, cutaway); if (m === chipLook) m.color.multiplyScalar(mix(1.25, 1, cutaway)); }

    const f = way.turns, wide = mix(CHIP.wide, DIE.side, f) / 2, deep = mix(CHIP.deep, DIE.side, f) / 2, half = CHIP.thick / 2, z1 = Math.min(deep, cut);
    kit.set(body, 0, [-wide, wide, -half, half - 1, -deep, z1]); kit.sent(body);
    /* before it turns its face is underneath; the group is turned back as it goes, so a box is always written as it lies face up */
    kit.set(face, 0, f > 0.01 ? [-wide * 0.985, wide * 0.985, half - 2 * UM, half + CHIP.skin, -deep * 0.985, z1 * 0.985] : null); kit.sent(face);
    turner.position.y = -half + Math.sin(Math.PI * f) * 17 * MM;
    turner.rotation.z = Math.PI * (1 - f);
    if (f < 0.01) turner.rotation.z = 0;   // a plain box is the same either way up, and its cut face stays in front
    plan.visible = f > 0.01; plan.position.y = half + CHIP.skin; plan.scale.set(wide * 2 / DIE.side, 1, deep * 2 / DIE.side);
    for (const m of Object.values(paints)) { m.color.lerp(tone.setRGB(...s.style.materials.copper.color, THREE.SRGBColorSpace), 0.35); m.metalness *= 0.5; }
    faceLook.color.lerp(tone.setRGB(...s.style.materials.coat.color, THREE.SRGBColorSpace), 0.5);
    faceLook.metalness *= 0.6;
    if (s.heat > 0) { kit.warm(body, () => 0.76); kit.warm(face, () => 0.8); for (const { list, m } of Object.values(meshes)) kit.warm(m, i => ({ memory: 0.17, base: 0.3, road: 0.4, skin: 1 }[list[i]?.id] ?? 0)); kit.warm(through, () => 0.45); }

    floor.position.y = Math.min(FOOT, mix(FOOT, -CHIP.thick, smooth(0.6, 1, t)));
    floor.material.opacity = s.style.shadow * (1 - cutaway);
    floor.visible = floor.material.opacity > 0.01;

    tallOf = (s.level < 0.5 ? UP : APART) / FRAMES[s.level < 0.5 ? 'real' : 'cutaway'].span * s.unit * 0.8;

    /* how it is looked at: whole, at the seam, or on the way to the chip */
    const near = f => ({ ...f, span: f.span * (s.small ? 0.78 : 1 + 0.12 * s.away) }), A = near(FRAMES.real), C = near(FRAMES.cutaway), c = smooth(0.1, 1, s.level), P = poseAt(LAST), span = Math.exp(mix(mix(Math.log(A.span), Math.log(C.span), c), Math.log(VIEW.chip), way.looks)), g = (A.span - Math.exp(mix(Math.log(A.span), Math.log(C.span), c))) / (A.span - C.span);
    const to = (a, b, z) => mix(mix(a, b, c), z, way.looks);
    return { by: 1, alone: way.alone, span, center: A.center.map((v, k) => mix(mix(v, C.center[k], g), [0, focusAt(VIEW.chip), 0][k], way.looks)), tilt: to(A.tilt, C.tilt, P.tilt), turn: to(A.turn, C.turn, P.turn) };
  }

  const inside = () => zoomNow > HERE - 0.01 && zoomNow < HERE + 0.012;
  const gone = () => off.reduce((n, v, i) => n + (v > OFF && !PLACES[i].blank ? 1 : 0), 0);
  /* what the package holds with what the hand took out of it, in words (engines/pack.js) */
  function left() {
    const chips = split ? split - 1 : STACK.chips, v = runEngine(pack, { stacks: 5 - gone(), chips }).values;
    return { holds: `${v.holds} GB`, stays: word(`package.said.${v.fits ? 'fits' : 'lost'}`, values), stacks: String(5 - gone()), chips: String(chips) };
  }

  /* a stack, or the chips of one from here up, taken by the hand: it goes up and down with it */
  let tallOf = 1;   // how many pixels it goes from one end to the other
  function grab({ o, d }) {
    const p = parts.filter(q => q.now && q.stack !== undefined), hit = first(o, d, p.map(q => q.now)), q = hit && p[hit.i], on = first(o, d, [[-W, W, -CHIP.thick, 0, -D, level > 0.5 ? 0 : D]]);
    if (!q || (on && on.t < hit.t)) return null;
    if (level < 0.5) return ({ dy }) => { off[q.stack] = Math.max(0, Math.min(1, off[q.stack] - dy / tallOf)); lift[q.stack] = off[q.stack]; };
    if (q.stack !== own || !q.f || (split && q.f < split)) return null;
    if (!split) { split = q.f; wideOpen = 0; opened = 0; openAt = q.f; }
    return ({ dy }) => { wideOpen = opened = Math.max(0, Math.min(1, wideOpen - dy / tallOf)); if (!wideOpen) wideOpen = 0.001; };
  }

  return {
    group, update, grab,
    holds: (zoom, l) => zoom < LAST - 0.03 && zoom > HERE - 0.03 && (l < 0.05 || l > 0.95),
    labels() {
      if (!inside()) return [];
      const real = 1 - smooth(0.02, 0.4, level), cut = smooth(0.75, 1, level), name = (id, at, w, more) => ({ id, text: word(`package.labels.${id}`, { ...values, ...(w && (gone() || split) ? left() : {}) }), at, w, ...more }), front = PLACES[2], seen = split ? opened * APART : 0;
      return [
        name('memory', [front.x, TOP + lift[2] * UP, front.z], real), name('chip', [0, 0, CHIP.deep * 0.2], little ? 0 : real), name('road', [W + NEAR / 2, TOP, PLACES[5].z], real * (off[5] ? 0 : 1)), name('blank', [PLACES[3].x, TOP + lift[3] * UP, PLACES[3].z], little ? 0 : real),
        name('left', [0, 0, CHIP.deep * 0.46], real * (gone() ? 1 : 0), { down: true }),
        name('memory', [SEAM - 0.62 * MM, FLOORS[6][1] + seen, 0], cut * (split ? 0 : 1), { on: true }), name('left', [SEAM - (little ? 0 : 0.62 * MM), FLOORS[openAt ? openAt - 1 : 8][1] + seen / 2, 0], cut * (split ? smooth(0.3, 0.8, opened) : 0), { on: true }),
        name('chip', [SEAM + 0.7 * MM, -CHIP.thick * 0.42, 0], little ? 0 : cut, { on: true }), name('skin', [SEAM + (little ? 0.42 : 1.05) * MM, -CHIP.thick + CHIP.skin, 0], cut), name('road', [SEAM + 0.0 * MM, FLOOR - 20 * UM, 0], cut, { down: true })
      ];
    },
    bars() {
      if (!inside()) return [];
      const real = 1 - smooth(0.02, 0.3, level), cut = smooth(0.8, 1, level);
      return [{ from: [-B, BOARD.top, B], to: [B, BOARD.top, B], text: values.packSide ?? '', w: real }, { from: [-W - NEAR, -0.2 * MM, 0], to: [-W, -0.2 * MM, 0], text: values.apart ?? '', w: little && split ? 0 : cut }];
    },
    pick(o, d, v) {
      const list = parts.filter(p => p.now && p.id !== 'feet'), hit = first(o, d, list.map(p => p.now)), chipBox = [-W, W, -CHIP.thick + (level > 0.5 ? CHIP.skin : 0), 0, -D, Math.min(D, level > 0.5 ? 0 : D)], on = first(o, d, [chipBox]);
      lit = null;
      const proud = level > 0.5 ? 1.5 * UM : 40 * UM, more = { ...v, ...left() };
      if (on && (!hit || on.t < hit.t)) return { ...part('package', level > 0.5 ? 'die' : 'chipIn', more), id: 'chip', boxes: [face_(chipBox)], proud, act: { go: 'chip/real' } };
      if (!hit) return null;
      const p = list[hit.i], say = (id, boxes, act = null) => ({ ...part('package', id, more), id, boxes, proud, act });
      if (level < 0.5) {
        if (p.stack !== undefined) { const i = p.stack, b = list.filter(q => q.stack === i), box = [b[0].now[0], b[0].now[1], Math.min(...b.map(q => q.now[2])), Math.max(...b.map(q => q.now[3])), b[0].now[4], b[0].now[5]]; return say(PLACES[i].blank ? 'blank' : off[i] > OFF ? 'stackOff' : 'stackOn', [box], { do: () => { off[i] = off[i] > OFF ? 0 : 1; } }); }
        if (p.id === 'fill') { const x = o[0] + d[0] * hit.t; if (Math.abs(Math.abs(x) - W - NEAR / 2) < 0.4 * MM) { lit = 'road'; return say('road', []); } }
        if (p.id === 'silicon') { const x = o[0] + d[0] * hit.t; if (Math.abs(Math.abs(x) - W - NEAR / 2) < ROAD_LONG / 2) { lit = 'road'; return say('road', []); } }
        return say(p.id === 'charge' ? 'charge' : p.id, p.id === 'charge' || p.id === 'frame' ? list.filter(q => q.id === p.id).slice(0, 24).map(q => q.now) : [p.now]);
      }
      if (p.stack === own && p.f) { const f = p.f, all = f >= (split ?? 99); return say(all ? 'chipOff' : 'thin', wayFrom(f), { do: () => { split = all ? null : f; wideOpen = 1; } }); }
      return say({ through: 'base', road: 'wire', under: 'silicon' }[p.id] ?? p.id, p.id === 'road' ? wires.find(w => w.parts.includes(p)).parts.map(q => q.now).filter(Boolean) : p.id === 'board' ? [] : [face_(p.now)]);
    }
  };

  /* only the face of the cut lights up, not all that lies behind it */
  function face_(b) { return level > 0.5 && b ? [b[0], b[1], b[2], b[3], b[5] - 4 * UM, b[5]] : b; }
  /* the way a number takes from memory chip f into the big chip: down a wire through all that lies under it, along the road,
     and up */
  function wayFrom(f) {
    const slab = face_(lists.doped.find(p => p.stack === own && p.f === f).now), w = wires[Math.min(wires.length - 1, 1)], x = columns.reduce((a, c) => (Math.abs(c - w.a) < Math.abs(a - w.a) ? c : a)), g = 4 * UM;
    return [slab, [x - g, x + g, FLOOR, FLOORS[f][0], 0, 3 * UM], [Math.min(x, w.a) - g, w.b, w.y - LINE, w.y, 0, 3 * UM], [x - g, x + g, w.y, FLOOR, 0, 3 * UM], [w.b - g, w.b + g, w.y, -CHIP.thick + CHIP.skin, 0, 3 * UM]];
  }
}
