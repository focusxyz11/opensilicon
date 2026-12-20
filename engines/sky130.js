/* The switch as a real tool sees it: SkyWater's 130 nm n-type transistor, as ngspice 42 computes it from the foundry's own models
   (data/sky130.js: its source, commit and date). The runs were made ahead; ngspice does not run in the page, so a run
   is looked up, never simulated here, and what you set snaps to the nearest run that was made. The threshold is read
   where the current reaches 100 nA × W/L; the swing is the steepest climb below it.

   The judge: the real tool agrees with the simpler models when the transistor switches cleanly (ten thousand times and
   more between off and on) and no more steeply than the 60 mV floor at the same temperature (swing.js).
   Old repo: src/engines/levelmodel.js exactOf (#/level/transistor/exact). */

import D from './data/sky130.js';
import { swingLimit } from './swing.js';

export const SIZES = { width: D.W, length: D.L, temperature: D.T, corners: D.corners };
export const CORNER_NAMES = ['Typical', 'Fast', 'Slow', 'FS', 'SF'];
export const nearest = (list, v) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), list[0]);
export const keyOf = (corner, T, W, L) => `${corner}|${T}|${W}|${L}`;

export default {
  id: 'sky130',
  about: "SkyWater's 130 nm n-type transistor as ngspice 42 computes it from the foundry's models, looked up",
  source: 'before-zero places/switch/engines/sky130.js; data: engines/data/sky130.js (ngspice 42, sky130_fd_pr commit f62031a, run 7 December 2026)',
  inputs: {
    width: { unit: 'µm', range: [D.W[0], D.W.at(-1)], default: 1 },
    length: { unit: 'µm', range: [D.L[0], D.L.at(-1)], default: 0.15 },
    temperature: { unit: '°C', range: [D.T[0], D.T.at(-1)], default: 27 },
    corner: { unit: 'choice', range: [0, D.corners.length - 1], default: 0, choices: CORNER_NAMES }
  },
  outputs: {
    on: { unit: 'µA/µm', kind: 'modeled' },
    off: { unit: 'pA/µm', kind: 'modeled' },
    threshold: { unit: 'V', kind: 'modeled' },
    swing: { unit: 'mV per tenfold', kind: 'modeled' }
  },
  run({ width, length, temperature, corner }) {
    const W = nearest(D.W, width), L = nearest(D.L, length), T = nearest(D.T, temperature), c = D.corners[Math.round(corner)];
    const key = keyOf(c, T, W, L), r = D.runs[key], floor = swingLimit(T + 273.15);
    const passes = r.ion / r.ioff >= 1e4 && r.ss >= floor;
    return {
      values: { on: r.ion / W * 1e6, off: r.ioff / W * 1e12, threshold: r.vt, swing: r.ss },
      verdict: passes ? `ngspice agrees: ${r.ss.toFixed(1)} mV per tenfold, no steeper than the floor of ${floor.toFixed(1)}.`
        : `ngspice does not agree: ${r.ss.toFixed(1)} mV per tenfold against a floor of ${floor.toFixed(1)}.`,
      tradeoffs: ['A real process makes no single transistor: a design must work at every corner of the factory\'s spread.'],
      /* for the picture: the run it snapped to, the tool, the 60 mV floor, and the curve the tool drew: the gate's
         voltage (V) against log10 of the current in A per µm of width */
      passes, snapped: { width: W, length: L, temperature: T, corner: c }, floor,
      tool: `${D.tool.name} ${D.tool.version}`, device: D.models.device, commit: D.models.commit.slice(0, 7), drain: D.VD,
      curve: D.curves[key].map((v, i) => [D.vg[i], v / 100 - Math.log10(W)])
    };
  }
};
