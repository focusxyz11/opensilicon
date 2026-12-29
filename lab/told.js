/* What is told at more length on the page of a big question (kit/worlds.js): the numbers its words are filled with (words/en/questions.js, `more`), each by its engine
   or from its source, and where to read them. A question that is not here yet is told by what the lab says of it anyway.
   A brain is never set beside a machine because the two look alike: the same question is put to both, and the same thing is measured. */

import { fact, figure } from '../engines/data/facts.js';
import { brainFact, ofBrain } from '../engines/data/brain.js';
import moving from '../engines/moving.js';
import { big } from '../kit/say.js';
import exhaust from '../engines/exhaust.js';
import { runEngine } from '../engines/contract.js';
import { FITS } from '../engines/today.js';
import wait from '../engines/wait.js';
import { LIGHT } from '../engines/rebound.js';

const wires = k => ofBrain('wiring-rule', k);
const F = (id, k) => figure(id, k).value, twice = power => Math.round((2 ** power - 1) * 100), near = (x, n) => `≈ ${(Math.round(x / n) * n).toLocaleString('en')}`;   // twice: by how many in a hundred it grows where a city is twice as large

export const TOLD = {
  geometry: {
    from: [brainFact('brain-spends'), brainFact('wiring-rule'), fact('energy-moving-data')],
    fill: () => { const v = moving.run({ far: 1, cheap: 1 }).values; return { machine: `≈ ${Math.round(v.machine / 10) * 10}`, brain: `≈ ${Math.round(v.brain)}`, people: `${wires('people')} and ${wires('peopleToo')}`, worm: `${wires('worm')}`, chip: `${wires('chip')}` }; }
  },
  efficiency: {
    from: ['two-centuries-of-light', 'what-cheaper-light-did', 'sums-for-a-kwh', 'halls-that-stood-still', 'halls-of-the-world', 'cities-and-cables', 'what-a-nerve-cell-takes', 'coal-and-engines'].map(fact),
    fill: () => {
      const light = k => F('two-centuries-of-light', k), cheaper = light('gives') / light('gaveThen'), [one, many] = [1, FITS].map(answers => runEngine(wait, { answers }).values), watts = v => near(v.energy * v.all, 10);
      return { cheaper: Math.round(cheaper), more: near(light('uses') / light('usedThen'), 100), total: Math.round(cheaper ** (LIGHT - 1)), doubles: F('sums-for-a-kwh', 'doubles'), answers: FITS, less: Math.round(one.energy / many.energy), words: Math.round(many.all / one.all), before: watts(one), after: watts(many), ran: F('halls-that-stood-still', 'ran'), sixth: F('halls-that-stood-still', 'more'), cable: twice(F('cities-and-cables', 'cable')), used: twice(F('cities-and-cables', 'used')), year: F('halls-of-the-world', 'grew') };
    }
  },
  trust: {
    from: ['how-long-to-test-a-flight', 'five-empty-places', 'proved-not-tried', 'cores-that-err', 'code-with-a-helper', 'knows-its-own', 'copying-a-cell'].map(fact),
    fill: () => {
      const flight = k => F('how-long-to-test-a-flight', k), cell = k => F('copying-a-cell', k), bits = 32;
      return { bits, years: near(runEngine(exhaust, { bits }).values.seconds / 3.15576e7, 10), places: F('five-empty-places', 'places'), once: F('five-empty-places', 'once'), cost: F('cost'), through: F('proved-not-tried', 'through'), people: F('code-with-a-helper', 'people'), knows: F('knows-its-own', 'knows'),
        hours: flight('hours'), one: big(flight('one')), copies: big(flight('copies')), many: flight('many'), first: big(cell('first')), last: big(cell('first') * cell('read') * cell('mended')) };
    }
  }
};
