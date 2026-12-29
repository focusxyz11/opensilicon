/* The switch on the stage, at every level, as one object that changes with the level dial. At Real it stands among its
   neighbours; at Cutaway a flat cut sweeps in to the middle of the sheets; at Larger than life the oxide and the sheets
   swell, and electrons flow while the gate is on; at Idea its shape goes, and what is left is a hill the gate pushes down.

   The place names materials, never colours: the look comes from the level's style (kit/styles.js). Geometry comes
   from layout.js, the electrons from electrons.js; both are pure. This file only draws. */

import { lamps } from '../../kit/boxes.js';
import { createMarks } from '../../kit/marks.js';
import { layout, cutBox, sizesAt, DEPTH, BARED, lidBox } from './layout.js';
import { SIZE } from './size.js';
import { createElectrons, hillAt, HILL_OFF, SOURCE, CROSS, DRAIN, LEAVE } from './electrons.js';
import { first as firstHit, along } from '../../kit/touch.js';
import { mix, smooth, middle, within } from '../stack/parts.js';
import { part, word } from '../../words/index.js';
import { POSE } from '../fold/state.js';
import { createMade } from '../hold/index.js';
import { createNames } from '../hold/names.js';
import { FLOWS, ACCENT } from '../../kit/styles.js';

const R = 1.5;            // nm: how large an electron is drawn (it has no size; Larger than life marks it)
const KT = 4.0;           // nm of height for one kT of energy, at Idea
const FLOOR_S = 24, FLOOR_D = 15;   // the source's and the drain's floors at Idea
const SLAB = 20;          // the depth of the paper hill

export const view = {
  /* where the camera stands at each level; they blend with the level dial */
  frames: {
    real: { span: 300, center: [0, 36, 0], tilt: 0.34, turn: 0.56 },
    cutaway: { span: 215, center: [0, 44, 0], tilt: 0.14, turn: 0.26 },
    larger: { span: 112, center: [0, 36, 0], tilt: 0.08, turn: 0.1 },
    idea: { span: 126, center: [0, 34, -6], tilt: 0.27, turn: 0.22 }
  }
};

/* where a level cut stands: from clear of everything down to the middle of the middle sheet */
export const lidHeight = (s, top) => mix(s.rise + s.contact + s.wire + 12, s.sheetY[1] + s.sheetThick / 2, top);

export function createSwitch(stage, kit) {
  const { THREE, scene } = stage, marks = createMarks(stage);
  const group = new THREE.Group();
  scene.add(group);

  /* a mesh for each material, and one more for the field beyond */
  const first = layout(0);
  const meshes = {}, farMeshes = {};
  const NAMES = Object.keys(first.parts);
  for (const name of NAMES) {
    meshes[name] = kit.mesh(group, first.parts[name].length, kit.materials[name], true);
    if (first.far[name].length) farMeshes[name] = kit.mesh(group, first.far[name].length, kit.materials[name], false);
  }

  /* where the supply comes in: the two contacts its rail stands on (places/gate). They stay blue when the rail has gone */
  const { litLook, light } = lamps(THREE, kit), fedLook = litLook(), fed = kit.mesh(group, 2, fedLook, false);
  { const s = sizesAt(0); [-1, 1].forEach((k, i) => { const x = k * s.gatePitch / 2; kit.set(fed, i, [x - 7.6, x + 7.6, s.rise - 0.5, s.rise + s.contact + 0.7, s.rowPitch - SIZE.plug - 0.6, s.rowPitch + SIZE.plug + 0.6]); }); kit.sent(fed); }

  const made = createMade(), sizes = b => sizesAt(b, made.now), bentSizes = sizesAt(1);   // made: what the hand has changed
  const geo = {
    reach: bentSizes.reach, span: bentSizes.gatePitch - 2 * bentSizes.reach, lanes: bentSizes.sheets,
    /* where each sheet sits across the drain, so an electron leaves its sheet at the height it crossed at */
    laneU: bentSizes.sheetY.map(y => (y + bentSizes.sheetThick / 2 - 2.5) / (bentSizes.rise - 5))
  };
  const sim = createElectrons({ count: 64, seed: 7, geo });
  const dots = marks.electrons(group, sim.list.length);
  /* the heat each flip leaves, where the electrons give up their energy: drawn as a glow, as strong as the heat */
  const warm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: marks.glow(FLOWS.heat, 2, 0.8, 0.4, 0.3), transparent: true, depthWrite: false, depthTest: false, fog: false }));
  warm.renderOrder = 3; warm.frustumCulled = warm.visible = false;
  group.add(warm);
  /* while heat is followed over the hill, what each electron has of it glows behind it: who glows most gets over */
  const share = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: marks.glow(FLOWS.heat, 10, 0.95, 0.5, 0.4), transparent: true, depthWrite: false, fog: false }), sim.list.length), m4 = new THREE.Matrix4(), size3 = new THREE.Vector3(), at3 = new THREE.Vector3();
  share.renderOrder = 1; share.frustumCulled = share.visible = false; group.add(share);
  let shared = 0;
  const lines = marks.strokes(group, 3);   // from two of the names to what they mean (places/hold/names.js)
  let wasOn = false, pulse = 0;

  /* the hill of Idea: a paper slab whose top is the energy an electron needs at each place
     along the current; and the gate, now a block that presses it down */
  const XS = Array.from({ length: 129 }, (_, i) => -80 + i * 1.25);
  const slab = marks.profile(group, XS, SLAB), plunger = marks.block(group);

  /* Idea has no size, so the source and the drain are given room: beyond the gate, lengths are drawn 1.9 times */
  const wide = x => Math.sign(x) * (Math.abs(x) <= geo.reach ? Math.abs(x) : geo.reach + (Math.abs(x) - geo.reach) * 1.9);
  const bump = x => Math.exp(-((x / 8.5) ** 2));
  const base = x => FLOOR_S - (FLOOR_S - FLOOR_D) * smooth(-2, 16, x);
  const hillY = (x, kT, grow) => base(x) + kT * KT * bump(x) * grow;

  /* followed: heat is made where the current leaves a switch, at its drain. Ours and any the gate names are as hot as
     told; of the neighbours some are busy just now, which ones is drawn */
  let warmKey = '';
  function warmth(spots, bend) {
    const key = JSON.stringify(spots) + bend.toFixed(2);
    if (key === warmKey) return;
    warmKey = key;
    const { parts, far } = layout(bend, made.now), P = SIZE.gatePitch, Z = SIZE.rowPitch;
    for (const [set, from] of [[meshes, parts], [farMeshes, far]]) for (const name of ['doped', 'sige']) if (set[name]) kit.warm(set[name], i => {
      const b = from[name][i];
      if (!b) return 0;
      const x = (b[0] + b[1]) / 2, z = Math.round((b[4] + b[5]) / 2 / Z) * Z, s = spots.at.find(s => Math.abs(s[0] - x) < P / 2 && Math.abs(s[1] - z) < Z / 2);
      if (s) return s[2];
      const r = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      return r > 0.62 ? spots.others * (0.35 + 0.65 * (r - 0.62) / 0.38) : 0;
    });
  }

  /* what is not meant just now rests (kit/boxes.js): of the field all of it; of the switches drawn in full, all but the
     one in the middle, or what another place on this ground says. rests: { key, of(material, x, z) → 0 to 1 } */
  let restKey = '';
  const own_ = { key: 'switch', of: (name, x, z) => (Math.abs(x) < SIZE.gatePitch * 0.7 && z > -SIZE.rowPitch * 0.6 && z < SIZE.rowPitch * 0.4 ? 0 : 1) };
  for (const name of Object.keys(farMeshes)) kit.rest(farMeshes[name], () => 1);
  function resting(rests, bend) {
    const key = `${rests.key}|${bend.toFixed(2)}`;
    if (key === restKey) return;
    restKey = key;
    const { parts } = layout(bend, made.now);
    for (const name of NAMES) kit.rest(meshes[name], i => { const b = parts[name][i]; return b && name !== 'silicon' ? rests.of(name, (b[0] + b[1]) / 2, (b[4] + b[5]) / 2) : 0; });
  }

  let lastKey = '', crest = hillY(0, HILL_OFF, 1);   // how high the hill stands now
  POSE.switch = { group, y: x => base(x) + (crest - base(0)) * bump(x), push: 1, whole() { made.whole(); tipped = null; was = 0; }, pick: (o, d, v) => pick(o, d, 3, v), spots: () => spots(3), telling: () => tipped !== null && { on: tipped === 1, text: word(tipped ? 'lab.frame.gateOn' : 'lab.frame.gateOff') } };
  let tipped = null, lean = 0, was = 0;
  const tip = { do() { tipped = 1 - tipped; } };
  const cut_ = l => l > 0.5 && l < 1.5;
  const col = new THREE.Color();

  /* state: { level, weights, style, hill (kT, now), on (0 to 1), dt, camera, near: 0 while the zoom is too far out
     for the switches to show, 1 at the switch } */
  function update(state) {
    const { level, style } = state;
    made.step(state.dt, state.own !== 0 && level > 0.5, cut_(level));
    /* at Idea it answers to the hand alone (places/gate/hand.js): as one came, or, straight from elsewhere, shut */
    if (level <= 2.5 || state.own === 0) tipped = null;
    else if (tipped === null) { const came = was > 1.9; tipped = came && state.on > 0.5 ? 1 : 0; lean = came ? state.on : 0; }
    was = level;
    lean += ((tipped ?? lean) - lean) * (1 - Math.exp(-state.dt / 0.12));
    const on = tipped === null ? state.on : lean, hill = made.hill(tipped === null ? state.hill : hillAt(lean, POSE.switch.push));
    geo.reach = sizes(1).reach; geo.span = SIZE.gatePitch - 2 * geo.reach;
    /* another place standing on the same ground (the gate) may ask for its own bend, its own sinking and its own cut,
       a level one from above (top: 0 none, 1 down to the middle sheet), and for the switch's own marks to stay off */
    const blue = (state.fed ?? 0) * smooth(0.4, 0.1, level);
    fed.visible = blue > 0.01;
    if (fed.visible) { light(fedLook, state.power); fedLook.opacity = blue; }
    const bend = state.bend ?? smooth(1.05, 1.95, level), melt = state.melt ?? Math.max(0, level - 2), top = state.top ?? 0, own = state.own ?? 1;
    const cut = level >= 1 ? 0 : DEPTH * (1 - Math.max(smooth(0.08, 0.92, level), state.open ?? 0)), bare = state.bare ?? 0;
    /* toward Idea the chip shape goes: every part, turning paper-white, sinks into the floor the hill stands on */
    const sink = Math.min(1, melt / 0.6);

    if (state.spots) warmth(state.spots, bend);
    resting(state.rests ?? own_, bend);

    /* the boxes: only when the bend, the cut or the sinking moved */
    const key = bend.toFixed(4) + '|' + cut.toFixed(3) + '|' + sink.toFixed(4) + '|' + top.toFixed(4) + '|' + bare.toFixed(3) + made.key();
    if (key !== lastKey) {
      lastKey = key;
      const { parts, far } = layout(bend, made.now);
      /* what stands above the source and drain folds down first, then the neighbours sink, then the switch itself */
      const s0 = sizes(bend), near = SIZE.gatePitch - s0.reach;
      const lidAt = lidHeight(s0, top), lid = b => (top > 0 ? lidBox(b, lidAt) : b);
      const down = b => {
        if (!b || melt <= 0) return b;
        const mid = (b[0] + b[1]) / 2, far = Math.abs(mid) > near || b[5] < -s0.side - 1;
        const fold = b[2] >= s0.rise - 0.01 ? smooth(0, 0.3, melt) : 0;
        const go = far ? smooth(0.02, 0.35, melt) : smooth(0.2, 0.58, melt); // gone before the hill comes
        if (fold >= 1 || go >= 1) return null;
        const to = base(wide(mid)) - 1, y1 = mix(b[3], b[2], fold);
        return [b[0], b[1], mix(b[2], Math.min(b[2], to), go), mix(y1, Math.min(y1, to), go), b[4], b[5]];
      };
      /* on the way to the atoms the solid of the middle sheet draws back from the cut, and they stand in its place (places/atom) */
      const back = b => (b && bare > 0 && b[2] === s0.sheetY[1] && b[5] === 0 && Math.abs(b[0] + b[1]) < 1 ? [...b.slice(0, 5), -bare] : b);
      for (const [set, from] of [[meshes, parts], [farMeshes, far]]) {
        for (const name of Object.keys(set)) {
          const mesh = set[name];
          from[name].forEach((b, i) => kit.set(mesh, i, down(lid(back(cut >= DEPTH ? b : cutBox(b, cut))))));
          kit.sent(mesh);
        }
      }
    }
    /* this far out the switches are smaller than a dot: the place is not drawn */
    group.visible = state.near > 0;
    for (const name of NAMES) {
      meshes[name].visible = sink < 1;
      if (farMeshes[name]) farMeshes[name].visible = melt < 0.5;
    }
    /* where the level shows what flows, the gate is bright while it is on and dull while it is off */
    const gate = meshes.gate.material, flows = style.glow * (1 - smooth(0, 0.6, melt));
    /* and where it only stands there cut open, its blue is as strong as the voltage */
    const weak = Math.max(smooth(0.6, 1, level) * smooth(1.3, 1, level), top * (1 - bend)) * Math.max(0.85 * (1 - (state.power ?? 1)), 0.92 * made.pale());
    for (const c of [gate.color, gate.userData.side]) c.lerp(col.set('#c2c6cf'), Math.max(weak, 0.92 * flows * (1 - state.on)));
    gate.emissive.set(ACCENT);
    gate.emissiveIntensity = 0.5 * flows * state.on;
    /* and the sheets light up with the colour of what flows through them, as strongly as the gate lets it flow */
    for (const c of [meshes.sheet.material.color, meshes.sheet.material.userData.side]) c.lerp(col.set('#a9e0fa'), Math.max(0.7 * flows * state.flow, made.lit()));

    leads(sizes(bend), POSE.switch.close, bend > 0.6).forEach((b, i) => lines.put(i, b ?? [0, 0.01, 0, 0.01, -9, -8.9]));
    lines.done(own * smooth(0.8, 1, level) * smooth(2.15, 2, level));

    /* the electrons */
    const show = smooth(1.35, 1.9, level) * own;
    dots.show(show > 0.01);
    if (show <= 0.01) share.visible = false;
    if (show > 0.01) {
      sim.step(state.dt, hill);
      const s = sizes(1), k = smooth(0.1, 0.9, melt), grow = smooth(0.4, 1, melt);
      shared += ((state.spots && melt > 0 ? 1 : 0) - shared) * (1 - Math.exp(-state.dt / 0.3));
      share.visible = shared * k > 0.01; share.material.opacity = shared * k;
      const yBox = u => 2.5 + u * (s.rise - 5), laneY = l => s.sheetY[l] + s.sheetThick / 2;
      const srcMid = -(geo.reach + geo.span / 2), top = s.rise + s.contact * 0.9;
      dots.facing(state.camera);
      sim.list.forEach((p, i) => {
        /* each electron has a place at Larger than life (xL, yL) and a place at Idea (xI, yI); the level blends them */
        let xL = p.x, xI = wide(p.x), yL, yI, size = 1;
        const hillTop = x => hillY(x, hill, grow) + R + 0.5;
        if (p.state === SOURCE || p.state === DRAIN) {
          yL = yBox(p.u);
          yI = Math.max(hillTop(xI), (p.state === SOURCE ? FLOOR_S : FLOOR_D) + R + p.e * KT * (p.state === SOURCE ? 1 : 0.4));
        } else if (p.state === CROSS) {
          const a = smooth(0, 0.3, p.phase), b = Math.max(0, (p.phase - 0.3) / 0.7);
          xL = p.phase < 0.3 ? mix(p.from, -geo.reach, a) : mix(-geo.reach, geo.reach + 1.5, b);
          xI = p.phase < 0.3 ? mix(wide(p.from), -geo.reach, a) : xL;
          yL = mix(yBox(p.fromU), laneY(p.lane), a);
          yI = Math.max(hillTop(xI), mix(FLOOR_S + R + p.e * KT, hillTop(xI), a));
          /* where the skin is thin some never arrive: they go up through it, into the gate */
          const into = smooth(0.25, 0.7, b);
          if (b === 0) p.lost = made.lost(p.fromU);
          if (p.lost && melt === 0) { yL += (s.sheetThick / 2 + s.oxide + 3) * into; xL = mix(xL, -geo.reach / 2 + geo.reach * p.fromU, into); size = 1 - smooth(0.7, 1, into); }
        } else if (p.state === LEAVE) {
          xL = mix(p.x, -srcMid, p.phase);
          xI = wide(p.x) + 18 * p.phase;
          yL = mix(yBox(p.u), top, p.phase);
          yI = FLOOR_D + R + p.e * KT * 0.4 * (1 - p.phase);
          size = 1 - p.phase;
        } else {
          xL = srcMid;
          xI = mix(wide(srcMid) - 30, wide(srcMid), p.phase);
          yL = mix(top, yBox(p.u), p.phase);
          yI = FLOOR_S + R + p.e * KT * p.phase;
          size = p.phase;
          p.lost = false;
        }
        if (p.lost && p.state !== CROSS && melt === 0) size = 0;
        dots.put(i, mix(xL, xI, k), mix(yL, yI, k), mix(R + 0.3, -3.2, k), R * size * show);
        if (share.visible) share.setMatrixAt(i, m4.compose(at3.set(mix(xL, xI, k), mix(yL, yI, k), -3.4), state.camera.quaternion, size3.setScalar(R * size * (1.6 + 2.4 * Math.min(p.e, 4)))));
      });
      share.instanceMatrix.needsUpdate = true;
      dots.done(smooth(0.2, 0.9, melt), style.glow * (1 - 0.5 * k) * (1 - shared * k), style.glow);
    }

    /* the heat of a flip: a glow that flares each time the gate flips and fades before the next */
    if ((on > 0.5) !== wasOn) { wasOn = on > 0.5; pulse = 1; }
    pulse *= Math.exp(-state.dt / 0.4);
    const hot = style.glow * show * state.heat * pulse;
    warm.visible = hot > 0.01;
    if (warm.visible) {
      const s = sizes(1), k = smooth(0.1, 0.9, melt);
      warm.position.set(mix(geo.reach + 4, wide(geo.reach + 8), k), mix(s.sheetsTop / 2 + 4, FLOOR_D + 5, k), mix(R + 0.6, -3, k));
      warm.quaternion.copy(state.camera.quaternion);
      warm.scale.setScalar(mix(64, 44, k) * (0.75 + 0.25 * pulse));
      warm.material.opacity = Math.min(1, hot * 1.1);
    }

    /* the hill */
    const hillShow = smooth(0.45, 0.85, melt) * own;
    slab.set(x => hillY(x, hill, smooth(0.4, 1, melt)), FLOOR_D - 9, hillShow);
    plunger.visible = hillShow > 0.01;
    if (plunger.visible) {
      const grow = smooth(0.4, 1, melt);
      const y0 = crest = hillY(0, hill, grow), s = sizes(1);
      const from = [(s.sheetsTop + s.gateTop) / 2 + s.oxide / 2, s.gateTop - s.sheetsTop - s.oxide];
      const h = mix(from[1], 16, grow), yc = mix(from[0], y0 + 0.4 + h / 2, grow);
      plunger.position.set(0, yc, mix(-s.side / 2, -SLAB + 6, grow));
      plunger.scale.set(s.gateLength, h, mix(s.side, 12, grow));
      plunger.material.opacity = hillShow;
      plunger.material.color.set(ACCENT).lerp(col.set('#c2c6cf'), 0.92 * (1 - on));   // grey while it is off, as at every level
    }
  }

  const { labels, bars, leads } = createNames(made, { crest: () => crest, floors: [FLOOR_S, FLOOR_D], slab: SLAB });

  /* what lies under the pointer. The boxes are the ones drawn, cut where the picture is cut */
  const lists = {};
  const listAt = level => {
    const kind = level < 0.5 ? 'real' : level < 1.5 ? 'cutaway' : 'larger', key = kind + made.key();
    if (lists.key !== key) Object.assign(lists, { key, all: (() => {
      const { parts, far } = layout(kind === 'larger' ? 1 : 0, made.now), out = [];
      for (const set of [parts, far]) for (const [name, list] of Object.entries(set)) for (const b of list) { const c = kind === 'real' ? b : cutBox(b, 0); if (c) out.push(Object.assign([...c], { part: name })); }
      return out;
    })() });
    return lists.all;
  };
  /* at Idea the gate is met wherever it goes, down or up: so a second click at the same spot lifts it again */
  function pick(o, d, level, v) {
    const flip = cut_(level) ? made.shut : { flip: 0 };
    if (level > 2.5) { const hit = firstHit(o, d, [[...pressing().slice(0, 3), hillY(0, HILL_OFF, 1) + 16.4, -SLAB, 12 - SLAB], [-46, 46, 8, crest + 4, -SLAB, 2]]); return hit ? { ...part('switch', hit.i ? 'hill' : 'gate', v), boxes: [], act: tip } : null; }
    const list = listAt(level), hit = firstHit(o, d, list);
    if (!hit) return null;
    const b = list[hit.i], mid = (b[0] + b[1]) / 2, ours = Math.abs(mid) < SIZE.gatePitch && Math.abs((b[4] + Math.min(b[5], SIZE.sheetWidth / 2)) / 2) < SIZE.rowPitch / 2;
    if (b.part === 'silicon') return level < 0.5 ? null : { ...part('switch', 'silicon', v), boxes: [] };
    const key = b.part === 'doped' || b.part === 'sige' ? (ours && level > 0.5 ? (mid < 0 ? 'source' : 'drain') : 'ends') : b.part;
    /* a gate runs the whole depth of the field: only the part near the pointer is lit */
    const at = along(o, d, hit.t), box = [b[0], b[1], b[2], b[3], Math.max(b[4], at[2] - 60), Math.min(b[5], at[2] + 60)];
    if (b.part === 'copper') { box[0] = Math.max(b[0], at[0] - 150); box[1] = Math.min(b[1], at[0] + 150); }
    return { ...part('switch', key, v), boxes: [box], proud: 0.4, ...(level > 0.5 && ours && made.acts[b.part] ? { act: made.acts[b.part], whole: made.held(b.part, level < 1.5 ? 0 : 1).boxes } : { act: b.part === 'gate' ? flip : null }) };
  }
  const pressing = () => [-made.now.long / 2, made.now.long / 2, crest + 0.4, crest + 16.4, -SLAB, 12 - SLAB];   // the gate at Idea: a block on the hill

  /* where its things lie (kit/things.js): those of the switch in the middle, a row deep. What flows has no edge: the crowd at
     the source, the glow at the drain, the hill with the block on it */
  function spots(level) {
    const s = sizes(level < 1.5 ? 0 : 1), P = SIZE.gatePitch / 2, Z = SIZE.rowPitch, list = listAt(level), flip = cut_(level) ? { ...made.shut, says: () => word('lab.closer.flip') } : { flip: 0 };
    const box = (id, name, part, x0, x1, more, z = 0) => { const boxes = list.filter(b => part.includes(b.part)).map(b => within(b, [x0, x1, -60, 1e3, z - Z / 2, z + Z / 2])).filter(Boolean); return { id, name, boxes, at: middle(boxes), ...more }; };
    const press = { ...tip, says: () => word('lab.closer.flip') };
    if (level > 2.5) return [{ id: 'gate', name: 'gate', boxes: [pressing(), [-80, 80, FLOOR_D - 9, crest, -SLAB, 2]],   // with the hill it presses, and who gets over
      at: [0, crest + 8, -SLAB / 2], act: press }, { id: 'hill', name: 'hill', at: [0, crest - 6, -SLAB / 2], r: 20, act: press }, { id: 'electrons', at: [wide(-P), FLOOR_S + R + KT, -3.2], r: 20 }, { id: 'source', name: 'source', at: [-56, FLOOR_S, -SLAB / 2], r: 18 }, { id: 'drain', name: 'drain', at: [54, FLOOR_D, -SLAB / 2], r: 18 }];
    const gate = box('gate', 'gate', 'gate', -s.half, s.half, { act: flip }), spacer = box('spacer', null, 'spacer', -s.reach, s.reach);
    /* of the first copper wires what the picture shows */
    const plug = box('contact', 'contact', 'contact', -P - 8, P + 8), copper = box('copper', 'copper', 'copper', P - 150, P + 150, null, BARED - Z / 2);
    if (level < 0.5) return [gate, plug, copper, box('ends', null, ['doped', 'sige'], -P * 2, P * 2), spacer];
    /* at work, with both ends and those who cross between them: what a flip does is seen there */
    if (level > 1.5) gate.boxes.push([-geo.reach - geo.span, geo.reach + geo.span, 0, s.rise, -s.side, R * 2 + 0.6]);
    const parts = [gate, box('source', 'source', ['doped'], -P * 2, 0, { as: ['ends'] }), box('drain', 'drain', ['doped'], 0, P * 2), made.held('sheet', level < 1.5 ? 0 : 1), made.held('oxide', level < 1.5 ? 0 : 1), spacer, plug, box('silicon', null, 'silicon', -150, 150), copper];
    return level < 1.5 ? parts : [...parts, { id: 'electrons', name: 'electrons', at: [-P, s.rise / 2, R], r: s.rise * 0.55, boxes: gate.boxes.slice(-1), act: flip }, { id: 'heat', at: [geo.reach + 4, s.sheetsTop / 2 + 4, R], r: 26 }];
  }

  /* the one switch the way down leads to, at true size, with what stands on its ends */
  const whole = () => listAt(0).filter(b => ['gate', 'spacer', 'doped', 'sige', 'contact'].includes(b.part)).map(b => within(b, [-SIZE.gatePitch / 2 - 8, SIZE.gatePitch / 2 + 8, -60, 1e3, -SIZE.rowPitch / 2, SIZE.rowPitch / 2])).filter(Boolean);

  return { group, update, labels, bars, view, sim, pick, spots, whole };
}

export { hillAt };
