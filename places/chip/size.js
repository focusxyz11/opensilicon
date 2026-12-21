/* The chip around the switch, at true size, in nanometres: the die, the bumps that join it to its package, its
   blocks (blocks.js), and the wiring between them and the switches. Little of this is published for IBM's 2 nm test chip, so each size says
   where it comes from: a sourced fact, a rule of a sourced fact, or drawn to fit. The frame says on screen that the
   wiring is another chip's. Pure: tested in node. */

import { figure } from '../../engines/data/facts.js';
import { SIZE } from '../switch/size.js';
import { PLACES } from '../../lab/atlas.js';

const W = 'intel-4-wiring';

export const DIE = {
  side: 12e6,       // drawn: IBM says only "a chip the size of a fingernail"
  thick: 775e3      // the standard thickness of a 300 mm wafer, which this chip was made on (SEMI M1)
};
export const BUMP = { pitch: 150e3, across: 80e3, tall: 55e3 };   // drawn: typical of the bumps that join a die to its package
export const COAT = 8e3;                                          // drawn: the die's top coat, under the bumps

/* The wiring, from the lowest layer up. `along`: the way its wires run, x across the gates or z along them; layers
   alternate. Intel 4's five lowest pitches are published; M1 and M3 are tied to the gate pitch, so here they take
   this chip's gate pitch. The thirteen layers above are drawn, each pitch at least the one below, up to the two
   thick layers at the top. A wire is half its pitch wide and nine tenths of it tall, with four tenths of a pitch to
   the layer above: drawn. */
const published = [figure(W, 'm0Pitch').value, SIZE.gatePitch, figure(W, 'm2Pitch').value, SIZE.gatePitch, figure(W, 'm4Pitch').value];
const drawn = [60, 60, 84, 84, 100, 100, 130, 130, 160, 160, 280, 1080, 4000];
export const LAYERS = (() => {
  const out = [];
  let y = SIZE.rise + SIZE.contact;
  [...published, ...drawn].forEach((pitch, i) => {
    out.push({ name: `M${i}`, pitch, wide: pitch / 2, tall: pitch * 0.9, y, along: i % 2 === 0 ? 'x' : 'z', sourced: i < published.length });
    y += pitch * 1.3;
  });
  return out;
})();
export const STACK_TOP = LAYERS.at(-1).y + LAYERS.at(-1).tall;   // the top of the wiring, above the silicon

/* The chips around it: the 240 the copies engine follows, laid out on the set as they come off a wafer. The spacing
   is drawn. The one gone into is brought to the origin. */
export const TRAY = { across: 20, deep: 12, pitch: 17e6 };
export const trayAt = i => [(i % TRAY.across - 10) * TRAY.pitch, (Math.floor(i / TRAY.across) - 6) * TRAY.pitch];

/* The one piece of wiring that is looked at from the side: layers M15 down to M1, each cut out a little wider than
   the one over it, so every layer shows its edge. Drawn: the cut, not the layers. */
export const PIECE = { top: 15, half: 2600, step: 130 };
export const halfOf = i => PIECE.half + (PIECE.top - i) * PIECE.step;

/* The way down, as the width of the view. Each thing over the switches is lifted off while the view narrows from
   `from` to `to`, the uppermost first: the top coat and its bumps, the two thick layers of wiring, then the layers of
   the piece one after another, then the front of the lowest layer; its back is left on. Between them there is time
   to look: the blocks under the coat, and the piece standing on its own. */
export const VIEW = { tray: 2.3e8, chip: 2.4e7, blocks: 6.4e6, wiring: 8.6e3, gate: 430, switch: 300 };
export const LIFTS = (() => {
  const out = [{ what: 'coat', from: 1.9e7, to: 9e6 }, { what: 'M17', layer: 17, from: 1.15e5, to: 3.4e4 }, { what: 'M16', layer: 16, from: 3.2e4, to: 1.15e4 }];
  const from = 7000, to = 1250, n = PIECE.top;
  for (let k = 0; k < n; k++) out.push({ what: `M${n - k}`, layer: n - k, from: from * (to / from) ** (k / n), to: from * (to / from) ** ((k + 1) / n) });
  out.push({ what: 'M0', layer: 0, from: to, to: 700 });
  return out;
})();

/* The zoom dial runs 0, all the chips, to 1, the switch. It is paced by what there is to see, not by size: the atlas
   says where on the dial each place stands, and the marks below which width of view is met there. From the gate to the switch the app blends the two places' frames. */
const zoomOf = id => PLACES.find(p => p.id === id).zoom;
export const STOPS = { tray: zoomOf('chips'), chip: zoomOf('chip'), blocks: zoomOf('blocks'), wiring: zoomOf('wiring'), gate: zoomOf('gate') };
export const PACE = { gate: STOPS.gate };
const MARKS = (() => {
  const at = [[0, VIEW.tray], [STOPS.chip, VIEW.chip], [0.19, 9e6], [STOPS.blocks, VIEW.blocks], [0.36, 1.5e5], [0.43, 3.6e4], [0.51, 1.15e4], [STOPS.wiring, VIEW.wiring], [0.63, 7000], [0.77, 1250], [0.82, 640], [STOPS.gate, VIEW.gate]];
  return { z: at.map(a => a[0]), y: at.map(a => Math.log(a[1])) };
})();
/* a curve through the marks that never turns back (Fritsch and Carlson's slopes) */
const SLOPES = (() => {
  const { z, y } = MARKS, n = z.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (z[i + 1] - z[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return m;
})();
/* the width of the view, in nm, at a place on the zoom dial, down to the gate */
export function spanAt(zoom) {
  const { z, y } = MARKS, v = Math.max(0, Math.min(PACE.gate, zoom));
  let i = 0;
  while (i < z.length - 2 && v > z[i + 1]) i++;
  const h = z[i + 1] - z[i], t = (v - z[i]) / h, t2 = t * t, t3 = t2 * t;
  return Math.exp((2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * SLOPES[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * SLOPES[i + 1]);
}
