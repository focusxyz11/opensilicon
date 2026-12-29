/* Birds in the air, all alike, and nobody leads. At every step each turns to where it and so many of its nearest neighbours were going, on average, and errs a little. All fly equally fast.
   That is all of the rule (T. Vicsek and others, 1995); here in space, and with a number of neighbours, however far off they are, as starlings seem to do it (M. Ballerini and others, 2008).
   How far they are a flock is how fast all of them together get on, against one bird alone: 1 where all go one way, next to nothing where each goes its own.
   It is run step by step, always with the same dice; the steps in which they come together are left out, and the speed is the average over all the others. Air that ends on one side goes on at
   the other. Left out: that birds keep apart and hold together, wind, and hawks. */

import { mulberry } from './copies.js';

export const BIRDS = 120, SEES = 10, STEPS = 120;
const FIRST = 200, PACE = 0.012, ERRS = 0.45, kept = new Map();   // the steps left out; how far a bird gets in one, for a box one wide; how much it errs, against what it sees

/* at, way: where each bird is and which way it goes, three numbers for each */
function fly(sees) {
  const r = mulberry(41), n = BIRDS, at = new Float64Array(3 * n).map(r), far = new Float64Array(SEES), who = new Int32Array(SEES), e = [0, 0, 0], track = [], sum = [0, 0, 0]; let way = new Float64Array(3 * n), speed = 0;
  const any = () => { const z = 2 * r() - 1, a = 2 * Math.PI * r(), q = Math.sqrt(1 - z * z); e[0] = q * Math.cos(a); e[1] = q * Math.sin(a); e[2] = z; }, to = d => (d > 0.5 ? d - 1 : d < -0.5 ? d + 1 : d);
  for (let i = 0; i < n; i++) { any(); way.set(e, 3 * i); }
  for (let t = 1; t <= FIRST + STEPS; t++) {
    const next = new Float64Array(3 * n); sum.fill(0);
    for (let i = 0; i < 3 * n; i += 3) {
      let had = 0;   // the nearest so far, the nearest first
      for (let j = 0; j < 3 * n && sees; j += 3) { if (j === i) continue; const x = to(at[j] - at[i]), y = to(at[j + 1] - at[i + 1]), z = to(at[j + 2] - at[i + 2]), d = x * x + y * y + z * z; if (had === sees && d >= far[had - 1]) continue; let k = had < sees ? had++ : had - 1; for (; k && far[k - 1] > d; k--) { far[k] = far[k - 1]; who[k] = who[k - 1]; } far[k] = d; who[k] = j; }
      any(); let l = 0; for (let k = 0; k < 3; k++) { let v = way[i + k]; for (let m = 0; m < had; m++) v += way[who[m] + k]; next[i + k] = v = v / (had + 1) + ERRS * e[k]; l += v * v; }
      l = Math.sqrt(l); for (let k = 0; k < 3; k++) sum[k] += next[i + k] /= l;
    }
    way = next; for (let k = 0; k < 3 * n; k++) at[k] = (at[k] + PACE * way[k] + 1) % 1;
    if (t > FIRST) { track.push({ at: at.slice(), way }); speed += Math.hypot(...sum) / n / STEPS; }
  }
  return { track, speed };
}

export default {
  id: 'flock',
  about: 'How fast a crowd of birds gets on together, against how many neighbours each of them watches',
  source: 'run, not modeled: the rule of Vicsek and others (1995), in space, for a number of neighbours',
  inputs: { sees: { unit: 'neighbours that each bird watches', range: [0, SEES], default: 7 } },
  outputs: { speed: { unit: 'of the speed of one bird', kind: 'modeled' } },
  run(input) {
    const sees = Math.round(input.sees); if (!kept.has(sees)) kept.set(sees, fly(sees)); const { track, speed } = kept.get(sees);
    return { values: { speed }, track, verdict: `All together they get on at ${Math.round(100 * speed)}% of the speed of one bird.`, tradeoffs: ['Whoever watches many turns late when only one of them has seen the hawk.'] };
  }
};
