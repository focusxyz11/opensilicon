/* A package and its cooler, box by box, as they stand in the machine (places/machine/build.js) and are cut open
   (index.js): [look, box, tone, how much of the package's heat it shows]. In millimetres, as places/machine/size.js. Pure, but for tinge. */

import { PACKAGE } from '../machine/size.js';
import waiting from '../../engines/wait.js';
import { FITS } from '../../engines/today.js';
import { runEngine } from '../../engines/contract.js';
import { chance, mix } from '../stack/parts.js';

/* a cooler, `b` its outline: a foot, fins along the wind, a plain cover. Few and thick: as many as are real would shimmer */
export function coolerOf(b, { fins = 11, foot = 10, look = 'fin', cover = 'cover', copper = true } = {}) {
  const [x0, x1, y0, y1, z0, z1] = b, out = [], n = fins, w = (z1 - z0 - 3) / n;
  if (copper) out.push(['copper', [x0 + 1, x1 - 1, y0, y0 + 5, z0 + 1, z1 - 1], 0.85, 1]);
  out.push([cover, [x0 + 1, x1 - 1, y0 + (copper ? 5 : 0), y0 + foot, z0 + 1, z1 - 1], 0.92, 1]);
  for (let k = 0; k < n; k++) out.push([look, [x0 + 2, x1 - 2, y0 + foot, y1 - 1.6, z0 + 1.5 + (k + 0.5) * w - 1.5, z0 + 1.5 + (k + 0.5) * w + 1.5], 0.94 + 0.08 * chance(k, 9), 0.95]);
  /* the cover: a lid that leaves the fins' ends free, and a side to the left and the right */
  out.push([cover, [x0 + 13, x1 - 13, y1 - 1.6, y1, z0, z1], 1, 0.84], [cover, [x0, x1, y0 + foot + 3, y1 - 1, z0, z0 + 1.4], 0.84, 0.9], [cover, [x0, x1, y0 + foot + 3, y1 - 1, z1 - 1.4, z1], 0.84, 0.9]);
  return out;
}
/* a package as it lies under its cooler: its board, a metal frame, the chip, five stacks of memory and a blank */
export function packageOf(x, z) {
  const { side, under, frame, chip, thick, stack } = PACKAGE, h = side / 2, at = (a, b, y0, y1, c, d) => [x + a, x + b, y0, y1, z + c, z + d], out = [['substrate', at(-h, h, under, -thick - 0.5, -h, h), 1, 0.7]];
  const [w, l] = [chip[0] / 2, chip[1] / 2], s = w + 0.5;
  out.push(['silicon', at(-s - stack - 1, s + stack + 1, -thick - 0.5, -thick, -l - 3.5, l + 3.5), 0.62, 0.8], ['die', at(-w, w, -thick, 0, -l, l), 1, 1.55]);
  for (const k of [-1, 1]) for (let i = -1; i <= 1; i++) { const c = k * (s + stack / 2), d = i * (stack + 0.6); out.push(['silicon', at(c - stack / 2, c + stack / 2, -thick, -0.05, d - stack / 2, d + stack / 2), k > 0 && i < 0 ? 0.5 : 0.86, 0.55]); }
  for (const k of [-1, 1]) out.push(['metal', at(-h, h, -thick - 0.5, -0.1, Math.min(k * h, k * (h - frame)), Math.max(k * h, k * (h - frame))), 1, 0.4], ['metal', at(Math.min(k * h, k * (h - frame)), Math.max(k * h, k * (h - frame)), -thick - 0.5, -0.1, -h + frame, h - frame), 1, 0.4]);
  return out;
}
/* how much more a package draws than for one answer, 0 to 1: as much as for all that find room today; and what that does to the colour
   of its cooler (m, its boxes `list`). How strongly is ours: with one answer it is the plain metal */
const draws = answers => { const v = runEngine(waiting, { answers }).values; return v.all * v.energy; }, ONE = draws(1), ALL = draws(FITS);
export const moreAt = each => Math.max(0, Math.min(1, (each - ONE) / (ALL - ONE)));
export function tinge(m, list, more, colour) { list.forEach((p, i) => m.setColorAt(i, colour.setRGB(...[1.32, 0.88, 0.68].map(v => p.tone * mix(1, v, more))))); m.instanceColor.needsUpdate = true; }
