/* What a wire takes to fill, counted in switches. Each time a signal changes, the charge along its whole wire comes
   or goes, as it does on the gate of every switch it drives; so a length of wire equals a number of gates, whatever
   the voltage. Counted for gates one micrometre wide. */

import { figure } from './data/facts.js';

const fF = k => figure('wire-charge', k).value;

export default {
  id: 'wire',
  about: 'How many switches, each a micrometre wide, take as much charge as a length of ordinary wire',
  source: 'typical figures of a VLSI course (engines/data/facts.js, wire-charge)',
  inputs: { length: { unit: 'µm of wire', range: [1, 2e4], default: 1000 } },
  outputs: { gates: { unit: 'gates', kind: 'modeled' } },
  run({ length }) { const gates = (length * fF('wire')) / fF('gate'); return { values: { gates }, verdict: `It takes the charge of about ${Math.round(gates)} gates.`, tradeoffs: ['A wire that is not there costs nothing.'] }; }
};
