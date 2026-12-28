/* What a package can carry and hold. The chip and its memory lie side by side on one piece of silicon, and the road
   between them is made of its wires. A wire keeps its pace, so a road twice as wide is twice as many wires, and they all
   have to leave through the one side that a stack of memory turns to the chip.

   One plain law: each stack has its own wires, side by side, as many to a bit of edge as in a real design; what they take
   is held against the edge there is. Two layers of wire lie with one layer of ground between them, so layers come in
   pairs, and when one pair is full the next one lies under it. More layers are harder to make; the law does not say how
   much. That a wire keeps its pace is a guess: a better one may be quicker, and then fewer do.

   Take a stack away, and its wires go with it: less room and less road. Take a chip out of each stack, and only the room
   goes, for the chips in a stack share its wires. That eight chips make a stack was seen in the A100, an older package. */

import { figure } from './data/facts.js';
import { ROAD } from './today.js';

const F = (id, k) => figure(id, k).value, LANES = F('silicon-under-both', 'lanes'), MIND = F('one-mind', 'size');   // wires for data from each stack; GB: what the mind has learned
export const STACKS = F('silicon-under-both', 'stacks'), CHIPS = F('a100-package', 'chips'), SIDE = Math.sqrt(F('hbm3-area', 'area'));   // stacks; memory chips in each; mm of edge each has along the chip, if it is a square
export const EACH = F('silicon-under-both', 'each') / CHIPS, PAIR = F('road-at-the-edge', 'layers');   // GB in one memory chip; layers of wire that lie together
export const GAP = 70;   // µm between the chip and its memory: TSMC's method allows this much between two chips (2017, quoted elsewhere); a guess for this one
const TAKES = F('road-at-the-edge', 'shore') / 1000 / F('road-at-the-edge', 'ports');   // mm of edge for one wire, on one pair of layers

export default {
  id: 'pack',
  about: 'How much of the edge between a chip and its memory the road takes, and what the package holds with some of its memory gone',
  source: "Alphawave Semi's simulated design for the wires, a published HBM3 for the edge, SemiAnalysis for the stacks (facts.js); the law is ours, and a wire keeps its pace in it",
  inputs: {
    road: { unit: 'TB a second, with every stack in its place', range: [1, 22], default: ROAD },
    chips: { unit: 'memory chips in each stack', range: [0, CHIPS], default: CHIPS }, stacks: { unit: 'stacks', range: [0, STACKS], default: STACKS }
  },
  outputs: {
    edge: { unit: 'mm of edge for each stack', kind: 'modeled' }, share: { unit: 'of the edge there is', kind: 'modeled' }, layers: { unit: 'layers of wire', kind: 'modeled' }, wires: { unit: 'wires for each stack', kind: 'modeled' },
    holds: { unit: 'GB', kind: 'modeled' }, road: { unit: 'TB a second that is left', kind: 'modeled' }, fits: { unit: '1 if the mind fits, 0 if not', kind: 'modeled' }
  },
  run({ road, chips, stacks }) {
    const wires = LANES * road / ROAD, needs = wires * TAKES, edge = Math.min(needs, SIDE), layers = PAIR * Math.ceil(needs / SIDE);
    const holds = stacks * chips * EACH, passes = holds >= MIND;
    return {
      values: { edge, share: edge / SIDE, layers, wires, holds, road: chips ? road * stacks / STACKS : 0, fits: +passes },
      verdict: passes ? `It holds ${holds} GB, and the mind of ${MIND} GB fits.` : `It holds ${holds} GB, too little for a mind of ${MIND} GB.`,
      tradeoffs: ['A wider road needs more wires, and past the edge more layers.', 'Less memory is less to make, and holds a smaller mind; a whole stack less is a narrower road too.'], passes
    };
  }
};
