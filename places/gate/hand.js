/* The Gate at Idea answers to the hand alone. Elsewhere its inputs go on and off by themselves (kit/app.js), so that one
   sees it work; here nothing moves until a beam is touched, and it stays as it was left. So this level is joined as a place
   that stands by itself (places/own.js), which draws nothing: the gate draws it, and what is pointed at, lies there and
   happens is the gate's own to say (places/gate/index.js leaves it in POSE). */

import { PLACES } from '../../lab/atlas.js';
import { POSE } from '../fold/state.js';

const AT = PLACES.find(p => p.id === 'gate').zoom;

export function createHand(stage) {
  const group = new stage.THREE.Group();
  return {
    group,
    /* whoever comes in from the stack finds the gate and the switch whole */
    update({ into }) { if (into < 0.1) { POSE.gate?.whole(); POSE.switch?.whole(); } return null; },
    holds: (zoom, level) => Math.abs(zoom - AT) < 0.004 && level > 2.5,
    pick: (o, d, v) => POSE.gate.pick(o, d, v),
    spots: () => POSE.gate.spots(),
    telling: () => POSE.gate.telling(),
    labels: () => [], bars: () => []
  };
}
