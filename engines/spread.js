/* What lies in the memory of one chip where numbers flow (engines/flows.js), when a mind lies on so many of them: its piece of the mind, what the
   answers that are being written have said so far, and the room that is left. The mind takes the same whoever asks, so more chips
   mean a smaller piece on each, and more room for answers. All shares are of what can be used of it. */

import { figure } from './data/facts.js';
import { CHIPS, HOLDS, STAGES, roomFor } from './flows.js';

const F = (id, k) => figure(id, k).value, MIND = F('one-mind', 'size'), SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6, USABLE = F('answer-in-memory', 'usable') / 100;   // GB, as in engines/flows.js

export default {
  id: 'spread',
  about: 'What one chip keeps when a mind and all that is being answered lie on so many of them, and how many chips are at work',
  source: "The figures of engines/flows.js, whose answers find the same room; the law is the lab's",
  inputs: { chips: { unit: 'chips the mind lies on', range: [CHIPS[0], CHIPS.at(-1)], default: CHIPS[0] }, answers: { unit: 'answers at once', range: [1, 1000], default: 1 } },
  outputs: {
    mind: { unit: 'of its memory, the mind', kind: 'modeled' }, said: { unit: 'of its memory, what the answers have said', kind: 'modeled' }, free: { unit: 'of its memory, left', kind: 'modeled' },
    written: { unit: 'answers that found room', kind: 'modeled' }, each: { unit: 'chips to a group', kind: 'modeled' }, work: { unit: 'chips at work, at most', kind: 'modeled' }
  },
  run({ chips, answers }) {
    const all = chips * HOLDS * USABLE, written = Math.min(answers, roomFor(chips)), mind = MIND / all, said = written * SAID / all, each = chips / STAGES;
    return { values: { mind, said, free: 1 - mind - said, written, each, work: Math.min(written, STAGES) * each }, verdict: `${written} of ${answers} answers find room.`, tradeoffs: ['A smaller piece of the mind on each chip leaves room for answers, and takes more chips.'] };
  }
};
