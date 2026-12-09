/* The switch as one object: its parts and the forms they take. From the old repo's src/v2/switch3d.js (the dive's
   transistor, cut open at the front: current runs from source to drain through sheets of silicon, the gate wraps
   round each with a skin of insulator between), in its units and its materials. The forms:

     built({ shape, gate, ferro })   the device, larger than life; shape is how the gate grips the channel
                                     ('planar', 'fin', 'gaa', 'cfet', 'sheet': the engine's shapes)
     sketch()                        the idea alone: the device sinks away, source and drain become the two levels of
                                     energy, and the channel becomes the hill between them (the hill is its own mesh)
     layout({ width, length })       SkyWater's 130 nm transistor from above, to scale: the gate strip across the
                                     active area, W wide and L long

   Each form also says where electrons run (lanes) and where words can stand (anchors). Aiming for:
   places/switch/ (the place's cell content), drawn by the five columns, once #23 is approved. */

/* the dive's device: the cut plane at the front, the back, and the three sheets' heights */
const CUT = 0.05, BACK = -1.65, TOP = 0.9, SHEETS = [1.45, 2.1, 2.75];
const BASE_Z = [-2.8, 1.6];
/* the two levels of energy and the hill between them, in the object's units: U per eV */
export const HILL = { left: 1.6, right: 1.05, half: 1.6, perEv: 4, barrier: 0.6 };

/* the dive's materials, by palette name; a part's material is its own (named for the part) so it can fade alone */
const LOOK = {
  base: ['mat', 'silicon', { roughness: 0.35, metalness: 0.3 }],
  doped: ['mat', 'doped', { roughness: 0.35, metalness: 0.3 }],
  sheet: ['mat', 'sheet', { roughness: 0.32, metalness: 0.35 }],
  gate: ['mat', 'accent', { roughness: 0.35, metalness: 0.6 }],
  skin: ['glass', 'glass', { opacity: 0.55 }],
  spacer: ['mat', 'spacer', { roughness: 0.6 }],
  contact: ['mat', 'contact', { roughness: 0.3, metalness: 0.9 }],
  ferro: ['glass', 'warm', { opacity: 0.85 }],
  fate: ['mat', 'white', { roughness: 0.35, metalness: 0.4 }]
};
export const materialOf = (kit, look, name) => { const [make, key, o] = LOOK[look]; return kit[make](key, { ...o, name: 'switch:' + name }); };

/* every part of the body and what it is made of; each gets a material of its own so it can fade alone */
export const PARTS = {
  base: 'base', source: 'doped', drain: 'doped',
  sheet0: 'sheet', sheet1: 'sheet', sheet2: 'sheet', sheet3: 'sheet',
  gateBack: 'gate', gateBot: 'gate', gateMid0: 'gate', gateMid1: 'gate', gateMid2: 'gate', gateTop: 'gate',
  skin0: 'skin', skin1: 'skin', skin2: 'skin', skin3: 'skin',
  spacerL: 'spacer', spacerR: 'spacer', divide: 'spacer', ferro: 'ferro',
  conS: 'contact', conD: 'contact', conG: 'contact'
};

/* ---- the device, larger than life ---- */
export function built({ shape = 'gaa', gate = 1.7, ferro = false } = {}) {
  const g = gate / 2, xs = g + 1.35, half = Math.max(4.7, xs + 2.5), mid = (BACK + CUT) / 2;
  const f = {
    base: [-half, half, 0, TOP, ...BASE_Z],
    source: [-xs - 2.2, -xs, TOP, 3.5, BACK, CUT],
    drain: [xs, xs + 2.2, TOP, 3.5, BACK, CUT]
  };
  const sheet = (i, y0, y1, z0 = BACK + 0.5, z1 = CUT) => { f['sheet' + i] = [-xs, xs, y0, y1, z0, z1]; };
  const skin = (i, y0, y1, z0 = BACK, z1 = CUT + 0.06) => { f['skin' + i] = [-g + 0.01, g - 0.01, y0, y1, z0, z1]; };
  const gateBox = (name, y0, y1, z0 = BACK, z1 = CUT) => { f[name] = [-g, g, y0, y1, z0, z1]; };
  let lanes, gy0, gy1, laneZ = [CUT - 0.23, CUT + 0.02];

  if (shape === 'planar') {
    /* the channel is the silicon's own surface; the gate lies on it and grips it from one side */
    [0, 1, 2].forEach(i => sheet(i, TOP + i * 0.1, TOP + (i + 1) * 0.1, BACK, CUT));
    skin(0, TOP + 0.3, TOP + 0.38);
    gy0 = TOP + 0.38; gy1 = 2.3; lanes = [TOP + 0.2];
    laneZ = [CUT + 0.04, CUT + 0.2];
  } else if (shape === 'fin') {
    /* the sheets close into one fin standing on edge; the gate comes over it and grips three sides */
    const z0 = -1.02, z1 = -0.58;
    [0, 1, 2].forEach(i => sheet(i, TOP + i * 0.72, TOP + (i + 1) * 0.72, z0, z1));
    [0, 1, 2].forEach(i => skin(i, TOP + i * 0.72, TOP + (i + 1) * 0.72 + (i === 2 ? 0.06 : 0), z0 - 0.06, z1 + 0.06));
    gateBox('gateBack', TOP, 3.12, BACK - 0.35, z0 - 0.06);
    gy0 = 3.12; gy1 = 3.65; lanes = [1.25, 1.95, 2.65];
    laneZ = [z1 + 0.1, z1 + 0.3];
  } else if (shape === 'sheet') {
    /* one sheet an atom thin, the gate all round it */
    [0, 1, 2].forEach(i => sheet(i, 2.19, 2.25));
    skin(0, 2.08, 2.36);
    gateBox('gateBot', 1.5, 2.08);
    gateBox('gateBack', 1.5, 2.9, BACK - 0.35, BACK);
    gy0 = 2.36; gy1 = 2.9; lanes = [2.22];
  } else if (shape === 'cfet') {
    /* two switches stacked: the electron switch stands on the hole switch, an insulator between */
    const ys = [1.3, 1.75, 2.55, 3.0];
    ys.forEach((y, i) => { sheet(i, y, y + 0.2); skin(i, y - 0.06, y + 0.26); });
    gateBox('gateBot', 1.1, 1.24);
    gateBox('gateMid0', 1.56, 1.69);
    f.divide = [-g, g, 2.01, 2.49, BACK, CUT];
    gateBox('gateMid2', 2.81, 2.94);
    gateBox('gateBack', 1.1, 3.5, BACK - 0.35, BACK);
    gy0 = 3.26; gy1 = 3.75; lanes = ys.map(y => y + 0.1);
  } else {
    /* gate all around: three sheets, the gate between and around them (the dive's device) */
    SHEETS.forEach((y, i) => { sheet(i, y, y + 0.24); skin(i, y - 0.06, y + 0.3); });
    gateBox('gateBot', 1.1, 1.35);
    gateBox('gateMid0', SHEETS[0] + 0.3, SHEETS[1] - 0.06);
    gateBox('gateMid1', SHEETS[1] + 0.3, SHEETS[2] - 0.06);
    gateBox('gateBack', 1.1, 3.35, BACK - 0.35, BACK);
    gy0 = SHEETS[2] + 0.3; gy1 = 3.6; lanes = SHEETS.map(y => y + 0.12);
  }
  /* a ferroelectric layer in the gate, between the skin and the metal */
  if (ferro) { f.ferro = [-g, g, gy0, gy0 + 0.14, BACK, CUT + 0.03]; gy0 += 0.14; gy1 += 0.14; }
  gateBox('gateTop', gy0, gy1);
  const sy0 = shape === 'planar' ? TOP + 0.3 : shape === 'sheet' ? 1.5 : 1.1;
  f.spacerL = [-g - 0.35, -g, sy0, gy1 + 0.05, BACK, CUT];
  f.spacerR = [g, g + 0.35, sy0, gy1 + 0.05, BACK, CUT];
  f.conS = [-xs - 1.45, -xs - 0.75, 3.5, 5.1, mid - 0.35, mid + 0.35];
  f.conD = [xs + 0.75, xs + 1.45, 3.5, 5.1, mid - 0.35, mid + 0.35];
  f.conG = [-0.3, 0.3, gy1, gy1 + 1.2, mid - 0.5, mid + 0.1];
  return {
    form: f,
    lanes: { ys: lanes, x: [-xs - 0.6, xs + 0.6], gate: g + 0.35, z: laneZ },
    anchors: { gate: [0, gy1 + 1.3, mid], channel: [g + 0.9, lanes.at(-1) + 0.2, CUT], skin: [-g * 0.6, lanes[0] - 0.1, CUT + 0.08],
      source: [-xs - 1.1, 5.2, mid], drain: [xs + 1.1, 5.2, mid], below: [0, 0, BASE_Z[1] + 0.4], half }
  };
}

/* ---- the idea alone: two levels of energy, and the hill between them ---- */
export function sketch() {
  const f = {
    base: [-4.7, 4.7, 0, TOP, ...BASE_Z],
    source: [-4.4, -HILL.half, TOP, HILL.left, BACK, CUT],
    drain: [HILL.half, 4.4, TOP, HILL.right, BACK, CUT]
  };
  return {
    form: f,
    anchors: { top: [0, 0, (BACK + CUT) / 2], source: [-3.2, HILL.left, CUT], drain: [3.1, HILL.right, CUT], below: [0, 0, BASE_Z[1] + 0.4], half: 4.7 }
  };
}
/* the hill's top at x, for a barrier `top` eV high above the left level; k = 0 is the channel's middle sheet as built */
const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
export function hillAt(x, top, k = 1) {
  const u = Math.max(-1, Math.min(1, x / HILL.half)), yT = HILL.left + top * HILL.perEv;
  const y = u < 0 ? HILL.left + (yT - HILL.left) * smoother(u + 1) : yT + (HILL.right - yT) * smoother(u);
  return (SHEETS[1] + 0.24) * (1 - k) + y * k;
}
/* the hill: a ridge across the channel's depth. At k = 0 it is the middle sheet, flat; at 1 the hill on the base */
export function createHill(world, parent, material) {
  const T = world.THREE, N = 64, geo = new T.BufferGeometry();
  /* each slice of the ridge: its top, its front and its back, with normals of their own so the top is smooth and the
     faces flat */
  const pos = new Float32Array(N * 18 * 3), nor = new Float32Array(N * 18 * 3);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
  const mesh = new T.Mesh(geo, material);
  mesh.castShadow = mesh.receiveShadow = true; mesh.visible = false; mesh.frustumCulled = false;
  parent.add(mesh);
  return {
    mesh,
    /* top: the barrier in eV; k: how far the channel has become the hill; half: the built channel's half length */
    set(top, k, half = 2.2) {
      mesh.visible = k > 0.005;
      if (!mesh.visible) return;
      const hx = half + (HILL.half - half) * k, z0 = CUT, z1 = (BACK + 0.5) * (1 - k) + BACK * k, bottom = SHEETS[1] * (1 - k) + TOP * k;
      const X = i => -hx + 2 * hx * i / N, Y = x => hillAt(x / hx * HILL.half, top, k);
      const slope = x => { const d = (Y(x + 0.01) - Y(x - 0.01)) / 0.02, l = Math.hypot(d, 1); return [-d / l, 1 / l, 0]; };
      let o = 0;
      const put = (x, y, z, n) => { pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; nor[o] = n[0]; nor[o + 1] = n[1]; nor[o + 2] = n[2]; o += 3; };
      for (let i = 0; i < N; i++) {
        const xa = X(i), xb = X(i + 1), ya = Y(xa), yb = Y(xb), na = slope(xa), nb = slope(xb), F = [0, 0, 1], B = [0, 0, -1];
        put(xa, ya, z0, na); put(xb, yb, z0, nb); put(xa, ya, z1, na); put(xa, ya, z1, na); put(xb, yb, z0, nb); put(xb, yb, z1, nb);
        put(xa, bottom, z0, F); put(xb, bottom, z0, F); put(xa, ya, z0, F); put(xa, ya, z0, F); put(xb, bottom, z0, F); put(xb, yb, z0, F);
        put(xb, bottom, z1, B); put(xa, bottom, z1, B); put(xb, yb, z1, B); put(xb, yb, z1, B); put(xa, bottom, z1, B); put(xa, ya, z1, B);
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
      material.opacity = Math.min(1, k * 3); material.transparent = material.opacity < 0.999;
    }
  };
}

/* ---- SkyWater's 130 nm transistor from above, to scale ---- */
export function layout({ width = 1, length = 0.15 } = {}) {
  const s = Math.min(8.6 / (length + 1.2), 3.8 / (width + 0.6)), cz = (BASE_Z[0] + BASE_Z[1]) / 2;
  const a = (length + 1) / 2 * s, l = length / 2 * s, w = width / 2 * s, cap = (width / 2 + 0.18) * s, poly = 0.18 * s;
  const f = {
    base: [-4.7, 4.7, 0, TOP, ...BASE_Z],
    source: [-a, -l, TOP, TOP + 0.07, cz - w, cz + w],
    drain: [l, a, TOP, TOP + 0.07, cz - w, cz + w],
    sheet0: [-l, l, TOP, TOP + 0.05, cz - w, cz + w],
    skin0: [-l, l, TOP + 0.05, TOP + 0.09, cz - cap, cz + cap],
    gateTop: [-l, l, TOP + 0.09, TOP + 0.09 + poly, cz - cap, cz + cap],
    spacerL: [-l - 0.05 * s, -l, TOP + 0.07, TOP + 0.09 + poly * 0.8, cz - cap, cz + cap],
    spacerR: [l, l + 0.05 * s, TOP + 0.07, TOP + 0.09 + poly * 0.8, cz - cap, cz + cap]
  };
  return {
    form: f, scale: s,
    lanes: { ys: [TOP + 0.16], x: [-a, a], gate: l, z: [cz - w * 0.8, cz + w * 0.8] },
    anchors: { gate: [0, TOP + 0.2 + poly, cz - cap], source: [-(a + l) / 2, TOP + 0.1, cz], drain: [(a + l) / 2, TOP + 0.1, cz],
      length: [0, TOP, cz + cap + 0.25], width: [a + 0.3, TOP, cz], curve: [-3.3, TOP, cz + 2.0], below: [0, 0, BASE_Z[1] + 0.4], half: 4.7, cz }
  };
}

/* ---- electrons: one crowd for every level. A level gives each a place (and whether it has crossed); between
   levels each glides from where it was to where the next level puts it ---- */
export const CROWD = 90;
export function createElectrons(world, parent) {
  const T = world.THREE, kit = world.kit, geo = new T.SphereGeometry(0.09, 12, 10);
  const cool = kit.glow('electron', 1, { name: 'switch' }), warm = kit.glow('warm', 1, { name: 'switch' });
  const list = Array.from({ length: CROWD }, (_, i) => {
    const m = new T.Mesh(geo, cool); m.visible = false; parent.add(m);
    return { m, i, a: i * 0.618034 % 1, b: i * 0.37 % 1, c: i * 0.754877 % 1, u: i * 0.37 % 1, s: 0, was: null };
  });
  let blend = null;
  world.onFrame(() => { if (blend && performance.now() - blend.t0 > blend.ms) blend = null; });
  return {
    list,
    /* a new level takes over: each electron glides from where it is, over ms */
    hand(ms) { for (const e of list) e.was = { x: e.m.position.x, y: e.m.position.y, z: e.m.position.z, s: e.s }; blend = ms > 0 ? { t0: performance.now(), ms } : null; },
    /* put electron e at (x, y, z), size s (0 hides), crossed or not */
    put(e, x, y, z, s, crossed = false) {
      if (blend && e.was) {
        const k = Math.min(1, (performance.now() - blend.t0) / blend.ms), q = k * k * (3 - 2 * k);
        x = e.was.x + (x - e.was.x) * q; y = e.was.y + (y - e.was.y) * q; z = e.was.z + (z - e.was.z) * q; s = e.was.s + (s - e.was.s) * q;
      }
      e.s = s; e.m.visible = s > 0.02;
      if (!e.m.visible) return;
      e.m.position.set(x, y, z); e.m.scale.setScalar(s);
      e.m.material = crossed ? warm : cool;
    }
  };
}

/* ---- the copies: the same transistor, many times, on the ground around the one you hold ---- */
export const GRID = { cols: 12, rows: 20, home: [6, 10] };
export function createCopies(world, parent, mats, { cell }) {
  const T = world.THREE, n = GRID.cols * GRID.rows - 1, unit = new T.BoxGeometry(1, 1, 1);
  const meshes = { base: new T.InstancedMesh(unit, mats.base, n), active: new T.InstancedMesh(unit, mats.active, n), gate: new T.InstancedMesh(unit, mats.gate, n) };
  for (const m of Object.values(meshes)) { m.visible = false; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); }
  const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), C = new T.Color();
  /* every cell but the home one (the object itself stands there), nearest first */
  const cells = [];
  for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) {
    if (c === GRID.home[0] && r === GRID.home[1]) continue;
    const dx = (c - GRID.home[0]) * cell[0], dz = (r - GRID.home[1]) * cell[1];
    cells.push({ dx, dz, far: Math.hypot(dx, dz), index: r * GRID.cols + c });
  }
  const reach = Math.max(...cells.map(c => c.far));
  let shown = { spread: -1 };
  return {
    /* the index of the home cell among the chips */
    home: GRID.home[1] * GRID.cols + GRID.home[0],
    /* spread: 0 all inside the one you hold, 1 each on its own ground; form: the layout's boxes; fates: each chip's
       fate; tones: for each fate, the colours { active, gate } its copy wears */
    set(spread, form, fates, tones) {
      const on = spread > 0.002;
      for (const m of Object.values(meshes)) m.visible = on;
      if (!on) { shown.spread = 0; return; }
      const boxes = { base: form.base, active: [form.source[0], form.drain[1], form.source[2], form.source[3], form.source[4], form.source[5]], gate: form.gateTop };
      cells.forEach((c, i) => {
        /* the near ones leave first; each grows as it goes */
        const k = Math.max(0, Math.min(1, spread * 1.6 - c.far / reach * 0.6)), q = k * k * (3 - 2 * k);
        for (const [name, b] of Object.entries(boxes)) {
          P.set(c.dx * q + (b[0] + b[1]) / 2 * q, (b[2] + b[3]) / 2 * q, c.dz * q + (b[4] + b[5]) / 2 * q);
          S.set((b[1] - b[0]) * q, (b[3] - b[2]) * q, (b[5] - b[4]) * q).addScalar(1e-5);
          meshes[name].setMatrixAt(i, M.compose(P, Q, S));
        }
        /* a copy's colours say its fate; the paint under them is taken out so the tone is the palette's own */
        const tone = tones[fates[c.index]];
        for (const name of ['active', 'gate']) { const w = meshes[name].material.color; meshes[name].setColorAt(i, C.setRGB(tone[name].r / w.r, tone[name].g / w.g, tone[name].b / w.b)); }
      });
      for (const m of Object.values(meshes)) m.instanceMatrix.needsUpdate = true;
      meshes.active.instanceColor.needsUpdate = meshes.gate.instanceColor.needsUpdate = true;
      shown.spread = spread;
    }
  };
}
