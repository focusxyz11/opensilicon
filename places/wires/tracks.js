/* Where each wire of the wiring lies, layer by layer, and the supply's own way down through all of them. The wiring is broken
   into pieces, runs two and two and leaves gaps, with wide power wires at a steady step: drawn, for no chip publishes it. The
   sizes of the layers are in places/chip/size.js. Pure: tested in node. */

import { LAYERS } from '../chip/size.js';
import { hash } from '../chip/blocks.js';

/* The wires of a layer that lie on one track, between -reach and reach: pieces [from, to, wide], wide against an
   ordinary wire. A piece is where it is because of its layer, its track and its place, never of the view. */
export function wiresOn(layer, track, reach) {
  const p = LAYERS[layer].pitch, sparse = layer >= 16, every = sparse ? 9 : 12;
  const spot = ((track % every) + every) % every;
  if (spot === 0) return [[-reach, reach, sparse ? 3 : 1.5]];     // a power wire, unbroken; at the very top as wide as the room beside it lets it
  if (spot === every - 1 || spot % 3 === 1) return [];            // room beside it, and beside every two wires
  const bundle = Math.floor((track + 1) / 3), step = p * (sparse ? 22 : 13 + 12 * hash(layer, bundle, 1)), full = sparse ? 0.36 : 0.37;   // drawn: how much of a layer is wire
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
export const OPEN = -130;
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
