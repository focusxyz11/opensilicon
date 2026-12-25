/* The package round the chip, at true size, in nanometres. The chip lies at the middle of the world, face down, where the
   way down finds it face up (places/chip). x runs from one row of memory to the other, z along the rows, y up; at y = 0
   is the back of the chip. NVIDIA publishes the chip's area, the number of stacks and nothing finer: what is another
   package's says so, and what nobody gives is drawn. Pure: tested in node. */

import { figure } from '../../engines/data/facts.js';
import { DIE, STACK_TOP, COAT } from '../chip/size.js';
import { SIDE, GAP } from '../../engines/pack.js';

const F = (id, k) => figure(id, k).value, UM = 1e3, MM = 1e6;

export const CHIP = { wide: F('silicon-under-both', 'most') * MM, thick: DIE.thick, skin: STACK_TOP + COAT };   // its area is sourced, and its short side is taken as the most that one exposure allows; skin: its switches and all its wires
CHIP.deep = DIE.side ** 2 / CHIP.wide;
export const NEAR = GAP * UM;                                                             // between the chip and the memory
export const SMALL = { pitch: F('fine-wires', 'pitch') * UM, across: 25 * UM, tall: 25 * UM };   // the small bumps: another package's pitch; how large they are is drawn
export const LARGE = { pitch: F('large-bumps', 'pitch') * UM, across: 100 * UM, tall: 100 * UM };   // the large ones, the same
export const FLOOR = -CHIP.thick - SMALL.tall;                                             // the top of the silicon under both
export const UNDER = { wide: 50 * MM, deep: 34 * MM, thick: F('silicon-under-both', 'thick') * UM };   // that silicon: its size is drawn, a little more than what stands on it
export const BOARD = { side: F('a100-package', 'side') * MM, top: FLOOR - UNDER.thick - LARGE.tall, thick: 1.7 * MM };   // the board of the package: its thickness is drawn
export const FOOT = BOARD.top - BOARD.thick;

/* a stack of memory: one chip of logic at its foot, and eight that remember on it, with a little room between any two for
   the bumps that join them. The topmost is thicker, and makes up the height that the standard allows */
export const STACK = { side: SIDE * MM, tall: F('memory-thin', 'stack') * UM, chips: F('a100-package', 'chips'), thin: F('memory-thin', 'chip') * UM, base: 60 * UM, between: 15 * UM };
export const TOP = -CHIP.thick + STACK.tall;
/* the heights of what a stack is made of, from its foot: [y0, y1], the first the logic */
export const FLOORS = (() => {
  const out = [[-CHIP.thick, -CHIP.thick + STACK.base]];
  for (let k = 0; k < STACK.chips; k++) { const y = out.at(-1)[1] + STACK.between; out.push([y, k === STACK.chips - 1 ? TOP : y + STACK.thin]); }
  return out;
})();
/* the six places for a stack: { s: which side, x, z: its middle, blank: one of them holds plain silicon. Which one is drawn } */
export const PLACES = [-1, 1].flatMap(s => [-1, 0, 1].map(k => ({ s, k, x: s * (CHIP.wide / 2 + NEAR + STACK.side / 2), z: k * (STACK.side + 150 * UM), blank: s === 1 && k === -1 })));
/* which stacks are missing when so many are in place, by their places above: one order for this place and for its plate on the stack,
   so that both miss the same. To begin with it is drawn; what a hand has taken off comes first (index.js) */
export const ORDER = [2, 5, 1, 4, 0];
export const missing = stacks => ORDER.slice(0, Math.max(0, ORDER.length - stacks));
export const ROAD_LONG = F('road-at-the-edge', 'long') * MM;   // from under the memory to under the chip, half on each side of the seam
export const SEAM = -CHIP.wide / 2 - NEAR / 2;                 // where the cut looks: between the chip and the memory at its left
