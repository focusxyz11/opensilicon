/* What the chip is laid out as, seen from above, and the wires over it. All of it is drawn, from fixed seeds, so the
   chip is the same chip every time: IBM's test chip has no published floor plan. What is true to a real chip is the
   kind of thing it shows: a few large blocks, logic beside memory at every size, input and output along the edge;
   and wiring that is broken into pieces, runs in bundles, and leaves gaps, with wide power wires at a steady step.
   Pure: tested in node. */

import { DIE, LAYERS } from './size.js';

export function hash(...n) {
  let h = 0x9e3779b9;
  for (const v of n) { h = Math.imul(h ^ (v | 0), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = (h + 0x6d2b79f5) | 0; }
  return (h >>> 0) / 4294967296;
}

const EDGE = 0.55e6;           // the ring of input and output along two sides
export const KINDS = ['logic', 'memory', 'io', 'other'];

/* rectangles [x0, x1, z0, z1, kind, depth], the large ones first; near the middle each is split again and again, so
   there is a block to see at every size on the way down */
export const BLOCKS = (() => {
  const out = [], half = DIE.side / 2 - 0.12e6;
  /* the edge ring: a row of small blocks down each side */
  for (const side of [-1, 1]) for (let k = 0; k < 16; k++) {
    const a = -half + (k * 2 * half) / 16, b = a + (2 * half) / 16, x = side < 0 ? [-half, -half + EDGE] : [half - EDGE, half];
    if (hash(side, k, 5) > 0.12) out.push([x[0], x[1], a + 3e4, b - 3e4, 'io', 0]);
  }
  /* split a rectangle in two at a place that is never quite the middle, until its pieces are small enough */
  function split(x0, x1, z0, z1, depth, key, small) {
    const w = x1 - x0, d = z1 - z0;
    if (Math.max(w, d) < small * (1 + hash(key, 1))) { place(x0, x1, z0, z1, depth, key); return; }
    const t = 0.36 + 0.28 * hash(key, 2);
    if (w > d) { split(x0, x0 + w * t, z0, z1, depth, key * 2 + 1, small); split(x0 + w * t, x1, z0, z1, depth, key * 2 + 2, small); }
    else { split(x0, x1, z0, z0 + d * t, depth, key * 2 + 1, small); split(x0, x1, z0 + d * t, z1, depth, key * 2 + 2, small); }
  }
  function place(x0, x1, z0, z1, depth, key) {
    const w = x1 - x0, d = z1 - z0, gap = Math.min(w, d) * 0.035, here = x0 < 0 && x1 > 0 && z0 < 0 && z1 > 0;
    const r = hash(key, depth, 3), kind = here ? 'logic' : r < 0.3 ? 'memory' : r < 0.86 ? 'logic' : 'other';
    const box = [x0 + gap, x1 - gap, z0 + gap, z1 - gap];
    if (depth >= 1 && kind === 'memory') { bank(box, depth, key); return; }
    out.push([...box, kind, depth]);
    if (depth === 0) split(...box, 1, key * 31 + 7, Math.max(w, d) / 3.4);
    else if (Math.max(w, d) > 9e3 && Math.max(x0, -x1, z0, -z1, 0) < Math.min(w, d) * (here ? 1 : 0.12)) split(...box, depth + 1, key * 31 + 7, Math.max(w, d) / 3.6);
  }
  /* memory is regular where logic is not: a few equal banks */
  function bank([x0, x1, z0, z1], depth, key) {
    const w = x1 - x0, d = z1 - z0, nx = Math.max(1, Math.min(4, Math.round((w / Math.min(w, d)) * 1.6))), nz = Math.max(1, Math.min(4, Math.round((d / Math.min(w, d)) * 1.6)));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push([x0 + (w * (i + 0.05)) / nx, x0 + (w * (i + 0.95)) / nx, z0 + (d * (j + 0.05)) / nz, z0 + (d * (j + 0.95)) / nz, 'memory', depth]);
  }
  split(-half + EDGE + 1e5, half - EDGE - 1e5, -half, half, 0, 11, 3.1e6);
  return out;
})();

/* The wires of a layer that lie on one track, between -reach and reach: pieces [from, to, wide], wide against an
   ordinary wire. A piece is where it is because of its layer, its track and its place, never of the view. */
export function wiresOn(layer, track, reach) {
  const p = LAYERS[layer].pitch, sparse = layer >= 16, every = sparse ? 9 : 12;
  const spot = ((track % every) + every) % every;
  if (spot === 0) return [[-reach, reach, 1.5]];                  // a power wire, unbroken
  if (spot === 1 || spot === every - 1) return [];                // and room beside it
  const bundle = Math.floor(track / 3), step = p * (sparse ? 22 : 9 + 9 * hash(layer, bundle, 1)), full = sparse ? 0.4 : layer <= 2 ? 0.42 : 0.56;   // drawn: how much of a layer is wire
  const out = [];
  for (let c = Math.floor(-reach / step) - 1; c * step < reach; c++) {
    if (hash(layer, bundle, c, 2) > full) continue;
    const a = c * step + step * 0.3 * hash(layer, track, c, 3), b = (c + 1) * step - step * 0.25 * hash(layer, track, c, 4) + p * 0.5;
    if (b > -reach && a < reach) out.push([Math.max(-reach, a), Math.min(reach, b), 1]);
  }
  return out;
}

/* The piece is cut open on the side the camera comes from, down to this line: that corner of every layer is left out,
   so the supply's way down stands in the open. [from, to] of a wire at `c` across it, or null when nothing is left */
export const OPEN = -70;
export const cutOpen = (a, b, c) => (c < OPEN ? [a, b] : a >= OPEN ? null : [a, Math.min(b, OPEN)]);

/* The supply's own way down: from a bump to the supply rail at the gate, along each layer in turn and down a via at
   each corner. `run` is where each layer's wire ends, along the way that layer runs; the last is the gate's rail. */
export const BUMP_AT = [75e3, 75e3];
const ENDS = [0, 0, 170, 330, 420, 180, 160, 620, 760, 240, 220, 1000, 1160, 330, 300, 1450, 1600, 1950];
export function supplyPath(railZ) {
  let [x, z] = BUMP_AT;
  const out = [];
  for (let i = LAYERS.length - 1; i >= 1; i--) {
    const from = [x, z], to = i === 1 ? railZ : ENDS[i];
    if (LAYERS[i].along === 'x') x = to; else z = to;
    out.push({ layer: i, from, to: [x, z] });
  }
  out.push({ layer: 0, from: [x, z], to: [x, z] });   // the rail itself runs on both ways
  return out;
}
