/* Somebody stands in a year, looks back over the chips of some years, and carries on the straight line that goes best through
   them (least squares, on doublings: every chip there is counts alike, the largest and the plain ones). How long does it stay
   right? From there on it is held, every half year, against the middle of the chips that came: a line through all of them,
   the nearest in time counting most (local least squares, a spread of two years), so that no single chip decides. It has
   parted from them once it is more than three times too many or too few. A line may also be drawn by hand: then it leaves from
   where the best one stands that year, and goes up as one says. Fifty years of chips, up to 2021
   (engines/data/chips.js). The three, the two years, and the straight line are ours. */

import { CHIPS_BY_YEAR as BY } from './data/chips.js';

export const KINDS = ['transistors', 'clock'], FIRST = 1971, LAST = 2021.9, OFF = 3, WANTED = 20, SPREAD = 2, LEAST = 3;
const log = KINDS.map(k => BY[k].map(([y, v]) => [y, Math.log2(v)]).sort((a, b) => a[0] - b[0]));
/* the middle of all chips at a year, in doublings */
const kept = new Map();
export function middleAt(which, year) {
  const key = `${which}/${year}`;
  if (!kept.has(key)) {
    let n = 0, x = 0, xx = 0, y = 0, xy = 0;
    for (const [t, v] of log[which]) { const d = t - year, w = Math.exp(-((d / SPREAD) ** 2) / 2); n += w; x += w * d; xx += w * d * d; y += w * v; xy += w * d * v; }
    kept.set(key, (xx * y - x * xy) / (n * xx - x * x));
  }
  return kept.get(key);
}
function lineThrough(seen) {
  const n = seen.length, x = seen.reduce((s, e) => s + e[0], 0) / n, y = seen.reduce((s, e) => s + e[1], 0) / n, wide = seen.reduce((s, e) => s + (e[0] - x) ** 2, 0);
  return n < LEAST || wide < 0.5 ? null : { x, y, slope: seen.reduce((s, e) => s + (e[0] - x) * (e[1] - y), 0) / wide };
}

export default {
  id: 'foresee',
  about: 'For how many years a line drawn through the chips of some years stays right about the chips that came after',
  source: 'worked out, not modeled: least squares on Karl Rupp, "Microprocessor Trend Data" (engines/data/chips.js); how far off still counts as right, and the middle, are ours',
  inputs: { now: { unit: 'the year one stands in', range: [1974, LAST], default: 1995 }, from: { unit: 'the first year one looks at', range: [FIRST, 2019], default: 1987 }, which: { unit: 'transistors on a chip, or ticks of its clock', range: [0, KINDS.length - 1], default: 0 }, mine: { unit: '1 where the line is drawn by hand', range: [0, 1], default: 0 }, slope: { unit: 'times a year it doubles then', range: [0, 5], default: 0 } },
  outputs: { held: { unit: 'years', kind: 'modeled' }, seen: { unit: 'chips', kind: 'measured' }, doubles: { unit: 'times a year', kind: 'modeled' } },
  run({ now, from, which, mine, slope }) {
    const k = Math.round(which), seen = log[k].filter(e => e[0] >= from - 0.05 && e[0] <= now + 0.05), best = lineThrough(seen), line = mine && best ? { x: now, y: best.y + best.slope * (now - best.x), slope } : best, at = y => 2 ** (line.y + line.slope * (y - line.x));
    let held = 0, parts = null;
    if (line) for (let y = now + 0.5; y <= LAST; y += 0.5) { const m = middleAt(k, y); if (Math.abs(line.y + line.slope * (y - line.x) - m) > Math.log2(OFF)) { parts = { year: y, middle: 2 ** m }; break; } held = y - now; }
    const passes = held >= WANTED;
    return { values: { held, seen: seen.length, doubles: line?.slope ?? 0 }, verdict: line ? `It stays right for ${held} years.` : 'Too few chips to draw a line.', tradeoffs: ['Who stands early sees far ahead, and has few chips to go by.', 'Who stands late has many, and little future left to be judged by.'], passes, at: line ? at : null, parts };
  }
};
