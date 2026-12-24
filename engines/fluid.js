/* A machine that has to last twelve years while the work of the world moves away from what it was. The work of a day is a
   band one machine high: every height is another kind of job. A part of the machine is fixed, made for the lower
   jobs of the band on the day it was built, up to a line, and does them on a fiftieth of the energy and nothing else; what is
   over the line is fluid and takes any job. What is fixed and lies beside the band stands idle, and just as much work is turned away. It can be
   built again, for the world of that day: that costs energy too, the more the more of it is fixed.
   Where the world jumps nobody knows the year, so it has to do in every one of them. All of it is a model of ours, in round numbers;
   the gain of a fixed part is the order measured for single jobs, kept small. Old repo: src/engines/fixedfluid.js. */

export const YEARS = 12, GAIN = 50, BUILD = 0.5, MOST = 8, SHORTEST = 1.2, DONE = 0.95, ENERGY = 0.5, JUMP = 0.55;   // BUILD: years of an all fluid machine's work, to build one that is all fixed
const ramp = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, STEP = 1 / 20, N = Math.round(YEARS / STEP);
/* where the middle of the work lies, in heights of the band: it drifts; it jumps, in some year; it goes away and comes back */
export const WORLDS = [t => -0.25 * ramp(0, 4, t) - ramp(2.5, 7, t) - 0.6 * ramp(8.5, 11.5, t), (t, jump = YEARS / 2) => (t < jump ? 0 : -JUMP), t => 0.45 * ramp(8, 11, t) - 1.2 * ramp(0.5, 5.5, t)];
export const JUMPS = Array.from({ length: 48 }, (_, k) => (k + 0.5) * YEARS / 48);
/* one piece of the machine, by how far the work has moved since the day it was built for: how much of it does nothing. Work that
   goes down leaves the fluid part first */
export const idleOf = (off, fixed) => Math.min(fixed, Math.max(0, off > 0 ? off : fixed - 1 - off));

const each = (k, f) => Object.fromEntries(Array.from({ length: MOST }, (_, i) => [`${k}${i + 1}`, f(i)]));
/* the years it is built in, the first one 0, and how much of each piece is fixed; as the engine takes it */
export const asInput = (built, fixed) => ({ pieces: built.length, ...each('built', i => built[i] ?? 0), ...each('fixed', i => fixed[i] ?? 0) });

export default {
  id: 'fluid',
  about: 'How much of the work of twelve years a partly fixed machine does, and on what energy, while the work moves on',
  source: 'a model of ours; the gain of a fixed part is the order measured for single jobs, kept small, and the price of building is a guess',
  inputs: {
    world: { unit: 'which way the work moves', range: [0, WORLDS.length - 1], default: 0 }, jump: { unit: 'the year it jumps in, where it does', range: [0, YEARS], default: 7 }, pieces: { unit: 'times it is built', range: [1, MOST], default: 1 },
    ...each('built', () => ({ unit: 'the year it is built in', range: [0, YEARS], default: 0 })), ...each('fixed', () => ({ unit: 'of it is fixed', range: [0, 1], default: 0 }))
  },
  outputs: { energy: { unit: 'of the energy of a machine that is all fluid', kind: 'modeled' }, away: { unit: 'of the work turned away', kind: 'modeled' }, builds: { unit: 'times built', kind: 'modeled' } },
  run(i) {
    const at = Array.from({ length: i.pieces }, (_, k) => i[`built${k + 1}`]), world = WORLDS[i.world], price = at.reduce((s, _, k) => s + BUILD * i[`fixed${k + 1}`], 0);
    const live = jump => {
      let away = 0, took = 0;
      for (let n = 0, k = 0, day = world(0, jump); n < N; n++) { const t = (n + 0.5) * STEP; while (k + 1 < at.length && t >= at[k + 1]) day = world(at[++k], jump); const f = i[`fixed${k + 1}`], m = idleOf(world(t, jump) - day, f); away += m; took += (f - m) / GAIN + 1 - f; }
      return { away: away / N, energy: took / N + price / YEARS };
    };
    const { away, energy } = live(i.jump), years = i.world === 1 ? JUMPS.map(live) : [{ away, energy }], good = y => y.away <= 1 - DONE && y.energy <= ENERGY;
    return { values: { energy, away, builds: at.length }, verdict: `${Math.round((1 - away) * 100)}% of the work is done, on ${Math.round(energy * 100)}% of the energy.`, tradeoffs: ['What is fixed is cheap, and helpless when the work changes.', 'Building again fits it to the day, and costs energy.'], passes: good({ away, energy }) && years.every(good), years };
  }
};
