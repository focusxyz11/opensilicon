/* A net that teaches itself: 32 small switches that stand more or less open, and are taught by being shown. The first machine that does without four layers, and the first that writes no word: it has one small job,
   to say which of two lamps is brighter. It fails as none before it: it cannot stop learning, so it loses the one while it is shown the other (engines/taught.js). */
import { ANSWER, KEEPS } from '../engines/taught.js';

export default {
  id: 'taught', answers: 'old', asks: 'fluid', job: true,
  whole: { from: ['coupled', 'never'], leads: ['blocks/stack~taught', 'mind/stack~taught', 'switch/stack~taught'] },
  layers: {
    mind: { is: 'new', known: 'built', stops: ['small'], from: ['coupled'], leads: ['blocks/stack~taught', 'machine/stack~taught', 'mind/stack~cast'] },
    machine: { is: 'gone', goes: 'blocks', from: ['coupled'], leads: ['package/stack~taught', 'machine/stack'] },
    package: { is: 'gone', goes: 'blocks', from: ['coupled'], leads: ['chip/stack~taught', 'package/stack'] },
    chip: { is: 'gone', goes: 'blocks', from: ['coupled'], leads: ['blocks/stack~taught', 'chip/stack'] },
    blocks: { is: 'new', known: 'built', stops: ['wanders'], from: ['coupled', 'never'], leads: ['switch/stack~taught', 'mind/stack~taught', 'gate/stack~taught'] },
    gate: { is: 'gone', goes: 'switch', from: ['coupled'], leads: ['switch/stack~taught', 'gate/stack~analog', 'gate/stack'] },
    switch: { is: 'new', known: 'built', from: ['coupled'], leads: ['atom/stack~taught', 'switch/stack~analog', 'switch/stack~adds'] },
    atom: { is: 'same', known: 'built', from: ['coupled'], leads: ['blocks/stack~taught', 'atom/larger'] }
  },
  costs: { alone: 1, beside: 0 },
  hand: { turn: { unit: 'times a second that it is shown the other kind, where nobody teaches it by hand; 0: by hand', range: [0, 20], default: 0 } },
  /* it writes nothing, however long one waits: so there is no word to take time over, and in every race of words it says so */
  law: ({ turn }) => ({ n: 1, part: { road: 0, learning: 1 }, busy: 'learning', leaves: ANSWER, kept: 0, works: false, limit: () => (turn >= KEEPS ? 'small' : 'wanders') })
};
