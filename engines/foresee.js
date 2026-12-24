/* Somebody stands in a year, looks back over the chips of some years, and carries on the straight line that goes best through
   them (least squares, on doublings: every chip there is counts alike, the largest and the plain ones). How long does it stay
   right? From there on the line is held, every half year, against the middle one of the chips made within a year and a half
   of it, and it has parted from them once it is more than three times too many or too few. Fifty years of chips, up to 2021
   (engines/data/chips.js). The three, the year and a half, and the straight line are ours. */

import { CHIPS_BY_YEAR as BY } from './data/chips.js';

export const KINDS = ['transistors', 'clock'], FIRST = 1971, LAST = 2021.9, OFF = 3, WANTED = 20, NEAR = 1.5, LEAST = 3;
const log = KINDS.map(k => BY[k].map(([y, v]) => [y, Math.log2(v)]).sort((a, b) => a[0] - b[0]));
/* the middle chip round a year, in doublings; nothing, where fewer than two were made */
function middleAt(which, year) {
  const near = log[which].filter(e => Math.abs(e[0] - year) <= NEAR).map(e => e[1]).sort((a, b) => a - b), n = near.length;
  return n < 2 ? null : n % 2 ? near[n >> 1] : (near[n / 2 - 1] + near[n / 2]) / 2;
}
function lineThrough(seen) {
  const n = seen.length, x = seen.reduce((s, e) => s + e[0], 0) / n, y = seen.reduce((s, e) => s + e[1], 0) / n, wide = seen.reduce((s, e) => s + (e[0] - x) ** 2, 0);
  return n < LEAST || wide < 0.5 ? null : { x, y, slope: seen.reduce((s, e) => s + (e[0] - x) * (e[1] - y), 0) / wide };
}

export default {
  id: 'foresee',
  about: 'For how many years a line drawn through the chips of some years stays right about the chips that came after',
  source: 'worked out, not modeled: least squares on Karl Rupp, "Microprocessor Trend Data" (engines/data/chips.js); how far off still counts as right is ours',
  inputs: { now: { unit: 'the year one stands in', range: [1974, LAST], default: 1995 }, from: { unit: 'the first year one looks at', range: [FIRST, 2019], default: 1987 }, which: { unit: 'transistors on a chip, or ticks of its clock', range: [0, KINDS.length - 1], default: 0 } },
  outputs: { held: { unit: 'years', kind: 'modeled' }, seen: { unit: 'chips', kind: 'measured' }, doubles: { unit: 'times a year', kind: 'modeled' } },
  run({ now, from, which }) {
    const k = Math.round(which), seen = log[k].filter(e => e[0] >= from - 0.05 && e[0] <= now + 0.05), line = lineThrough(seen), at = y => 2 ** (line.y + line.slope * (y - line.x));
    let held = 0, parts = null;
    if (line) for (let y = now + 0.5; y <= LAST; y += 0.5) { const m = middleAt(k, y); if (m !== null && Math.abs(line.y + line.slope * (y - line.x) - m) > Math.log2(OFF)) { parts = { year: y, middle: 2 ** m }; break; } held = y - now; }
    const passes = held >= WANTED;
    return { values: { held, seen: seen.length, doubles: line?.slope ?? 0 }, verdict: line ? `It stays right for ${held} years.` : 'Too few chips to draw a line.', tradeoffs: ['Who stands early sees far ahead, and has few chips to go by.', 'Who stands late has many, and little future left to be judged by.'], passes, at: line ? at : null, parts };
  }
};
