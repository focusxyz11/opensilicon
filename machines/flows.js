/* Numbers that flow: no memory beside the chips. The mind lies on hundreds of them, a little on each, and nothing is fetched: what a
   group of chips has read and added is handed on to the next (engines/flows.js). */
import { figure } from '../engines/data/facts.js';
import { flowsAt, CHIPS } from '../engines/flows.js';

const F = (id, k) => figure(id, k).value;
export default {
  id: 'flows', answers: 'road', asks: 'time', never: 'energy',
  whole: { from: ['along', 'alongSpeed', 'takes'], leads: ['machine/stack~flows', 'chip/stack~flows', 'whole/stack~beneath'] },
  layers: {
    mind: { is: 'same', known: 'built', from: ['along', 'gemma'], leads: ['machine/stack~flows', 'blocks/stack~flows', 'mind/stack~cast'] },
    machine: { is: 'new', known: 'worked out', stops: ['idle', 'full'], from: ['along', 'alongSpeed'], leads: ['package/stack~flows', 'mind/stack~flows', 'machine/stack'] },
    package: { is: 'new', known: 'built', from: ['alone', 'along'], leads: ['chip/stack~flows', 'machine/stack~flows', 'package/stack'] },
    chip: { is: 'new', known: 'built', stops: ['rest'], from: ['strips', 'alone'], leads: ['blocks/stack~flows', 'machine/stack~flows', 'chip/stack'], inside: { chip: { larger: { from: ['strips', 'alone', 'along'], leads: ['blocks/larger~flows', 'chip/larger', 'machine/stack~flows'] } } } },
    blocks: { is: 'new', known: 'built', from: ['strips'], leads: ['gate/stack~flows', 'blocks/larger~flows', 'blocks/stack'], inside: { blocks: { larger: { from: ['handed'], leads: ['blocks/stack', 'blocks/larger', 'blocks/larger~beneath'] } } } },
    gate: { is: 'same', known: 'built', from: ['word'], leads: ['switch/stack~flows', 'gate/larger'] },
    switch: { is: 'same', known: 'built', from: ['strips', 'alongSpeed'], leads: ['atom/stack~flows', 'switch/stack~adds'] },
    atom: { is: 'same', known: 'built', from: ['strips'], leads: ['mind/stack~flows', 'atom/stack~beneath'] }
  },
  costs: { alone: F('price-of-a-chip-alone', 'one'), beside: F('a-row-of-chips', 'power') - F('memory-on-the-chip-only', 'power') },
  hand: { chips: { unit: 'chips the mind lies on, where numbers flow', range: [CHIPS[0], CHIPS.at(-1)], default: CHIPS[0] } },
  law: hand => flowsAt(hand)
};
