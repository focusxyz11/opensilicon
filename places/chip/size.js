/* The chip at true size, in micrometres. Its switches are the switch's (places/switch/size.js, from a sourced fact);
   the die itself is drawn: no single product is meant, and the lab's model die is a square centimetre (the old repo's
   src/engines/dark.js, DIE_MM2 = 100). */

import { SIZE as SWITCH } from '../switch/size.js';
import { figure, fact } from '../../engines/data/facts.js';

const NM = 0.001;   // micrometres in a nanometre

export const SIZE = {
  die: 10000,                         // drawn: a die a centimetre square, the lab's model die
  thick: 100,                         // drawn: a die thinned to a tenth of a millimetre
  gatePitch: SWITCH.gatePitch * NM,   // sourced, through the switch
  gateLine: (SWITCH.gateLength + 2 * SWITCH.innerSpacer) * NM,   // a gate and its spacers, seen from above
  gateHeight: SWITCH.stack * NM,
  strip: (SWITCH.sheetWidth + 4) * NM,   // an active strip: the sheets' width and the source and drain's overhang
  stripHeight: 50 * NM,               // drawn, as in the switch: the source and drain's top
  row: 100 * NM                       // drawn: a strip every 100 nm, two to a cell of about 200 nm
};

/* The wiring above the switches: layer upon layer of copper, each running across the one below, joined by vias, finer
   at the bottom and wider towards the top. The stack is Intel 4's (2022), the newest process whose whole stack is in
   public (engines/data/facts.json, "intel4-wiring"): how many layers, how many are thick, and the pitches of the five
   finest, with the same rules: M0 on the fins, M1 and M3 on the gate pitch (here the switch's 44 nm, by Intel's rule),
   M2 and M4 at their own pitch. What the fact does not give is drawn and says so: the pitches above M4 (doubling
   every two layers, as stacks do), every wire's width (half its pitch), its height (twice its width) and the
   insulator between two layers. */

export const WIRING_FACT = 'intel4-wiring';
const W = name => figure(WIRING_FACT, name).value;
const COUNT = W('layers'), THICK = W('thick');

/* each layer: its pitch in nm, whether it is sourced or drawn, and the way its wires run (x: along the strips, z:
   along the gate lines) */
const PITCHES = [
  [W('m0Pitch'), 'sourced'],          // M0, on the fins
  [SWITCH.gatePitch, 'sourced'],      // M1, on the gate pitch
  [W('m2Pitch'), 'sourced'],
  [SWITCH.gatePitch, 'sourced'],      // M3, on the gate pitch
  [W('m2Pitch'), 'sourced'],          // M4, as M2
  [64, 'drawn'], [64, 'drawn'], [90, 'drawn'], [90, 'drawn'], [160, 'drawn'], [160, 'drawn'],
  [320, 'drawn'], [320, 'drawn'], [640, 'drawn'], [640, 'drawn'], [1280, 'drawn'],
  [4000, 'drawn'], [4000, 'drawn']    // the two thick layers at the top: power, and the way out
];
if (PITCHES.length !== COUNT) throw new Error(`the wiring has ${PITCHES.length} layers, the fact ${COUNT}`);

const ABOVE = SIZE.gateHeight + 0.025;   // drawn: M0 sits on its contacts, 25 nm above the switches' top
export const LAYERS = [];
{
  let y = ABOVE;
  PITCHES.forEach(([pitchNm, how], i) => {
    const pitch = pitchNm * NM, thick = i >= COUNT - THICK;
    const width = pitch / 2, height = thick ? pitch * 0.75 : width * 2;
    const via = thick ? pitch * 0.4 : width * 1.4;   // drawn: the insulator below a layer, crossed by its vias
    y += via;
    LAYERS.push({ name: `M${i}`, pitch, width, height, y, via, run: i % 2 ? 'z' : 'x', how, thick });
    y += height;
  });
}
export const WIRING_TOP = LAYERS.at(-1).y + LAYERS.at(-1).height;
export const WIRING_SOURCE = fact(WIRING_FACT);
