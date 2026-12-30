/* What it costs to leave a part of a chip open, and what that is good for. A circuit can be wired for good, or built out of small pieces whose joins can be set again and again: the same circuits were
   made both ways, and measured. And the work of one maker's chips for AI is known by its kinds, twice, three and a half years apart: of a chip cast for the first, as much is of use later as the two have in
   common, and what was left open goes to where the work is now. That the price and the use go evenly with how much is left open is ours. */

import { figure } from './data/facts.js';

const costs = k => figure('set-again-or-for-good', k).value, share = k => figure('what-the-chips-did', k).value;
export const KINDS = ['plain', 'line', 'looks', 'whole'].map(k => ({ then: share(`${k}Then`), now: share(k) }));
const all = k => KINDS.reduce((s, w) => s + w[k], 0);
export const WORK = [...KINDS, { then: 100 - all('then'), now: 100 - all('now') }];   // and the rest of then, which nobody names: in hundredths
export const SAME = WORK.reduce((s, w) => s + Math.min(w.then, w.now), 0);

export default {
  id: 'loosen',
  about: 'What a chip takes, and how much of the work it can still do when that has changed, by how much of it was left open',
  source: 'Kuon and Rose (2007) for the room and the power, Jouppi et al. (2021) for the work (facts.js); that both go evenly with the share is ours',
  inputs: { open: { unit: 'of it can be set again', range: [0, 1], default: 0.5 } },
  outputs: { room: { unit: 'times the room of circuits wired for good', kind: 'modeled' }, power: { unit: 'times their power', kind: 'modeled' }, fits: { unit: 'of the later work', kind: 'modeled' } },
  run: ({ open }) => ({ values: { room: 1 + open * (costs('room') - 1), power: 1 + open * (costs('power') - 1), fits: (SAME + open * (100 - SAME)) / 100 } })
};
