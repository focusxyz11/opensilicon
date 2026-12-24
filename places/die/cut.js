/* The Chip at Cutaway: a small piece cut out of the middle of the die, at true size, and its skin that can be pulled apart.
   What thinks is a row of switches under eighteen layers of wire, and all of that together is a hundredth of the
   silicon it lies on: true, it is a line. So there is one law here. Every layer is drawn with a magnification of its own,
   and the hand pulls all of them up from 1, the truth, to the most (MOST), each layer keeping its proportions. The
   silicon, the coat and the bumps stay true. How many times too large a thing is just now stands beside it.
   On the way from Real it is still the same chip: its front half is cut away first (places/chip/index.js, cut), then the
   view goes down to the cut and the rest of the chip steps back. Sizes: places/chip/size.js. Pure parts: tested in node. */

import { DIE, COAT, LAYERS, STACK_TOP } from '../chip/size.js';
import { hash } from '../chip/blocks.js';
import { wiresOn } from '../wires/tracks.js';
import { view as nextView } from './trip.js';
import { cut } from '../chip/index.js';
import { SIZE } from '../switch/size.js';
import { mix, smooth } from '../stack/parts.js';
import { lamps } from '../../kit/boxes.js';
import { meets } from '../../kit/touch.js';
import { DIALS } from '../../kit/dials.js';
import { PLACES } from '../../lab/atlas.js';
import { figure } from '../../engines/data/facts.js';
import { part, word } from '../../words/index.js';

const HERE = PLACES.find(p => p.id === 'chip').zoom, LEVEL = 1, GONE = 1.5, TAKEN = 1.95;   // GONE: from there on only the next picture is drawn (trip.js), and from TAKEN on it is looked at as it says itself
const HINT = 0.2;   // how far the skin lifts by itself
export const PIECE = { wide: 1.5e6, deep: 0.5e6 };             // drawn: how much is cut out, in nm
const NEAR = figure('fine-wires', 'pitch').value * 1e3, BUMPS = { x: NEAR, z: NEAR, across: 25e3, tall: 20e3 };  // as close as the small bumps under the memory of such a package; a guess: that this chip's are the same, and their size
const half = PIECE.wide / 2, side = DIE.side / 2, SWITCH = SIZE.rise + SIZE.contact;   // from the silicon to the lowest wire

/* the layers over the silicon, from the bottom: the switches, then the wires. true_: how high it really is; most: how many
   times too large it is drawn when it is pulled quite apart, the finer the more: the picture is taller by about as much as the silicon is thick */
const FINE = 19e3, COARSE = 62e3, K = Math.log(COARSE / FINE) / Math.log(LAYERS.at(-1).pitch / LAYERS[0].pitch);   // drawn: how far apart the lowest and the topmost wires stand then
export const SKIN = [
  { what: 'switches', true_: SWITCH, most: 2800 },
  ...LAYERS.map((L, i) => ({ what: 'wires', i, true_: L.pitch * 1.3, most: FINE * (L.pitch / LAYERS[0].pitch) ** K / L.pitch }))
];
export const timesAt = (s, p) => s.most ** p;
/* how high all of it stands when it is pulled by p, and the p at which it stands so high: the hand pulls the height */
export const highAt = p => SKIN.reduce((y, s) => y + s.true_ * timesAt(s, p), 0);
const SHUT = highAt(0), APART = highAt(1);
export function pullAt(q) { const want = mix(SHUT, APART, Math.max(0, Math.min(1, q))); let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (highAt(m) < want) a = m; else b = m; } return q <= 0 ? 0 : q >= 1 ? 1 : (a + b) / 2; }
/* the underside of every layer, and over the last one the coat's */
export const floorsAt = p => { const out = [0]; for (const s of SKIN) out.push(out.at(-1) + s.true_ * timesAt(s, p)); return out; };

/* the supply's way down: where its wire ends in each layer, across the picture, from the bump to the end of one switch.
   Drawn; it lies in the cut, so that all of it is seen */
const ENDS = [-1, -2.4, -2.4, 0.4, 0.4, 2.7, 2.7, 0.9, 0.9, -1.6, -1.6, 1.4, 1.4, 3.4, 3.4, 1.7, 1.7], BUMP_X = BUMPS.x * -3;
const endOf = i => (i ? (ENDS[i] ?? BUMP_X / 1e5) * 1e5 : SIZE.gatePitch * 2800 * -1);
export const wayDown = LAYERS.map((L, i) => ({ from: i === LAYERS.length - 1 ? BUMP_X : endOf(i + 1), to: L.along === 'x' ? endOf(i) : i === LAYERS.length - 1 ? BUMP_X : endOf(i + 1) }));

/* how large, rounded so that it is read at once: true, 12, 350, 2,000 */
export const rounded = n => { if (n < 1.05) return 1; const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };

export function createCut(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  group.visible = false;
  const clear = name => { const m = kit.copy(name); m.transparent = true; return m; };
  /* the piece and the rest of the die it is cut out of; the rest steps back */
  const looks = { silicon: clear('silicon'), coat: clear('coat'), glass: clear('oxide'), copper: clear('copper'), gate: clear('gate'), sheet: clear('sheet'), ends: clear('doped'), contact: clear('contact') }, aside = { silicon: clear('silicon'), coat: clear('coat') };
  const body = kit.mesh(group, 1, looks.silicon), coat = kit.mesh(group, 1, looks.coat), rest = kit.mesh(group, 4, aside.silicon), restCoat = kit.mesh(group, 4, aside.coat);
  const glass = kit.mesh(group, SKIN.length, looks.glass), copper = kit.mesh(group, 3200, looks.copper, false), row = Object.fromEntries(['gate', 'sheet', 'ends', 'contact'].map(k => [k, kit.mesh(group, 900, looks[k], false)]));
  const { litLook, light } = lamps(THREE, kit), litM = litLook(), lit = kit.mesh(group, LAYERS.length * 2 + 1, litM, false);
  const bumpLook = new THREE.MeshStandardMaterial({ transparent: true }), across = Math.floor(PIECE.wide / BUMPS.x) - 1, deep = Math.floor(PIECE.deep / BUMPS.z) - 1;
  const bumps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 18, 12), bumpLook, across * deep), entry = new THREE.Mesh(bumps.geometry, new THREE.MeshStandardMaterial({ transparent: true }));
  entry.material.userData.side = new THREE.Color();
  bumps.castShadow = bumps.receiveShadow = entry.castShadow = true;
  bumps.frustumCulled = false;
  group.add(bumps, entry);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -DIE.thick; floor.scale.setScalar(DIE.side * 4); floor.receiveShadow = true;
  group.add(floor);
  const paler = new THREE.Color(), grey = new THREE.Color('#cfd2d6'), plain = new THREE.Color(), copperOnWhite = new THREE.Color();
  for (let i = 0; i < SKIN.length; i++) glass.setColorAt(i, paler.set('#ffffff'));

  let q = 0, hand = false, waited = 0, opened = false, level = 0, key = '', floors = floorsAt(0), pNow = 0, small = false, to = null, close = null;

  /* the boxes for a pull p: a layer's wires come out as it nears its full size, and the pattern grows out of the middle;
     until then it is one plain sheet of copper */
  function lay(p) {
    floors = floorsAt(p);
    const top = floors.at(-1), out = 1.4e3;   // how far copper stands out of the cut
    let n = 0;
    const put = (m, i, b) => kit.set(m, i, b);
    SKIN.forEach((s, k) => {
      const m = timesAt(s, p), y = floors[k], y1 = floors[k + 1];
      if (!k) { glass.setColorAt(0, plain.set('#dcd7cd')); put(glass, 0, [-half, half, 0, top, -PIECE.deep, 0]); return; }
      const L = LAYERS[s.i], P = L.pitch * m, seen = smooth(0.3, 0.8, m / s.most), tall = L.tall * m, h = L.wide * m / 2, me = wayDown[s.i];
      /* the glass is one block, and every second layer of it a little greyer: that is how they are told apart */
      if ((k % 2 && (!small || k > 14)) || seen < 0.999) { glass.setColorAt(k, plain.set(k % 2 && (!small || k > 14) ? '#cbc5b8' : '#dcd7cd').lerp(copperOnWhite, 1 - seen)); const o = k % 2 ? 700 : 250, more = k % 2 || k === 1 ? 0 : 3e3 * (1 - seen); put(glass, k, [-half - o, half + o, y - more, Math.min(top, y1 + more), -PIECE.deep - o, o]); } else put(glass, k, null);
      if (seen < 0.02) return;
      const w = h * seen, clearOf = (a, b) => b < Math.min(me.from, me.to) - P * 0.8 || a > Math.max(me.from, me.to) + P * 0.8;
      const bar = (a, b, track) => { if (n < 3200 && b - a > P * 0.2 && b > -half && a < half) for (const [c, d] of track === 'front' ? around(Math.max(-half, a), Math.min(half, b)) : [[a, b]]) if (d - c > P * 0.3) put(copper, n++, track === 'front' ? [c, d, y, y + tall * seen, -4e3, out] : [half - 4e3, half + out, y, y + tall * seen, c, d]); };
      /* a bar leaves the supply's own wire free */
      const around = (a, b) => { const lo = Math.min(me.from, me.to) - P * 0.9, hi = Math.max(me.from, me.to) + P * 0.9; return b < lo || a > hi ? [[a, b]] : [[a, Math.min(b, lo)], [Math.max(a, hi), b]]; };
      const ends = (wide, face) => { for (let t = -Math.ceil(wide / P); t <= Math.ceil(wide / P); t++) {
        const c = (t + 0.5) * P;
        if (Math.abs(c) > wide - w || n >= 3200 || (small && s.i < 14) || hash(s.i, Math.floor(t / 3), 21) > 0.62) continue;   // drawn: some bundles go elsewhere, so that a layer is never one long row
        if (!wiresOn(s.i, t, L.pitch * 6).some(([a, b]) => a < 0 && b > 0)) continue;
        if (face === 'front') { if (clearOf(c - w, c + w)) put(copper, n++, [c - w, c + w, y, y + tall * seen, -4e3, out]); } else put(copper, n++, [half - 4e3, half + out, y, y + tall * seen, c - PIECE.deep / 2 - w, c - PIECE.deep / 2 + w]);
      } };
      const run = (wide, face) => { const tr = [2, 3, 5, 6, 8].find(t => wiresOn(s.i, t, L.pitch * 40).length) ?? 3; for (const [a, b] of wiresOn(s.i, tr + 12 * s.i, wide / m)) bar(a * m - (face === 'side' ? PIECE.deep / 2 : 0), b * m - (face === 'side' ? PIECE.deep / 2 : 0), face); };
      if (small && L.along === 'x' && s.i % 4 && s.i < 14) return;   // on a small page fewer
      if (L.along === 'x') { run(half, 'front'); ends(PIECE.deep / 2, 'side'); } else { ends(half, 'front'); run(PIECE.deep / 2, 'side'); }
    });
    for (let i = n; i < laid; i++) put(copper, i, null);
    laid = n;
    /* the switches, cut along the way their current goes: gate, sheets, ends and what touches them, in their true shapes */
    const m = timesAt(SKIN[0], p), G = SIZE.gatePitch * m, seen = smooth(0.15, 0.6, m / SKIN[0].most), count = { gate: 0, sheet: 0, ends: 0, contact: 0 }, add = (k, ...b) => { if (count[k] < 900) { where[k][count[k]] = (b[0] + b[1]) / 2; put(row[k], count[k]++, b); } };
    const where = { gate: [], sheet: [], ends: [], contact: [] }, one = endOf(0) / SKIN[0].most * m + G / 2;   // where each piece lies: only the switch the lit wire ends at has its full colours, the others rest
    const g = SIZE.gateLength / 2 * m, r = g + SIZE.innerSpacer * m, high = SIZE.sheets * (SIZE.sheetThick + SIZE.sheetGap) * m, gateTop = high + 14 * m;
    if (seen > 0.02) for (let t = -Math.ceil(half / G); t <= Math.ceil(half / G); t++) {
      const x = (t + 0.5) * G;
      if (Math.abs(x) + G / 2 > half) continue;
      add('gate', x - g, x + g, 0, gateTop * seen, -PIECE.deep, out);
      for (let j = 0; j < SIZE.sheets; j++) { const y = (SIZE.sheetGap + j * (SIZE.sheetThick + SIZE.sheetGap)) * m; add('sheet', x - r, x + r, y * seen, (y + SIZE.sheetThick * m) * seen, -4e3, out * 1.6); }
      if (Math.abs(x + G / 2) + G / 2 < half) { add('ends', x + r, x + G - r, 0, SIZE.rise * m * seen, -PIECE.deep, out); add('contact', x + G / 2 - SIZE.plug * 0.6 * m, x + G / 2 + SIZE.plug * 0.6 * m, SIZE.rise * m, SWITCH * m * seen, -4e3, out); }
    }
    for (const [k, mesh] of Object.entries(row)) { for (let i = count[k]; i < (mesh.userData.n ?? 900); i++) put(mesh, i, null); mesh.userData.n = count[k]; kit.rest(mesh, i => (i < count[k] && Math.abs(where[k][i] - one) > G * 0.55 ? 0.72 : 0)); kit.sent(mesh); }
    /* the supply, along each layer that runs that way and down to the next */
    LAYERS.forEach((L, i) => {
      const k = i + 1, mm = timesAt(SKIN[k], p), y = floors[k], h = Math.min(L.wide * mm, 26e3) / 2, { from, to: end } = wayDown[i], thick = L.tall * mm, z = [-5e3, out * 2.6];
      put(lit, i * 2, L.along === 'x' ? [Math.min(from, end) - h, Math.max(from, end) + h, y, y + thick, ...z] : [from - h, from + h, y, y + thick, ...z]);
      const below = i ? floors[k - 1] + LAYERS[i - 1].tall * timesAt(SKIN[k - 1], p) : SIZE.rise * m, v = h * 0.6;
      put(lit, i * 2 + 1, [end - v, end + v, below, y, ...z]);
    });
    put(lit, LAYERS.length * 2, [BUMP_X - 9e3, BUMP_X + 9e3, floors.at(-2) + LAYERS.at(-1).tall * timesAt(SKIN.at(-1), p), top + COAT, -5e3, out * 2.6]);
    put(coat, 0, [-half, half, top, top + COAT, -PIECE.deep, 0]);
    const at = new THREE.Matrix4(), turn = new THREE.Quaternion(), size = new THREE.Vector3(BUMPS.across, BUMPS.tall, BUMPS.across), spot = new THREE.Vector3();
    for (let i = 0; i < across; i++) for (let j = 0; j < deep; j++) { const x = (i - (across - 1) / 2) * BUMPS.x; spot.set(x, top + COAT + BUMPS.tall * 0.42, -PIECE.deep + (j + 1) * BUMPS.z); bumps.setMatrixAt(i * deep + j, at.compose(spot, turn, j === deep - 1 && Math.abs(x - BUMP_X) < 1 ? new THREE.Vector3() : size)); }
    entry.scale.copy(size); entry.position.set(BUMP_X, top + COAT + BUMPS.tall * 0.42, -PIECE.deep + deep * BUMPS.z);
    bumps.instanceMatrix.needsUpdate = true;
    glass.instanceColor.needsUpdate = true;
    for (const m of [glass, copper, lit, coat]) kit.sent(m);
  }
  let laid = 3200;

  function update(s) {
    const L = s.level, here = Math.abs(s.zoom - HERE) < 0.004;
    /* the chip that stands at Real is cut in two on the way, before the view goes down */
    cut.plain = here ? smooth(0, 0.2, L) : 0;
    cut.alone = here ? smooth(0.16, 0.46, L) : 0;
    cut.front = here ? mix(side, 0, smooth(0.16, 0.5, L)) : side;
    group.visible = here && L >= 0.5 && L < GONE;
    if (!group.visible) { if (L < 0.4) { waited = 0; if (!hand) { q = 0; opened = false; } } level = L; if (!here || L >= TAKEN) come = 0; const v = here && L < TAKEN && (L > 0 || come > 0.003) ? look(L, s) : null; level = L; if (!v) lastLevel = L; return v; }
    close = s.close ?? null; level = L; if (small !== s.small) { small = s.small; key = ''; }
    /* it stands true for a moment, and its skin lifts a little, once, by itself; the rest is the hand's */
    if (!hand && !opened && !s.held && Math.abs(L - LEVEL) < 0.02) { waited += s.dt; q = HINT * (s.still ? 1 : smooth(0, 1, (waited - 1.8) / 1.8)); opened = q >= HINT; }
    if (to !== null) { q += (to - q) * (s.still ? 1 : 1 - Math.exp(-s.dt / 0.4)); if (Math.abs(to - q) < 0.002) { q = to; to = null; } }
    const shown = q * smooth(0.72, 0.98, L) * smooth(1.11, 1, L), p = pNow = pullAt(shown), v = look(L, s);
    const c = s.style.materials;
    copperOnWhite.setRGB(...c.copper.color.map((k, i) => Math.min(1, k * 0.94 / Math.max(0.2, c.oxide.color[i]))), THREE.SRGBColorSpace);
    const now = `${p.toFixed(4)}|${c.copper.color[0].toFixed(2)}`;
    if (now !== key) { key = now; lay(p); }
    /* the die it is cut out of: its front is gone, what is left steps back */
    const back = smooth(0.94, 0.62, L) + smooth(1.01, 1.12, L), front = mix(0, side, smooth(1.02, 1.3, L));
    /* and on the way to the next picture it is whole again, and closes over it as a lid, which then lets it through as it rises */
    const lid = mix(STACK_TOP + COAT, 1.9e5 + 1.15e6 * smooth(1.2, 1.8, L), smooth(1.04, 1.15, L)), through = smooth(1.16, 1.42, L);
    rest.visible = restCoat.visible = back > 0.01;
    if (rest.visible) {
      const boxes = [[-side, -half, 0, front], [half, side, 0, front], [-half, half, 0, front]].map(([a, b, , f], i) => (i < 2 ? [a, b, -side, f] : [a, b, -side, -PIECE.deep]));
      boxes.push(front > 0 ? [-half, half, L > 1.09 ? -PIECE.deep : 0, front] : null);
      boxes.forEach((b, i) => { kit.set(rest, i, b && [b[0], b[1], -DIE.thick, 0, b[2], b[3]]); kit.set(restCoat, i, b && [b[0], b[1], 0, lid, b[2], b[3]]); });
      kit.sent(rest); kit.sent(restCoat);
      kit.set(body, 0, [-half, half, -DIE.thick, 0, -PIECE.deep, 0]);
    } else kit.set(body, 0, [-half, half, -DIE.thick, 0, -PIECE.deep, 0]);
    kit.sent(body);
    body.setColorAt(0, plain.set('#ffffff').lerp(grey, 1 - Math.min(1, back))); body.instanceColor.needsUpdate = true;   // alone, it is a little cooler than the glass over it
    for (const m of Object.values(looks)) m.opacity = 1;
    aside.silicon.opacity = Math.min(1, back) * (1 - through); aside.coat.opacity = Math.min(1, back) * (1 - through); looks.silicon.opacity = looks.coat.opacity = 1 - through;
    const k = c.contact;
    bumpLook.color.setRGB(...k.color, THREE.SRGBColorSpace); bumpLook.roughness = k.rough * 0.7; bumpLook.metalness = k.metal; bumpLook.opacity = smooth(0.6, 0.85, L) * smooth(1.1, 1.02, L);
    bumps.visible = entry.visible = bumpLook.opacity > 0.01;
    const power = Math.max(0, Math.min(1, (s.set.supply - DIALS.supply.min) / (DIALS.supply.max - DIALS.supply.min))), wake = smooth(0.02, 0.25, shown);
    unit = s.unit;
    light(litM, power); light(entry.material, power);
    litM.opacity = wake; lit.visible = litM.opacity > 0.01; entry.material.opacity = bumpLook.opacity;
    if (s.heat > 0 && !warmed) { warmed = true; kit.warm(row.gate, () => 0.85); kit.warm(row.ends, () => 0.6); kit.warm(copper, () => 0.25); }
    floor.material.opacity = s.style.shadow;
    return v;
  }
  let warmed = false, unit = 800;
  const px = () => (stage.seen()?.span ?? 3e6) / unit;   // nm of the piece to a pixel of the page, just now

  /* where it is looked at from: the whole of it in the room the words leave, a little nearer while the skin is shut. On the
     way from Real the view goes down while the front half is still being cut away, at an even pace, and follows the dial a
     little late, so that an eye can follow it. On the way to Larger than life it stays until the next view takes it along */
  let come = 0, lastLevel = 0;
  function look(L, s) {
    const [x0, y0, x1, y1] = s.room, tilt = 0.24, turn = 0.5, open = smooth(0, 1, q), high = DIE.thick + mix(0.62, 1, open) * APART + COAT + BUMPS.tall;
    const tall = high * Math.cos(tilt) + PIECE.deep * Math.sin(tilt) * 1.3, wide = PIECE.wide * Math.cos(turn) + PIECE.deep * Math.sin(turn), near = s.away > 0.5 ? 40 : 1;
    const span = s.unit * Math.max(tall / Math.max(near === 1 ? 170 : near, (y1 - y0) * 1.02), wide / Math.max(near === 1 ? 120 : near, (x1 - x0) * (s.small ? 0.55 : 0.62))) / s.wider;
    const asideX = (x0 + x1) / 2 / s.size[0] - 0.5 - (s.small ? 0.125 * (1 - s.away) : 0);   // on a small page a little to the left, for its names
    const u = Math.max(0, Math.min(1, (L - 0.1) / 0.88)), want = u < 0.25 ? u * u / 0.4375 : (u - 0.125) / 0.875;   // it starts gently, and the dial itself stops gently
    come = s.still || Math.abs(L - lastLevel) > 0.3 ? want : come + (want - come) * (1 - Math.exp(-s.dt / 0.3));
    lastLevel = L;
    /* to the next picture it is one move from here to there */
    if (L > LEVEL) { const n = nextView(s.room, s.unit), u = Math.max(0, Math.min(1, (L - LEVEL) / 0.9)), k = 1 - (1 - u) ** 1.7, m = (a, b) => a.map((v, i) => mix(v, b[i], k)), c = -DIE.thick + high / 2; return { by: 1, span: Math.exp(mix(Math.log(span), Math.log(n.span ), k)), tilt: mix(tilt, n.tilt, k), turn: mix(turn, n.turn, k), center: m([0, c, -PIECE.deep / 2], n.center), aside: m([asideX, (y0 + y1) / 2 / s.size[1] - 0.5], [n.at[0] / s.size[0] - 0.5, n.at[1] / s.size[1] - 0.5]), alone: 1, bent: true }; }
    /* the view narrows by even shares, so its middle comes over by as much as it has narrowed: the piece stays in sight all the way */
    const mine = [0, -DIE.thick + high / 2, -PIECE.deep / 2], eye = stage.seen(), end = span * s.wider * (1.5 - 0.5 * smooth(0, 1, s.into)), now = eye.center && come > 0.001 && come < 0.999 ? Math.exp(mix(Math.log(eye.span), Math.log(end), come)) : null, share = now && (eye.span - now) / (eye.span - end) / come;
    return { by: come, span, tilt, turn, center: now ? mine.map((v, i) => eye.center[i] + (v - eye.center[i]) * share) : mine, aside: [asideX, (y0 + y1) / 2 / s.size[1] - 0.5], alone: L >= 0.5 ? 1 : 0, bent: pNow > 0 && L > 0.5 };
  }

  const zoneOf = (o, d) => {
    if (!group.visible || Math.abs(level - LEVEL) > 0.05) return null;
    const top = floors.at(-1) + COAT + BUMPS.tall, near = 16 * px(), t = meets(o, d, [-half, half, -DIE.thick, top + near, -PIECE.deep, 0]);
    if (t === null) return null;
    const y = o[1] + d[1] * t;
    if (q < 0.1 && y > -near) return { id: 'skin', y };   // shut, it is thinner than a finger: a little beside it counts
    if (y < 0) return { id: 'silicon', y };
    if (y > floors.at(-1)) return { id: y > floors.at(-1) + COAT ? 'bumps' : 'coat', y };
    const k = Math.max(0, floors.findLastIndex(f => f <= y));
    return { id: k ? 'wires' : 'switches', k: Math.min(k, SKIN.length - 1), y };
  };
  const slab = (y0, y1) => [[-half, half, y0, y1, -PIECE.deep, 0]], times = s => rounded(timesAt(s, pNow)).toLocaleString('en-US');
  /* what can be done to it, said by what it would do now; and what stands forward, which moves with the hand */
  const goal = () => to ?? q, ACT = { do: () => { hand = opened = true; to = goal() < 0.5 ? 1 : 0; }, says: () => word(`chip.pull.${goal() < 0.5 ? 'apart' : 'shut'}`) };
  const bandOf = k => () => slab(floors[k], Math.max(floors[k] + 1, floors[k + 1])), over = tall => () => slab(floors.at(-1), floors.at(-1) + COAT + tall);
  const HOLD = { skin: { now: () => slab(0, floors.at(-1)), get boxes() { return this.now(); } }, coat: { now: over(0) }, bumps: { now: over(BUMPS.tall) } };
  const pitchOf = i => (LAYERS[i].pitch >= 1000 ? `${(LAYERS[i].pitch / 1000).toFixed(1)} µm` : `${LAYERS[i].pitch} nm`), fillOf = k => ({ times: times(SKIN[k]), high: String(Math.round(SWITCH)), n: k, of: LAYERS.length, pitch: k ? pitchOf(k - 1) : '' });
  const TRUE = { high: (STACK_TOP / 1e6).toFixed(3) }, THICK = { thick: (DIE.thick / 1e6).toFixed(2) }, SHOWN = 13;   // which layer stands for them all, when it is asked for by its name
  /* its things and where they lie; the layer that carries most of the lit wire stands for all of them */
  function spots() {
    const mid = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, b[5]], thing = (id, now, more) => { const boxes = now(); return { id, name: id, boxes, now, at: mid(boxes[0]), act: ACT, ...more }; };
    return [
      thing('skin', HOLD.skin.now, { fill: TRUE }),
      thing('silicon', () => slab(-DIE.thick, 0), { name: ['silicon', 'thick'], fill: THICK, act: null }),
      thing('switches', bandOf(0), { fill: fillOf(0) }),
      thing('layer', bandOf(SHOWN), { as: ['layerGuess'], name: ['fine', 'thickest'], fill: fillOf(SHOWN) }),
      thing('coat', HOLD.coat.now), thing('bumps', HOLD.bumps.now)
    ];
  }
  function pick(o, d, v) {
    const z = zoneOf(o, d);
    if (!z) return null;
    const proud = 1.2 * px();
    if (z.id === 'skin') return { ...part('chip', 'skin', { ...v, ...TRUE }), ...HOLD.skin, proud, act: ACT };
    if (z.id === 'silicon') return { ...part('chip', 'silicon', { ...v, thick: (DIE.thick / 1e6).toFixed(2) }), boxes: slab(-DIE.thick, 0), proud, act: null };
    if (z.id === 'bumps' || z.id === 'coat') return { ...part('chip', z.id, v), boxes: slab(floors.at(-1), floors.at(-1) + COAT), now: HOLD[z.id].now, proud, act: ACT };
    const s = SKIN[z.k], fill = { ...v, ...fillOf(z.k) };
    return { ...part('chip', z.id === 'switches' ? 'switches' : LAYERS[s.i].sourced ? 'layer' : 'layerGuess', fill), boxes: slab(floors[z.k], floors[z.k + 1]).map(b => [b[0], b[1], b[2], b[2] + (b[3] - b[2]) * 0.04, b[4], b[5]]), now: bandOf(z.k), proud, act: ACT };
  }
  /* the skin is taken hold of, and its top goes where the hand goes */
  function grab({ o, d }) {
    const z = zoneOf(o, d);
    if (!z || z.id === 'silicon') return null;
    const share = z.id === 'skin' ? 1 : Math.max(0.12, Math.min(1, z.y / floors.at(-1)));
    return ({ dy }) => { hand = opened = true; to = null; q = Math.max(0, Math.min(1, q - dy * px() / Math.cos(0.24) / share / (APART - SHUT))); };
  }

  /* while one thing is looked at closely its story stands where the names do */
  function labels() {
    if (!group.visible) return [];
    const w = close ? 0 : smooth(0.9, 1, level) * smooth(1.1, 1.02, level), shut = 1 - smooth(0.03, 0.12, pNow * q), open = smooth(0.06, 0.16, q), gap = (a, b) => smooth(23, 30, (mid(a) - mid(b)) / px()), top = SKIN.length - 1, name = (id, fill) => ({ id, text: word(`chip.labels.${small ? id + 'Short' : id}`, fill), on: true, beside: true });
    const at = y => [half, y, -PIECE.deep], mid = k => (floors[k] + floors[k + 1]) / 2;
    return [
      { id: 'skin', text: word('chip.labels.skin', TRUE), at: [0, STACK_TOP + COAT + BUMPS.tall, -PIECE.deep / 2], w: w * shut },
      { ...name('switches', { times: times(SKIN[0]) }), at: at(mid(0)), w: w * open },
      { ...name('fine', { times: times(SKIN[9]) }), at: at(mid(9)), w: w * open * gap(9, 0) * gap(top, 9) },
      { ...name('thickest', { times: times(SKIN.at(-1)) }), at: at(mid(top)), w: w * open * gap(top, 0) },
      { ...name('silicon'), at: at(-DIE.thick / 2), w }
    ];
  }
  const bars = () => (group.visible ? [{ from: [-half, 0, 0], to: [-half, -DIE.thick, 0], text: word('chip.labels.thick', { thick: (DIE.thick / 1e6).toFixed(2) }), w: smooth(0.9, 1, level) * smooth(1.1, 1.02, level) }] : []);

  /* on the way to the next picture its first line is told already: no gate is at work here */
  const telling = () => (level > 1.4 ? { on: false, text: word('chip.trip.none') } : null);
  return { update, holds: (zoom, l) => Math.abs(zoom - HERE) < 0.004 && l > 0.5 && l <= 1.95, pick, grab, spots, telling, labels, bars, group, pull(v) { hand = opened = true; q = v; to = null; }, pulled: () => q };
}
