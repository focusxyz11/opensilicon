/* The chip around the switch, at true size, in nanometres: the die, the bumps that join it to its package, and the
   wiring between them and the switches. Little of this is published for IBM's 2 nm test chip, so each size says
   where it comes from: a sourced fact, a rule of a sourced fact, or drawn to fit. The frame says on screen that the
   wiring is another chip's. Pure: tested in node. */

import { figure } from '../../engines/data/facts.js';
import { SIZE } from '../switch/size.js';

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

/* The zoom, as the width of the view. Each thing above the switches is lifted off while the view narrows from
   `from` to `to`: the top coat and its bumps first, then the wiring from the top layer down, each when some eighty
   of its wires cross the picture. The front of the lowest layer goes last; its back is left on. */
export const VIEW = { chip: 2.4e7, switch: 300 };
export const LIFTS = (() => {
  const out = [{ what: 'coat', from: 8e5, to: 80 * LAYERS.at(-1).pitch }];
  let at = out[0].to;
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const next = i > 0 ? Math.min(80 * LAYERS[i - 1].pitch, at / 1.25) : at / 1.25;
    out.push({ what: LAYERS[i].name, layer: i, from: at, to: next });
    at = next;
  }
  return out;
})();
