/* The switch at true size, in nanometres: the geometry the place draws, every figure with where it comes from.

   Measured: IBM's 2 nm gate-all-around nanosheet transistor, seen in cross-section and reported by Semiconductor
   Digest, "IBM Announces 2nm GAA-FET Technology – the Sum of 'Aha!' Moments", 3 June 2021,
   https://semiconductor-digest.com/?p=14805. Two figures there are the article author's own readings of the section,
   not IBM's (marked "read off the section"). Anything else is drawn to fit and says so. */

export const SOURCE = {
  name: "IBM's 2 nm nanosheet, Semiconductor Digest, 3 June 2021",
  url: 'https://semiconductor-digest.com/?p=14805'
};

export const SIZE = {
  gatePitch: 44,      // nm, measured: from one gate to the next
  gateLength: 12,     // nm, measured: how far the gate reaches along the current
  sheets: 3,          // measured: a three-sheet stack
  sheetThick: 5,      // nm, measured
  sheetWidth: 40,     // nm, measured in this sample (15 to 70 on one chip)
  sheetGap: 10,       // nm, read off the section
  innerSpacer: 5,     // nm, read off the section: the insulator between the gate and the source or drain
  stack: 75,          // nm, measured: from the substrate up
  oxide: 1.5,         // nm, drawn: the insulating skin round each sheet is a few atoms thick; no figure is given
  wrap: 5,            // nm, drawn: how far the gate reaches past the sides of the sheets
  rise: 50,           // nm, drawn: the top of the source and drain, a little above the top sheet
  substrate: 14       // nm, drawn: the silicon the stack stands on
};
