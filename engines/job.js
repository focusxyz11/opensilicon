/* Where the energy of a plain job goes. The job: fetch a number, add it, again and again. Of every hundred numbers
   some come from memory outside the chip and the rest from memory on it. Each add and each fetch costs what the table
   says (engines/data/facts.js, energy-moving-data), so the shares follow; nothing here is a joule to picture. */

import { figure } from './data/facts.js';

const pJ = k => figure('energy-moving-data', k).value;

export default {
  id: 'job',
  about: 'Of the energy of fetching numbers and adding them, the share spent adding, on memory on the chip, and on memory outside it',
  source: 'Table 2 of Jouppi et al., ISCA 2021 (7 nm); the job itself is ours',
  inputs: { far: { unit: 'of 100 numbers from outside', range: [0, 100], default: 1 } },
  outputs: { adds: { unit: '% of the energy', kind: 'modeled' }, near: { unit: '% of the energy', kind: 'modeled' }, away: { unit: '% of the energy', kind: 'modeled' } },
  run({ far }) {
    const add = 100 * pJ('add'), near = (100 - far) * pJ('onChip'), away = far * pJ('outside'), all = add + near + away;
    return { values: { adds: (add / all) * 100, near: (near / all) * 100, away: (away / all) * 100 }, verdict: `The adding is ${((add / all) * 100).toFixed(1)}% of it.`, tradeoffs: ['Keeping numbers near saves trips, and memory near is small.'] };
  }
};
