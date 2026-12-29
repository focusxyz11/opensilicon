/* The chip the switch sits in, and the way down to it. At the start it is one of the 240 chips the copies engine
   follows, each showing its own fate. Then the whole die, face up. As the view narrows, what lies over the
   switches is lifted off, one thing at a time: the top coat with its bumps, which bares the blocks; the two thick layers
   of wiring; then the rest of the wiring sinks away round one piece, whose fifteen layers are drawn apart, to be gone
   down through. One wire is lit from top to bottom: the supply, brighter the higher the voltage. No two places on the
   way are the same picture (tests/chip.test.js). Sizes: size.js. The floor plan: blocks.js. The wires
   themselves: places/wires. */

import { DIE, BUMP, COAT, LAYERS, STACK_TOP, LIFTS, VIEW, TRAY, STOPS, trayAt } from './size.js';
import { CLUSTERS } from './blocks.js';
import { BUMP_AT } from '../wires/tracks.js';
import { createWires, liftsAt, sunkAt, apartAt, topOf, BARE, SEEN, groundAt, riseOf, fadeOf as fade, shadeOf, inView } from '../wires/index.js';
import { ACCENT } from '../../kit/styles.js';
import { lamps } from '../../kit/boxes.js';
import { onLevel } from '../../kit/touch.js';
import { part, word } from '../../words/index.js';
import { volts, needOf } from '../../lab/numbers.js';
import { createTiles } from '../blocks/tiles.js';
import { middle, mix, smooth } from '../stack/parts.js';

const STREET = [0, STACK_TOP + COAT, 3e6];   // where the trips from outside the chip go by

const FAR = 2.4e4;             // down to this view the blocks are seen under the wires
const SWITCH_TOP = 36;         // where the camera looks once everything is off: the switch's own frame at Real

/* the height the camera looks at: the middle of the piece while it stands whole, else the top of whatever is
   uppermost, easing down to the next as it lifts */
export function focusAt(span) {
  const done = liftsAt(span), i = done.findIndex(v => v < 1), apart = apartAt(span);
  if (i < 0) return SWITCH_TOP;
  const at = mix(topOf(LIFTS[i], apart), i + 1 < LIFTS.length ? topOf(LIFTS[i + 1], apart) : SWITCH_TOP, smooth(0, 1, done[i]));
  const whole = smooth(1.3e4, 8.8e3, span) * smooth(3800, 7200, span);
  const tall = globalThis.innerWidth ? smooth(1, 1.7, innerHeight / innerWidth) * 0.32 * span : 0;   // on a tall page the words need the foot, so the piece stands higher
  return mix(at, mix(groundAt(span), topOf(LIFTS[3], apart), 0.42) - tall, whole);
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

/* the Chip at Cutaway begins with this very chip (places/die/cut.js): plain, 0 to 1, how far its coat has closed over the plan
   and its bumps are gone; alone, how far its neighbours are; front, where it ends toward the eye, once that half is being cut away */
export const cut = { plain: 0, alone: 0, front: DIE.side / 2 };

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
  plate.renderOrder = -1;   // before all that stands on it, so that it shows through what fades

  /* the other 239 chips. A chip that fails goes dark and settles back into the set; one that wears out goes dull */
  const CHIPS = TRAY.across * TRAY.deep, others = kit.copy('silicon'), faces = kit.copy('coat');
  others.transparent = faces.transparent = true;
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
  const { light } = lamps(THREE, kit);
  const inLook = new THREE.MeshStandardMaterial({ transparent: true, emissive: new THREE.Color(ACCENT) });
  inLook.userData.side = new THREE.Color();
  const entry = new THREE.Mesh(bumpShape, inLook);
  entry.scale.set(BUMP.across, BUMP.tall, BUMP.across);
  entry.position.set(BUMP_AT[0], STACK_TOP + COAT + BUMP.tall / 2, BUMP_AT[1]);
  entry.castShadow = true;
  group.add(entry);

  /* the city of blocks on it (places/blocks/tiles.js) */
  const blockTop = LAYERS[16].y - 60, tiles = createTiles(stage, group, kit, blockTop);

  /* what lies between the top wires and the blocks far below them is glass: the nearer the wires, the paler and cooler the blocks */
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(DIE.side, DIE.side), new THREE.MeshBasicMaterial({ color: '#a6b2be', transparent: true, depthTest: false, depthWrite: false }));
  haze.rotation.x = -Math.PI / 2;
  haze.renderOrder = -0.3;   // over the blocks, under every wire
  group.add(haze);

  const wires = createWires(stage, group, kit, half), ground = new THREE.Color('#857d74');
  let needNow = null, amongNow = -1, followed = 0, madeOf = '', made_ = null;   // made_: what makes the heat of the plain job, in percent (jobAt in lab/numbers.js)
  let cutAt = half, chosen = -1, near = 0, liftNow = liftsAt(VIEW.tray);

  /* state: { span: the width of the view in nm, height: the camera's height above what it looks at, style, pixels:
     the picture's height in pixels, power: how high the supply is set, 0 to 1, fates: each chip's (0 alive, 1 worn
     out, 2 dead), dt, still, leave: 0 to 1 as the gate's wiring is left behind } */
  function update({ span, height, style, pixels, power, fates, dt, still, leave = 0, rest = 0, ours: at = 0, heat = 0, need = null, job }) {
    if (at !== chosen) { chosen = at; needNow = null; lifeNow.fill(-1); }
    followed = heat; made_ = job ?? made_;
    const done = liftNow = liftsAt(span), apart = apartAt(span), sunk = sunkAt(span);
    const perNm = pixels / (span * 1.12);
    near = span < SEEN ? 1 : 0;   // the gate's own wires show from here on, and the switches when the ground goes: said first, whether or not anything of the chip is still drawn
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
    others.opacity = faces.opacity = 1 - cut.alone;
    bodies.visible = tops.visible = plans.visible = tray > 0 && cut.alone < 1;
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
    const ours = 0.35 + 0.65 * life[chosen], gone_ = tray * (1 - life[chosen]);   // among its neighbours it goes dark as they do; from nearer it stays to be looked at

    floor.visible = span > 4e5;
    floor.material.opacity = style.shadow;
    body.visible = span > 3e3;
    top.visible = done[0] < 1;
    top.position.y = riseOf(height)(done[0]);
    /* by one chip the coat lets the plan under it through, as a real one does; followed, it turns to glass, and the blocks' heat shows */
    const glass = mix(0.62, 1, heat) * smooth(1.6e8, 7.5e7, span) * (1 - cut.plain) * (1 - gone_);
    if (cut.front !== cutAt) { cutAt = cut.front; kit.set(body, 0, [-half, half, -DIE.thick, 0, -half, cutAt]); kit.set(coat, 0, [-half, half, STACK_TOP, STACK_TOP + COAT, -half, cutAt]); kit.sent(body); kit.sent(coat); }
    coatLook.opacity = fade(done[0]) * (1 - 0.9 * glass);
    bumpLook.opacity = fade(done[0]) * (1 - 0.8 * glass);
    coat.userData.shade.value = shadeOf(done[0]);
    bumps.castShadow = false;
    coat.userData.shade.value *= 1 - glass;
    const large = smooth(3, 7, BUMP.across * perNm) * (1 - cut.plain);   // a field of bumps a pixel wide only shimmers
    bumpLook.opacity *= large;
    bumps.visible = large > 0.01;
    /* from far off a bump is a few pixels: bumps and coat are drawn nearer their mixed colour, so the grid does not
       shimmer, and come apart a little as they grow */
    const show = 0.4 * smooth(5, 14, BUMP.across * perNm);
    bumpLook.color.setRGB(...blend(mean, c.color, show), THREE.SRGBColorSpace).multiplyScalar(ours);
    coatLook.color.setRGB(...blend(mean, k.color, mix(show, 1, cut.alone)), THREE.SRGBColorSpace).multiplyScalar(mix(ours, 1, cut.alone));
    if (gone_ > 0) for (const m of [bumpLook, coatLook]) m.color.lerp(dark, gone_);
    bumpLook.roughness = c.rough;
    bumpLook.metalness = c.metal;
    entry.visible = span > 4e5 && tray < 1 && rest < 1;
    light(inLook, power);
    inLook.opacity = smooth(4e5, 9e5, span) * (1 - rest) * (1 - cut.plain);

    wires.update({ span, height, dt, power, leave, done, apart, sunk, perNm, heat });

    /* under what is drawn as wires, the rest of the wiring is one plate with the blocks on it. It sinks round the
       piece, and goes when the last layers of the piece do, which bares the switches */
    const gone = smooth(...BARE, span), y = mix(LAYERS[16].y - 2 - 1200, groundAt(span), sunk);
    plate.visible = gone < 1 && cut.plain < 1;
    if (plate.visible) {
      const reach = Math.min(half, span * 40) * (1 + 5 * rest);   // under one adder the ground runs on, so that no page is tall enough to see its edge
      kit.set(plate, 0, [-reach, reach, 0.5, y, -reach, reach]);
      kit.sent(plate);
      plateLook.color.multiplyScalar(0.3).lerp(tone.set('#625c55').lerp(ground, sunk), mix(0.6, 0.95, sunk));
      plateLook.metalness *= 0.4;
      plateLook.roughness = 0.75;
      plateLook.opacity = 1 - gone;
    }
    tiles.group.position.y = y - (LAYERS[16].y - 2 - 1200);
    haze.material.opacity = 0.84 * smooth(Math.log(9e5), Math.log(9e4), Math.log(span)) * smooth(9e3, 1.2e4, span);   // it goes when the blocks have gone, or they would warm up again on the way
    haze.position.y = y + 1200 * (1 - sunk);
    haze.visible = haze.material.opacity > 0.004;
    tiles.update({ shown: sunk < 1 && (done[0] > 0 || glass > 0.01), sunk, ours, span, dt: still ? 0 : dt, heat, job, rest, sky: style.sky, ground: plateLook });
  }

  /* names and a scale bar at the sizes where they can be read */
  function labels(span) {
    const w = inView(span, 1.5e7, 1.25e7, 5e6, 3.4e6);
    /* while the heat is followed the names of the blocks say how much of it is made there, and where the trips outside go by, how much those make */
    const name = (place, id) => ({ id, text: word(`${place}.labels.${id}`) }), hot = followed > 0.5 && made_, part_ = id => word(`blocks.labels.heat.${id}`, Object.fromEntries(['adds', 'near', 'away'].map(k => [k, `${Math.round(made_[k])}%`])));
    return [
      ...(hot ? [] : [{ ...name('blocks', 'bump'), at: [BUMP_AT[0], STACK_TOP + COAT + BUMP.tall, BUMP_AT[1]], w: Math.max(w, inView(span, 1.4e6, 1.1e6, 8e5, 6e5)) }]),
      ...['memory', 'logic'].map(id => ({ ...name('blocks', id), ...(hot && { text: part_(id) }), at: tiles.nameAt(id), w, on: true })),
      ...(hot ? [{ id: 'io', text: part_('away'), at: STREET, w, on: true }] : []),
      ...wires.labels(span, followed)
    ];
  }
  function bars(span) {
    const y = STACK_TOP + COAT, w = inView(span, 1.05e8, 6.8e7, 4.8e7, 3.8e7);
    return [{ from: [-half, y, -half], to: [-half, y, half], text: word('chip.labels.size', { side: Math.round(DIE.side / 1e6) }), w: w * (1 - cut.plain) }];
  }

  /* what the words of a chip are filled with */
  const chipSays = (k, v) => ({ n: k + 1, volts: volts(v.lowest[k]), need: `${Math.round(needOf(v.lowest[k]))}%`, start: v.start });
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
      const drop = (1 - life[k]) * DIE.thick * 0.72;
      return { ...part('chip', !v.lowest[k] ? 'dead' : v.followed ? 'needs' : 'chip', chipSays(k, v)), boxes: [[x - half, x + half, -drop + BUMP.tall * 0.6, -drop + BUMP.tall * 1.6, z - half, z + half]], proud: span * 0.0012, act: { into: k } };
    }
    if (tiles.group.visible && liftNow[0] > 0.5 && span > 1.3e5) return tiles.pick(o, d, span, v);
    return wires.pick(o, d, span, v) ?? (tiles.group.visible && span > FAR ? tiles.below(o, d, span, v) : null);
  }

  /* where its things lie (kit/things.js), in a view `span` wide; v as pick has it, if the chip's own voltage is to be said */
  function spots(span, v) {
    const box = (id, name, boxes, more) => ({ id, name, boxes, at: middle(boxes), ...more });
    if (span > 3.8e7) return [box('chip', null, [[-half, half, -DIE.thick, STACK_TOP + COAT + BUMP.tall, -half, half]], { as: ['dead', 'needs'], act: { into: chosen }, fill: v?.lowest ? chipSays(chosen, v) : { n: chosen + 1 } })];
    if (span > 1.3e5) { const [x, z] = BUMP_AT, r = BUMP.across / 2; return [...tiles.spots(), box('bump', 'bump', [[x - r, x + r, STACK_TOP + COAT, STACK_TOP + COAT + BUMP.tall, z - r, z + r]])]; }
    return [...wires.spots(span), ...(span > FAR ? [tiles.ground(span)] : [])];
  }

  return { group, update, labels, bars, pick, spots, heat: wires.heat, near: () => near };
}
