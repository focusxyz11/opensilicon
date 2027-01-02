/* The machine that prints with the finest light, in numbers. Few are given (engines/data/making.js); all that moves in the
   picture (places/fab/inside/print.js), all that is said of it and all that a hand changes is worked out from them here.

   - How long a wafer takes: ASML gives the speed of one machine at two amounts of light. Between them lies a straight line: so many
     seconds whatever one does, and so many more for each mJ. Beyond those two it is our guess that the line goes on.
   - How much light is left: every mirror gives back a part of what it gets, and the mask is one of them.
   - What is printed: light comes in grains. How many a film takes up at a spot is chance, and the fewer are needed, the more the
     edge of a line strays. Every grain is thrown by the same dice, so that a hand sees one spot change and not another one come. */

import { making } from '../data/making.js';

const at = making('print-speed', 'little'), to = making('print-speed', 'much'), slow = 3600 / making('print-speed', 'slow'), fast = 3600 / making('print-speed', 'fast');
export const PLACES = making('places-tried', 'places'), SMALLER = making('print-speed', 'smaller'), DROPS = making('tin-drops', 'each');
export const EACH = (slow - fast) / (to - at), REST = fast - at * EACH;   // seconds for each mJ/cm², and seconds that stay without any
export const LIGHT = { least: 5, most: 60, usual: to }, GIVEN = [at, to];
export const MIRRORS = [making('eleven-mirrors', 'before'), making('eleven-mirrors', 'after')], BACK = making('third-is-lost', 'back');
/* how much is left after so many of them */
export const leftAfter = n => BACK ** n;
export const BOUNCES = MIRRORS[0] + 1 + MIRRORS[1], ARRIVES = leftAfter(BOUNCES);

/* at so much light: seconds for a wafer, for a place and for its light; wafers an hour; drops of tin for a place */
export function speedAt(light) {
  const wafer = REST + EACH * light, lit = EACH * light / PLACES, place = wafer / PLACES;
  return { wafer, hour: 3600 / wafer, place, lit, drops: lit * DROPS };
}

/* grains of light on a square nanometre: what 13.5 nm of wave carries, from Planck's constant and the speed of light */
const GRAIN = 6.62607015e-34 * 299792458 / 13.5e-9;
export const grains = light => light * 1e-3 / 1e14 / GRAIN;
export const TAKEN = 1 - Math.exp(-making('few-grains', 'takes') * making('few-grains', 'thick'));

/* one spot of the film, in cells of a nanometre: lines as far apart as the finest this light makes in one go.
   CLEAR: how dark it is between them, a guess */
export const SPOT = { wide: 196, high: 112, pitch: 28 }, CLEAR = 0.9;
const dice = (() => { let s = 20270101; return Float32Array.from({ length: SPOT.wide * SPOT.high }, () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }); })();
/* how many come, when so many are to be expected: the count that this throw of the dice means */
function count(u, mean) { let p = Math.exp(-mean), sum = p, n = 0; while (u > sum && n < 90) { n++; p *= mean / n; sum += p; } return n; }
const blurs = (() => { const s = making('few-grains', 'spreads'), r = Math.ceil(3 * s), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), all = k.reduce((a, b) => a + b); return { r, k: k.map(v => v / all) }; })();
/* what each cell has got, as a share of what it takes to stay: 1 and more stays, less is washed away */
export function spotAt(light) {
  const { wide, high, pitch } = SPOT, mean = grains(light) * TAKEN, got = new Float32Array(wide * high), half = new Float32Array(wide * high), out = new Float32Array(wide * high), { r, k } = blurs;
  for (let x = 0; x < wide; x++) { const m = mean * (1 + CLEAR * Math.cos(2 * Math.PI * (x + 0.5) / pitch)) / 2; for (let y = 0; y < high; y++) got[y * wide + x] = count(dice[y * wide + x], m); }
  const turn = (v, n) => ((v % n) + n) % n;
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * got[y * wide + turn(x + i, wide)]; half[y * wide + x] = s; }
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * half[turn(y + i, high) * wide + x]; out[y * wide + x] = s / (mean / 2); }
  return out;
}
/* how many of its lines are broken through: somewhere along one no cell has got enough to stay. Kept, for the factory asks again and again */
const broken = new Map();
export function breaksAt(light) {
  if (broken.has(light)) return broken.get(light);
  const { wide, high, pitch } = SPOT, s = spotAt(light), holds = n => { for (let y = 0; y < high; y++) { let on = false; for (let d = -pitch / 4; d <= pitch / 4; d++) on ||= s[y * wide + (n * pitch + d + wide) % wide] >= 1; if (!on) return false; } return true; }, list = Array.from({ length: wide / pitch }, (_, n) => holds(n)).filter(ok => !ok).length;
  broken.set(light, list); return list;
}
/* how far the edges of its lines stray, in nm: three times the usual distance, as it is always given */
export function straysAt(light) {
  const { wide, high, pitch } = SPOT, s = spotAt(light), off = [];
  for (let n = 0; n < wide / pitch * 2; n++) {
    const edge = pitch * (0.25 + n / 2) - 0.5, falls = n % 2 === 0 ? 1 : -1, here = [];
    for (let y = 0; y < high; y++) {
      let best = null;
      for (let x = Math.ceil(edge - pitch / 4); x < edge + pitch / 4; x++) { if (x < 0 || x + 1 >= wide) continue; const a = s[y * wide + x] - 1, b = s[y * wide + x + 1] - 1; if (a * falls >= 0 && b * falls < 0) { const at = x + a / (a - b); if (best === null || Math.abs(at - edge) < Math.abs(best - edge)) best = at; } }
      here.push((best ?? edge + pitch / 4) - edge);
    }
    const mid = here.reduce((a, b) => a + b, 0) / high; off.push(...here.map(v => v - mid));
  }
  return 3 * Math.sqrt(off.reduce((a, b) => a + b * b, 0) / off.length);
}
