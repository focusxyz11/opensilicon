/* How fast a chip's switches can go at a voltage. At a lower voltage a gate pulls more weakly, so everything takes longer,
   and close to the voltage a switch turns on at, very much longer. The two ends are measured, on a chip NVIDIA made to
   try things out at 5 nm, the family today's machine belongs to. Between them the curve has the shape of a whole
   processor of Intel's, older, that was measured at ten voltages. That it has that shape is a guess. */

import { figure } from './data/facts.js';

const F = k => figure('voltage-and-clock', k).value, INTEL = [[0.38, 10], [0.4, 15], [0.45, 34], [0.5, 66], [0.55, 110], [0.6, 142], [0.7, 277], [0.8, 408], [0.9, 516], [1.1, 741]];   // V, MHz: facts.js, one-chip-ten-voltages
export const V_TOP = F('top'), V_LOW = 0.47;   // V: where today's machine begins, and as low as the lab goes
const LEAST = F('slowest') / F('fastest');
/* the voltage where Intel's chip does the same share of its best as NVIDIA's does at its lowest; from there on up the one lies on the other */
const at = (list, x, a = 0, b = 1) => { const i = Math.max(1, list.findIndex(p => p[a] >= x)), p = list[i - 1], q = list[i] ?? list.at(-1); return p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); };
const FROM = at(INTEL, LEAST * INTEL.at(-1)[1], 1, 0), TO = INTEL.at(-1)[0];

export default {
  id: 'clock',
  about: 'How fast a chip can go at a voltage, against its fastest',
  source: "NVIDIA's 5 nm test chip (0.46 to 1.05 V), with the shape of Intel's processor measured at ten voltages (facts.js)",
  inputs: { supply: { unit: 'V', range: [V_LOW, V_TOP], default: V_TOP } },
  outputs: { pace: { unit: 'of its fastest', kind: 'modeled' } },
  run({ supply }) {
    const pace = supply >= V_TOP ? 1 : at(INTEL, FROM + (supply - F('low')) * (TO - FROM) / (V_TOP - F('low'))) / INTEL.at(-1)[1];
    return { values: { pace }, verdict: `At ${supply.toFixed(2)} V it goes at ${(pace * 100).toFixed(0)}% of its fastest.`, tradeoffs: ['A lower voltage saves energy at every switch, and every switch takes longer.'] };
  }
};
