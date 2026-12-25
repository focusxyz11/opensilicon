/* How wide the sheets of a chip's switches are, and so what a gate is. A wider sheet lets more current through, and its gate takes
   more charge to open. A gate fills the gate of the next one, which grows with it, and the wire between, which does not. So a wider
   gate is sooner done, less and less the wider it is, and every flip takes more. A row of gates is as high as its
   sheets are wide, with a strip beside them that stays: narrower gates stand closer, more of them find room, and the wires between
   them are shorter.

   How high a row is at three widths is published (facts: narrower-sheets), and lies on one line. How much of a chip's charge lies in
   its wires was counted on an older chip (facts: charge-in-wires); half is taken. Ours: that today's chip is made of sheets as wide as
   IBM's, that the calculators get as many more as there is room for, and that nothing else in the chip has to wait for that. */

import { figure } from './data/facts.js';

const f = (id, k) => figure(id, k).value, N = k => f('narrower-sheets', k), WIRES = f('charge-in-wires', 'wires') / 100;
export const WIDE = f('ibm-2nm-nanosheet', 'sheetWidth'), NARROWEST = 15, WIDEST = 55, THICK = f('ibm-2nm-nanosheet', 'sheetThick');   // nm; all of these can stand on one chip
const SLOPE = (N('row32') - N('row13')) / (32 - 13);
/* how high a row of gates is, in nm */
export const rowAt = wide => N('row13') + SLOPE * (wide - 13);

export default {
  id: 'width',
  about: 'How fast a gate is, what a flip of it takes, and how many find room, by how wide its sheets are',
  source: 'The height of a row at three widths from Shaji and others, 2023; the charge in wires from Magen and others, 2004 (facts.js); the current goes as the way round a sheet',
  inputs: { broad: { unit: 'nm', range: [NARROWEST, WIDEST], default: WIDE } },
  outputs: {
    pace: { unit: "of today's", kind: 'modeled' }, flip: { unit: "of today's, for one flip", kind: 'modeled' }, many: { unit: "times as many as today's", kind: 'modeled' }, leak: { unit: "of today's, for all of them", kind: 'modeled' }, row: { unit: 'nm', kind: 'modeled' }
  },
  run({ broad: width }) {
    const pull = (width + THICK) / (WIDE + THICK), many = rowAt(WIDE) / rowAt(width), wire = WIRES / Math.sqrt(many), flip = wire + (1 - WIRES) * pull, pace = pull / flip;
    return { values: { pace, flip, many, leak: pull * many, row: rowAt(width) }, verdict: `A gate goes at ${pace.toFixed(2)} of its pace, and ${many.toFixed(2)} times as many find room.`, tradeoffs: ['Wide is quicker for each one. Narrow is cheaper for each flip, and there are more of them.'] };
  }
};
