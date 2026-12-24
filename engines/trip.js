/* What it takes to send one number of 16 bits over a chip: how long, and how much energy. A wire on a chip is a thing to
   fill, so both grow with its length, and hardly with what the number is needed for. Time is counted in ticks of the
   chip's clock, and as the number is taken over at every tick, it comes on by one stretch a tick, and a tick that is begun
   counts. Energy is counted in adds, each at the highest voltage: the same adds as in engines/fetch.js, which counts what it
   takes to read a number out of a memory; here is only the way.

   At a lower voltage the energy falls with its square, for the way and for the add alike. The clock slows down, and we take
   the wire to slow down as much, because it is switches that push the number on: so a trip takes as many ticks as before,
   and every tick is longer (engines/clock.js). That it is just as much is a guess. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import clock, { V_TOP, V_LOW } from './clock.js';

const D = k => figure('moving-on-chip', k).value, H = k => figure('shared-memory-measured', k).value;
export const BITS = 16;
export const TICK = 1e6 / H('clock');                     // ps, at the highest voltage
export const STRETCH = TICK / D('time');                  // mm a number gets on in a tick
export const LIGHT = 299792458;                          // m/s: the speed of light, by definition of the metre
const PER_MM = D('energy') / D('bits') * BITS / figure('energy-moving-data', 'add').value;   // adds

export default {
  id: 'trip',
  about: 'How long a 16-bit number takes over a chip and what that costs, against adding it',
  source: 'William Dally of NVIDIA, Communications of the ACM, 2022; an add from Google, 2021 (engines/data/facts.js, moving-on-chip and energy-moving-data)',
  inputs: { far: { unit: 'mm', range: [0, 80], default: 10 }, supply: { unit: 'V', range: [V_LOW, V_TOP], default: V_TOP } },
  outputs: {
    ticks: { unit: 'ticks of the clock', kind: 'modeled' }, ns: { unit: 'ns', kind: 'modeled' }, energy: { unit: 'adds at the highest voltage', kind: 'modeled' }, add: { unit: 'adds at the highest voltage', kind: 'modeled' }
  },
  run({ far, supply }) {
    const cheap = (supply / V_TOP) ** 2, ticks = Math.max(0, Math.ceil(far / STRETCH - 1e-9)), ns = ticks * TICK / runEngine(clock, { supply }).values.pace / 1000, energy = far * PER_MM * cheap;
    return { values: { ticks, ns, energy, add: cheap }, verdict: `${far.toFixed(1)} mm take ${ticks} ticks, and as much energy as ${(energy / cheap).toFixed(0)} adds.`, tradeoffs: ['What lies close together needs no trip, and then something else lies further away.'] };
  }
};
