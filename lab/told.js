/* What is told at more length on the page of a big question (kit/worlds.js): the numbers its words are filled with (words/en/questions.js, `more`), each by its engine
   or from its source, and where to read them. A question that is not here yet is told by what the lab says of it anyway.
   A brain is never set beside a machine because the two look alike: the same question is put to both, and the same thing is measured. */

import { fact } from '../engines/data/facts.js';
import { brainFact, ofBrain } from '../engines/data/brain.js';
import moving from '../engines/moving.js';

const wires = k => ofBrain('wiring-rule', k);

export const TOLD = {
  geometry: {
    from: [brainFact('brain-spends'), brainFact('wiring-rule'), fact('energy-moving-data')],
    fill: () => { const v = moving.run({ far: 1, cheap: 1 }).values; return { machine: `≈ ${Math.round(v.machine / 10) * 10}`, brain: `≈ ${Math.round(v.brain)}`, people: `${wires('people')} and ${wires('peopleToo')}`, worm: `${wires('worm')}`, chip: `${wires('chip')}` }; }
  }
};
