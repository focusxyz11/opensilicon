/* What one word takes, counted through the stack: the thread that joins its layers. To write a word a mind reads every
   number it has learned once and does two small sums with each; the plainest adder that adds two numbers is nine gates for
   each of their digits; a gate is four switches; and a switch is turned on by filling its gate with electrons.
   Counted, not measured: a real calculator is quicker and larger than the plainest one, and a multiplication takes more
   than an addition. */

import { figure } from './data/facts.js';

const BYTES = 2, NANDS = 9, SWITCHES = 4, CHARGE = 1.602176634e-19;   // a number in 16 bits; gates in one step of an adder; switches in one gate; C, one electron

export default {
  id: 'word',
  about: 'How many numbers, sums, gates, switches and electrons it takes to write one word',
  source: "What NVIDIA's H100 holds; an adder of NAND gates, nine for each digit; a gate's charge from the University of Texas (facts.js)",
  inputs: { supply: { unit: 'V', range: [0.5, 1.8], default: 0.7 } },
  outputs: {
    numbers: { unit: 'numbers read for a word', kind: 'modeled' }, sums: { unit: 'small sums for a word', kind: 'modeled' }, gates: { unit: 'gates to add two numbers', kind: 'modeled' },
    switches: { unit: 'switches in a gate', kind: 'modeled' }, electrons: { unit: 'electrons to turn a switch on', kind: 'modeled' }
  },
  run({ supply }) {
    const f = k => figure('ibm-2nm-nanosheet', k).value, numbers = (figure('nvidia-h100', 'holds').value * 1e9) / BYTES;
    const round = (f('sheets') * 2 * (f('sheetWidth') + f('sheetThick'))) / 1000;   // µm of gate, wrapped round every sheet
    return { values: { numbers, sums: numbers * 2, gates: NANDS * BYTES * 8, switches: SWITCHES, electrons: (figure('wire-charge', 'gate').value * 1e-15 * round * supply) / CHARGE } };
  }
};
