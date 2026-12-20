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

/* The way down, as the width of the view. Each thing above the switches is lifted off while the view narrows from
   `from` to `to`: the top coat and its bumps first, then the wiring from the top layer down, each when some
   forty-five of its wires cross the picture, or a fifth closer than the last where the layers are too alike for
   that. The front of the lowest layer goes last; its back is left on. */
export const VIEW = { chip: 2.4e7, gate: 430, switch: 300 };
const ACROSS = 45, CLOSER = 1.2;
export const LIFTS = (() => {
  const out = [{ what: 'coat', from: 8e5, to: ACROSS * LAYERS.at(-1).pitch }];
  let at = out[0].to;
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const next = i > 0 ? Math.min(ACROSS * LAYERS[i - 1].pitch, at / CLOSER) : at / CLOSER;
    out.push({ what: LAYERS[i].name, layer: i, from: at, to: next });
    at = next;
  }
  return out;
})();

/* The zoom dial runs 0, the whole chip, to 1, the switch. It is paced by what there is to see, not by size: every
   lift gets the same share of the dial down to the gate, so a layer is on screen as long as any other whether the view narrows
   fourfold under it or by a fifth. Between the marks the width eases, with no change of pace to feel. */
export const PACE = { lifts: 0.15, down: 0.8, gate: 0.86 };   // where on the dial the lifting starts, where it is done, and where the gate is; from the gate to the switch (1) the app blends the two places' own frames
const MARKS = (() => {
  const z = [0], w = [VIEW.chip], share = (PACE.down - PACE.lifts) / LIFTS.length;
  LIFTS.forEach((l, i) => { z.push(PACE.lifts + i * share); w.push(l.from); });
  z.push(PACE.down, PACE.gate);
  w.push(LIFTS.at(-1).to, VIEW.gate);
  return { z, y: w.map(Math.log) };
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
