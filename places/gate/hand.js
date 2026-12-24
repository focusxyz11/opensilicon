/* The Gate and the Switch at Idea answer to the hand alone. Elsewhere they go on and off by themselves (kit/app.js), so that
   one sees them work; here nothing moves until it is touched, and it stays as it was left. So this level is joined as a place
   that stands by itself (places/own.js), which draws nothing: each of the two draws itself, and what is pointed at, lies there
   and happens is its own to say (it leaves that in POSE). */

import { PLACES } from '../../lab/atlas.js';
import { runEngine } from '../../engines/contract.js';
import { asOld } from '../../engines/copies.js';
import sky130 from '../../engines/sky130.js';
import { pushAt } from '../switch/electrons.js';
import { POSE } from '../fold/state.js';

const AT = ['gate', 'switch'].map(id => ({ id, zoom: PLACES.find(p => p.id === id).zoom })), threshold = runEngine(sky130).values.threshold;

export function createHand(stage) {
  const group = new stage.THREE.Group();
  let at = 'gate';   // which of the two is looked at
  return {
    group,
    /* whoever comes in from the stack finds the gate and the switch whole */
    update({ into, set }) { if (POSE.switch) POSE.switch.push = pushAt(asOld(set.supply), threshold) || 0; if (into < 0.1) { POSE.gate?.whole(); POSE.switch?.whole(); } return null; },
    holds(zoom, level) { const here = level > 2.5 && AT.find(a => Math.abs(zoom - a.zoom) < 0.004); if (here) at = here.id; return !!here; },
    pick: (o, d, v) => POSE[at].pick(o, d, v),
    spots: () => POSE[at].spots(),
    telling: () => POSE[at].telling(),
    labels: () => [], bars: () => []
  };
}
