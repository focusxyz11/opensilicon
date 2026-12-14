/* The dials. Every way of exploring and the level of visualization is a value that eases toward its target, never
   a switch to another view (docs/ARCHITECTURE.md, "The system": Standard, approved 14 December 2026 on #34). A
   gesture or a button sets a target; one tick a frame moves every value; a view reads the values, never the targets,
   so whatever it draws changes continuously. Time constants after Machine Skill's lab kit (explode 0.45 s, cut 0.42 s, slow motion 0.35 s).
   The list of dials is working names, like the levels. Pure: tested in node. */

import { LEVELS } from './levels.js';

export const DIALS = {
  zoom: { min: 0, max: 1, value: 0, tau: 0.5 },      // 0: the whole object; 1: its smallest part, at true size
  apart: { min: 0, max: 1, value: 0, tau: 0.45 },    // 1: pulled apart into its stack
  cut: { min: 0, max: 1, value: 0, tau: 0.42 },      // 1: the section plane swept in
  time: { min: 0, max: 1, value: 0, tau: 0.35 },     // 0: the place's slowest pace (one flip); 1: its fastest (years) (kit/time.js)
  across: { min: 0, max: 1, value: 0, tau: 0.45 },   // 1: looking across one rung at its neighbours
  level: { min: 0, max: LEVELS.length - 1, value: 0, tau: 0.6 }   // 0: Real, to the last level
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
    /* move a dial at once, value and target: only where the picture does not change, as when focus passes from a
       place to the smaller place inside it at the same camera pose */
    jump(k, v) { const s = get(k); s.value = s.target = clamp(v, s.min, s.max); },
    /* move every dial one frame; with `still` (reduced motion) every dial lands at once */
    tick(dt, { still = false } = {}) {
      let moved = false;
      for (const s of Object.values(d)) {
        if (s.value === s.target) continue;
        s.value = still ? s.target : s.value + (s.target - s.value) * (1 - Math.exp(-Math.max(0, dt) / s.tau));
        if (Math.abs(s.target - s.value) < SNAP) s.value = s.target;
        moved = true;
      }
      return moved;
    },
    settled: () => Object.values(d).every(s => s.value === s.target),
    values: () => Object.fromEntries(Object.entries(d).map(([k, s]) => [k, s.value]))
  };
}
