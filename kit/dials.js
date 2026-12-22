/* The dials. The level of visualization and every way of exploring is a value that eases toward its target, never a
   switch to another view (the core, "Exploring it"). A gesture or a key sets a target; one tick a frame moves every
   value; the picture reads the values, never the targets, so whatever it draws changes continuously. Time constants
   after Machine Skill's lab kit. Ported from the second start's kit/dials.js. Pure: tested in node. */

import { LEVELS } from './levels.js';
import { MACHINES } from '../lab/atlas.js';

export const DIALS = {
  apart: { min: 0, max: 1, value: 1, tau: 0.6 },                    // the pile: 0 shut, 1 pulled apart
  up: { min: 0, max: 1, value: 1, tau: 0.2, speed: 1 },             // 1: on the stack, 0: inside one of its layers
  open: { min: 0, max: 1, value: 0, tau: 0.26, speed: 1.3 },        // on the stack: 0 the whole pile, 1 one plate alone
  deep: { min: 0, max: 7, value: 0, tau: 0.3, speed: 0.95, far: 0.7 },   // which plate; the further to go, the faster (far)
  made: { min: 0, max: MACHINES.length - 1, value: 0, tau: 0.3, speed: 0.85 },   // which machine, by its number; between two of them their plates change places
  zoom: { min: 0.12, max: 1, value: 0.12, tau: 0.5, speed: 0.09 },  // inside, 0.12: the chip, 1: the switch; never faster than `speed` a second, so the way down is a journey, not a cut
  level: { min: 0, max: LEVELS.length - 1, value: 0, tau: 0.55 },   // 0: Real, to the last level
  turn: { min: -0.7, max: 0.7, value: 0, tau: 0.18 },               // the visitor's turn of the picture, radians
  tilt: { min: -0.12, max: 0.45, value: 0, tau: 0.18 },             // and its tilt
  read: { min: 0, max: 1, value: 0, tau: 0.22 },                    // 0: looking, 1: reading, the picture eased aside
  heat: { min: 0, max: 1, value: 0, tau: 0.35 },                    // how far the world has gone quiet round the heat that is followed
  supply: { min: 0.8, max: 1.8, value: 1.8, tau: 0.12 }             // V: the one control
};

const SNAP = 1e-4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createDials(spec = DIALS) {
  const d = Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, { ...s, target: s.value }]));
  const get = k => {
    if (!d[k]) throw new RangeError(`unknown dial "${k}"`);
    return d[k];
  };
  return {
    names: Object.keys(d),
    value: k => get(k).value,
    target: k => get(k).target,
    /* aim a dial; it gets there on its own, eased */
    set(k, target) { const s = get(k); s.target = clamp(target, s.min, s.max); },
    nudge(k, by) { const s = get(k); s.target = clamp(s.target + by, s.min, s.max); },
    /* move a dial at once, value and target (tests, reduced motion) */
    jump(k, v) { const s = get(k); s.value = s.target = clamp(v, s.min, s.max); },
    /* move every dial one frame, a journey's top speed raised by `hurry`; with `still` (reduced motion) every dial lands at once */
    tick(dt, { still = false, hurry = 1 } = {}) {
      let moved = false;
      for (const s of Object.values(d)) {
        if (s.value === s.target) continue;
        let step = (s.target - s.value) * (1 - Math.exp(-Math.max(0, dt) / s.tau));
        if (s.speed) { const v = s.speed * hurry * dt * (1 + (s.far ?? 0) * Math.max(0, Math.abs(s.target - s.value) - 1)); step = clamp(step, -v, v); }
        s.value = still ? s.target : s.value + step;
        if (Math.abs(s.target - s.value) < SNAP) s.value = s.target;
        moved = true;
      }
      return moved;
    },
    settled: () => Object.values(d).every(s => s.value === s.target)
  };
}
