/* What it costs to fetch one number, counted in adds: the same 16 bits, added where they are, read from memory on the
   chip, or read from memory outside it. Counted against the add, so nothing here is a joule the visitor has to picture.
   Old repo: src/engines/budget.js, which spreads the same table over a whole machine. */

import { figure } from './data/facts.js';

const pJ = k => figure('energy-moving-data', k).value;

export default {
  id: 'fetch',
  about: 'The energy of fetching one 16-bit number, counted in 16-bit adds',
  source: 'Table 2 of Jouppi et al., ISCA 2021 (7 nm)',
  inputs: { numbers: { unit: 'numbers fetched', range: [1, 1000], default: 1 } },
  outputs: { onChip: { unit: 'adds', kind: 'measured' }, outside: { unit: 'adds', kind: 'measured' } },
  run({ numbers }) {
    const onChip = numbers * pJ('onChip') / pJ('add'), outside = numbers * pJ('outside') / pJ('add');
    return { values: { onChip, outside }, verdict: `Fetching costs ${Math.round(onChip)} adds from memory on the chip, ${Math.round(outside)} from outside it.`, tradeoffs: ['Memory on the chip is close, and small.'] };
  }
};
