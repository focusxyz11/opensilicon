/* The chip at true size, in micrometres. Its switches are the switch's (places/switch/size.js, from a sourced fact);
   the die itself is drawn: no single product is meant, and the lab's model die is a square centimetre (the old repo's
   src/engines/dark.js, DIE_MM2 = 100). */

import { SIZE as SWITCH } from '../switch/size.js';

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
