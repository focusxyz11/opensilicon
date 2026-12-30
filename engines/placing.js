/* Where the parts of a block go, found by blind swapping. Every part is wired to a few others, most of them of its own family. They are put down in any order; then two of them, any two, change
   places, and stay so if all wires together got shorter. Nothing else is known, not even that there are families. It is run many times, always with the same dice, and the run in the middle is the
   one that is shown, never the luckiest. A wire goes along and then across, as it does on a chip, so it is as long as both ways together.
   Left out: that wires get in each other's way, that parts differ in size, and that the programs of factories also keep some swaps that make it longer, at first (C. Sechen and
   A. Sangiovanni-Vincentelli, 1985). */

import { mulberry } from './copies.js';

export const ACROSS = 7, DEEP = 5, FAMILIES = 5, MOST = 5000, RUNS = 21, PARTS = ACROSS * DEEP;
const SIZE = PARTS / FAMILIES;
/* who is wired to whom: a ring through every family with three short cuts, and two wires from each family to the next */
export const WIRES = Array.from({ length: FAMILIES }, (_, f) => {
  const own = k => f * SIZE + k % SIZE, next = k => (f + 1) % FAMILIES * SIZE + k;
  return [...Array.from({ length: SIZE }, (_, k) => [own(k), own(k + 1)]), [own(0), own(3)], [own(1), own(4)], [own(2), own(5)], [own(6), next(0)], [own(3), next(1)]];
}).flat();
const OF = Array.from({ length: PARTS }, (_, p) => WIRES.filter(w => w.includes(p)));
const far = (a, b) => Math.abs(a % ACROSS - b % ACROSS) + Math.abs(Math.floor(a / ACROSS) - Math.floor(b / ACROSS)), long = (at, wires = WIRES) => wires.reduce((s, [a, b]) => s + far(at[a], at[b]), 0);

/* one run: every swap that was kept, and the try that found it. at: the place of each part */
function swapping(seed) {
  const r = mulberry(seed), at = [...Array(PARTS).keys()], out = [], any = () => Math.floor(r() * PARTS);
  for (let k = PARTS - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [at[k], at[j]] = [at[j], at[k]]; }
  out.push({ t: 1, at: [...at], wire: long(at) });
  for (let t = 2; t <= MOST; t++) {
    const a = any(), b = any(), mine = [...new Set([...OF[a], ...OF[b]])], was = long(at, mine);
    [at[a], at[b]] = [at[b], at[a]];
    if (long(at, mine) < was) out.push({ t, at: [...at], wire: long(at) }); else [at[a], at[b]] = [at[b], at[a]];
  }
  return out;
}
let middle = null;
const run = () => (middle ??= Array.from({ length: RUNS }, (_, k) => swapping(500 + k)).sort((a, b) => a[0].wire / a.at(-1).wire - b[0].wire / b.at(-1).wire)[RUNS >> 1]);   // by how much shorter it got

export default {
  id: 'placing',
  about: 'How long all wires of a small block are together, after so many blind swaps of its parts',
  source: 'run, not modeled: two parts change places, and it is kept if the wires got shorter; the block is ours',
  inputs: { tries: { unit: 'swaps tried', range: [1, MOST], default: 200 } },
  outputs: { wire: { unit: 'steps of the grid, all wires together', kind: 'modeled' }, first: { unit: 'steps of the grid, before the first swap', kind: 'modeled' }, kept: { unit: 'swaps kept', kind: 'modeled' } },
  run({ tries }) {
    const all = run(), k = all.findLastIndex(s => s.t <= tries), { at, wire } = all[k];
    return { values: { wire, first: all[0].wire, kept: k }, at, verdict: `${k} swaps kept, and the wires are ${(all[0].wire / wire).toFixed(1)} times shorter than at first.`, tradeoffs: ['Most swaps are tried for nothing.'] };
  }
};
