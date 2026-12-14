/* The switch at true size, in nanometres: the geometry the place draws. Every measured figure comes from a sourced
   fact (engines/data/facts.json, "ibm-2nm-nanosheet": IBM's 2 nm nanosheet in cross-section, Semiconductor Digest,
   3 June 2021), so its source and the day it was checked travel with it; two of them are only the article author's
   readings of the section, and the fact says so. Anything else is drawn to fit and says so here. */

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
  substrate: 14                     // drawn: the silicon the stack stands on
};

export const SOURCE = fact(FACT);
