/* Today's machine: a big chip that adds, and memory beside it. It is the one that all others are measured against. What its layers say stands
   with the places themselves (lab/atlas.js); what a hand can change in it, and what that costs: engines/today.js. */
import { CHANGES, todayAt } from '../engines/today.js';

const as = stops => ({ is: 'same', known: 'built', ...(stops && { stops }) });
export default {
  id: 'today',
  layers: { mind: as(), machine: as(['talk']), package: as(['road', 'full', 'lost']), chip: as(['sums', 'rest', 'slows']), blocks: as(), gate: as(), switch: as(['dim', 'dies']), atom: as() },
  hand: CHANGES,
  law: hand => todayAt(hand)
};
