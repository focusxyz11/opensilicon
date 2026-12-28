/* On a small page, and on the plate of any page, what is stood before on the way down at true size stands as large as its room allows too, with nothing
   cut off: the piece of wiring, and the switch with half of its neighbours. It is joined as a place that stands by itself (places/own.js) and draws nothing.
   air: what its names take over it and under it; at the foot of a question it is as small as a stamp and has none. from, to: over which part of the way, before it and after it, its camera takes over from the way's and
   hands back */

import { PLACES } from '../../lab/atlas.js';
import { PIECE, STOPS, LAYERS, halfOf, spanAt } from '../chip/size.js';
import { poseAt } from '../chip/index.js';
import { apartAt, topOf } from './index.js';
import { fit } from '../free/view.js';
import { smooth } from '../stack/parts.js';
import { view as viewSwitch } from '../switch/index.js';

const SWITCH = PLACES.find(p => p.id === 'switch').zoom;

const apart = apartAt(spanAt(STOPS.wiring)), square = (r, y) => [-r, r].flatMap(x => [-r, r].map(z => [x, y, z])), high = topOf({ layer: PIECE.top }, apart);
export const STANDS = [
  { at: STOPS.wiring, from: 0.07, to: 0.12, air: [22, 48], center: [0, high / 2, 0], points: [...square(PIECE.half, high), ...square(halfOf(1), LAYERS[1].y)], ...poseAt(STOPS.wiring) },
  { at: SWITCH, from: 0.1, to: 0.09, air: [0, 0], center: [0, 36, 0], points: [-66, 66].flatMap(x => [0, 78].flatMap(y => [-30, 20].map(z => [x, y, z]))), ...viewSwitch.frames.real }
];
export function createStand(stage) {
  return {
    group: new stage.THREE.Group(), beside: 17,
    update({ zoom, small, away = 0, size, unit, room, wider = 1 }) {
      const s = (small || away > 0) && STANDS.find(s => zoom > s.at - s.from && zoom < s.at + s.to);
      if (!s) return null;
      const [x0, y0, x1, y1] = room, k = smooth(120, 250, y1 - y0), { span, ...eye } = fit(s.points, s.center, s.tilt, s.turn, [x0, y0 + s.air[0] * k, x1, y1 - s.air[1] * (0.85 + 0.15 * k) * smooth(90, 140, y1 - y0)], { size, unit });
      return { ...eye, span: span / wider, by: (small ? 1 : away) * (zoom < s.at ? smooth(s.at - s.from, s.at - 0.003, zoom) : smooth(s.at + s.to, s.at + 0.003, zoom)) };
    },
    holds: () => false, labels: () => [], bars: () => []
  };
}
