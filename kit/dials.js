/* The dials. The level of visualization and every way of exploring is a value that eases toward its target, never a
   switch to another view (the core, "Exploring it"). A gesture or a key sets a target; one tick a frame moves every
   value; the picture reads the values, never the targets, so whatever it draws changes continuously. Time constants
   after Machine Skill's lab kit. Ported from the second start's kit/dials.js. Pure: tested in node. */

import { LEVELS } from './levels.js';
import { DIVE, INSIDE, MACHINES } from '../lab/atlas.js';
import { V_TOP, V_LOW } from '../engines/clock.js';

export const DIALS = {
  apart: { min: 0, max: 1, value: 1, tau: 0.6 },                    // the pile: 0 shut, 1 pulled apart
  /* a way that is gone, not a value that settles: it starts gently, keeps its pace and stops gently. speed: a second at
     most; gain: how quickly it gets there and back to rest */
  up: { min: 0, max: 1, value: 1, speed: 0.55, gain: 0.9 },         // 1: on the stack, 0: inside one of its layers
  open: { min: 0, max: 1, value: 0, speed: 0.62, gain: 0.9 },       // on the stack: 0 the whole pile, 1 one plate alone
  deep: { min: 0, max: 7, value: 0, speed: 0.46, gain: 0.7 },       // which plate: a little over two seconds from one to the next
  made: { min: 0, max: MACHINES.length - 1, value: 0, speed: 0.5, gain: 0.8 },   // which machine, by its number; it is always one of them
  swap: { min: 0, max: 1, value: 0, speed: 0.5, gain: 0.8 },        // how far another has come in its place
  zoom: { min: INSIDE[0].zoom, max: DIVE.at(-1).zoom, value: DIVE[0].zoom, tau: 0.5, speed: 0.07 },  // inside, from the machine down to the atoms, the mind apart; 1: the switch; never faster than `speed` a second, so the way down is a journey, not a cut
  level: { min: 0, max: LEVELS.length - 1, value: 0, speed: 0.55, gain: 0.7 },   // 0: Real, to the last level; a way that is gone, too: between two of them one thing turns into another
  turn: { min: -0.7, max: 0.7, value: 0, tau: 0.18 },               // the visitor's turn of the picture, radians
  tilt: { min: -0.12, max: 0.45, value: 0, tau: 0.18 },             // and its tilt
  ask: { min: 0, max: 1, value: 0, speed: 0.8, gain: 1.5 },          // 1: a big question is open, and the layer it came from has drawn back to the foot of its page
  all: { min: 0, max: 1, value: 0, speed: 0.8, gain: 1.5 },          // 1: all the questions stand beside the stack
  near: { min: 0, max: 1, value: 0, speed: 1.15, gain: 2.2 },        // 1: close to one thing, and the rest has stepped back
  read: { min: 0, max: 1, value: 0, tau: 0.22 },                    // 0: looking, 1: reading, the picture eased aside
  heat: { min: 0, max: 1, value: 0, tau: 0.35 },                    // how far the world has gone quiet round the heat that is followed
  supply: { min: V_LOW, max: V_TOP, value: V_TOP, tau: 0.12 }       // V: of its switches
};

const SNAP = 1e-4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createDials(spec = DIALS) {
  const d = Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, { ...s, target: s.value, going: 0 }]));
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
    jump(k, v) { const s = get(k); s.value = s.target = clamp(v, s.min, s.max); s.going = 0; },
    /* how fast a way is gone from now on */
    pace(k, speed) { get(k).speed = speed; },
    /* move every dial one frame, a journey's top speed raised by `hurry`; with `still` (reduced motion) every dial lands at once */
    tick(dt, { still = false, hurry = 1 } = {}) {
      let moved = false;
      for (const s of Object.values(d)) {
        if (s.value === s.target) continue;
        const left = s.target - s.value;
        let step;
        if (s.gain) {
          /* as fast as it may go and still stop in the way that is left */
          const gain = s.gain * hurry, want = Math.sign(left) * Math.min(s.speed * hurry, Math.sqrt(2 * gain * Math.abs(left)));
          const most = (Math.sign(want) === Math.sign(s.going) && Math.abs(want) < Math.abs(s.going) ? 2 : 1) * gain * dt;   // it brakes a little harder than it starts, so it never runs past
          s.going += clamp(want - s.going, -most, most);
          step = s.going * dt;
          if (Math.sign(step) === Math.sign(left) && Math.abs(step) >= Math.abs(left)) step = left;
        } else {
          step = left * (1 - Math.exp(-Math.max(0, dt) / s.tau));
          if (s.speed) step = clamp(step, -s.speed * hurry * dt, s.speed * hurry * dt);
        }
        s.value = still ? s.target : clamp(s.value + step, s.min, s.max);   // turned back at full speed it brakes, and never runs out over its end
        if (s.gain && (s.value === s.min || s.value === s.max)) s.going = 0;
        if (Math.abs(s.target - s.value) < (s.gain ? 1e-3 : SNAP)) { s.value = s.target; s.going = 0; }
        moved = true;
      }
      return moved;
    },
    settled: () => Object.values(d).every(s => s.value === s.target)
  };
}
