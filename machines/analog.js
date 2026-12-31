/* Physics that adds: a number is how well a small switch conducts, and where currents meet in a wire they have added themselves. The first
   machine that does without a layer: nothing is decided, so there is no gate. And the first that fails without a sign: it is neither slow nor
   warm, it is wrong, and sounds as sure as ever (engines/analog.js). */
import { analogAt, AGAIN, CHIPS, READING } from '../engines/analog.js';
import { CHIP } from '../engines/cast.js';

export default {
  id: 'analog', answers: 'sums', asks: 'perfect',
  whole: { from: ['flash', 'currents', 'takes'], leads: ['mind/stack~analog', 'blocks/stack~analog', 'gate/stack~analog'] },
  layers: {
    mind: { is: 'new', known: 'worked out', stops: ['wrong'], from: ['currents', 'gemma'], leads: ['machine/stack~analog', 'atom/stack~analog', 'mind/larger'] },
    machine: { is: 'new', known: 'worked out', stops: ['rest', 'road'], from: ['flash', 'busy'], leads: ['package/stack~analog', 'chip/stack', 'machine/stack~cast'] },
    package: { is: 'new', known: 'built', from: ['flash'], leads: ['chip/stack~analog', 'switch/stack~analog', 'package/stack~beneath'] },
    chip: { is: 'new', known: 'built', from: ['flash'], leads: ['blocks/stack~analog', 'machine/stack~flows', 'chip/stack'] },
    blocks: { is: 'new', known: 'built', stops: ['sums'], from: ['flash', 'byHeat'], leads: ['gate/stack~analog', 'blocks/larger~analog', 'atom/stack~analog'], inside: { blocks: { larger: { from: ['currents', 'byHeat', 'flash'], leads: ['blocks/idea~analog', 'blocks/larger', 'mind/stack~analog'] }, idea: { from: ['currents', 'flash'], leads: ['blocks/larger~analog', 'blocks/larger', 'atom/stack~analog'] } } } },
    gate: { is: 'gone', goes: 'switch', from: ['word'], leads: ['switch/stack~analog', 'gate/stack', 'mind/stack~analog'] },
    switch: { is: 'new', known: 'built', from: ['flash'], leads: ['atom/stack~analog', 'switch/stack', 'blocks/stack~cast'] },
    atom: { is: 'same', known: 'built', from: ['currents'], leads: ['mind/stack~analog', 'atom/larger'] }
  },
  /* each piece as dear as a chip of its size that others make (engines/cast.js): a guess, for nobody sells one. off: s until a number in it is off, and nobody notices: the first reading */
  costs: { more: CHIPS * CHIP }, off: READING,
  hand: { again: { unit: 'times that every sum is made, where currents add', range: [AGAIN[0], AGAIN.at(-1)], default: AGAIN[0] } },
  law: hand => analogAt(hand)
};
