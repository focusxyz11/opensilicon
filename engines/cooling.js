/* What the air has to carry out of the machine, and what happens where it does not reach. All the power a machine draws
   ends as heat. Air takes it along, so what goes in cool comes out warmer: by the heat, shared over all the air that passes.
   And a chip with nothing on it warms up by itself, as fast as its own silicon can hold the heat it makes.

   What the packages draw comes from the work they do (engines/wait.js). What everything else in the box draws is taken as
   what is left of the most the whole may draw: a guess, for nobody says it. A bare chip is taken alone; the parts it is
   soldered to would take some of the heat, and give it a little longer. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value;
export const PACKAGES = F('nvidia-dgx-h100', 'packages'), MOST = F('nvidia-h100', 'power'), REST = F('nvidia-dgx-h100', 'power') * 1000 - PACKAGES * MOST;   // W: the most a package draws, and all the rest of the box
const FLOW = F('dgx-h100-box', 'air'), HOLDS = F('air', 'density') * F('air', 'heat');   // m³ a second; J for a m³ and a degree
const SILICON = F('nvidia-h100', 'die') * 1e-6 * 775e-6 * F('silicon-heat', 'density') * F('silicon-heat', 'heat');   // J for a degree: the whole chip, as thick as a wafer
export const HOT = F('h100-too-hot', 'slows'), WARM = F('h100-in-air', 'hottest');   // °C: where it slows itself down, and as warm as one was measured at work

export default {
  id: 'cooling',
  about: 'How much warmer the air leaves the machine, and how soon a chip without its cooler is too hot',
  source: "NVIDIA's DGX H100: its power and its air (facts.js); the measures of air and of silicon; the law is that heat goes somewhere",
  inputs: { each: { unit: 'W for each package', range: [0, MOST], default: MOST } },
  outputs: {
    all: { unit: 'kW for the whole machine', kind: 'modeled' }, chips: { unit: '% of it drawn by the packages', kind: 'modeled' },
    warmer: { unit: '°C more, going out', kind: 'modeled' }, lasts: { unit: 's until a bare chip is too hot', kind: 'modeled' }
  },
  run({ each }) {
    const all = PACKAGES * each + REST, warmer = all / (FLOW * HOLDS), lasts = (HOT - WARM) * SILICON / Math.max(1, each);
    return { values: { all: all / 1000, chips: PACKAGES * each / all * 100, warmer, lasts }, verdict: `The air leaves ${warmer.toFixed(0)} °C warmer than it came.`, tradeoffs: ['More air carries more away, and more air takes larger fans, more power and more noise.'] };
  }
};
