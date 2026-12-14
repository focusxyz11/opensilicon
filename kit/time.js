/* Time on the stage. The time dial runs on a log scale between a place's slowest and fastest pace, in seconds of the
   thing's time per second of looking: from one flip slowed into seconds to years in a few seconds. The kit's levels
   contract decides at which levels time is bent (kit/levels.js, `keeps.time`); elsewhere the stage keeps real time,
   eased across levels.
   The thing's age runs only while time is bent, holds at the place's horizon, and eases back to new when the dial
   is turned back to its slowest end. Pure: tested in node. */

const YEAR = 365.25 * 24 * 3600;

/* the pace the dial asks for, and the pace at the current mix of levels (real time where time is kept true) */
export function paceAt(time, dial, bent = 1) {
  const log = Math.log10(time.slowest) + (Math.log10(time.fastest) - Math.log10(time.slowest)) * dial;
  return 10 ** (log * bent);
}

/* one step of the thing's age: it grows with the pace, holds at the horizon, and rewinds when asked */
export function ageStep(age, pace, dt, time, rewind) {
  if (rewind) return age < 1e-12 ? 0 : age * Math.exp(-dt / 0.35);
  return Math.min(time.horizon, age + pace * dt);
}

const UNITS = [[YEAR, 'years', 'year'], [86400, 'days', 'day'], [3600, 'hours', 'hour'], [60, 'minutes', 'minute'], [1, 's'], [1e-3, 'ms'], [1e-6, 'µs'], [1e-9, 'ns'], [1e-12, 'ps'], [1e-15, 'fs']];
/* a length of time in words a person reads at a glance: "0.44 ps", "3.2 years", "1 day" */
export function duration(s) {
  if (!(s > 0)) return '0 s';
  const [size, many, one] = UNITS.find(([u]) => s >= u * 0.1) ?? UNITS.at(-1);
  const v = s / size, text = v >= 10 ? v.toFixed(0) : v >= 1 ? String(+v.toFixed(1)) : String(+v.toPrecision(2));
  return `${text} ${one && text === '1' ? one : many}`;
}

export const years = n => n * YEAR;
