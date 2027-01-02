/* The machine that polishes, in numbers. Few are given (engines/data/making.js); all that moves in the picture
   (places/fab/inside/polish.js), all that is said and all that a hand changes is worked out from them here.

   - How quickly the pad slides under the wafer: both turn the same way, nearly equally fast. Then every point of the wafer is passed
     equally quickly, near the middle of the pad or far from it: what one turns too little the other makes up for.
   - How much goes: in proportion to how hard it is pressed and how quickly it slides (Preston's law, of 1927). Copper is soft, glass is not.
   - Where it goes: the pad gives way a little, like a mattress, and presses most on what stands highest. Pressed hard it gives way
     more, and reaches down into the copper between the glass. Grain by grain is thrown by the same dice every time; how flat it gets, and how
     hollow, nobody has drawn. */

import { making } from '../data/making.js';
import { VOLTS } from './carve.js';
import { CUT, fillAt } from './fill.js';

const g = k => making('pressed-and-turned', k);
export const PRESS = { least: 3, most: 70, usual: g('press') };   // kPa
export const TURNS = { pad: g('pad'), wafer: g('wafer'), slurry: g('slurry') }, WIDE = making('pressed-and-turned', 'wide');   // turns a minute, ml a minute, mm
export const APART = 190;   // mm from the middle of the pad to the middle of the wafer: a guess
/* how hard the whole wafer is pressed, in N, and as if how many kg stood on it */
export const forceAt = press => press * 1000 * Math.PI * (WIDE / 2000) ** 2;
export const weighs = press => forceAt(press) / 9.81;
/* m/s: how quickly the pad goes by under a point of the wafer, so many mm from its middle, a turn of so much (in radians) from the line between the two; waferTurns: if it turned otherwise */
export function slidesAt(far, turned, waferTurns = TURNS.wafer) {
  const a = TURNS.pad / 60 * 2 * Math.PI, b = waferTurns / 60 * 2 * Math.PI, x = far * Math.cos(turned), y = far * Math.sin(turned);
  return Math.hypot((a - b) * y, a * (APART + x) - b * x) / 1000;
}
export const SLIDES = slidesAt(0, 0);
/* how uneven that is over the wafer: the quickest against the slowest */
export const unevenAt = waferTurns => { const all = Array.from({ length: 72 }, (_, n) => slidesAt(WIDE / 2, n / 72 * 2 * Math.PI, waferTurns)); return Math.max(...all) / Math.min(...all); };

/* guesses, all of them: nanometres of copper that go in a second for each kPa, at that speed; how many times harder glass is to take; nanometres the pad gives way for each kPa; and for how many nanometres of copper one goes on when the glass is bare here, for elsewhere on the wafer there is some left */
const TAKES = 0.5, HARDER = 30, GIVES = 0.1, MORE = 11;
const BIT = 0.25, STEP = 1 / 60, GRAIN = [0.25, 0.5, 0.25];   // what a grain takes along, in nm; the part of the time there is that goes by between two looks at the pad; and how it is spread under a grain
const memory = new Map(), { wide } = CUT;
/* how hard the pad presses on each nanometre, where it stands so high: together as much as the whole is pressed */
export function pressed(high, press) {
  let low = Math.min(...high) - GIVES * press - 1, top = Math.max(...high);
  for (let n = 0; n < 40; n++) { const at = (low + top) / 2, sum = high.reduce((a, h) => a + Math.max(0, h - at), 0) / GIVES / high.length; if (sum > press) low = at; else top = at; }
  return { at: top, on: high.map(h => Math.max(0, h - top) / GIVES) };
}
/* polished so hard, what Fill has left at so much current in the trenches that so many volts have dug: { seconds, when: at which second each picture was taken, high: how high each nanometre stands over the first glass, for each picture, pad: how low the pad hangs there, hollow: how far
   the copper lies below the glass beside it, in nm, worn: how much of the glass is gone, bare: at which second no copper was left on the glass } */
export function polishAt(press, current, volts = VOLTS.usual) {
  press = Math.round(press * 10) / 10; const key = `${press}|${current}|${volts}`; if (memory.has(key)) return memory.get(key);
  const { over: from, wire } = fillAt(current, volts), high = Float64Array.from(from), stand = v => Array.from(v);
  let s = 2027; const dice = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const soft = x => (wire[x] || high[x] > 0 ? 1 : 1 / HARDER), dt = (Math.max(...from) + MORE) / (TAKES * press) * STEP, when = [], shots = [], pad = [];
  let t = 0, bare = null, owed = 0;
  for (let n = 0; n < 4000; n++) {
    const p = pressed(stand(high), press), want = p.on.map((v, x) => v * soft(x)), all = want.reduce((a, b) => a + b, 0);
    when.push(t); shots.push(stand(high)); pad.push(p.at);
    if (bare === null && !high.some((h, x) => !wire[x] && h > 0.3)) bare = t;
    if (bare !== null && t >= bare + MORE / (TAKES * press)) break;
    for (owed += all * TAKES * dt / BIT; owed >= 1; owed--) { let r = dice() * all, x = 0; while (x < wide - 1 && (r -= want[x]) > 0) x++; GRAIN.forEach((part, k) => { const i = (x + k - 1 + wide) % wide; high[i] -= BIT * part * (soft(i) < 1 && soft(x) === 1 ? 1 / HARDER : 1); }); }
    t += dt;
  }
  /* the copper a little away from the glass, which holds the pad up beside it */
  const mean = all => all.reduce((a, b) => a + b, 0) / all.length, last = stand(high), copper = last.filter((_, x) => [-4, 0, 4].every(d => wire[(x + d + wide) % wide])), level = mean(last.filter((_, x) => !wire[x]));
  const out = { seconds: t, when, high: shots, pad, hollow: level - mean(copper), worn: -level, bare };
  memory.set(key, out); return out;
}
