/* What a switch of another shape does to a whole memory that adds, for engines/wait.js: how much longer it takes to read and add
   what it holds, against the machine as it comes from its factory. `glass` is the skin under every gate, `reach` the way beneath; how
   quick such a switch is and how much a store loses is the law of engines/keep.js.
   Hurrying. A row takes its opening, its bites and its closing (engines/bank.js). Only the bites get quicker with the switches, for they
   are adding. To open and to close a row, long wires have to settle; we take that to last as long as before.
   Keeping. All of memory is read and written back over and over, and while it is, nothing is read for the work (facts: refresh-share).
   A store that loses twice as much has to be written back twice as often, so that as much is left each time as before. When that takes
   all the time there is, no word is written any more. Nor where the skin has given way.
   Ours: that all switches of the chip are of the one shape, and that a row opens and closes as before. Left out: the energy of the writing back. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import keep, { SKIN, WAY, SKINS, WAYS } from './keep.js';
import { OPEN, CLOSE, EACH, BITES } from './bank.js';

const f = k => figure('refresh-share', k).value / 100, SPENT = (f('least') + f('most')) / 2;   // of its time: the middle of what is said, as in engines/warm.js
const at = (skin, way) => runEngine(keep, { skin, way }), lost = v => 1 / v.half, WAS = at(SKIN, WAY).values, row = by => OPEN + BITES * EACH * by + CLOSE;

export default {
  id: 'hurry',
  about: 'How much longer a memory that adds takes for the same work when its switches have another skin and another way',
  source: "engines/keep.js for the switch; SK hynix's GDDR6-AiM as simulated by Seo and others for a row; facts: refresh-share",
  inputs: { glass: { unit: 'nm', range: SKINS, default: SKIN }, reach: { unit: 'nm', range: WAYS, default: WAY } },
  outputs: { takes: { unit: 'times as long as before', kind: 'modeled' }, back: { unit: '% of its time it writes back', kind: 'modeled' }, lasts: { unit: 'years until the skin gives way', kind: 'modeled' } },
  run({ glass, reach }) {
    const r = at(glass, reach), share = SPENT * lost(r.values) / lost(WAS), stands = r.passes, passes = stands && share < 1;
    const back = Math.min(0.999, share), takes = row(r.values.longer / WAS.longer) / row(1) * (1 - SPENT) / (1 - back);
    return {
      passes, values: { takes, back: 100 * back, lasts: r.values.lasts }, limit: stands ? (back > 0.5 ? 'forgets' : null) : 'gives',
      verdict: !stands ? 'Its skin gives way.' : passes ? `The same work takes ${takes.toFixed(2)} times as long, and ${(100 * back).toFixed(0)}% of its time it writes back.` : 'It forgets sooner than it can write back.',
      tradeoffs: ['Quicker switches forget sooner, and what is forgotten sooner has to be written back more often.']
    };
  }
};
