/* A mind cast in metal: what it has learned is laid as wire. The first machine whose trouble lies at the Mind: nothing is slow, nothing is
   hot, and nothing of what it knows can ever be changed (engines/cast.js). */
import { castAt, CHIP, LONGEST } from '../engines/cast.js';

export default {
  id: 'cast', answers: 'idle', asks: 'time', first: 'all',
  whole: { from: ['metal', 'later'], leads: ['mind/stack~cast', 'chip/stack~cast', 'machine/stack~flows'] },
  layers: {
    mind: { is: 'new', known: 'built', stops: ['old'], from: ['later', 'metal'], leads: ['machine/stack~cast', 'blocks/stack~cast', 'mind/stack~taught'] },
    machine: { is: 'new', known: 'worked out', stops: ['full'], from: ['metal', 'largeMetal'], leads: ['package/stack~cast', 'mind/stack~cast', 'machine/stack~flows'] },
    package: { is: 'new', known: 'built', from: ['metal'], leads: ['chip/stack~cast', 'package/stack~flows', 'package/stack'] },
    chip: { is: 'new', known: 'built', from: ['metal'], leads: ['blocks/stack~cast', 'mind/stack~cast', 'chip/stack'] },
    blocks: { is: 'new', known: 'ours', from: ['metal'], leads: ['gate/stack~cast', 'blocks/stack~flows', 'blocks/stack'] },
    gate: { is: 'same', known: 'built', from: ['word'], leads: ['switch/stack~cast', 'gate/larger'] },
    switch: { is: 'same', known: 'built', from: ['metal'], leads: ['atom/stack~cast', 'switch/stack~adds'] },
    atom: { is: 'same', known: 'built', from: ['metal'], leads: ['mind/stack~cast', 'atom/stack~beneath'] }
  },
  costs: { alone: CHIP, beside: 0 },
  hand: { months: { unit: 'months since it came out of the factory, for a mind cast in metal', range: [0, LONGEST], default: 0 } },
  law: hand => castAt(hand)
};
