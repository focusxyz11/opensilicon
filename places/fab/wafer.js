/* A whole wafer: many chips side by side, printed one after another, a hundred times over, then tried, cut apart, and one picked
   up. In millimetres, at true size but for its thickness: a wafer is 300 across, and the chips are as large as the lab's own
   (engines/data/facts.js, nvidia-h100). How many fit is counted here, whole ones only. Which of them fail is drawn. */

import { stepsOf } from './way.js';
import { lookOf, dress, OWN } from './look.js';
import { createThrown, BRIGHT } from './thrown.js';
import { DIE } from '../chip/size.js';

export const WAY = stepsOf([['blank', 0.7], ['print', 2.4], ['again', 2], ['try', 1.2], ['cut', 1.2], ['pick', 1.4]]);
const R = 150, EDGE = 3, SIDE = DIE.side / 1e6, LANE = 0.6, STEP = SIDE + LANE, THICK = 3;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/* the best of a few ways to lay the grid: how many whole chips lie inside the edge */
export const DICE = (() => {
  let best = [];
  for (const ox of [0, 0.5]) for (const oz of [0, 0.5]) { const list = []; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const x = (i + ox) * STEP, z = (j + oz) * STEP; if (Math.hypot(Math.abs(x) + SIDE / 2, Math.abs(z) + SIDE / 2) <= R - EDGE) list.push({ x, z, i, j }); } if (list.length > best.length) best = list; }
  /* the light goes to and fro, as it does */
  return best.sort((a, b) => a.j - b.j || (a.j % 2 ? b.i - a.i : a.i - b.i));
})();
const N = DICE.length, chance = n => { const s = Math.sin(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s); };
export const BAD = DICE.map((d, n) => chance(n) < 0.12 + 0.35 * (Math.hypot(d.x, d.z) / R) ** 6);
const CHOSEN = DICE.map((d, n) => [BAD[n] ? 1e9 : Math.hypot(d.x - 20, d.z - 60), n]).sort((a, b) => a[0] - b[0])[0][1];

export function createWafer(stage, kit) {
  const { THREE, scene } = stage, group = new THREE.Group();
  scene.add(group);
  const add = (geo, mat, shadow) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = shadow; group.add(m); return m; };
  const disc = add(new THREE.CylinderGeometry(R, R, THICK, 120), new THREE.MeshStandardMaterial({ color: '#a9aeb6', roughness: 0.32, metalness: 0.35, transparent: true }), true);
  disc.position.y = -THICK / 2;
  const look = lookOf(kit, 'glass'), dice = kit.mesh(group, N, look), CORES = 12, coreLook = lookOf(kit, 'copper'), cores = kit.mesh(group, N * CORES, coreLook, false), tone = new THREE.Color(), blank = new THREE.Color('#c3c7cc'), lit = new THREE.Color(OWN.lit), done = new THREE.Color('#c9c6be'), bad = new THREE.Color('#6f6a63');
  for (let n = 0; n < N; n++) dice.setColorAt(n, tone.set('#ffffff'));
  const mask = kit.mesh(group, 4, lookOf(kit, 'mask'), false), bright = kit.mesh(group, 1, lookOf(kit, 'glass'), false), thrown = createThrown(THREE, OWN.light), light = add(new THREE.CylinderGeometry(0.72, 0.72, 1, 4, 1, true), new THREE.MeshBasicMaterial({ color: OWN.light, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), false);
  light.rotation.y = Math.PI / 4;
  light.renderOrder = 5;
  mask.material.transparent = bright.material.transparent = true; group.add(thrown.mesh);
  group.visible = false;
  let lies = { dice: [], mask: null };

  return {
    group, way: WAY,
    /* what can be looked at closely; a chip by its number, n */
    things() {
      const out = lies.dice.flatMap((b, n) => (b ? [{ id: lies.tried && BAD[n] ? 'bad' : 'chip', n, boxes: [b], least: 0.55 }] : []));
      if (lies.mask) { const [x, z, w, o, H] = lies.mask; out.push({ id: 'mask', boxes: [[x - w, x + w, H, H + 2.5, z - w, z + w]] }, { id: 'light', boxes: [[x - o, x + o, 1, H, z - o, z + o]], soft: 1 }); }
      if (lies.rim) out.push({ id: 'rim', boxes: [[-R, R, -THICK, 0.05, -R, R]], soft: 2, entire: true });
      return out;
    },
    /* the layer that is being printed, out of all: for the words */
    round: (i, p, all) => (i < 2 ? 1 : i === 2 ? Math.max(2, Math.round(1 + (all - 1) * p)) : all),
    update({ i, p }) {
      const on = k => (i > k ? 1 : i === k ? p : 0), shots = on(1) * (N + 0.001), again = on(2), tried = on(3), cut = smooth(0, 1, on(4)), pick = smooth(0, 1, on(5));
      /* the second time it goes round is quick: only a brightness that runs over the wafer, a few times for the hundred */
      const sweep = i === 2 && p < 1 ? (again * 5 % 1) * N : -99, spread = 1 + 0.16 * cut;
      DICE.forEach((d, n) => {
        const mine = n === CHOSEN, x = d.x * spread, z = d.z * spread, seen = smooth(n, n + 1, shots), out = mine ? 0 : pick, y0 = 0, tall = 0.6 + 1.6 * again + (cut > 0 ? 2 * cut : 0), up = mine ? pick * 70 : 0, k = mine ? mix(1, 3.1, pick) : 1, s = SIDE / 2 * k, cx = mine ? mix(x, 0, pick) : x, cz = mine ? mix(z, 0, pick) : z;
        const fall = BAD[n] ? smooth(0.15, 0.85, tried) : 0;
        lies.dice[n] = seen > 0.01 && out < 0.6 ? [cx - s, cx + s, y0 + up, y0 + up + (tall + (again > 0.02 ? 1.1 : 0)) * k, cz - s, cz + s] : null;
        kit.set(dice, n, seen > 0.01 ? [cx - s, cx + s, y0 + up, y0 + up + tall * k * mix(1, 0.7, out), cz - s, cz + s] : null);
        const now = Math.max(i === 1 ? 1 - Math.abs(shots - n - 0.6) / 1.1 : 0, 1 - Math.abs(sweep - n) / 3, 0) * (i < 3 ? 1 : 0);
        tone.copy(blank).lerp(done, again).lerp(lit, Math.min(1, now)).lerp(bad, fall).lerp(blank, 0.55 * out);
        dice.setColorAt(n, tone);
        /* what is on it grows with the layers: its cores, as on the lab's own chip */
        for (let c = 0; c < CORES; c++) { const a = c % 4, b = Math.floor(c / 4), w = SIDE * k, px = cx - w * 0.4 + a * w * 0.21, pz = cz - w * 0.38 + b * w * 0.27, h = (0.2 + 0.9 * again) * k; kit.set(cores, n * CORES + c, again > 0.02 && fall < 0.5 && out < 0.6 ? [px, px + w * 0.17, y0 + up + tall * k, y0 + up + tall * k + h, pz, pz + w * 0.22] : null); }
      });
      kit.sent(dice); kit.sent(cores); dice.instanceColor.needsUpdate = true;
      dress(look, THREE); look.color.set('#ffffff'); look.userData.side.set('#e6e4de'); look.opacity = 1; dress(coreLook, THREE);
      disc.material.opacity = 1 - 0.9 * Math.max(cut * 0.55, pick); disc.visible = disc.material.opacity > 0.12;
      /* the mask and its light stand over the chip that is printed just now */
      const at = i === 1 ? DICE[Math.min(N - 1, Math.floor(shots))] : null, near = i === 1 ? smooth(0, 0.03, p) * (1 - smooth(0.97, 1, p)) : 0, next = at && DICE[Math.min(N - 1, Math.floor(shots) + 1)], f = smooth(0.7, 1, shots % 1), mx = at ? mix(at.x, next.x, f) : 0, mz = at ? mix(at.z, next.z, f) : 0, H = 74, w = SIDE * 1.15, o = SIDE * 0.5;
      [[-w, w, -w, -o], [-w, w, o, w], [-w, -o, -o, o], [o, w, -o, o]].forEach((r, n) => kit.set(mask, n, near > 0.01 ? [mx + r[0], mx + r[1], H, H + 2.5, mz + r[2], mz + r[3]] : null));
      kit.set(bright, 0, near > 0.01 ? [mx - o, mx + o, H, H + 2.5, mz - o, mz + o] : null); kit.sent(bright); bright.material.color.set(BRIGHT); bright.material.userData.side.set(BRIGHT); bright.material.opacity = near;
      kit.sent(mask); dress(mask.material, THREE); mask.material.opacity = near;
      lies.mask = near > 0.5 ? [mx, mz, w, o, H] : null; lies.tried = tried > 0.6; lies.rim = disc.visible && cut < 0.6;
      light.visible = near > 0.01; light.scale.set(SIDE, H, SIDE); light.position.set(mx, H / 2, mz); thrown.set([mx - o, mx + o, mz - o, mz + o], H, [-74, -58, -12], 0.8 * near * (1 - f)); light.material.opacity = 0.42 * near * (1 - f);
      return { high: mix(mix(40, 90, near), 90, pick), broad: mix(320 * spread, 330, pick), mid: mix(mix(0, 26, near), 34, pick), deep: 320, tilt: mix(0.72, 0.5, pick), turn: 0.3 };
    }
  };
}
