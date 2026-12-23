/* The switch at true size, in nanometres. Every measured figure comes from a sourced fact (engines/data/facts.js,
   "ibm-2nm-nanosheet"), so its source and the day it was checked travel with it; two of them are the article
   author's readings of the section, and the fact says so. Anything else is drawn to fit and says so here. */

import { figure, fact } from '../../engines/data/facts.js';

export const FACT = 'ibm-2nm-nanosheet';
const nm = name => figure(FACT, name).value;

export const SIZE = {
  gatePitch: nm('gatePitch'),       // from one gate to the next
  gateLength: nm('gateLength'),     // how far the gate reaches along the current
  sheets: nm('sheets'),             // a three-sheet stack
  sheetThick: nm('sheetThick'),
  sheetWidth: nm('sheetWidth'),     // in this sample; 15 to 70 on one chip
  sheetGap: nm('sheetGap'),         // an estimate: read off the section
  innerSpacer: nm('innerSpacer'),   // an estimate: the insulator between the gate and the source or drain
  stack: nm('stack'),               // from the substrate up
  oxide: 1.5,                       // drawn: the insulating skin round each sheet is a few atoms thick; no figure is given
  wrap: 5,                          // drawn: how far the gate reaches past the sides of the sheets
  rise: 50,                         // drawn: the top of the source and drain, a little above the top sheet
  rowPitch: 80,                     // drawn: from one stack of sheets to the next along a gate
  contact: 22,                      // drawn: how far a contact stands above the source and drain, to a little over the gate
  plug: 9,                          // drawn: from a contact's middle to its end, along a gate
  wire: 27,                         // drawn: the height of the first copper wire, nine tenths of its pitch
  wirePitch: figure('intel-4-wiring', 'm0Pitch').value   // the lowest wiring layer's pitch, from another chip (see the fact)
};

/* Larger than life bends three sizes so the parts too thin to see can be seen; the picture says by how much */
export const BENT = { oxide: 4, sheetThick: 8, sheetGap: 12 };

export const SOURCE = fact(FACT);
