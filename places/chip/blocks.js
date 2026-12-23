/* What the chip is laid out as, seen from above, and the wires over it. How many clusters and cores it has, and how many
   places for memory, are NVIDIA's own figures; where they lie is drawn, for no floor plan is published, and always the
   same way. The stack's plate of the chip is a strip of this very plan (places/stack/upper.js). What is true to any real
   chip is the kind of thing it shows: logic beside memory at every size, ways out along the edge; and wiring that is broken into pieces, runs in bundles, and leaves gaps, with wide power wires at a steady step.
   Pure: tested in node. */

import { DIE, LAYERS } from './size.js';
import { figure } from '../../engines/data/facts.js';

export function hash(...n) {
  let h = 0x9e3779b9;
  for (const v of n) { h = Math.imul(h ^ (v | 0), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; h = (h + 0x6d2b79f5) | 0; }
  return (h >>> 0) / 4294967296;
}

const PLAN = k => figure('nvidia-gh100-plan', k).value;
export const KINDS = ['logic', 'memory', 'io', 'other'];
const HALF = DIE.side / 2 - 0.25e6, EDGE = 1.5e6, SHARED = 1.7e6, LINKS = 1.9e6, GAP = 0.34e6;   // drawn: the die's margin, the ways out to its memory on both sides, the memory the cores share, the links along the front, and the lanes between clusters
const ACROSS = 6, DOWN = 3, ASIDE = 0.74e6;   // drawn: how the cores of a cluster lie, and how far the lane between left and right lies from the middle of the die

/* rectangles [x0, x1, z0, z1, kind, depth], the large ones first: eight clusters, the cores of each, and in every core
   the same few parts. Near the middle a part is split again and again, so there is a block to see at every size on the
   way down */
export const BLOCKS = (() => {
  const out = [], put = (box, kind, depth) => out.push([...box, kind, depth]), inset = ([x0, x1, z0, z1], g) => [x0 + g, x1 - g, z0 + g, z1 - g];
  /* n by m equal pieces of a rectangle, with a gap between them */
  const pieces = ([x0, x1, z0, z1], n, m, g) => Array.from({ length: n * m }, (_, k) => { const i = k % n, j = Math.floor(k / n), w = (x1 - x0) / n, d = (z1 - z0) / m; return inset([x0 + i * w, x0 + (i + 1) * w, z0 + j * d, z0 + (j + 1) * d], g); });
  /* the ways out: three places for memory on each side, as in the package, and the links to other chips along the front */
  for (const side of [-1, 1]) {
    const x = side < 0 ? [-HALF, -HALF + EDGE] : [HALF - EDGE, HALF];
    pieces([...x, -HALF, HALF], 1, PLAN('places') / 2, 0.22e6).forEach(place => pieces(place, 1, 5, 4e4).forEach(b => put(b, 'io', 0)));
    const y = side < 0 ? [-HALF + EDGE, -HALF + EDGE + SHARED] : [HALF - EDGE - SHARED, HALF - EDGE];
    pieces([...y, -HALF, HALF - LINKS], 2, 14, 3.5e4).forEach(b => put(b, 'memory', 0));
  }
  pieces([-HALF + EDGE + SHARED, HALF - EDGE - SHARED, HALF - LINKS, HALF], 9, 1, 5e4).forEach((b, i) => put(b, i === 4 ? 'other' : 'io', 0));
  /* the clusters, two by four, moved a little so that the way down goes through a core and not through a lane */
  const X = HALF - EDGE - SHARED, inner = [-X, X, -HALF, HALF - LINKS], w = (inner[1] - inner[0]) / 2, d = (inner[3] - inner[2]) / (PLAN('clusters') / 2);
  for (let c = 0; c < PLAN('clusters'); c++) {
    const i = c % 2, j = Math.floor(c / 2), box = inset([inner[0] + i * w + (i ? -ASIDE : 0), inner[0] + (i + 1) * w - (i ? 0 : ASIDE), inner[2] + j * d, inner[2] + (j + 1) * d], GAP / 2);
    put(box, 'logic', 0);
    pieces(inset(box, 5e4), ACROSS, DOWN, 5e4).forEach(b => {
      put(b, 'logic', 1);
      /* a core: a strip of memory along its back, and four parts that calculate */
      const back = b[2] + (b[3] - b[2]) * 0.27;
      pieces([b[0] + 3e4, b[1] - 3e4, b[2] + 3e4, back], 4, 1, 1.6e4).forEach(q => put(q, 'memory', 2));
      pieces([b[0] + 3e4, b[1] - 3e4, back, b[3] - 3e4], 2, 2, 1.8e4).forEach(q => { put(q, 'logic', 2); if (q[0] < 0 && q[1] > 0 && q[2] < 0 && q[3] > 0) split(...inset(q, 1.5e4), 3, 17, Math.max(q[1] - q[0], q[3] - q[2]) / 2.6); });
    });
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
    const w = x1 - x0, d = z1 - z0, here = x0 < 0 && x1 > 0 && z0 < 0 && z1 > 0, r = hash(key, depth, 3), kind = here ? 'logic' : r < 0.3 ? 'memory' : r < 0.86 ? 'logic' : 'other', box = inset([x0, x1, z0, z1], Math.min(w, d) * 0.035);
    if (kind === 'memory') { pieces(box, Math.max(1, Math.min(4, Math.round((w / Math.min(w, d)) * 1.6))), Math.max(1, Math.min(4, Math.round((d / Math.min(w, d)) * 1.6))), Math.min(w, d) * 0.03).forEach(b => put(b, kind, depth)); return; }
    put(box, kind, depth);
    if (Math.max(w, d) > 9e3 && Math.max(x0, -x1, z0, -z1, 0) < Math.min(w, d) * (here ? 1 : 0.12)) split(...box, depth + 1, key * 31 + 7, Math.max(w, d) / 3.6);
  }
  return out;
})();
/* the clusters by themselves: what of the plan is seen from far off */
export const CLUSTERS = BLOCKS.filter(b => b[5] === 0 && b[4] === 'logic');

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
