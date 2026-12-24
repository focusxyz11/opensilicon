/* Guests in silicon. An atom with five electrons to join with, one more than the crystal asks for, lets that one go; an
   atom with three leaves a place empty, a hole, that any neighbour's electron can fall into and so hand on. Heat makes both at once,
   an electron and the hole it leaves, everywhere. How many of each are free is settled by one condition: all charges
   together are none. That is solved here, for the electrons and holes of one sheet of the switch.

   Cold, a guest keeps its electron; at room temperature nearly all are free; very hot, heat's own drown them. The more
   guests there are, the looser each holds its own. */

import { figure } from './data/facts.js';
import { SILICON, ZERO, kT, gapAt, COLD, HOT, ROOM } from './gap.js';

const own = k => figure('silicon-gap', k).value, sheet = k => figure('ibm-2nm-nanosheet', k).value;
const held = (k, n) => { const f = x => figure('guests-let-go', `${k}${x}`).value, many = n / SHEET * 1e21; return { bound: f('') / (1 + (many / f('Many')) ** f('Falls')), can: n / (1 + (many / f('Near')) ** f('Gone')) }; };   // how strongly a guest holds, in eV, and how many of n can hold at all
export const SHEET = sheet('sheetThick') * sheet('gateLength') * sheet('sheetWidth');   // nm³: the piece under the gate that carries the current
export const MOST = 100;   // more than the picture has atoms

export default {
  id: 'guests',
  about: 'How many electrons and holes are free in one sheet of a switch, by its guests and by how hot it is',
  source: 'the balance of charges in silicon (Fermi and Boltzmann), with silicon\'s figures (facts: silicon-gap, guests-let-go)',
  inputs: { five: { unit: 'guests with five', range: [0, MOST], default: 1 }, three: { unit: 'guests with three', range: [0, MOST], default: 0 }, celsius: { unit: '°C', range: [COLD, HOT], default: ROOM } },
  outputs: {
    electrons: { unit: 'free in the sheet', kind: 'modeled' }, holes: { unit: 'free in the sheet', kind: 'modeled' },
    kept: { unit: 'electrons still with their guest', kind: 'modeled' }, open: { unit: 'holes still with their guest', kind: 'modeled' }
  },
  run({ five, three, celsius }) {
    const t = kT(celsius), gap = gapAt(celsius), warm = ((celsius + ZERO) / 300) ** 1.5 * SHEET * 1e-21, up = own('upper') * warm, down = own('lower') * warm, d = held('five', five), a = held('three', three);
    /* e: where the crowd ends, in eV over the lower floor */
    const at = e => {
      const electrons = up * Math.exp((e - gap) / t), holes = down * Math.exp(-e / t);
      return { electrons, holes, kept: d.can * (1 - 1 / (1 + 2 * Math.exp((e - gap + d.bound) / t))), open: a.can * (1 - 1 / (1 + 4 * Math.exp((a.bound - e) / t))) };
    };
    let low = -0.4, high = SILICON + 0.6;
    for (let k = 0; k < 60; k++) { const e = (low + high) / 2, v = at(e); if (v.electrons + v.kept - five > v.holes + v.open - three) high = e; else low = e; }
    return { values: at((low + high) / 2) };
  }
};
