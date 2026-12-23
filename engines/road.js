/* A world that keeps turning, and something that follows it. The world is a point that moves along a winding road, one
   step at a time. The follower never sees it exactly: each sighting is a little off. What it believes is all it has
   seen, with the old fading: a memory of m sightings (an exponential average). A short memory believes every sighting; a
   long one believes a world that is gone. Run on one road, with the same sightings every time.

   The road bends as rivers do: its direction goes to and fro as a sine of the way along it (Langbein and Leopold 1966).
   How far off a sighting is, how wide the road is and how it bends are ours. */

import { mulberry } from './copies.js';

export const STEPS = 420, HALF = 3.2;   // steps of the way that count, and half the width of the road, in steps
const BEFORE = 160, BEND = 1.6, OFF = 6, WAVES = 1.9;   // steps walked before they count; how far it turns; how far off a sighting is; bends in the way at a pace of 1
const SEEN = (() => { const r = mulberry(29), g = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }; return Array.from({ length: BEFORE + STEPS }, () => [g() * OFF, g() * OFF]); })();
const kept = new Map();
function road(pace) {
  const key = pace.toFixed(3);
  if (!kept.has(key)) {
    if (kept.size > 60) kept.clear();
    const at = [], w = 2 * Math.PI * WAVES * pace / STEPS;
    for (let i = 0, x = 0, y = 0; i < BEFORE + STEPS; i++) { const s = i - BEFORE, a = BEND * (0.86 + 0.14 * Math.sin(s * w * 0.31 + 1)) * Math.cos(s * w + 0.5 * Math.sin(s * w * 0.23)); x += Math.cos(a); y += Math.sin(a); at.push([x, y]); }
    kept.set(key, at);
  }
  return kept.get(key);
}

export default {
  id: 'road',
  about: 'How often something that learns from what it has seen loses a world that keeps turning, against how long it remembers',
  source: 'run, not modeled: an exponential memory of noisy sightings, on a road that bends as a river does',
  inputs: { memory: { unit: 'sightings', range: [1, 60], default: 20 }, pace: { unit: 'times the slowest world', range: [1, 4], default: 2 } },
  outputs: { lost: { unit: 'of the way off the road', kind: 'modeled' } },
  run({ memory, pace }) {
    const at = road(pace), seen = at.map((p, i) => [p[0] + SEEN[i][0], p[1] + SEEN[i][1]]), b = [...at[0]], believed = [], off = [];
    let lost = 0;
    for (let i = 0; i < at.length; i++) {
      b[0] += (seen[i][0] - b[0]) / memory; b[1] += (seen[i][1] - b[1]) / memory;
      if (i < BEFORE) continue;
      let d = Infinity; for (let k = 0; k < at.length; k++) { const q = (at[k][0] - b[0]) ** 2 + (at[k][1] - b[1]) ** 2; if (q < d) d = q; }
      believed.push([...b]); off.push(d > HALF * HALF); if (d > HALF * HALF) lost++;
    }
    lost /= STEPS;
    return { values: { lost }, verdict: `It is off the road ${(lost * 100).toFixed(0)}% of the way.`, tradeoffs: ['A longer memory is steadier, and later.'], passes: lost <= 0.05, road: at.slice(BEFORE), seen: seen.slice(BEFORE), believed, off };
  }
};
