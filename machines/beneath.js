/* Memory with its adders beneath: they leave the memory for a chip of their own, made by a factory that is good at it, and joined to the
   memory face to face. A visitor makes it in the fab (engines/made.js), and its ways and its line are the visitor's.

   It is today's law again, with a shorter way: what is read once serves every answer. And the heat rises through the memory. */
import { BANKS, FEWEST, MOST, PER_GB, reads, adds } from '../engines/data/beneath.js';
import { FITS, PER_SUM, REST, SAID, SUMS } from '../engines/today.js';
import { beneathAt, warmsAt, LOWEST, HIGHEST } from '../engines/warm.js';
import fine from '../engines/fine.js';

const PIECE = 16;   // banks that lie side by side on one chip
export default {
  id: 'beneath', answers: 'slow', asks: 'compute',
  whole: { from: ['takes', 'under'], leads: ['package/stack~beneath', 'chip/stack~beneath', 'whole/stack~adds'] },
  layers: {
    mind: { is: 'same', known: 'built', from: ['busy'], leads: ['package/stack~beneath', 'mind/stack'] },
    machine: { is: 'same', known: 'built', from: ['joined', 'pile'], leads: ['package/stack~beneath', 'machine/stack'] },
    /* so many pieces that they hold what today's memory holds, and as many more as they are piled higher; one roof for all of their heat */
    package: { is: 'new', known: 'worked out', stops: ['rest', 'full', 'hot'], from: ['under', 'joined', 'pile', 'keeping'], leads: ['chip/stack~beneath', 'package/stack~adds', 'package/stack~flows'],
      gives: (piece, { high }) => { const many = BANKS / PIECE * high / LOWEST; return { ...piece, reads: piece.reads * many, adds: piece.adds * many, warms: warmsAt(high) }; } },
    /* a memory chip and the chip it lies on */
    chip: { is: 'new', known: 'built', from: ['under', 'joined'], leads: ['blocks/stack~beneath', 'chip/stack~adds'],
      gives: bank => ({ reads: bank.reads * PIECE, adds: bank.adds * PIECE, perGB: PER_GB }) },
    /* what lies under one bank: the ways down and their controls take room from the adders */
    blocks: { is: 'new', known: 'worked out', stops: ['road', 'sums'], from: ['under'], leads: ['gate/stack~beneath', 'blocks/larger~beneath'],
      gives: (_, { ways, own }) => ({ reads: reads(ways) / BANKS, adds: adds(ways, own) / BANKS }),
      inside: { blocks: { larger: { from: ['under', 'aim', 'row'], leads: ['blocks/larger~adds', 'package/stack~beneath', 'blocks/larger'] } } } },
    gate: { is: 'same', known: 'built', from: ['word'], leads: ['switch/stack~beneath', 'gate/larger'] },
    switch: { is: 'same', known: 'built', from: ['under'], leads: ['atom/stack~beneath', 'switch/stack~adds', 'switch/cutaway'] },
    atom: { is: 'same', known: 'built', from: ['under'], leads: ['mind/stack~beneath', 'atom/stack~adds'] }
  },
  hand: {
    ways: { unit: 'ways down from each bank, where the adders lie beneath', range: [FEWEST, MOST], default: MOST }, own: { unit: '1 if the finest line made those adders, 0 for an old one', range: [0, 1], default: 1 },
    high: { unit: 'pieces on each other there', range: [LOWEST, HIGHEST], default: LOWEST }
  },
  law({ answers: n, high, bits }, promised) {
    const { size: mind, off } = fine.run({ bits }).values, b = beneathAt({ n, ...promised, mind, said: SAID, sums: SUMS, rest: REST, perSum: PER_SUM });
    return { ...b, n, off, limit: most => (b.held ? 'hot' : most === 'road' && n >= FITS && high === LOWEST && bits === 16 ? 'full' : most) };
  }
};
