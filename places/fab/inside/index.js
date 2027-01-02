/* A machine cut open, in the place where it stands on the floor of the factory (places/fab/line.js). Each kind that is built so
   has a file here: create(stage) => { group, update(dt, { hand, part, still }), parts(), looks }. It is drawn round its own
   middle, its open side toward the visitor, whichever way its front looks, and rises out of the shell as that sinks. */

import { createPrint } from './print.js';
import { createCarve } from './carve.js';
import { createCover } from './cover.js';
import { createFill } from './fill.js';
import { createPolish } from './polish.js';
import { LIGHT } from '../../../engines/tools/print.js';
import { VOLTS } from '../../../engines/tools/carve.js';
import { CURRENT } from '../../../engines/tools/fill.js';
import { WAIT } from '../../../engines/tools/cover.js';
import { PRESS } from '../../../engines/tools/polish.js';

const MADE = { print: createPrint, carve: createCarve, fill: createFill, polish: createPolish, cover: createCover }, smooth = t => t * t * (3 - 2 * t);
/* what a hand has set in each of them; it stays, whichever of its kind is opened */
export const HANDS = { print: { light: LIGHT.usual }, carve: { volts: VOLTS.usual }, fill: { current: CURRENT.usual }, polish: { press: PRESS.usual }, cover: { wait: WAIT.usual } };
HANDS.polish.after = HANDS.fill;   // it gets the wafer that Fill has filled, with its holes
HANDS.fill.after = HANDS.carve;   // it gets the wafer that Carve has dug, with its trenches
export const isCut = kind => kind in MADE;

export function createInside(stage, home) {
  const made = {}, of = kind => (made[kind] ??= (m => { home.add(m.group); m.group.visible = false; return m; })(MADE[kind](stage)));
  let shown = null, clock = null, at = { x: 0, z: 0 };
  return {
    hands: HANDS, looksOf: (kind, part) => of(kind).looks[part ?? 'all'] ?? of(kind).looks.all, clock: kind => (shown === kind ? clock : null),
    partsOf: (kind, x, z) => Object.entries(of(kind).parts()).map(([id, boxes]) => ({ id, boxes: boxes.map(b => [b[0] + x, b[1] + x, b[2], b[3], b[4] + z, b[5] + z]) })),
    /* the names of its parts and where they stand */
    names: kind => (shown === kind ? made[shown].names().map(([id, a, b, c, left]) => ({ id, at: [a + at.x, b, c + at.z], left, light: made[shown].onDark.includes(id) })) : []),
    /* open: 0 shut, 1 all of it stands there; k: how far it has grown, when it has just been put there */
    show(kind, { x, z, open, k = 1, dt, still, part }) { const m = of(kind); if (shown && shown !== kind) made[shown].group.visible = false; shown = kind; at = { x, z }; m.group.visible = open > 0.02; m.group.position.set(at.x, 0, at.z); m.group.scale.set(k, k * (0.5 + 0.5 * smooth(open)), k); clock = m.update(dt, { hand: HANDS[kind], part, still }); },
    hide() { if (!shown) return; made[shown].group.visible = false; shown = null; }
  };
}
