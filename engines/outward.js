/* From one machine outward: how many of them one large power plant can run, with the halls they stand in, how much they write
   together, and how many such plants would have to run without a pause for all the halls of the world.

   A hall takes more than its machines: it cools them, and turns the current into what they can use. How much more is the average
   of a survey, so a good new hall runs more machines than this. The halls of the world do everything that is done in halls, not
   only what a mind asks for. What they take in a year to come is a projection, by those who made it. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value, HOURS = 365 * 24;
const PLANT = F('reactor-gives', 'power') * 1e6, HALL = F('power-for-power', 'each');   // kW; W for a W
const plantsFor = tera => tera * 1e9 / HOURS / PLANT;   // from TWh a year

export default {
  id: 'outward',
  about: 'How many machines one power plant can run, and how many such plants all the halls of the world need',
  source: 'What a reactor gives, what a hall takes beside its machines, and what all halls took (facts.js); the sum is ours',
  inputs: { draws: { unit: 'kW for one machine', range: [0.1, 1000], default: F('nvidia-dgx-h100', 'power') }, writes: { unit: 'words a second from it', range: [0, 1e7], default: 0 } },
  outputs: {
    runs: { unit: 'machines on one plant', kind: 'modeled' }, together: { unit: 'words a second from all of them', kind: 'modeled' }, more: { unit: '% that the hall takes beside its machines', kind: 'measured' },
    plants: { unit: 'plants for all halls of the world', kind: 'modeled' }, later: { unit: 'plants for them in the year projected', kind: 'modeled' }
  },
  run({ draws, writes }) {
    const runs = PLANT / (draws * HALL), plants = plantsFor(F('halls-of-the-world', 'took'));
    return { values: { runs, together: runs * writes, more: (HALL - 1) * 100, plants, later: plantsFor(F('halls-of-the-world', 'will')) }, verdict: `One plant runs ${Math.round(runs)} of them.`, tradeoffs: ['Machines that draw less make room for more of them, not for less power.'] };
  }
};
