/* A machine of sixty places, cut by a line: places built for the jobs known when it was made, which do them on a
   fiftieth of the energy and can do nothing else, and places that take any job. Sixty jobs come, some of new kinds.
   Round numbers of ours. Old repo: src/engines/fixedfluid.js. */

export const COLS = 12, ROWS = 5, GAIN = 50;
const N = COLS * ROWS;
export default {
  id: 'fluid',
  about: 'What a machine that is partly fixed can do, and on what energy, as the work moves away from what it was built for',
  source: 'a model of ours; the gain of a fixed part is the order measured for single jobs, kept small',
  inputs: { fixed: { unit: 'of twelve columns', range: [0, COLS], default: 7 }, fresh: { unit: 'of the jobs are new kinds', range: [0, 0.8], default: 0.24 } },
  outputs: { energy: { unit: 'of an all fluid machine, for one job', kind: 'modeled' }, away: { unit: 'jobs turned away', kind: 'modeled' }, idle: { unit: 'places with nothing to do', kind: 'modeled' } },
  run({ fixed, fresh }) {
    const F = Math.round(fixed) * ROWS, L = N - F, known = Math.round((1 - fresh) * N), fixedDone = Math.min(F, known), fluidDone = Math.min(L, N - fixedDone), away = N - fixedDone - fluidDone, idle = F - fixedDone, done = fixedDone + fluidDone;
    const energy = done ? (fixedDone / GAIN + fluidDone) / done : 1;
    return { values: { energy, away, idle }, verdict: away ? `${away} jobs are turned away.` : 'Every job is done.', tradeoffs: ['What is fixed is cheap, and helpless when the work changes.'], passes: fresh >= 0.495 && away === 0, places: F, fixedDone, fluidDone, knownInFluid: Math.min(fluidDone, known - fixedDone) };
  }
};
