/* The switch on the stage, at every level of visualization, as one object that changes continuously with the level
   dial (the core, "Levels of visualization").

   Real             the transistor among its neighbours, true size, true materials.
   Cutaway          a flat cut sweeps in to the middle of the sheets; every material turns one plain colour.
   Larger than life the oxide and the sheets swell so they can be seen; electrons flow when the gate is on.
   Idea             the chip shape goes: a hill the gate pushes down, and electrons that cross only while their
                    energy is above it.

   The place names materials, never colours: the look comes from the level's style (kit/styles.js). Geometry comes
   from layout.js, the electrons from electrons.js; both are pure. This file only draws. */

import { lamps } from '../../kit/boxes.js';
import { layout, cutBox, sizesAt, DEPTH, BARED, lidBox } from './layout.js';
import { SIZE } from './size.js';
import { createElectrons, hillAt, HILL_OFF, SOURCE, CROSS, DRAIN, LEAVE } from './electrons.js';
import { first as firstHit, along } from '../../kit/touch.js';
import { mix, smooth, middle, within } from '../stack/parts.js';
import { part, word } from '../../words/index.js';
import { MATERIALS, FLOWS, INK, PAPER, ACCENT, hexToRgb } from '../../kit/styles.js';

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
    idea: { span: 114, center: [0, 30, -6], tilt: 0.27, turn: 0.22 }
  }
};

/* where a level cut stands: from clear of everything down to the middle of the middle sheet */
export const lidHeight = (s, top) => mix(s.rise + s.contact + s.wire + 12, s.sheetY[1] + s.sheetThick / 2, top);

export function createSwitch(stage, kit) {
  const { THREE, scene } = stage;
  const group = new THREE.Group();
  scene.add(group);
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();

  /* one instanced mesh a material, for the switches drawn in full, and one more for the field beyond */
  const first = layout(0);
  const meshes = {}, farMeshes = {};
  const NAMES = Object.keys(first.parts);
  for (const name of NAMES) {
    meshes[name] = kit.mesh(group, first.parts[name].length, kit.materials[name], true);
    if (first.far[name].length) farMeshes[name] = kit.mesh(group, first.far[name].length, kit.materials[name], false);
  }

  /* where the supply comes in: the two contacts of the row in front that its rail stands on (places/gate). They stay blue
     when the rail has gone, so that whoever followed it down sees where it went */
  const { litLook, light } = lamps(THREE, kit), fedLook = litLook(), fed = kit.mesh(group, 2, fedLook, false);
  { const s = sizesAt(0); [-1, 1].forEach((k, i) => { const x = k * s.gatePitch / 2; kit.set(fed, i, [x - 7.6, x + 7.6, s.rise - 0.5, s.rise + s.contact + 0.7, s.rowPitch - SIZE.plug - 0.6, s.rowPitch + SIZE.plug + 0.6]); }); kit.sent(fed); }

  /* the electrons: a shaded ball, an ink rim for Idea, a soft glow for Larger than life */
  const bentSizes = sizesAt(1);
  const geo = {
    reach: bentSizes.reach, span: bentSizes.gatePitch - 2 * bentSizes.reach, lanes: bentSizes.sheets,
    /* where each sheet sits across the drain, so an electron leaves its sheet at the height it crossed at */
    laneU: bentSizes.sheetY.map(y => (y + bentSizes.sheetThick / 2 - 2.5) / (bentSizes.rise - 5))
  };
  const sim = createElectrons({ count: 64, seed: 7, geo });
  const N = sim.list.length;
  const ball = new THREE.SphereGeometry(1, 24, 16);
  const cyan = new THREE.Color(FLOWS.electron);
  const balls = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color: cyan, emissive: cyan, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0 }), N);
  const rims = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true }), N);
  const halo = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, 'rgba(20,174,232,0.55)');
    grad.addColorStop(0.45, 'rgba(20,174,232,0.16)');
    grad.addColorStop(1, 'rgba(20,174,232,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), N);
  })();
  for (const m of [balls, rims, halo]) { m.frustumCulled = false; group.add(m); }
  halo.renderOrder = 2;
  /* the heat each flip leaves, where the electrons give up their energy: drawn as a glow, as strong as the heat */
  const warm = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 2, 64, 64, 64), [r, gg, b] = hexToRgb(FLOWS.heat).map(v => Math.round(v * 255));
    grad.addColorStop(0, `rgba(${r},${gg},${b},0.8)`);
    grad.addColorStop(0.4, `rgba(${r},${gg},${b},0.3)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false }));
    m.renderOrder = 3; m.frustumCulled = false; m.visible = false;
    group.add(m);
    return m;
  })();
  let wasOn = false, pulse = 0;

  /* the hill of Idea: a paper slab whose top is the energy an electron needs at each place along the current */
  const XS = Array.from({ length: 129 }, (_, i) => -80 + i * 1.25);
  const tones = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 196, 196, 196, 255, 232, 232, 232, 255, 255, 255, 255, 255]), 4, 1);
  tones.minFilter = tones.magFilter = THREE.NearestFilter;
  tones.needsUpdate = true;
  const slabGeo = new THREE.BufferGeometry();
  const slabPos = new Float32Array(XS.length * 4 * 3);   // per x: top back, top front, front top, front bottom
  slabGeo.setAttribute('position', new THREE.BufferAttribute(slabPos, 3));
  const idx = [];
  for (let i = 0; i < XS.length - 1; i++) {
    const a = i * 4, b = a + 4;
    idx.push(a, a + 1, b + 1, a, b + 1, b);              // the top
    idx.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);  // the front
  }
  slabGeo.setIndex(idx);
  const slab = new THREE.Mesh(slabGeo, new THREE.MeshToonMaterial({ color: PAPER, gradientMap: tones, transparent: true }));
  const ribbon = (dash) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(XS.length * 2 * 3), 3));
    const ix = [];
    for (let i = 0; i < XS.length - 1; i++) if (!dash || i % 5 < 3) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix);
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: INK, transparent: true, side: THREE.DoubleSide }));
  };
  const inkLine = ribbon(false), offLine = ribbon(true);
  const plunger = new THREE.Mesh(unit, new THREE.MeshToonMaterial({ color: ACCENT, gradientMap: tones, transparent: true }));
  for (const m of [slab, inkLine, offLine, plunger]) { m.frustumCulled = false; m.visible = false; group.add(m); }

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
    const { parts, far } = layout(bend), P = SIZE.gatePitch, Z = SIZE.rowPitch;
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
    const { parts } = layout(bend);
    for (const name of NAMES) kit.rest(meshes[name], i => { const b = parts[name][i]; return b && name !== 'silicon' ? rests.of(name, (b[0] + b[1]) / 2, (b[4] + b[5]) / 2) : 0; });
  }

  let lastKey = '', crest = hillY(0, HILL_OFF, 1);   // how high the hill stands now
  const col = new THREE.Color();

  /* state: { level, weights, style, hill (kT, now), on (0 to 1), dt, camera, near: 0 while the zoom is too far out
     for the switches to show, 1 at the switch } */
  function update(state) {
    const { level, style } = state;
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
    const key = bend.toFixed(4) + '|' + cut.toFixed(3) + '|' + sink.toFixed(4) + '|' + top.toFixed(4) + '|' + bare.toFixed(3);
    if (key !== lastKey) {
      lastKey = key;
      const { parts, far } = layout(bend);
      /* what stands above the source and drain folds down first, then the neighbours sink, then the switch itself */
      const s0 = sizesAt(bend), near = SIZE.gatePitch - s0.reach;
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
    /* a real edge is a little round; a plain section is drawn crisp */
    /* this far out the switches are smaller than a dot: the place is not drawn */
    group.visible = state.near > 0;
    for (const name of NAMES) {
      meshes[name].visible = sink < 1;
      if (farMeshes[name]) farMeshes[name].visible = melt < 0.5;
    }
    /* where the level shows what flows, the gate is bright while it is on and dull while it is off */
    const gate = meshes.gate.material, flows = style.glow * (1 - smooth(0, 0.6, melt));
    gate.color.lerp(col.set('#8fa3cf'), 0.75 * flows * (1 - state.on));
    gate.emissive.set(ACCENT);
    gate.emissiveIntensity = 0.5 * flows * state.on;
    /* and the sheets light up with the colour of what flows through them, as strongly as the gate lets it flow */
    meshes.sheet.material.color.lerp(col.set('#a9e0fa'), 0.7 * flows * state.flow);

    /* the electrons */
    const show = smooth(1.35, 1.9, level) * own;
    balls.visible = rims.visible = halo.visible = show > 0.01;
    if (show > 0.01) {
      sim.step(state.dt, state.hill);
      const s = sizesAt(1), k = smooth(0.1, 0.9, melt), grow = smooth(0.4, 1, melt);
      const yBox = u => 2.5 + u * (s.rise - 5), laneY = l => s.sheetY[l] + s.sheetThick / 2;
      const srcMid = -(geo.reach + geo.span / 2), top = s.rise + s.contact * 0.9;
      const camQ = state.camera.quaternion;
      sim.list.forEach((p, i) => {
        /* each electron has a place at Larger than life (xL, yL) and a place at Idea (xI, yI); the level blends them */
        let xL = p.x, xI = wide(p.x), yL, yI, size = 1;
        const hillTop = x => hillY(x, state.hill, grow) + R + 0.5;
        if (p.state === SOURCE || p.state === DRAIN) {
          yL = yBox(p.u);
          yI = Math.max(hillTop(xI), (p.state === SOURCE ? FLOOR_S : FLOOR_D) + R + p.e * KT * (p.state === SOURCE ? 1 : 0.4));
        } else if (p.state === CROSS) {
          const a = smooth(0, 0.3, p.phase), b = Math.max(0, (p.phase - 0.3) / 0.7);
          xL = p.phase < 0.3 ? mix(p.from, -geo.reach, a) : mix(-geo.reach, geo.reach + 1.5, b);
          xI = p.phase < 0.3 ? mix(wide(p.from), -geo.reach, a) : xL;
          yL = mix(yBox(p.fromU), laneY(p.lane), a);
          yI = Math.max(hillTop(xI), mix(FLOOR_S + R + p.e * KT, hillTop(xI), a));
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
        }
        const x = mix(xL, xI, k), y = mix(yL, yI, k), z = mix(R + 0.3, -3.2, k), r = R * size * show;
        pos.set(x, y, z);
        balls.setMatrixAt(i, m4.compose(pos, quat.identity(), scl.setScalar(r)));
        rims.setMatrixAt(i, m4.compose(pos, quat.identity(), scl.setScalar(r * 1.16)));
        halo.setMatrixAt(i, m4.compose(pos, camQ, scl.setScalar(r * 5.2)));
      });
      for (const m of [balls, rims, halo]) m.instanceMatrix.needsUpdate = true;
      rims.material.opacity = smooth(0.2, 0.9, melt);
      halo.material.opacity = style.glow * (1 - 0.5 * k);
      balls.material.emissiveIntensity = 0.25 + 0.35 * style.glow;
    }

    /* the heat of a flip: a glow that flares each time the gate flips and fades before the next */
    if ((state.on > 0.5) !== wasOn) { wasOn = state.on > 0.5; pulse = 1; }
    pulse *= Math.exp(-state.dt / 0.4);
    const hot = style.glow * show * state.heat * pulse;
    warm.visible = hot > 0.01;
    if (warm.visible) {
      const s = sizesAt(1), k = smooth(0.1, 0.9, melt);
      warm.position.set(mix(geo.reach + 4, wide(geo.reach + 8), k), mix(s.sheetsTop / 2 + 4, FLOOR_D + 5, k), mix(R + 0.6, -3, k));
      warm.quaternion.copy(state.camera.quaternion);
      warm.scale.setScalar(mix(64, 44, k) * (0.75 + 0.25 * pulse));
      warm.material.opacity = Math.min(1, hot * 1.1);
    }

    /* the hill */
    const hillShow = smooth(0.45, 0.85, melt) * own;
    slab.visible = inkLine.visible = offLine.visible = plunger.visible = hillShow > 0.01;
    if (hillShow > 0.01) {
      const grow = smooth(0.4, 1, melt), bottom = FLOOR_D - 9;
      const lp = inkLine.geometry.attributes.position.array, op = offLine.geometry.attributes.position.array;
      /* an ink line keeps its thickness on a slope: it is drawn across the line, not straight up */
      const across = (f, x) => { const d = (f(x + 0.4) - f(x - 0.4)) / 0.8, n = Math.hypot(1, d); return [-d / n, 1 / n]; };
      const now = x => hillY(x, state.hill, grow), off = x => hillY(x, HILL_OFF, grow);
      XS.forEach((x, i) => {
        const y = now(x), o = i * 12, [nx, ny] = across(now, x), yo = off(x), [mx, my] = across(off, x);
        slabPos.set([x, y, -SLAB, x, y, 0, x, y, 0, x, bottom, 0], o);
        lp.set([x + nx * 0.3, y + ny * 0.3, 0.05, x - nx * 0.3, y - ny * 0.3, 0.05], i * 6);
        op.set([x + mx * 0.16, yo + my * 0.16, 0.1, x - mx * 0.16, yo - my * 0.16, 0.1], i * 6);
      });
      slabGeo.attributes.position.needsUpdate = true;
      slabGeo.computeVertexNormals();
      inkLine.geometry.attributes.position.needsUpdate = true;
      offLine.geometry.attributes.position.needsUpdate = true;
      slab.material.opacity = hillShow;
      inkLine.material.opacity = hillShow;
      offLine.material.opacity = hillShow * 0.4;
      /* the gate, now a block that presses the hill down */
      const y0 = crest = hillY(0, state.hill, grow), s = sizesAt(1);
      const from = [(s.sheetsTop + s.gateTop) / 2 + s.oxide / 2, s.gateTop - s.sheetsTop - s.oxide];
      const h = mix(from[1], 16, grow), yc = mix(from[0], y0 + 0.4 + h / 2, grow);
      plunger.position.set(0, yc, mix(-s.side / 2, -SLAB + 6, grow));
      plunger.scale.set(SIZE.gateLength, h, mix(s.side, 12, grow));
      plunger.material.opacity = hillShow;
    }
  }

  /* names on the picture, for the frame to place: each belongs to a level and fades with it */
  function labels(w) {
    const t = sizesAt(0), b = sizesAt(1), up = t.rise + t.contact + t.wire, pitch = SIZE.gatePitch, gap = SIZE.rowPitch / 2;
    const name = id => ({ id, text: word(`switch.labels.${id}`) });
    return [
      { ...name('gate'), at: [-pitch, t.gateTop, gap], w: w.real },
      { ...name('copper'), at: [pitch * 1.5, up, BARED - 7.5], w: w.real },
      { ...name('fed'), at: [-pitch * 0.5, t.rise + t.contact * 0.5, SIZE.rowPitch + SIZE.plug], w: w.real, left: true },
      { ...name('gate'), at: [0, t.gateTop, 0], w: w.cutaway },
      { ...name('source'), at: [-pitch / 2, t.rise * 0.22, 0], w: w.cutaway, on: true },
      { ...name('drain'), at: [pitch / 2, t.rise * 0.22, 0], w: w.cutaway, on: true },
      { ...name('nanosheet'), at: [-8.5, t.sheetY[2] + t.sheetThick / 2, 0], w: w.cutaway, on: true, left: true },
      { ...name('contact'), at: [pitch * 0.5, t.rise + t.contact * 0.5, 0], w: w.cutaway, on: true },
      { ...name('silicon'), at: [pitch * 1.6, -16, 0], w: w.cutaway, on: true },
      { ...name('electrons'), at: [-pitch / 2, b.rise, 0], w: w.larger },
      { ...name('oxide'), at: [0, b.sheetY[2] + b.sheetThick + b.oxide / 2, 0], w: w.larger, tiny: true },
      { ...name('heat'), at: [geo.reach + 4, -4, 0], w: w.larger, down: true }
    ];
  }

  /* the scale bars: true size is shown with a bar wherever the level keeps it */
  function bars(w) {
    const t = sizesAt(0);
    return [
      { from: [SIZE.gatePitch, t.gateTop, SIZE.rowPitch / 2], to: [2 * SIZE.gatePitch, t.gateTop, SIZE.rowPitch / 2], text: word('switch.labels.pitch', { size: SIZE.gatePitch }), w: w.real },
      { from: [-SIZE.gateLength / 2, -7, 0], to: [SIZE.gateLength / 2, -7, 0], text: word('switch.labels.length', { size: SIZE.gateLength }), w: w.cutaway }
    ];
  }

  /* what lies under the pointer. The boxes are the ones drawn, cut where the picture is cut */
  const lists = {};
  const listAt = level => {
    const key = level < 0.5 ? 'real' : level < 1.5 ? 'cutaway' : 'larger';
    return lists[key] ??= (() => {
      const { parts, far } = layout(key === 'larger' ? 1 : 0), out = [];
      for (const set of [parts, far]) for (const [name, list] of Object.entries(set)) for (const b of list) { const c = key === 'real' ? b : cutBox(b, 0); if (c) out.push(Object.assign([...c], { part: name })); }
      return out;
    })();
  };
  function pick(o, d, level, v) {
    const flip = { flip: 0 };
    if (level > 2.5) return firstHit(o, d, [[-46, 46, 8, 66, -SLAB, 2]]) ? { ...part('switch', 'hill', v), boxes: [], act: flip } : null;
    const list = listAt(level), hit = firstHit(o, d, list);
    if (!hit) return null;
    const b = list[hit.i], mid = (b[0] + b[1]) / 2, ours = Math.abs(mid) < SIZE.gatePitch && Math.abs((b[4] + Math.min(b[5], SIZE.sheetWidth / 2)) / 2) < SIZE.rowPitch / 2;
    if (b.part === 'silicon') return level < 0.5 ? null : { ...part('switch', 'silicon', v), boxes: [] };
    const key = b.part === 'doped' || b.part === 'sige' ? (ours && level > 0.5 ? (mid < 0 ? 'source' : 'drain') : 'ends') : b.part;
    /* a gate runs the whole depth of the field: only the part near the pointer is lit */
    const at = along(o, d, hit.t), box = [b[0], b[1], b[2], b[3], Math.max(b[4], at[2] - 60), Math.min(b[5], at[2] + 60)];
    if (b.part === 'copper') { box[0] = Math.max(b[0], at[0] - 150); box[1] = Math.min(b[1], at[0] + 150); }
    return { ...part('switch', key, v), boxes: [box], proud: 0.4, act: b.part === 'gate' ? flip : null };
  }

  /* where its things lie (kit/things.js): those of the switch in the middle, a row deep. What flows has no edge: the crowd at
     the source, the glow at the drain, the hill with the block on it */
  function spots(level) {
    const s = sizesAt(level < 1.5 ? 0 : 1), P = SIZE.gatePitch / 2, Z = SIZE.rowPitch, list = listAt(level), flip = { flip: 0 };
    const box = (id, name, part, x0, x1, more, z = 0) => { const boxes = list.filter(b => part.includes(b.part)).map(b => within(b, [x0, x1, -60, 1e3, z - Z / 2, z + Z / 2])).filter(Boolean); return { id, name, boxes, at: middle(boxes), ...more }; };
    if (level > 2.5) return [{ id: 'hill', at: [0, crest, -SLAB / 2], r: 20, act: flip }, { id: 'electrons', at: [wide(-P), FLOOR_S + R + KT, -3.2], r: 20 }];
    const gate = box('gate', 'gate', 'gate', -s.half, s.half, { act: flip }), spacer = box('spacer', null, 'spacer', -s.reach, s.reach);
    /* at Real the contacts the supply comes in by, a row in front; and of the first copper wires what the picture shows */
    const plug = box('contact', ['contact', 'fed'], 'contact', -P - 8, P + 8, null, level < 0.5 ? Z : 0), copper = box('copper', 'copper', 'copper', P - 150, P + 150, null, BARED - Z / 2);
    if (level < 0.5) return [gate, plug, copper, box('ends', null, ['doped', 'sige'], -P * 2, P * 2), spacer];
    const parts = [gate, box('source', 'source', ['doped'], -P * 2, 0, { as: ['ends'] }), box('drain', 'drain', ['doped'], 0, P * 2), box('sheet', 'nanosheet', 'sheet', -s.reach, s.reach), box('oxide', 'oxide', 'oxide', -s.half, s.half), spacer, plug, box('silicon', 'silicon', 'silicon', -150, 150), copper];
    return level < 1.5 ? parts : [...parts, { id: 'electrons', name: 'electrons', at: [-P, s.rise / 2, R], r: s.rise * 0.55 }, { id: 'heat', name: 'heat', at: [geo.reach + 4, s.sheetsTop / 2 + 4, R], r: 26 }];
  }

  return { group, update, labels, bars, view, sim, pick, spots };
}

export { hillAt };
