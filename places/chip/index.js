/* The chip the switch sits in, and the way down to it. At the start it is the whole die on the set, face up as it
   was made. As the view narrows, what lies over the switches is lifted off, one thing at a time: the top coat with
   its bumps, then the wiring from its top layer down (the core's "pull apart"). Each lies still to be looked at,
   then rises toward the lens, growing as it comes, and is gone; the next is in plain view. Only the wiring layers the picture can resolve are drawn as
   wires, three at most; what lies under them is one plate until its turn comes. The back of the lowest layer is
   never lifted: it is the copper the switch's own place shows. Sizes: size.js. */

import { DIE, BUMP, COAT, LAYERS, STACK_TOP, LIFTS, VIEW } from './size.js';

const HELD = 0.35;             // drawn: the share of its turn a layer lies still and sharp, before it lifts
import { BARED } from '../switch/layout.js';
import { SIZE } from '../switch/size.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const MOST = 2000;             // the most wires of one layer drawn at once
const DEEPER = 0.24;            // drawn: how much darker a layer of wiring is for each layer still over it
const SWITCH_TOP = 36;         // where the camera looks once everything is off: the switch's own frame at Real

/* how far each lift has gone, 0 to 1, at a view `span` wide: a layer lies still for the first part of its turn, to
   be looked at, and lifts in the rest */
export const liftsAt = span => LIFTS.map(l => Math.max(0, Math.min(1, (Math.log(l.from / span) / Math.log(l.from / l.to) - HELD) / (1 - HELD))));

const topOf = l => (l.what === 'coat' ? STACK_TOP + COAT : LAYERS[l.layer].y + LAYERS[l.layer].tall);
/* the height in focus: the top of whatever is uppermost, easing down to the next as it lifts */
export function focusAt(span) {
  const done = liftsAt(span), i = done.findIndex(v => v < 1);
  if (i < 0) return SWITCH_TOP;
  return mix(topOf(LIFTS[i]), i + 1 < LIFTS.length ? topOf(LIFTS[i + 1]) : SWITCH_TOP, smooth(0, 1, done[i]));
}

export function createChip(stage, kit) {
  const { THREE, scene } = stage;
  const group = new THREE.Group();
  scene.add(group);
  const half = DIE.side / 2;

  /* the set's floor, which only catches the die's shadow, and the die: silicon, with the wiring as one plate on it */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -DIE.thick;
  floor.scale.setScalar(DIE.side * 40);
  floor.receiveShadow = true;
  group.add(floor);
  const body = kit.mesh(group, 1, kit.materials.silicon);
  kit.set(body, 0, [-half, half, -DIE.thick, 0, -half, half]);
  kit.sent(body);
  const plateLook = kit.copy('copper');
  const plate = kit.mesh(group, 1, plateLook, false);

  /* the top coat and its bumps lift as one */
  const top = new THREE.Group();
  group.add(top);
  const coatLook = kit.copy('coat');
  coatLook.transparent = true;
  const coat = kit.mesh(top, 1, coatLook);
  kit.set(coat, 0, [-half, half, STACK_TOP, STACK_TOP + COAT, -half, half]);
  kit.sent(coat);
  const n = Math.floor((DIE.side - 6e5) / BUMP.pitch / 2) * 2;   // an even count, so the way down starts between bumps
  const bumpLook = new THREE.MeshStandardMaterial({ transparent: true });
  const bumps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 14), bumpLook, n * n);
  {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(BUMP.across, BUMP.tall, BUMP.across), p = new THREE.Vector3();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      p.set((i - n / 2 + 0.5) * BUMP.pitch, STACK_TOP + COAT + BUMP.tall / 2, (j - n / 2 + 0.5) * BUMP.pitch);
      bumps.setMatrixAt(i * n + j, m.compose(p, q, s));
    }
  }
  bumps.castShadow = bumps.receiveShadow = true;
  bumps.frustumCulled = false;
  top.add(bumps);

  /* three meshes of wires, each drawing one layer at a time */
  const slots = [0, 1, 2].map(() => { const look = kit.copy('copper'); look.transparent = true; return { look, mesh: kit.mesh(group, MOST, look, false), key: '' }; });

  function wires(slot, layer, reach) {
    const L = LAYERS[layer], count = Math.min(MOST, Math.ceil((2 * reach) / L.pitch));
    const key = `${layer}|${count}|${reach.toPrecision(4)}`;
    if (slot.key === key) return;
    slot.key = key;
    /* the lowest layer keeps step with the wires the switch's place leaves on at the back */
    const phase = layer === 0 ? BARED - L.pitch / 4 : L.pitch / 2;
    for (let j = 0; j < MOST; j++) {
      const c = phase + (j - Math.floor(count / 2)) * L.pitch;
      if (j >= count || (layer === 0 && c - L.wide / 2 < BARED + 1)) { kit.set(slot.mesh, j, null); continue; }
      kit.set(slot.mesh, j, L.along === 'x' ? [-reach, reach, L.y, L.y + L.tall, c - L.wide / 2, c + L.wide / 2] : [c - L.wide / 2, c + L.wide / 2, L.y, L.y + L.tall, -reach, reach]);
    }
    kit.sent(slot.mesh);
  }

  let near = 0;
  const dark = new THREE.Color();

  /* state: { span: the width of the view in nm, height: the camera's height above what it looks at, style, pixels:
     the picture's height in pixels } */
  function update({ span, height, style, pixels }) {
    const done = liftsAt(span), rise = l => smooth(0, 1, l) * height * 0.42, fade = l => 1 - smooth(0.3, 0.8, l), shadeOf = l => 1 - smooth(0.04, 0.5, l);
    const perNm = pixels / (span * 1.12);
    group.visible = span > VIEW.switch * 1.2 || done.at(-1) < 1;

    floor.visible = span > 4e5;
    floor.material.opacity = style.shadow;
    body.visible = span > 3e3;
    top.visible = done[0] < 0.8;
    top.position.y = rise(done[0]);
    coatLook.opacity = bumpLook.opacity = fade(done[0]);
    coat.userData.shade.value = shadeOf(done[0]);
    bumps.castShadow = done[0] < 0.02;
    bumps.visible = BUMP.across * perNm > 0.6;
    /* from far off a bump is a few pixels: bumps and coat are drawn nearer their mixed colour, so the grid does
       not shimmer, and come apart as they grow */
    const c = style.materials.copper, k = style.materials.coat, apart = smooth(3, 9, BUMP.across * perNm);
    const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mean = blend(k.color, c.color, 0.3);
    bumpLook.color.setRGB(...blend(mean, c.color, apart), THREE.SRGBColorSpace);
    coatLook.color.setRGB(...blend(mean, k.color, apart), THREE.SRGBColorSpace);
    bumpLook.roughness = c.rough;
    bumpLook.metalness = c.metal;

    /* the wiring: the uppermost layers still on, as wires where the picture can resolve them */
    const on = [];
    for (let i = LAYERS.length - 1; i >= 0 && on.length < 3; i--) {
      const l = done[LIFTS.findIndex(x => x.layer === i)];
      if (l >= 0.8) continue;
      if (LAYERS[i].pitch * perNm < 3) break;   // finer than the picture can draw cleanly: left to the plate
      on.push({ layer: i, l });
    }
    /* little light reaches down a stack of wires: each layer is darker by how much still lies over it. Reckoned
       from what is drawn over it, not from cast shadows, so it holds at every size and never shows a shadow's edge */
    let above = 0;
    slots.forEach((slot, k) => {
      const o = on[k];
      slot.mesh.visible = !!o;
      if (!o) return;
      wires(slot, o.layer, span * 3.4);
      slot.mesh.position.y = rise(o.l);
      slot.look.opacity = fade(o.l);
      slot.look.color.multiplyScalar(DEEPER ** above);
      slot.look.userData.side.multiplyScalar(DEEPER ** above);
      above += fade(o.l);
    });
    /* under the wires drawn, or under the coat when none can be, the rest of the wiring is one plate */
    const lowest = on.length ? on.at(-1).layer : LAYERS.findLastIndex((_, i) => done[LIFTS.findIndex(x => x.layer === i)] < 0.8) + 1;
    plate.visible = lowest > 0;
    if (plate.visible) {
      const reach = Math.min(half, span * 40), y = lowest < LAYERS.length ? LAYERS[lowest].y - 2 : STACK_TOP;
      kit.set(plate, 0, [-reach, reach, 0.5, y, -reach, reach]);
      kit.sent(plate);
      plateLook.color.multiplyScalar(0.6 * DEEPER ** above).lerp(dark.set('#2a2c31'), 0.3);
      plateLook.roughness = 0.7;
    }
    near = plate.visible ? 0 : 1;
  }

  /* names and a scale bar at the sizes where they can be read */
  function labels(span) {
    const lift = liftsAt(span)[0];
    return [{ text: 'bump', at: [BUMP.pitch / 2, STACK_TOP + COAT + BUMP.tall, BUMP.pitch / 2], w: smooth(6e6, 2.5e6, span) * smooth(1.2e5, 3e5, span) * (1 - lift) }];
  }
  function bars(span) {
    const y = STACK_TOP + COAT;
    return [{ from: [-half, y, half], to: [half, y, half], text: `about ${DIE.side / 1e6} mm`, w: smooth(4e6, 9e6, span) }];
  }

  return { group, update, labels, bars, near: () => near };
}

/* what the frame's line of marks says on the way down: every bend, and whose sizes these are */
export function marksAt(span) {
  if (span > 6e5) return 'True size: the bare chip, face up as it was made. In its package it sits face down. Its size is drawn: IBM says only "the size of a fingernail".';
  return `True size. What lies over the switches is lifted off as you go down. Each wire is copper in a thin dark liner. The wiring is another chip's, Intel 4's: its ${LAYERS.filter(l => l.sourced).length} lowest layers at their published pitches, the ${LAYERS.filter(l => !l.sourced).length} above drawn to fit. Gate pitch ${SIZE.gatePitch} nm.`;
}
