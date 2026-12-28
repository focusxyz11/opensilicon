/* What a word costs in money: the machine, paid off over the years it is used, and the power it takes, shared by all the words
   it writes. Always busy, at that: every hour it stands idle makes the words of the others dearer. Left out: people, the house,
   what the money itself costs, and what somebody wants to earn; renting such a machine costs several times this.

   Most of it is the machine, not its power. So what saves energy can cost money: at a low voltage a word takes fewer joules, and
   it is dearer, for a machine that has to be paid off writes fewer of them.

   Nobody sells the next two machines. Memory that adds is priced as a study of such a machine took it, ten times ordinary
   memory, on top of all of today's; adders beneath their memory as today's machine. Both are guesses. Where numbers flow, a machine
   is hundreds of chips, each at what a shop asked for one on its card, with nothing around it: a guess too, for whoever buys hundreds
   pays less. */

import { figure } from './data/facts.js';
import { PACKAGES, REST } from './cooling.js';
import { MACHINES } from '../machines/index.js';

const F = (id, k) => figure(id, k).value, HOURS = 365.25 * 24;
const PRICE = F('box-price', 'box') / PACKAGES, YEARS = F('years-of-use', 'years'), POWER = F('price-of-power', 'kwh') * F('power-for-power', 'each');   // $ for a package and its share of the box; $ for a kWh, with what the house takes to bring and cool it
/* $ for a package of a machine, and W around it: as today's, but for what its file says (costs) */
const priceOf = ({ costs: c = {} }) => c.alone ?? PRICE + (c.more ?? 0), around = m => m.costs?.beside ?? REST / PACKAGES;

export default {
  id: 'cost',
  about: 'What a word costs in money: a machine paid off over its years, and its power',
  source: 'The price of a machine with eight H100, how long such machines are used, and the price of power in the USA (facts.js); the sum is ours',
  inputs: { months: { unit: 'months it is used', range: [1, 12 * YEARS], default: 12 * YEARS }, all: { unit: 'words a second from one package', range: [0.1, 1e5], default: 32 }, each: { unit: 'W for that package', range: [0, 10000], default: 400 }, machine: { unit: 'which machine, counted as in machines/index.js', range: [0, MACHINES.length - 1], default: 0 } },
  outputs: { million: { unit: '$ for a million words', kind: 'modeled' }, hour: { unit: '$ for an hour of one package', kind: 'modeled' }, power: { unit: '% of it for power', kind: 'modeled' } },
  run({ all, each, machine, months }) {
    const m = MACHINES[machine], power = (each + around(m)) / 1000 * POWER, hour = priceOf(m) / (months / 12 * HOURS) + power, million = hour / (all * 3600) * 1e6;
    return { values: { million, hour, power: power / hour * 100 }, verdict: `A million words cost $${million.toFixed(2)}.`, tradeoffs: ['More answers at once make each word cheaper, and need more memory.', 'A lower voltage saves power, and the machine has to be paid off by fewer words.'] };
  }
};
