/* The heat along the foot of both pictures of the Atom: a groove that is filled by hand, from very cold to glowing. A small
   mark in it stands where a room is, and there the hand feels a hold: pulled near, it comes to rest on it. A click in the
   groove brings the heat there, so a click on the mark makes everything as warm as it was at first. It answers in the
   space of its place (index.js), which says where it lies. */

import { createBuilder, createBalls, mix } from '../stack/parts.js';
import { COLD, HOT, ROOM } from '../../engines/gap.js';

const atHeat = u => Math.round(mix(COLD, HOT, Math.max(0, Math.min(1, u)))), heatAt = c => (c - COLD) / (HOT - COLD);
const HOLD = 9;   // pixels: how near the mark takes hold of it

export function createHeat(stage, kit, group) {
  const b = createBuilder(stage, kit, group, { groove: '#b7b3a8', bed: '#cbc7bc' }), bed = b.add('bed'), groove = b.add('groove'), mark = b.add('dark'), fill = b.add('moves'); b.done();
  const knob = createBalls(stage, group, 1, 'moves', 0.15), xOf = c => mix(-at.half, at.half, heatAt(c));
  let celsius = ROOM, shown = ROOM, moved = 9, at = null;   // moved: seconds since a hand moved it; at: { half, y, z, x, px, small }
  const across = ({ o, d }) => { const s = (at.y + 0.03 - o[1]) / d[1]; return o[0] + d[0] * s; };
  /* how far a ray goes by the groove, in nm */
  const off = ({ o, d }) => Math.abs((o[1] - at.y - 0.03) * d[2] - (o[2] - at.z) * d[1]) / Math.hypot(d[1], d[2]);
  return {
    now: () => celsius, at: () => at,
    begin(c = ROOM) { celsius = shown = c; },
    /* where: { half, y, z, px, small }: how long and where it lies, and how many pixels a nm is; board: [x0, x1, y0, y1, z0, z1]
       under it; g: 0 to 1, how far it is there. Under the hand it goes with the hand, by itself it glides */
    update(where, board, g, dt, still) {
      moved += dt;
      shown += (celsius - shown) * (still ? 1 : 1 - Math.exp(-dt / (moved < 0.15 ? 0.03 : 0.16)));
      at = where; at.x = xOf(shown);
      const { half, y, z, x, small } = at, room = xOf(ROOM), on = g > 0;
      b.set(bed, on ? board : null);
      b.set(groove, on ? [-half - 0.02, half + 0.02, y, y + 0.006, z - 0.026, z + 0.026] : null);
      b.set(mark, on ? [room - 0.007, room + 0.007, y, y + 0.024, z - 0.056, z + 0.056] : null);
      b.set(fill, on && x > -half + 0.01 ? [-half - 0.01, x, y, y + 0.022, z - 0.022, z + 0.022] : null);
      b.send();
      knob.put(0, x, y + 0.05, z, (small ? 0.075 : 0.056) * g); knob.send();
    },
    /* whether a hand there takes hold of it: how far it is, or null */
    over(r) { const d = off(r); return d < (at.small ? 24 : 17) / at.px && Math.abs(across(r)) < at.half + 0.12 ? d : null; },
    box: () => [-at.half - 0.05, at.half + 0.05, at.y - 0.04, at.y + 0.11, at.z - 0.08, at.z + 0.08],
    /* what lies under the pointer: the knob, or a place in the groove, and there a click brings it */
    pick(r) {
      const x = across(r), to = near(atHeat((x + at.half) / (2 * at.half))), one = (c, w, h) => [xOf(c) - w, xOf(c) + w, at.y, at.y + h, at.z - w, at.z + w];
      return Math.abs(x - at.x) < Math.max(0.09, 16 / at.px) ? { boxes: [one(celsius, 0.07, 0.12)] } : { boxes: [one(to, 0.03, 0.03)], act: { do: () => { celsius = to; } } };
    },
    hold(r) {
      let by = across(r) - at.x, free = celsius !== ROOM, last = celsius, was = across(r);
      if (Math.abs(by) > 0.12) by = 0;
      return m => {
        if (celsius !== last) by = was - xOf(celsius);   // something else has moved it since: it goes on from there
        was = across(m); moved = 0;
        const c = atHeat((was - by + at.half) / (2 * at.half));
        free ||= near(c) !== ROOM;   // whoever takes it off the mark is not held back
        celsius = last = free ? near(c) : c;
      };
    },
    /* what its story offers: warmer by steps, and from the top back to the room */
    step() { celsius = celsius >= HOT ? ROOM : celsius < ROOM ? Math.min(ROOM, celsius + 100) : Math.min(HOT, celsius + 100); }
  };
  function near(c) { return Math.abs(c - ROOM) < HOLD / at.px / (2 * at.half) * (HOT - COLD) ? ROOM : c; }
}
