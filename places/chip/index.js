/* The chip the switch sits in, and the way down to it. At the start it is one of the 240 chips the copies engine
   follows, each showing its own fate. Then the whole die, face up. As the view narrows, what lies over the
   switches is lifted off, one thing at a time: the top coat with its bumps, which bares the blocks; the two thick layers
   of wiring; then the rest of the wiring sinks away round one piece, whose fifteen layers are drawn apart, to be gone
   down through. One wire is lit from top to bottom: the supply, brighter the higher the voltage. No two places on the
   way are the same picture (tests/chip.test.js). Sizes: size.js. The floor plan and the supply's way: blocks.js. */

import { DIE, BUMP, COAT, LAYERS, STACK_TOP, LIFTS, VIEW, TRAY, PIECE, STOPS, trayAt, halfOf } from './size.js';
import { BLOCKS, CLUSTERS, hash, wiresOn, cutOpen, supplyPath, BUMP_AT } from './blocks.js';
import { ACCENT } from '../../kit/styles.js';
import { calm, lamps } from '../../kit/boxes.js';
import { first, onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';
import { BARED } from '../switch/layout.js';
import { SIZE } from '../switch/size.js';
import { volts, needOf } from '../../lab/numbers.js';
import { createRunners } from '../blocks/runners.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const HELD = 0.2;              // drawn: the share of its turn a thing lies still before it lifts
const MOST = 2600;             // the most pieces of wire drawn of one layer
const APART = 1.5;             // drawn: how far the piece's layers are drawn apart, against its true height
const SWITCH_TOP = 36;         // where the camera looks once everything is off: the switch's own frame at Real
const RAIL_Z = BARED - SIZE.wirePitch * 0.25 + 9 * SIZE.wirePitch;   // the gate's supply rail (places/gate)

/* how far each lift has gone, 0 to 1, at a view `span` wide */
export const liftsAt = span => LIFTS.map(l => Math.max(0, Math.min(1, (Math.log(l.from / span) / Math.log(l.from / l.to) - HELD) / (1 - HELD))));
const LIFT_OF = LAYERS.map((_, i) => LIFTS.findIndex(l => l.layer === i));

/* how far the wiring round the piece has sunk, and how far the piece is drawn apart, 0 to 1 */
export const sunkAt = span => smooth(2.1e4, 1.15e4, span);
export const apartAt = span => smooth(1.25e4, 8.9e3, span) * smooth(900, 2600, span);
const FLOOR = LAYERS[1].y - 2;
/* a layer's underside, with the piece drawn apart */
const yOf = (i, apart) => LAYERS[i].y + (i > 0 && i <= PIECE.top ? (LAYERS[i].y - LAYERS[1].y) * APART * apart : 0);
const topOf = (l, apart) => (l.what === 'coat' ? STACK_TOP + COAT : yOf(l.layer, apart) + LAYERS[l.layer].tall);

/* the height the camera looks at: the middle of the piece while it stands whole, else the top of whatever is
   uppermost, easing down to the next as it lifts */
export function focusAt(span) {
  const done = liftsAt(span), i = done.findIndex(v => v < 1), apart = apartAt(span);
  if (i < 0) return SWITCH_TOP;
  const at = mix(topOf(LIFTS[i], apart), i + 1 < LIFTS.length ? topOf(LIFTS[i + 1], apart) : SWITCH_TOP, smooth(0, 1, done[i]));
  const whole = smooth(1.3e4, 8.8e3, span) * smooth(3800, 7200, span);
  return mix(at, mix(FLOOR, topOf(LIFTS[3], apart), 0.42), whole);
}

/* where the camera stands on the way down: [zoom, tilt, turn]. A new side of the thing at each stop, and never straight
   down for long */
const POSES = [[0, 0.5, 0.42], [STOPS.chip, 0.52, 0.5], [STOPS.blocks, 0.92, 0.36], [0.36, 1.02, 0.12], [0.45, 0.82, -0.12], [0.51, 0.62, 0.1], [STOPS.wiring, 0.36, 0.62], [0.64, 0.46, 0.7], [0.77, 0.74, 0.5], [STOPS.gate, 0.7, 0.34]];
export function poseAt(zoom) {
  let i = 0;
  while (i < POSES.length - 2 && zoom > POSES[i + 1][0]) i++;
  const [a, b] = [POSES[i], POSES[i + 1]], t = smooth(a[0], b[0], zoom);
  return { tilt: mix(a[1], b[1], t), turn: mix(a[2], b[2], t) };
}

export function createChip(stage, kit) {
  const { THREE, scene } = stage;
  const group = new THREE.Group();
  scene.add(group);
  const half = DIE.side / 2;

  /* the set's floor, which only catches shadows, and the die: silicon, with the wiring as one plate on it */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -DIE.thick;
  floor.scale.setScalar(DIE.side * 80);
  floor.receiveShadow = true;
  group.add(floor);
  const body = kit.mesh(group, 1, kit.materials.silicon);
  kit.set(body, 0, [-half, half, -DIE.thick, 0, -half, half]);
  kit.sent(body);
  const plateLook = kit.copy('copper');
  plateLook.transparent = true;
  const plate = kit.mesh(group, 1, plateLook, false);

  /* the other 239 chips. A chip that fails goes dark and settles back into the set; one that wears out goes dull */
  const CHIPS = TRAY.across * TRAY.deep, others = kit.copy('silicon'), faces = kit.copy('coat');
  const bodies = kit.mesh(group, CHIPS, others), tops = kit.mesh(group, CHIPS, faces), plans = kit.mesh(group, CHIPS * CLUSTERS.length, faces, false);   // and on each the clusters it is made of
  const life = new Float32Array(CHIPS).fill(1), lifeNow = new Float32Array(CHIPS).fill(-1), tone = new THREE.Color(), live = new THREE.Color(), dull = new THREE.Color(), dark = new THREE.Color();
  for (let i = 0; i < CHIPS; i++) tops.setColorAt(i, tone.set('#ffffff'));
  for (let i = 0; i < CHIPS * CLUSTERS.length; i++) plans.setColorAt(i, tone);

  /* the top coat and its bumps lift as one; one bump, where the supply comes in, is lit and stays */
  const top = new THREE.Group();
  group.add(top);
  const coatLook = kit.copy('coat');
  coatLook.transparent = true;
  const coat = kit.mesh(top, 1, coatLook);
  coat.renderOrder = 1;
  kit.set(coat, 0, [-half, half, STACK_TOP, STACK_TOP + COAT, -half, half]);
  kit.sent(coat);
  const n = Math.floor((DIE.side - 6e5) / BUMP.pitch / 2) * 2;   // an even count, so the way down starts between bumps
  const bumpLook = new THREE.MeshStandardMaterial({ transparent: true });
  const bumpShape = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
  const bumps = new THREE.InstancedMesh(bumpShape, bumpLook, n * n);
  {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(BUMP.across, BUMP.tall, BUMP.across), p = new THREE.Vector3();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      p.set((i - n / 2 + 0.5) * BUMP.pitch, STACK_TOP + COAT + BUMP.tall / 2, (j - n / 2 + 0.5) * BUMP.pitch);
      bumps.setMatrixAt(i * n + j, m.compose(p, q, s));
    }
  }
  bumps.castShadow = bumps.receiveShadow = true;
  bumps.frustumCulled = false;
  bumps.renderOrder = 1;
  top.add(bumps);

  /* the lit wire's look: one colour, whatever the layer */
  const { litLook, light } = lamps(THREE, kit);
  const inLook = new THREE.MeshStandardMaterial({ transparent: true, emissive: new THREE.Color(ACCENT) });
  inLook.userData.side = new THREE.Color();
  const entry = new THREE.Mesh(bumpShape, inLook);
  entry.scale.set(BUMP.across, BUMP.tall, BUMP.across);
  entry.position.set(BUMP_AT[0], STACK_TOP + COAT + BUMP.tall / 2, BUMP_AT[1]);
  entry.castShadow = true;
  group.add(entry);

  /* the blocks: a tile for each, a little proud of the plate, the smaller ones on top of the larger */
  const tiles = new THREE.Group();
  group.add(tiles);
  const KIND = { logic: 'copper', memory: 'contact', io: 'coat', other: 'doped' }, tileLooks = {}, blockTop = LAYERS[16].y - 60;
  const under = b => 1200 - Math.min(5, b[5]) * 200;   // how far under the thick wires a tile's top lies
  const tileMeshes = {}, runners = createRunners(tiles, kit, blockTop + 260);
  for (const [kind, name] of Object.entries(KIND)) {
    const list = BLOCKS.filter(b => b[4] === kind), look = tileLooks[kind] = kit.copy(name);
    look.transparent = true;
    const m = kit.mesh(tiles, list.length, look, false);
    /* no two blocks side by side are quite the same shade */
    list.forEach((b, i) => { const g = hash(b[0] / 100, b[2] / 100, 9), h = hash(b[0] / 100, b[2] / 100, 10); m.setColorAt(i, tone.setRGB(0.62 + 0.5 * g, 0.66 + 0.46 * (0.6 * g + 0.4 * h), 0.66 + 0.6 * (0.45 * g + 0.55 * h))); });
    list.forEach((b, i) => { const t = blockTop + 200 - under(b); kit.set(m, i, [b[0], b[1], t - 190, t, b[2], b[3]]); });
    kit.sent(m);
    tileMeshes[kind] = m;
  }
  /* the heat of the plain job, by kind of block (lab/numbers.js, jobAt): bent a little, so a small share still shows */
  let jobKey = '';
  function warmTiles(job) {
    const key = JSON.stringify(job);
    if (key === jobKey) return;
    jobKey = key;
    const v = { logic: job.adds, memory: job.near, io: job.away, other: 0 };
    for (const [kind, m] of Object.entries(tileMeshes)) { const h = (v[kind] / 100) ** 0.75; kit.warm(m, () => h); }
  }

  /* the wiring, a mesh a layer: its wires, and on it the supply's own wire with the via down to the next */
  const path = Object.fromEntries(supplyPath(RAIL_Z).map(p => [p.layer, p]));
  const wiring = LAYERS.map((L, i) => {
    const g = new THREE.Group(), look = kit.copy('copper'), lit = litLook(), inPiece = i > 0 && i <= PIECE.top;
    look.transparent = true;
    group.add(g);
    const wires = kit.mesh(g, inPiece ? 2200 : MOST, look, inPiece), run = kit.mesh(g, 2, lit, false), dim = litLook(), under = kit.mesh(g, 2, dim, false);
    /* the supply once more, faint, over all that crosses it */
    dim.depthTest = dim.depthWrite = false; under.renderOrder = 5;
    const w = { g, look, lit, wires, run, dim, under, key: '', inPiece, room: wires.count };
    if (inPiece) lay(w, i, halfOf(i));
    return w;
  });
  /* the wires of layer i, out to `reach` */
  function lay(w, i, reach) {
    const L = LAYERS[i], key = reach.toPrecision(3);
    if (w.key === key) return;
    w.key = key;
    const phase = i === 0 ? BARED - L.pitch / 4 : L.pitch / 2, tracks = Math.floor(reach / L.pitch), mine = path[i], room = w.room;
    w.boxes = [];
    /* the supply's track is left free for it */
    const across = L.along === 'x' ? mine.from[1] : mine.from[0];
    /* a wire's heat is its length, against the longest a view of this layer holds; a power wire is not flipped */
    const warmth = [];
    let k = 0;
    for (let t = -tracks; t <= tracks && k < room; t++) {
      const c = phase + t * L.pitch;
      if ((!w.inPiece && Math.abs(c - across) < L.pitch * (i === 0 ? 14 : 1.6)) || (i === 0 && c - L.wide / 2 < BARED + 1)) continue;
      for (const [a0, b0, wide] of wiresOn(i, t, reach)) {
        const left = w.inPiece ? cutOpen(a0, b0, c) : [a0, b0];
        if (k >= room || !left || (i === 0 && wide > 1)) continue;   // the front of the lowest layer lifts without its long wires, which would cross the lit rail
        const [a, b] = left;
        const h = (L.wide * wide) / 2;
        const box = L.along === 'x' ? [a, b, 0, L.tall, c - h, c + h] : [c - h, c + h, 0, L.tall, a, b];
        box.wide = wide;
        w.boxes.push(box);
        warmth.push(wide > 1 ? 0 : Math.min(1, 0.08 + 0.92 * ((b - a) / (w.inPiece ? 1500 : L.pitch * 30)) ** 1.2));
        kit.set(w.wires, k++, box);
      }
    }
    w.wires.count = k;
    kit.warm(w.wires, j => warmth[j] ?? 0);
    kit.sent(w.wires);
  }

  const pale = new THREE.Color('#cfcac0'), shade = new THREE.Color('#7d756c'), ground = new THREE.Color('#77716a');
  let needNow = null, amongNow = -1, followed = 0, madeOf = '';
  let chosen = -1, hot = null, near = 0, apartNow = 0, liftNow = liftsAt(VIEW.tray);

  /* state: { span: the width of the view in nm, height: the camera's height above what it looks at, style, pixels:
     the picture's height in pixels, power: how high the supply is set, 0 to 1, fates: each chip's (0 alive, 1 worn
     out, 2 dead), dt, still, leave: 0 to 1 as the gate's wiring is left behind } */
  function update({ span, height, style, pixels, power, fates, dt, still, leave = 0, rest = 0, ours: at = 0, heat = 0, need = null, job }) {
    if (at !== chosen) { chosen = at; needNow = null; lifeNow.fill(-1); }
    followed = heat;
    const done = liftNow = liftsAt(span), apart = apartNow = apartAt(span), sunk = sunkAt(span);
    const rise = l => smooth(0, 1, l) * height * 0.5, fade = l => 1 - smooth(0.35, 0.95, l), shadeOf = l => 1 - smooth(0.04, 0.5, l);
    const perNm = pixels / (span * 1.12);
    near = span < 2100 ? 1 : 0;   // the switches under the wiring show from here on: said first, whether or not anything of the chip is still drawn
    group.visible = leave < 1;
    if (!group.visible) return;

    /* all the chips, each with its fate */
    const tray = smooth(3.8e7, 6.2e7, span), c = style.materials.copper, k = style.materials.coat;
    const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mean = blend(k.color, c.color, 0.3);
    live.setRGB(...mean, THREE.SRGBColorSpace);
    dull.setRGB(...k.color.map(v => v * 1.15), THREE.SRGBColorSpace);
    dark.set('#17181b');
    const made = mean.map(v => v.toFixed(2)).join();
    if (made !== madeOf) { madeOf = made; lifeNow.fill(-1); }   // their colour goes with the style's
    bodies.visible = tops.visible = plans.visible = tray > 0;
    let changed = false;
    for (let i = 0; i < CHIPS; i++) {
      const want = fates[i] === 0 ? 1 : fates[i] === 1 ? 0.5 : 0;
      life[i] = still ? want : life[i] + (want - life[i]) * (1 - Math.exp(-dt / (0.12 + 0.3 * ((i * 37 % 101) / 101))));
      if (Math.abs(life[i] - lifeNow[i]) < 0.004) continue;
      lifeNow[i] = life[i];
      changed = true;
      const [x, z] = trayAt(i).map((v, k) => v - trayAt(chosen)[k]), drop = (1 - life[i]) * DIE.thick * 0.72, mine = i === chosen;
      kit.set(bodies, i, mine ? null : [x - half, x + half, -DIE.thick, -drop, z - half, z + half]);
      kit.set(tops, i, mine ? null : [x - half * 0.97, x + half * 0.97, -drop, -drop + BUMP.tall, z - half * 0.97, z + half * 0.97]);
      tops.setColorAt(i, life[i] > 0.5 ? tone.copy(dull).lerp(live, life[i] * 2 - 1) : tone.copy(dark).lerp(dull, life[i] * 2));
      tone.multiplyScalar(1.22);
      CLUSTERS.forEach((q, k) => { const n = i * CLUSTERS.length + k, y = -drop + BUMP.tall; kit.set(plans, n, mine ? null : [x + q[0], x + q[1], y, y + 6e3, z + q[2], z + q[3]]); plans.setColorAt(n, tone); });
    }
    faces.color.set('#ffffff');
    faces.roughness = c.rough;
    faces.metalness = c.metal * 0.6;
    /* followed: what each chip needs, from the least of the 240 to the most */
    const among = Math.round(10 * smooth(6.2e7, 1.1e8, span)) / 10;   // by one chip the others say nothing: its own heat is what is looked at
    if (heat > 0 && need && (need !== needNow || among !== amongNow)) {
      needNow = need;
      amongNow = among;
      const live = need.filter(v => v > 0).map(needOf), lo = Math.min(...live), hi = Math.max(...live);
      const v = i => (need[i] > 0 ? among * (0.1 + 0.9 * (needOf(need[i]) - lo) / (hi - lo || 1)) : 0);
      kit.warm(tops, v);
      kit.warm(plans, i => v(Math.floor(i / CLUSTERS.length)));
      kit.warm(coat, () => v(chosen));
    }
    if (changed) { for (const m of [bodies, tops, plans]) kit.sent(m); tops.instanceColor.needsUpdate = plans.instanceColor.needsUpdate = true; }
    const ours = 0.35 + 0.65 * life[chosen];

    floor.visible = span > 4e5;
    floor.material.opacity = style.shadow;
    body.visible = span > 3e3;
    top.visible = done[0] < 1;
    top.position.y = rise(done[0]);
    /* by one chip the coat lets the plan under it through, as a real one does; followed, it turns to glass, and the blocks' heat shows */
    const glass = mix(0.62, 1, heat) * smooth(1.6e8, 7.5e7, span);
    coatLook.opacity = fade(done[0]) * (1 - 0.9 * glass);
    bumpLook.opacity = fade(done[0]) * (1 - 0.8 * glass);
    coat.userData.shade.value = shadeOf(done[0]);
    bumps.castShadow = false;
    coat.userData.shade.value *= 1 - glass;
    const large = smooth(3, 7, BUMP.across * perNm);   // a field of bumps a pixel wide only shimmers
    bumpLook.opacity *= large;
    bumps.visible = large > 0.01;
    /* from far off a bump is a few pixels: bumps and coat are drawn nearer their mixed colour, so the grid does not
       shimmer, and come apart a little as they grow */
    const show = 0.4 * smooth(5, 14, BUMP.across * perNm);
    bumpLook.color.setRGB(...blend(mean, c.color, show), THREE.SRGBColorSpace).multiplyScalar(ours);
    coatLook.color.setRGB(...blend(mean, k.color, show), THREE.SRGBColorSpace).multiplyScalar(ours);
    bumpLook.roughness = c.rough;
    bumpLook.metalness = c.metal;
    entry.visible = span > 1.5e5 && tray < 1 && rest < 1;
    light(inLook, power);
    inLook.opacity = smooth(1.5e5, 2.6e5, span) * (1 - rest);

    /* the wiring. From far off a layer is left to the tiles and the plate; it comes in as its wires can be seen */
    wiring.forEach((w, i) => {
      const l = done[LIFT_OF[i]], L = LAYERS[i], shown = w.inPiece ? smooth(0.02, 0.2, sunk) : i === 0 ? smooth(2100, 1500, span) : smooth(3, 8, L.pitch * perNm);
      const o = fade(l) * shown, lit = i === 0 ? (span < 1900 ? 1 - leave : 0) : (w.inPiece ? fade(l) * smooth(0.02, 0.2, sunk) : fade(l) * smooth(1.5, 4, L.pitch * perNm));
      w.g.visible = o > 0.004 || lit > 0.004;
      if (!w.g.visible) return;
      const y = yOf(i, apart);
      w.g.position.y = y + (i === 0 ? 0 : rise(l));
      w.wires.visible = o > 0.004;
      if (!w.inPiece) lay(w, i, Math.min(half * 0.95, 1.25 ** Math.ceil(Math.log(span * 2) / Math.log(1.25))));   // laid again only when the view has narrowed by a fifth
      if (i === 0) w.wires.position.y = rise(l);
      w.look.opacity = o;
      /* the light thins on the way down through the wiring, and the lower the wire the greyer it reads */
      const deep = w.inPiece ? 1 - i / PIECE.top : 0;
      w.look.color.lerp(shade, 0.62 * deep);
      w.look.userData.side.lerp(shade, 0.35 + 0.3 * deep);
      w.look.metalness *= 1 - 0.6 * deep;
      if (w.inPiece) calm(w.look, L.pitch * perNm, pale);
      /* a layer pointed at stands out: the others go pale */
      w.quiet = (w.quiet ?? 0) + ((hot !== null && hot !== i ? 1 : 0) - (w.quiet ?? 0)) * (1 - Math.exp(-dt / 0.12));
      if (w.inPiece && w.quiet > 0.005) { w.look.color.lerp(pale, 0.7 * w.quiet); w.look.userData.side.lerp(pale, 0.6 * w.quiet); }
      if (w.inPiece) w.wires.userData.shade.value = shadeOf(l) * smooth(1500, 2500, span);
      /* the supply: along this layer, then down to the next */
      const put = (k, b) => { kit.set(w.run, k, b); kit.set(w.under, k, b); };
      const p = path[i], h = L.wide * (w.inPiece ? 0.72 : 0.5), [x0, z0] = p.from, [x1, z1] = p.to;
      if (i === 0) { put(0, [-2200, 2200, -1, L.tall + 1.5, z0 - h - 1.5, z0 + h + 1.5]); put(1, null); }
      else {
        const v = LAYERS[i - 1].wide * 0.45, down = yOf(i - 1, apart) + LAYERS[i - 1].tall - y;
        put(0, [Math.min(x0, x1) - h, Math.max(x0, x1) + h, -L.tall * 0.02, L.tall * 1.02, Math.min(z0, z1) - h, Math.max(z0, z1) + h]);
        put(1, [x1 - v, x1 + v, down, 0, z1 - v, z1 + v]);
      }
      kit.sent(w.run); kit.sent(w.under);
      light(w.lit, power); light(w.dim, power);
      w.lit.opacity = lit;
      w.dim.opacity = 0.34 * (i === 0 ? smooth(4200, 2600, span) * (1 - leave) : lit) * smooth(150, 700, span) * smooth(2.6e4, 1.6e4, span);
      w.under.visible = w.dim.opacity > 0.01;
    });

    /* under what is drawn as wires, the rest of the wiring is one plate with the blocks on it. It sinks round the
       piece, and goes when the last layers of the piece do, which bares the switches */
    const gone = 1 - smooth(1400, 2100, span), y = mix(LAYERS[16].y - 2 - 1200, FLOOR, sunk);
    plate.visible = gone < 1;
    if (plate.visible) {
      const reach = Math.min(half, span * 40);
      kit.set(plate, 0, [-reach, reach, 0.5, y, -reach, reach]);
      kit.sent(plate);
      plateLook.color.multiplyScalar(0.3).lerp(tone.set('#4a4643').lerp(ground, sunk), mix(0.6, 0.95, sunk));
      plateLook.metalness *= 0.4;
      plateLook.roughness = 0.75;
      plateLook.opacity = 1 - gone;
    }
    tiles.visible = sunk < 1 && (done[0] > 0 || glass > 0.01);
    if (heat > 0 && job) warmTiles(job);
    runners.update({ show: heat * smooth(3.8e7, 2.1e7, span) * smooth(2.4e5, 6e5, span) * (1 - sunk), span, dt: still ? 0 : dt, job });
    tiles.position.y = y - (LAYERS[16].y - 2 - 1200);
    const TONE = { logic: 0.5, memory: 0.8, io: 1.6, other: 1.25 };
    for (const [kind, look] of Object.entries(tileLooks)) {
      look.color.multiplyScalar(TONE[kind]);
      if (kind === 'logic') look.color.lerp(shade, 0.3);
      look.color.multiplyScalar(ours);
      look.metalness *= 0.5;
      look.opacity = 1 - sunk;
    }
    /* while one adder is looked at, the city it came from is a pale ground under it */
    if (rest > 0) for (const m of [plateLook, ...Object.values(tileLooks)]) { m.color.lerp(tone.setRGB(...style.sky, THREE.SRGBColorSpace).multiplyScalar(0.72), rest); m.userData.side.copy(m.color); m.metalness *= 1 - rest; if (m !== plateLook) m.opacity *= 1 - 0.93 * smooth(0, 0.8, rest); }
  }

  /* names and a scale bar at the sizes where they can be read */
  const inView = (span, a, b, c, d) => smooth(a, b, span) * smooth(d, c, span);   // in from a to b as the view narrows, out from c to d
  /* the block of a kind that a name is put on: a fair-sized one, to one side of the middle */
  const spot = (kind, x, z) => { const b = BLOCKS.filter(b => b[4] === kind && b[5] === 2 && b[1] - b[0] > 2e5).sort((a, b) => Math.hypot((a[0] + a[1]) / 2 - x, (a[2] + a[3]) / 2 - z) - Math.hypot((b[0] + b[1]) / 2 - x, (b[2] + b[3]) / 2 - z))[0]; return [(b[0] + b[1]) / 2, blockTop, (b[2] + b[3]) / 2]; };
  const SPOTS = { memory: spot('memory', -2.6e6, 1.4e6), logic: spot('logic', 3e6, -0.2e6) };
  function labels(span) {
    const w = inView(span, 1.5e7, 1.25e7, 5e6, 3.4e6), hi = topOf({ layer: PIECE.top }, apartNow), s = halfOf(PIECE.top), piece = inView(span, 1e4, 8.9e3, 6900, 5600);
    const name = (place, id) => ({ id, text: word(`${place}.labels.${id}`) });
    return [
      { ...name('blocks', 'bump'), at: [BUMP_AT[0], STACK_TOP + COAT + BUMP.tall, BUMP_AT[1]], w: Math.max(w, inView(span, 1.1e6, 8e5, 3.4e5, 2.4e5)) },
      { ...name('blocks', 'memory'), at: SPOTS.memory, w, on: true },
      { ...name('blocks', 'logic'), at: SPOTS.logic, w, on: true },
      { ...name('wiring', 'thick'), at: [-s * 0.55, hi, -s * 0.5], w: piece * (1 - followed) },
      { ...name('wiring', 'thin'), at: [halfOf(3), yOf(3, apartNow), -halfOf(3) * 0.75], w: piece },
      { ...name('wiring', 'supply'), at: [path[12].to[0], yOf(12, apartNow) + LAYERS[12].tall, path[12].to[1]], w: piece }
    ];
  }
  function bars(span) {
    const y = STACK_TOP + COAT, w = inView(span, 1.05e8, 6.8e7, 4.8e7, 3.8e7);
    return [{ from: [-half, y, -half], to: [-half, y, half], text: word('chip.labels.size', { side: Math.round(DIE.side / 1e6) }), w }];
  }

  /* what lies under the pointer, on the way down: { name, line, boxes to light, act }. act says what a click does:
     { into: a chip } or { to: a width of view } */
  function pick(o, d, span, v) {
    if (span > 3.8e7) {
      const p = onLevel(o, d, 0);
      if (!p) return null;
      const [ox, oz] = trayAt(chosen), i = Math.round((p[0] + ox) / TRAY.pitch) + 10, j = Math.round((p[2] + oz) / TRAY.pitch) + 6, k = j * TRAY.across + i;
      if (i < 0 || i >= TRAY.across || j < 0 || j >= TRAY.deep) return null;
      const [x, z] = trayAt(k).map((c, n) => c - trayAt(chosen)[n]);
      if (Math.abs(p[0] - x) > half || Math.abs(p[2] - z) > half) return null;
      const drop = (1 - life[k]) * DIE.thick * 0.72, lowest = v.lowest[k];
      return { ...part('chip', !lowest ? 'dead' : v.followed ? 'needs' : 'chip', { n: k + 1, volts: volts(lowest), need: `${Math.round(needOf(lowest))}%`, start: v.start }), boxes: [[x - half, x + half, -drop + BUMP.tall * 0.6, -drop + BUMP.tall * 1.6, z - half, z + half]], proud: span * 0.0012, act: { into: k } };
    }
    if (tiles.visible && liftNow[0] > 0.5 && span > 1.3e5) {
      const y = tiles.position.y + blockTop - 800, p = onLevel(o, d, y);
      if (!p || Math.max(Math.abs(p[0]), Math.abs(p[2])) > half) return null;
      const b = BLOCKS.filter(b => p[0] > b[0] && p[0] < b[1] && p[2] > b[2] && p[2] < b[3]).sort((a, b) => b[5] - a[5])[0];
      if (!b) return null;
      /* a number fetched from there: its way to the logic under the middle of the view, a corner and two runs */
      const cx = (b[0] + b[1]) / 2, cz = (b[2] + b[3]) / 2, w = span * 0.0022, h = span * 0.002, up = y + h, far = b[4] === 'io', fetched = far || b[4] === 'memory', edge = far ? Math.sign(cx) * half : cx;
      const way = fetched ? [[Math.min(0, edge), Math.max(0, edge), up, up + h, cz - w, cz + w], [-w, w, up, up + h, Math.min(0, cz) - w, Math.max(0, cz) + w]] : [];
      return { ...part('blocks', v.followed && b[4] !== 'other' ? `${b[4]}Heat` : b[4], v), boxes: [[b[0], b[1], y, y + h * 0.6, b[2], b[3]], ...way] };
    }
    /* the wires: the nearest of every layer still on */
    let best = null;
    wiring.forEach((w, i) => {
      if (!w.g.visible || w.look.opacity < 0.5 || !w.boxes) return;
      const y = w.g.position.y, hit = i > 0 ? first(o, d, w.boxes, y) : null, run = first(o, d, runs(i), y);
      if (hit && (!best || hit.t < best.t)) best = { t: hit.t, i, b: w.boxes[hit.i], y };
      if (run && (!best || run.t < best.t)) best = { t: run.t, i, supply: true };
    });
    if (!best) return null;
    if (best.supply) return { ...part('wiring', 'supply', v), boxes: [], supply: true };
    const L = LAYERS[best.i], b = best.b, wide = L.wide * b.wide, size = wide >= 1000 ? `${(wide / 1000).toFixed(1)} µm` : `${Math.round(wide)} nm`;
    const inPiece = wiring[best.i].inPiece, said = inPiece ? part('wiring', L.sourced ? 'published' : 'guessed', { n: best.i + 1, of: LAYERS.length, pitch: L.pitch }) : part('topwires', b.wide > 1 ? 'power' : 'signal', { n: best.i + 1, of: LAYERS.length, width: size });
    return { ...said, boxes: [[b[0], b[1], b[2] + best.y, b[3] + best.y, b[4], b[5]]], proud: span * 0.0006, layer: wiring[best.i].inPiece ? best.i : null, act: wiring[best.i].inPiece ? { to: LIFTS[LIFT_OF[best.i]].from * 0.97 } : null };
  }
  /* the lit wire of layer i, against the layer's own height */
  function runs(i) {
    const L = LAYERS[i], p = path[i], h = L.wide * (i > 0 && i <= PIECE.top ? 0.72 : 0.5) * 1.3;
    return i === 0 ? [[-2200, 2200, 0, L.tall, p.from[1] - h, p.from[1] + h]] : [[Math.min(p.from[0], p.to[0]) - h, Math.max(p.from[0], p.to[0]) + h, 0, L.tall, Math.min(p.from[1], p.to[1]) - h, Math.max(p.from[1], p.to[1]) + h]];
  }

  return { group, update, labels, bars, pick, heat: i => { hot = i; }, near: () => near };
}
