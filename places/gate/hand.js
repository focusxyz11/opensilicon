/* What the Gate and the Switch ask of the page once they are cut: their camera, so that the whole of what is meant stands in the room the
   words leave it, on a wide page, a low one and a phone alike. And whose the hand is: at Idea both answer to the hand alone, nothing
   moves until it is touched, and it stays as it was left. This is joined as a place that stands by itself (places/own.js) and draws
   nothing: the two draw themselves, and what is pointed at, lies there and happens is theirs to say (they leave it in POSE). */

import { PLACES } from '../../lab/atlas.js';
import { runEngine } from '../../engines/contract.js';
import { asOld } from '../../engines/copies.js';
import sky130 from '../../engines/sky130.js';
import { pushAt } from '../switch/electrons.js';
import { POSE } from '../fold/state.js';
import { turned } from '../fold/index.js';
import { fit } from '../free/view.js';
import { mix, smooth } from '../stack/parts.js';
import { HOLDS, view } from './index.js';
import { view as viewSwitch } from '../switch/index.js';
import { PIECE, STOPS, LAYERS, halfOf, spanAt } from '../chip/size.js';
import { poseAt } from '../chip/index.js';
import { apartAt, topOf } from '../wires/index.js';

const AT = ['gate', 'switch'].map(id => ({ id, zoom: PLACES.find(p => p.id === id).zoom })), threshold = runEngine(sky130).values.threshold;

/* what has to be in view at Cutaway, at Larger than life and at Idea, how it is looked at, and at Idea how on a phone, where the page is high.
   The lower the room, the lower and the straighter the eye (`low`: tilt, turn), so that the depth takes less of the height and all of it gets larger.
   Of the switch: with half of its neighbours and its contacts, and beside the page, where the room is higher than wide, without them (`tall`); both its ends, which are larger there; and the paper with the gate on it */
const seen = (f, center, points, small = f.tilt, low = [f.tilt, f.turn]) => ({ center, points, tilt: f.tilt, turn: f.turn, small, low }), wall = (x, y0, y1) => [-x, x].flatMap(v => [[v, y0, 0], [v, y1, 0]]);
const LOOKS = [
  [...[HOLDS.cell, HOLDS.bent].map(h => seen(view.frames.cutaway, h.center, h.points, undefined, [0.72, 0])), seen(view.frames.idea, HOLDS.idea.center, HOLDS.idea.points, 0.5, [0.22, 0.06])],
  [{ ...seen(viewSwitch.frames.cutaway, [0, 40, 0], wall(72, 0, 70)), tall: 0.66 }, seen(viewSwitch.frames.larger, [0, 40, 0], wall(48, 4, 70)), seen(viewSwitch.frames.idea, [0, 42, -10], [[-80, 4, 0], [80, 4, 0], [-80, 34, -20], [80, 24, -20], [0, 84, -14]], 0.36, [0.16, 0.1])]
];

/* On a small page, and on the plate of any page, what is stood before on the way down at true size stands as large as its room allows too, with nothing
   cut off: the piece of wiring, and the switch with half of its neighbours. air: what its names take over it and under it. from, to: over which part of the way, before it and after it, its camera takes over from the way's and hands back */
const apart = apartAt(spanAt(STOPS.wiring)), square = (r, y) => [-r, r].flatMap(x => [-r, r].map(z => [x, y, z])), high = topOf({ layer: PIECE.top }, apart);
export const STANDS = [
  { at: STOPS.wiring, from: 0.07, to: 0.12, air: [22, 48], center: [0, high / 2, 0], points: [...square(PIECE.half, high), ...square(halfOf(1), LAYERS[1].y)], ...poseAt(STOPS.wiring) },
  { at: AT[1].zoom, from: 0.1, to: 0.09, air: [0, 0], center: [0, 36, 0], points: [-66, 66].flatMap(x => [0, 78].flatMap(y => [-30, 20].map(z => [x, y, z]))), ...viewSwitch.frames.real }
];
export function createStand(stage) {
  return {
    group: new stage.THREE.Group(), beside: 17,
    update({ zoom, small, away = 0, size, unit, room, wider = 1 }) {
      const s = (small || away > 0) && STANDS.find(s => zoom > s.at - s.from && zoom < s.at + s.to);
      if (!s) return null;
      const [x0, y0, x1, y1] = room, k = smooth(120, 250, y1 - y0), { span, ...eye } = fit(s.points, s.center, s.tilt, s.turn, [x0, y0 + s.air[0] * k, x1, y1 - s.air[1] * (0.85 + 0.15 * k)], { size, unit });
      return { ...eye, span: span / wider, by: (small ? 1 : away) * (zoom < s.at ? smooth(s.at - s.from, s.at - 0.003, zoom) : smooth(s.at + s.to, s.at + 0.003, zoom)) };
    },
    holds: () => false, labels: () => [], bars: () => []
  };
}

export function createHand(stage) {
  const group = new stage.THREE.Group();
  let at = 'gate';   // which of the two is looked at
  return {
    group, beside: 84,
    /* whoever comes in from the stack finds the gate and the switch whole */
    update({ zoom, level, into, set, size = [1440, 900], unit = 800, room = [0, 0, ...size], small = false, wider = 1 }) { if (POSE.switch) POSE.switch.push = pushAt(asOld(set.supply), threshold) || 0; if (into < 0.1) { POSE.gate?.whole(); POSE.switch?.whole(); }
      const n = AT.findIndex(a => Math.abs(zoom - a.zoom) < 0.004), by = n < 0 ? 0 : smooth(0.1, 0.95, level) * (level > 2.5 ? 1 - turned(into) : 1);   // onto the plate its own view takes over
      if (by <= 0) return null;
      /* on a wide page the foot of a switch may stand a little behind the line under it, from Larger than life on: nothing happens there */
      const t = level < 2 ? smooth(1, 2, level) : smooth(0, 0.8, level - 2), air = (small ? [2, 4, -2, -6] : [20, 2, -20, n ? mix(-16, 14, smooth(1, 2, level)) : -2]).map(v => v * Math.min(1, (room[3] - room[1]) / 200)), box = room.map((v, k) => v + air[k]);   // less of it where the picture is a small one, beside the page or under a question
      const flat = smooth(0.4, 0.27, (box[3] - box[1]) / (box[2] - box[0])), tall = small ? 0 : smooth(1, 1.35, (box[3] - box[1]) / (box[2] - box[0])), see = k => { const l = LOOKS[n][k], near = mix(1, l.tall ?? 1, tall); return fit(near < 1 ? l.points.map(([x, y, z]) => [x * near, y, z]) : l.points, l.center, small ? l.small : mix(l.tilt, l.low[0], flat), mix(l.turn, l.low[1], flat), box, { size, unit }); }, a = see(level < 2 ? 0 : 1), c = see(level < 2 ? 1 : 2), to = (k, j) => mix(k, j, t), both = (p, q) => p.map((v, k) => to(v, q[k]));
      return { by, span: Math.exp(to(Math.log(a.span), Math.log(c.span))) / wider, center: both(a.center, c.center), tilt: to(a.tilt, c.tilt), turn: to(a.turn, c.turn), aside: both(a.aside, c.aside) };
    },
    holds(zoom, level) { const here = level > 2.5 && AT.find(a => Math.abs(zoom - a.zoom) < 0.004); if (here) at = here.id; return !!here; },
    pick: (o, d, v) => POSE[at].pick(o, d, v),
    spots: () => POSE[at].spots(),
    telling: () => POSE[at].telling(),
    labels: () => [], bars: () => []
  };
}
