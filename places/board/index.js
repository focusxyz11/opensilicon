/* What the chip and its memory stand on, at true size: the board of the package with its frame, the silicon under both, the small
   stores of charge, and what is poured between the pieces. Each is a box with a name, given to `add` of places/package/index.js,
   which cuts and draws it. Sizes: places/package/size.js */

import { CHIP, NEAR, FLOOR, UNDER, BOARD, FOOT, STACK, TOP, PLACES } from '../package/size.js';
import { hash } from '../chip/blocks.js';

const UM = 1e3, MM = 1e6;

export function board(add) {
  const W = CHIP.wide / 2, S = STACK.side / 2, B = BOARD.side / 2, U = [UNDER.wide / 2, UNDER.deep / 2], EDGE = W + NEAR + STACK.side;
  add('spacer', 'board', [-B, B, FOOT, BOARD.top, -B, B]);
  add('sheet', 'silicon', [-U[0], U[0], FLOOR - UNDER.thick, FLOOR, -U[1], U[1]]);
  /* the frame that keeps the board flat: drawn */
  const F0 = 1.3 * MM, FT = BOARD.top + 0.7 * MM;
  for (const b of [[-B, B, B - F0, B], [-B, B, -B, F0 - B], [-B, F0 - B, F0 - B, B - F0], [B - F0, B, F0 - B, B - F0]]) add('contact', 'frame', [b[0], b[1], BOARD.top, FT, b[2], b[3]]);
  /* small stores of charge in front of and behind the silicon, in loose groups: drawn */
  for (const s of [-1, 1]) for (let g = 0; g < 7; g++) { const n = 2 + Math.floor(hash(g, s, 1) * 3), x = -21 * MM + g * 6.6 * MM + hash(g, s, 2) * 2 * MM; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const z = s * (20.6 * MM + j * 1.9 * MM); add(j ? 'doped' : 'contact', 'charge', [x + i * 0.95 * MM, x + i * 0.95 * MM + 0.52 * MM, BOARD.top, BOARD.top + 0.36 * MM, z - 0.45 * MM, z + 0.45 * MM]); } }
  /* what is poured between them, a little lower than what it holds */
  const fill = (x0, x1, z0, z1) => add('coat', 'fill', [x0, x1, FLOOR, TOP - 60 * UM, z0, z1]);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-EDGE, -W - NEAR] : [W + NEAR, EDGE], [c, d] = s < 0 ? [-W - NEAR, -W] : [W, W + NEAR], out = PLACES[2].z + S;
    fill(c, d, -out, out);
    for (const k of [-0.5, 0.5]) fill(a, b, k * PLACES[2].z * 2 - (PLACES[2].z - 2 * S) / 2 - PLACES[2].z / 2 * Math.sign(k), k * PLACES[2].z * 2 + (PLACES[2].z - 2 * S) / 2 - PLACES[2].z / 2 * Math.sign(k));
  }
}
