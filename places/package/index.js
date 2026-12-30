/* The package round the chip, as it is: one chip, memory in stacks beside it, and so close that there is hardly anything
   between them. The road runs underneath, in the silicon both of them stand on. It is one thing at both levels. At Real it
   lies whole on the table; a stack can be taken off, which changes the machine (`stacks` in lab/sliders.js), and silicon lets the road shine through when it is asked for. At
   Cutaway its front half is gone, and the view has gone to the seam, where all of it is in sight at true size: thin chips
   of memory on each other with wires straight through them, the road, the bumps, the board. On the way down the chip is
   taken out, turned face up, and lies where the chip's own place has it (places/chip). Sizes: size.js. */

import { CHIP, NEAR, SMALL, LARGE, FLOOR, UNDER, BOARD, FOOT, STACK, TOP, FLOORS, PLACES, ORDER, missing, ROAD_LONG, SEAM } from './size.js';
import { DIE, VIEW } from '../chip/size.js';
import { focusAt, poseAt } from '../chip/index.js';
import { BLOCKS, hash } from '../chip/blocks.js';
import { MATTER } from '../../kit/styles.js';
import { first } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';
import { mix, smooth } from '../stack/parts.js';
import { board } from '../board/index.js';
import { FAR, UP, restOf, standsIn, under } from '../lift/index.js';
import { runEngine } from '../../engines/contract.js';
import pack, { STACKS } from '../../engines/pack.js';
import { PULL, wide as tbs } from '../../lab/numbers.js';
import { ROAD } from '../../engines/today.js';
import { PLACES as ATLAS } from '../../lab/atlas.js';

const UM = 1e3, MM = 1e6, LAST = ATLAS.find(p => p.id === 'chip').zoom, HERE = ATLAS.find(p => p.id === 'package').zoom;
const APART = 0.17 * MM;                    // drawn: how far a stack is pulled apart at the cut
const AROUND = 5 * MM;                     // drawn: how far to either side of the seam what is fine is drawn
const NEARBY = 1.5 * MM;                   // drawn: how much of a thing that runs on out of sight is meant when it is looked at
const LOOSE = 0.2;                         // drawn: how far one that can be taken off stands up, of UP
const LANES = 8;                           // drawn: the lanes a road is shown in
const LINE = 4.4 * UM, STEP = 10 * UM;     // drawn: how thick a wire looks in the cut, four times the real one, and how far the layers lie apart

const ASIDE = 0.95;                        // how far the view goes round for what stands behind something, from the front of the package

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
  const W = CHIP.wide / 2, D = CHIP.deep / 2, S = STACK.side / 2, B = BOARD.side / 2;
  board(add);
  /* the memory: thin chips, one on another; at one place plain silicon as high as they are */
  PLACES.forEach((p, i) => {
    const at = (y0, y1) => [p.x - S, p.x + S, y0, y1, p.z - S, p.z + S];
    if (p.blank) { add('silicon', 'blank', at(-CHIP.thick, TOP), { stack: i }); return; }
    FLOORS.forEach(([y0, y1], f) => add(f ? 'doped' : 'logic', f ? 'memory' : 'base', at(y0, y1), { stack: i, f }));
    /* and the feet it stands on, seen when it is off: too fine to be drawn one by one */
    add('feet', 'feet', [p.x - S * 0.96, p.x + S * 0.96, FLOOR, FLOOR + 6 * UM, p.z - S * 0.96, p.z + S * 0.96], { feet: i });
  });
  looks.feet = kit.copy('contact'); looks.feet.transparent = true;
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
  for (let i = -Math.floor(AROUND / LARGE.pitch); i <= AROUND / LARGE.pitch; i++) { const x = SEAM + (i + 0.4) * LARGE.pitch; put('copper', 'power', [x - 6 * UM, x + 6 * UM, FLOOR - UNDER.thick, FLOOR - 75 * UM]); }
  /* the board has layers of its own; the uppermost few are in sight */
  for (let i = 0; i < 5; i++) for (let k = 0, x = west; x < east; k++) { const l = (0.35 + 1.1 * hash(i, k, 5)) * MM; put('copper', 'board', [x, Math.min(east, x + l), BOARD.top - (70 + i * 95) * UM - 16 * UM, BOARD.top - (70 + i * 95) * UM]); x += l + (0.05 + 0.12 * hash(i, k, 6)) * MM; }
  /* the road: a wire goes down from a bump under the memory, along, and up to one under the chip. The nearest pair is joined
     in the highest layer. As many layers as the road needs */
  const MOST = 8, wires = [];
  for (let l = 0; l < MOST; l++) for (let i = 0; i < 2; i++) {
    const far = (l * 2 + i) / (MOST * 2 - 1), a = SEAM - NEAR / 2 - (0.1 * MM + far * (ROAD_LONG / 2 - 0.1 * MM)), b = SEAM + NEAR / 2 + (0.1 * MM + (0.12 + 0.88 * ((far * 7.3) % 1)) * 0.9 * (ROAD_LONG / 2 - 0.1 * MM)), y = FLOOR - 7 * UM - l * STEP;
    const boxes = [[a, b, y - LINE, y], [a, a + LINE, y, FLOOR], [b - LINE, b, y, FLOOR]];
    wires.push({ l, a, b, y, parts: boxes.map((q, k) => put('copper', 'road', q, { layer: l, long: k === 0 })) });
  }

  const meshes = Object.fromEntries(Object.entries(lists).map(([name, list]) => [name, { list, m: kit.mesh(rest, list.length, look(name)) }]));
  /* bumps, cut through: round, in the face of the cut */
  const disc = new THREE.CylinderGeometry(0.5, 0.5, 1, 28), bumpLook = new THREE.MeshStandardMaterial({ transparent: true }), rows = [[SMALL, FLOOR], [LARGE, BOARD.top]].map(([k, y]) => { const n = Math.floor(AROUND * 2 / k.pitch), m = new THREE.InstancedMesh(disc, bumpLook, n), at = new THREE.Object3D(); at.rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const x = west + (i + 0.5) * k.pitch, off = k === SMALL && Math.abs(x - SEAM) < NEAR / 2 + 8 * UM; at.position.set(x, off ? -1e10 : y + k.tall / 2, 0); at.scale.set(k.across, 6 * UM, k.tall * 0.98); at.updateMatrix(); m.setMatrixAt(i, at.matrix); } m.frustumCulled = false; rest.add(m); return m; });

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
  const faces = PLACES.map((p, i) => i).filter(i => !PLACES[i].blank), BLANK = PLACES.findIndex(p => p.blank);

  /* what the hand has done: which stacks are off; how high each is (lift, 0 to 1) and how far aside (at), on its way there; and from which
     chip up the one at the seam is pulled apart, and how far: that is only a look. A click
     takes a stack off and puts it aside; a hand that holds one takes it wherever it goes (hold), and where it is let go over an empty place, it is in again */
  const off = PLACES.map(() => 0), lift = PLACES.map(() => 0), at = PLACES.map(() => [0, 0]), laid = PLACES.map(() => null), here = i => !off[i];   // laid: where it rests while it is off
  let hold = null, down = false, rests = 0, meant = null, pulls = false, base = { ...FRAMES.real, aside: [0, 0] }, page = null, near_ = null;   // pulls: the hand pulls the stack at the seam apart; base: the camera this place asks for; page: what is known of the page; near_: what is looked at closely; meant: which stack was pointed at last, rests: for how long still
  let asRoad = ROAD, split = null, wideOpen = 1, opened = 0, openAt = 0, glass = 0, round = 0, asSet = '', asked = 0, edge = 0, layers = 2, level = 0, zoomNow = -1, lit = null, values = {}, key = '', little = false, told = STACKS;   // little: a small page, which has room for fewer names; told: how many stacks are in place, as the machine last heard it
  /* a hand has taken a stack off or put one back: the machine hears of it, once. Or that was changed elsewhere: then the picture follows */
  function agree({ set, pull }) {
    const now = STACKS - gone();
    if (now !== told) { told = now; ORDER.sort((a, b) => here(a) - here(b)); pull?.('stacks', now); }
    if ((set.stacks ?? told) === told) return;
    told = set.stacks;
    const out = missing(told);
    for (const i of ORDER) if (!out.includes(i)) off[i] = 0; else if (here(i)) aside(i);
  }
  /* off, and to where it rests, from `to` */
  function aside(i, to = at[i]) { off[i] = 1; laid[i] = restOf(i, to, off, laid, inside() && level < 0.02 && !near_ && stage.seen?.() || base, page); }
  const tone = new THREE.Color(), pale = new THREE.Color();

  /* how a box is cut and moved now, or null */
  const goes = (i, cut) => (here(i) || (cut && i === own) ? [0, 0] : laid[i]), stand = () => at.forEach((_, i) => { lift[i] = off[i]; at[i] = goes(i); });
  /* a stack in the hand stays under it while it rises; then it is off as soon as it stands half beside its place */
  const seen = i => { const k = lift[i] * UP / -hold.d[1]; return [at[i][0] + hold.d[0] * k, at[i][1] + hold.d[2] * k]; };   // which place a raised one covers, for the eye: that is where one means to put it
  function follow() {
    const { i } = hold;
    at[i] = under(hold, lift[i]) ?? at[i];
    off[i] = +(Math.hypot(...seen(i)) > S * 0.7);
  }
  function letGo() {
    if (!hold) return;
    const { i } = hold, [sx, sz] = hold.d ? seen(i) : at[i], to = hold.d && under(hold, 1) || at[i], x = PLACES[i].x + sx, z = PLACES[i].z + sz; hold = null;
    if (here(i)) return;
    /* over another empty place it goes in there; no two stacks differ, so the two change their names */
    const near = k => Math.hypot(x - PLACES[k].x, z - PLACES[k].z), j = [i, ...(i === BLANK ? [] : faces.filter(k => !here(k)))].reduce((a, k) => (near(k) < near(a) ? k : a));
    if (near(j) > S * 1.4) { aside(i, to); return; }
    if (j === i) { off[i] = 0; return; }
    const by = [PLACES[i].x - PLACES[j].x, PLACES[i].z - PLACES[j].z], was = at[j], rest_ = laid[j], high = lift[j];
    off[j] = 0; laid[j] = null; at[j] = [at[i][0] + by[0], at[i][1] + by[1]]; lift[j] = lift[i]; laid[i] = [rest_[0] - by[0], rest_[1] - by[1]]; at[i] = [was[0] - by[0], was[1] - by[1]]; lift[i] = high;
  }
  globalThis.addEventListener?.('pointerdown', () => { down = true; }, true);
  for (const up of ['pointerup', 'pointercancel']) globalThis.addEventListener?.(up, () => { down = false; letGo(); if (pulls) { pulls = false; if (wideOpen < 0.35) split = null; } });
  const boxOf = (p, cut) => {
    const b = p.box, [x, z] = p.stack === undefined ? [0, 0] : at[p.stack], up = p.stack === undefined ? 0 : lift[p.stack] * UP + (p.stack === own && p.f !== undefined && openAt && p.f >= openAt ? opened * APART : 0), z1 = Math.min(b[5] + z, cut + (p.fine ? 2 * UM : 0));
    return z1 <= b[4] + z ? null : [b[0] + x, b[1] + x, b[2] + up, b[3] + up, b[4] + z, z1];
  };

  function update(s) {
    zoomNow = s.zoom; level = s.level; values = s.values; little = s.small; near_ = s.close;
    /* how it is looked at: whole, or at the seam. On a small page the whole of it stands in the middle of the room the words leave */
    const near = f => ({ ...f, span: f.span * (s.small ? mix(0.78, 0.94, s.away) : 1 + 0.12 * s.away) }), A = near(FRAMES.real), C = near(FRAMES.cutaway);
    if (s.room) ({ center: A.center, base, page } = standsIn(s, A, [0, BOARD.top, 0]));
    agree(s);
    if (s.into < 0.5 || s.level <= 0.5) split = null;
    if (s.zoom < HERE - 0.2) { letGo(); stand(); group.visible = false; return null; }
    const way = wayAt(s.zoom), { t } = way;
    asRoad = s.set.road ?? ROAD;
    { const now = JSON.stringify(s.set); if (now !== asSet) { asSet = now; split = null; } }   // the machine has changed: the look does not stand beside that
    group.visible = s.zoom < LAST && way.alone > 0;
    /* its camera holds to the very end, and brings the chip to where the chip's own place has it */
    if (s.zoom >= LAST) { off[BLANK] = 0; letGo(); stand(); split = null; opened = 0; return null; }
    const ease = tau => (s.still ? 1 : 1 - Math.exp(-s.dt / tau)), cutaway = smooth(0, 1, s.level), fine = smooth(0.45, 0.85, s.level);
    if (s.level > 0.5) off[BLANK] = 0;
    if (hold && !down && (hold.for += s.dt) > 0.6) letGo();   // by the keys nobody lets go
    if (!near_) meant = (rests -= s.dt) > 0 ? lit : null;
    const loose = s.level > 0.02 || gone() ? -1 : !near_ ? meant : near_ === 'memory' ? meant ?? 2 : -1;   // the one a click would take stands a little up
    lift.forEach((v, i) => {   // the cut looks at a stack, so there the one at the seam stands in its place
      const mine = hold?.i === i, home = goes(i, s.level > 0.5), up = mine || (off[i] && !(i === own && s.level > 0.5)) ? 1 : 0;
      if (!mine) at[i] = at[i].map((a, k) => (Math.abs(home[k] - a) < UM ? home[k] : a + (home[k] - a) * ease(0.2)));
      const to = up || Math.hypot(...at[i]) < S * 0.8 ? up || LOOSE * (i === loose) : 1;   // it comes down only over its place
      lift[i] += (to - v) * ease(0.18); if (Math.abs(to - lift[i]) < 1e-4) lift[i] = to;
    });
    if (hold) follow();
    if (split) openAt = split;
    opened += ((split ? wideOpen : 0) - opened) * ease(0.2);
    /* the road's own hand: while it is being changed the silicon turns clear */
    const r = runEngine(pack, { road: asRoad }).values;
    if (Math.abs(r.edge * r.layers - asked) > 1e-6) { if (asked) glass = 3.2; asked = r.edge * r.layers; }
    glass = Math.max(0, glass - s.dt);
    const clear = Math.max(smooth(0, 0.7, glass), lit === 'road' || s.close === 'road' ? 1 : 0), e0 = edge;
    edge += (r.edge - edge) * (edge ? ease(0.14) : 1); layers += (r.layers - layers) * ease(0.2);
    if (Math.abs(edge - r.edge) < 1e-3) edge = r.edge;

    /* the cut comes from the front to the middle: from before all that a hand may have put there */
    const cut = mix(FAR + STACK.side, 0, smooth(0, 0.72, s.level)), now = [cut, lift.join(), at.join(), opened.toFixed(4), fine > 0, r.layers, layers.toFixed(2)].join('|');
    if (now !== key || e0 !== edge) {
      key = now;
      for (const { list, m } of Object.values(meshes)) { list.forEach((p, i) => { p.now = p.fine && !fine ? null : p.feet !== undefined && lift[p.feet] < 0.002 ? null : p.layer !== undefined && p.layer >= layers - 0.5 ? null : boxOf(p, cut); kit.set(m, i, p.now); }); kit.sent(m); }
      /* the lanes: as wide as the edge they take */
      faces.forEach((i, n) => { const p = PLACES[i], x = p.s * (CHIP.wide / 2 + NEAR / 2), w = edge * MM / LANES; tone.setScalar(1 - 0.62 * smooth(0, 0.4, lift[i])); for (let l = 0; l < LANES; l++) bare.setColorAt(n * LANES + l, tone); for (let l = 0; l < LANES; l++) { const z = p.z + (l - LANES / 2) * w, z1 = Math.min(z + w * 0.86, cut), q = z1 > z + w * 0.14 ? [x - ROAD_LONG / 2, x + ROAD_LONG / 2, FLOOR, FLOOR + 9 * UM, z + w * 0.14, z1] : null; kit.set(bare, n * LANES + l, q); SOFT.forEach((f, j) => kit.set(through, (n * LANES + l) * SOFT.length + j, q && lift[i] < 0.5 && [x - ROAD_LONG / 2 * f, x + ROAD_LONG / 2 * f, ...q.slice(2)])); } });
      kit.sent(through); kit.sent(bare); bare.instanceColor.needsUpdate = true;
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
    for (const m of [looks.doped]) for (const c of [m.color, m.userData.side]) c.lerp(tone.set(MATTER.remembers), 0.85 * cutaway).multiplyScalar(1 - 0.1 * cutaway - 0.24 * Math.sin(Math.PI * cutaway));   // what remembers has one colour, wherever a machine is drawn; halfway there, seen from above in full light, it would glare
    for (const c of [looks.sheet.color, looks.sheet.userData.side]) c.lerp(tone.set('#dcd6c8'), 0.6 * cutaway);
    for (const c of [looks.oxide.color, looks.oxide.userData.side]) c.lerp(tone.set('#cfc9bc'), 0.8 * cutaway);

    looks.feet.color.multiplyScalar(0.55);   // an empty place is darker than what stands beside it

    /* the back of a chip is polished like a mirror; but while heat is followed, light on it would read as cool */
    for (const m of [chipLook, looks.silicon]) { const dull = Math.max(cutaway, s.heat); m.roughness = mix(0.2, m.roughness, dull); m.metalness = mix(0.82, m.metalness, dull) + 0.4 * s.heat * (1 - cutaway); if (m === chipLook) m.color.multiplyScalar(mix(1.25, 1, cutaway)); }
    for (const c of [chipLook.color, chipLook.userData.side]) c.lerp(tone.setRGB(...s.style.materials.contact.color, THREE.SRGBColorSpace), (c === chipLook.color ? 0.55 : 0.78) * cutaway);   // at the cut it is one solid piece, darker than the paper it stands before

    const f = way.turns, wide = mix(CHIP.wide, DIE.side, f) / 2, deep = mix(CHIP.deep, DIE.side, f) / 2, half = CHIP.thick / 2, z1 = Math.min(deep, cut);
    kit.set(body, 0, [-wide, wide, -half, half - 1, -deep, z1]); kit.sent(body);
    /* before it turns its face is underneath; the group is turned back as it goes, so a box is always written as it lies face up */
    kit.set(face, 0, f > 0.01 ? [-wide * 0.985, wide * 0.985, half - 2 * UM, half + CHIP.skin, -deep * 0.985, z1 * 0.985] : null); kit.sent(face);
    turner.position.y = -half + Math.sin(Math.PI * f) * 11 * MM;
    turner.rotation.z = Math.PI * (1 - f);
    if (f < 0.01) turner.rotation.z = 0;   // a plain box is the same either way up, and its cut face stays in front
    plan.visible = f > 0.01; plan.position.y = half + CHIP.skin; plan.scale.set(wide * 2 / DIE.side, 1, deep * 2 / DIE.side);
    for (const m of Object.values(paints)) { m.color.lerp(tone.setRGB(...s.style.materials.copper.color, THREE.SRGBColorSpace), 0.35); m.metalness *= 0.5; }
    faceLook.color.lerp(tone.setRGB(...s.style.materials.coat.color, THREE.SRGBColorSpace), 0.5);
    faceLook.metalness *= 0.6;
    if (s.heat > 0) { kit.warm(body, () => 0.76); kit.warm(face, () => 0.8); for (const { list, m } of Object.values(meshes)) kit.warm(m, i => (off[list[i]?.stack] ? 0 : { memory: 0.17, base: 0.3, road: 0.4, skin: 1 }[list[i]?.id] ?? 0)); kit.warm(through, () => 0.45); }

    floor.position.y = Math.min(FOOT, mix(FOOT, -CHIP.thick, smooth(0.6, 1, t)));
    floor.material.opacity = s.style.shadow * (1 - cutaway);
    floor.visible = floor.material.opacity > 0.01 && s.zoom > HERE - 0.02;   // in the machine it stands on a board

    tallOf = (s.level < 0.5 ? UP : APART) / FRAMES[s.level < 0.5 ? 'real' : 'cutaway'].span * s.unit * 0.8;

    /* the memory stands in front of the blank: whoever looks at that closely is led round to its free side */
    round += ((s.close === 'blank' ? 1 : 0) - round) * ease(0.45);
    /* and on the way to the chip. Where the words stand high, the cut is lifted, so that the road is seen */
    const c = smooth(0.1, 1, s.level), P = poseAt(LAST), up = !s.room ? 0 : Math.max(0, Math.min(0.13, (s.size[1] * 0.68 - s.room[3]) / s.unit)) * (1 - s.away) * C.span, span = Math.exp(mix(mix(Math.log(A.span), Math.log(C.span), c), Math.log(VIEW.chip), way.looks)), g = (A.span - Math.exp(mix(Math.log(A.span), Math.log(C.span), c))) / (A.span - C.span);
    const to = (a, b, z) => mix(mix(a, b, c), z, way.looks);
    return { by: 1, alone: way.alone, span, center: A.center.map((v, k) => mix(mix(v, C.center[k] - (k === 1 ? up : 0), g), [0, focusAt(VIEW.chip), 0][k], way.looks)), tilt: to(A.tilt, C.tilt, P.tilt), turn: to(A.turn, C.turn, P.turn) + ASIDE * round * (1 - cutaway) };
  }

  const inside = () => zoomNow > HERE - 0.01 && zoomNow < HERE + 0.012, isCut = () => level > 0.5;
  const gone = () => faces.filter(i => !here(i)).length;
  /* what it holds with what is left, in words (engines/pack.js) */
  function left(chips = STACK.chips) {
    const v = runEngine(pack, { road: asRoad, stacks: STACKS - gone(), chips }).values;
    return { holds: `${v.holds} GB`, stays: word(`package.said.${v.fits ? 'fits' : 'lost'}`), stacks: PULL.stacks.show(STACKS - gone()), roadLeft: gone() ? word('package.said.part', { some: tbs(v.road).split(' ')[0], all: tbs(asRoad) }) : tbs(v.road) };
  }

  /* all of a stack as one box, where it is now */
  const whole = i => { const b = parts.filter(q => q.stack === i && q.now && !q.fine).map(q => q.now); return b.length ? b.reduce((a, c) => a.map((v, k) => (k % 2 ? Math.max(v, c[k]) : Math.min(v, c[k])))) : null; };
  /* what a click does to a thing that is looked at, in words */
  const takes = i => ({ says: () => word(`package.does.${here(i) ? 'off' : 'back'}`), do: () => { lit = null; if (here(i)) aside(i); else off[i] = 0; } });
  const opens = f => ({ says: () => word(`package.does.${split ? 'close' : 'lift'}`), do: () => { split = split ? null : f; wideOpen = 1; } });
  const chipBox = () => [-W, W, -CHIP.thick + (isCut() ? CHIP.skin : 0), 0, -D, isCut() ? 0 : D];
  const slabs = () => lists.doped.filter(p => p.stack === own && p.now).map(p => face_(p.now));
  /* where the road is named: at the first of these whose stack is in place */
  const roadBy = () => [5, 4, 2, 1, 0].find(i => lift[i] < 0.5) ?? 5;
  const roads = (of = faces.filter(i => lift[i] < 0.5)) => (of.length ? of : faces).map(i => { const p = PLACES[i], x = p.s * (W + NEAR / 2); return [x - ROAD_LONG / 2, x + ROAD_LONG / 2, FLOOR, TOP + 80 * UM, p.z - edge * MM / 2, p.z + edge * MM / 2]; });   // and all that lies over it, which it shines through
  /* the nearest thing a ray meets */
  function meet(o, d) {
    const list = parts.filter(p => p.now), hit = first(o, d, list.map(p => p.now)), on = first(o, d, [chipBox()]);
    return on && (!hit || on.t < hit.t) ? { chip: true, t: on.t } : hit && { p: list[hit.i], t: hit.t };
  }

  /* a stack goes with the hand, the chips of one from here up go up and down */
  let tallOf = 1;   // how many pixels it goes from one end to the other
  function grab({ o, d }) {
    const p = inside() && meet(o, d)?.p, to = (v, dy) => Math.max(0, Math.min(1, v - dy / tallOf));
    if (!p || p.stack === undefined) return null;
    if (!isCut()) {
      const t = meet(o, d).t, i = p.stack, from = [...at[i]], start = [0, 1, 2].map(k => o[k] + d[k] * t); start[1] -= lift[i] * UP;
      return ray => { if (!hold) hold = { i, from, start }; Object.assign(hold, { o: ray.o, d: ray.d, for: 0 }); };
    }
    if (p.stack !== own || !p.f || (split && p.f < split)) return null;
    return ({ dy }) => { pulls = down; if (!split) { split = openAt = p.f; wideOpen = opened = 0; } wideOpen = opened = to(wideOpen, dy); };
  }

  /* what stands forward of a stack: its place too, so that the view stays where it is when it goes up */
  const column = i => { const b = whole(i), p = PLACES[i]; return [Math.min(b[0], p.x - S), Math.max(b[1], p.x + S), FLOOR, b[3], Math.min(b[4], p.z - S), Math.max(b[5], p.z + S)]; };

  /* how much of the blank's name lies on a stack that is off, for the eye, 0 to 1: under a hand one can go anywhere. FORE: it points at the near half, so that its line, which goes back for LONG, lies on the blank alone */
  const FORE = 2.2 * MM, LONG = 3.8 * MM, hidden = () => Math.max(...faces.map(i => {
    const e = base, far = 2.43 * Math.max(1, 1.45 * (page?.size[1] ?? 0) / (page?.size[0] ?? 1)) * e.span, cam = [e.center[0] + far * Math.cos(e.tilt) * Math.sin(e.turn), e.center[1] + far * Math.sin(e.tilt), e.center[2] + far * Math.cos(e.tilt) * Math.cos(e.turn)], k = (cam[1] - TOP) / (cam[1] - TOP - lift[i] * UP), [x, z] = [PLACES[i].x + at[i][0], PLACES[i].z + at[i][1]].map((v, j) => cam[j * 2] + (v - cam[j * 2]) * k), b = PLACES[BLANK];
    return lift[i] < 0.02 ? 0 : 1 - smooth(-1 * MM, 0.5 * MM, Math.max(Math.abs(x - b.x - at[BLANK][0]) - S - MM, b.z + at[BLANK][1] + FORE - LONG - z - S, z - S - b.z - at[BLANK][1] - FORE));
  }));

  const place = {
    group, update, grab, values: left,
    holds: zoom => zoom < LAST - 0.004 && zoom > HERE - 0.05,
    labels() {
      if (!inside()) return [];
      const real = 1 - smooth(0.02, 0.4, level), cut = smooth(0.75, 1, level), out = gone(), seen = split ? opened * APART : 0;
      const name = (id, at, w, more = {}) => ({ id, text: word(`package.labels.${more.say ?? id}`, { ...values, ...(w && out ? left() : {}), ...more.fill }), at, w, ...more });
      return [
        name('memory', (i => [PLACES[i].x + at[i][0], TOP + lift[i] * UP, PLACES[i].z + at[i][1]])([2, 1, 0].find(here) ?? 2), real), name('chip', [0, 0, D * 0.4], little ? 0 : real),
        name('road', [PLACES[roadBy()].s * (W + NEAR / 2), TOP, PLACES[roadBy()].z], real * (out < STACKS ? Math.abs(1 - 2 * lift[5]) : 0), { say: layers > 2.5 ? 'deep' : 'road' }),
        name('blank', [PLACES[BLANK].x + at[BLANK][0], TOP + lift[BLANK] * UP, PLACES[BLANK].z + at[BLANK][1] + FORE], little ? 0 : real * (1 - hidden())),
        name('left', (p => [p.x, FLOOR, p.z])(PLACES[ORDER.find(i => !here(i)) ?? 2]), real * (out && !hold ? 1 : 0), { on: true }),
        name('memory', [SEAM - (little ? 0.62 : 0.5) * MM, FLOORS[6][1] + seen, 0], cut * (split ? 0 : 1), { on: true }),
        name('left', [SEAM - (little ? 0 : 0.4 * MM), FLOORS[openAt ? openAt - 1 : 8][1] + seen / 2, 0], cut * (split ? smooth(0.3, 0.8, opened) : 0), { on: true, say: little ? 'cut' : 'cutAll', fill: split ? left(split - 1) : null }),
        name('chip', [SEAM + 0.7 * MM, -CHIP.thick * 0.42, 0], little ? 0 : cut, { on: true }), name('skin', [SEAM + (little ? 0.42 : 1.05) * MM, -CHIP.thick + CHIP.skin, 0], cut), name('road', [SEAM, FLOOR - 20 * UM, 0], cut, { down: true, say: layers > 2.5 ? 'deep' : 'road' })
      ];
    },
    bars() {
      if (!inside()) return [];
      const real = 1 - smooth(0.02, 0.3, level), cut = smooth(0.8, 1, level);
      return [{ from: [-B, BOARD.top, B], to: [B, BOARD.top, B], text: values.packSide ?? '', w: little && gone() ? 0 : real }, { from: [-W - NEAR, -0.2 * MM, 0], to: [-W, -0.2 * MM, 0], text: values.apart ?? '', w: split ? 0 : cut }];
    },
    /* its things, now */
    spots() {
      const all = (id, on = p => p.id === id) => parts.filter(p => on(p) && p.now).map(p => face_(p.now)), mid = l => [0, 2, 4].map(k => (Math.min(...l.map(b => b[k])) + Math.max(...l.map(b => b[k + 1]))) / 2);
      const thing = (id, boxes, more) => ({ id, name: id, boxes, at: mid(boxes), ...more }), wired = () => all('road', p => p.id === 'road' && p.long);
      if (!isCut()) return [
        thing('chip', [chipBox()], { act: { go: 'chip/real' } }), thing('memory', faces.map(whole), { as: ['memoryOff'], name: ['memory', 'left'], at: mid([whole(2)]), act: takes(2), now: () => faces.map(column) }),
        thing('road', roads(), { at: mid(roads([roadBy()])), now: () => roads() }), thing('blank', [whole(3)], { act: takes(3), now: () => [column(3)] }), ...['silicon', 'board', 'frame'].map(id => thing(id, all(id))), thing('charge', all('charge').slice(0, 40))
      ];
      return [
        thing('memory', slabs(), { as: ['thin', 'topmost', 'cutOff'], name: ['memory', 'left'], act: opens(split ?? 6), now: slabs }), thing('chip', [face_(chipBox())], { at: [SEAM + 0.8 * MM, -CHIP.thick / 2, 0], act: { go: 'chip/real' } }), thing('skin', all('skin'), { at: [SEAM + 0.6 * MM, -CHIP.thick, 0] }),
        thing('road', wired(), { at: [SEAM, FLOOR - 12 * UM, 0], now: wired }), thing('silicon', all('silicon'), { at: [SEAM, FLOOR - UNDER.thick / 2, 0] }),
        ...['through', 'power'].map(id => { return thing(id, parts.filter(p => p.id === id && p.now && Math.abs(p.now[0] - SEAM) < 0.75 * MM).map(p => face_(p.now)).slice(0, 32)); }), thing('base', all('base', p => p.id === 'base' && p.stack === own)), ...['smallBumps', 'largeBumps'].map(id => thing(id, all(id), { at: [SEAM, all(id)[0][2], 0] })), thing('board', all('board', p => p.id === 'board' && !p.fine), { at: [SEAM, BOARD.top - 0.2 * MM, 0] })
      ];
    },
    pick(o, d, v) {
      lit = null; rests = 0.35;
      if (!inside() || (level > 0.05 && level < 0.95)) return null;
      const hit = meet(o, d), proud = isCut() ? 1.5 * UM : 40 * UM;
      if (!hit) return null;
      const p = hit.p, more = { ...v, ...left() }, say = (key, boxes, act = null, id = key) => ({ ...part('package', key, more), id, boxes, proud, act, now: () => place.spots().find(s => s.id === id)?.boxes ?? boxes });
      if (!isCut()) {
        /* the road lies under all of it: it is pointed at where the two nearly touch */
        const [x, , z] = o.map((c, k) => c + d[k] * hit.t);
        if (!(p && (p.id === 'board' || p.id === 'charge')) && Math.abs(Math.abs(x) - W - NEAR / 2) < 1.1 * MM && faces.some(i => PLACES[i].s === Math.sign(x) && Math.abs(z - PLACES[i].z) < edge * MM / 2 && lift[i] < 0.3)) { lit = 'road'; return say('road', []); }
        if (hit.chip) return say('chip', [chipBox()], { go: 'chip/real' });
        const i = p.stack ?? p.feet;   // where a stack was, too: a click there puts it back
        if (i !== undefined) lit = i;
        if (i !== undefined) return PLACES[i].blank ? say('blank', [whole(i)], takes(i)) : { ...say(here(i) ? 'memory' : 'memoryOff', [whole(i)], takes(i), 'memory'), now: () => [column(i)] };
        return p.id === 'fill' ? null : say(p.id, p.id === 'charge' ? [] : parts.filter(q => q.id === p.id && q.now).map(q => q.now));
      }
      if (hit.chip) return say('chip', [face_(chipBox())], { go: 'chip/real' });
      if (p.stack === own && p.f && !p.fine) { const f = p.f, on = !split || f < split; return say(on ? (f === STACK.chips ? 'topmost' : 'thin') : 'cutOff', on ? wayFrom(f) : [face_(p.now)], opens(f), 'memory'); }
      if (p.id === 'fill') return null;
      return say(p.id, p.id === 'road' ? wires.find(w => w.parts.includes(p)).parts.map(q => q.now).filter(Boolean) : p.id === 'board' ? [] : [face_(p.now)]);
    }
  };
  return place;

  /* only the face of the cut, near the seam, not all that lies behind it and out of sight */
  function face_(b) { return level > 0.5 && b ? [Math.max(b[0], SEAM - NEARBY), Math.min(b[1], SEAM + NEARBY), b[2], b[3], b[5] - 4 * UM, b[5] + 4 * UM] : b; }
  /* the way a number takes from memory chip f into the big chip: down a wire through all that lies under it, along the road,
     and up */
  function wayFrom(f) {
    const slab = face_(lists.doped.find(p => p.stack === own && p.f === f).now), w = wires[Math.min(wires.length - 1, 1)], x = columns.reduce((a, c) => (Math.abs(c - w.a) < Math.abs(a - w.a) ? c : a)), g = 4 * UM;
    return [slab, [x - g, x + g, FLOOR, FLOORS[f][0], 0, 3 * UM], [Math.min(x, w.a) - g, w.b, w.y - LINE, w.y, 0, 3 * UM], [x - g, x + g, w.y, FLOOR, 0, 3 * UM], [w.b - g, w.b + g, w.y, -CHIP.thick + CHIP.skin, 0, 3 * UM]];
  }
}
