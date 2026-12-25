/* Guests in the sheets of a switch, and what they do to it. A guest leaves a charge behind that does not move, and the gate has to
   answer it: one electron's worth for each. So every guest with three shifts the voltage at which the switch opens up by q / C, and
   every guest with five shifts it down, where C is what the gate and one sheet hold for each volt. Up means: it leaks less when shut, and is pulled less when open.
   Down is the other way round.

   They cannot be counted out. A sheet that should have nine has six or twelve: the spread is the root of their number (as for
   all that falls by chance), and a switch has the mean of its sheets. So the more there are, the less alike two switches are, and the
   chip lives as long as its worst (engines/copies.js). That is why the sheets of new switches are left as empty as can be, and
   one single stray is taken as today's.

   Said for the kind of switch that electrons run through; for the other kind five and three change places. Ours: that the skin
   is all glass and as thick as it is drawn, and that a gate goes as much slower as if its voltage were lower by the shift. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import clock, { V_TOP, V_LOW } from './clock.js';
import { SKIN } from './hold.js';
import { swingLimit } from './swing.js';

const ibm = k => figure('ibm-2nm-nanosheet', k).value, FREE = 8.8541878e-21, Q = 1.602176634e-19;   // F/nm; C
export const STRAY = -1, FIVE = -10, THREE = 30;   // guests in each sheet, those with three counted up, those with five down: as it is, and as far as a hand goes
/* mV for each guest in a sheet: its charge over what gate and sheet hold, all the way round */
export const EACH = 1000 * Q * SKIN / (figure('thin-skin', 'glass').value * FREE * 2 * (ibm('sheetWidth') + ibm('sheetThick')) * ibm('gateLength'));
const SWING = swingLimit(300.15), paceAt = v => runEngine(clock, { supply: Math.max(V_LOW, Math.min(V_TOP, v)) }).values.pace, STEEP = (1 - paceAt(V_TOP - 0.02)) / 0.02;

export default {
  id: 'strays',
  about: 'How guests in its sheets shift the voltage a switch opens at, how unalike they make two switches, how much less it leaks and how much slower it gets',
  source: 'The charge of an electron over a gate all of glass; the spread of what is counted by chance; the limit of heat (engines/swing.js); speed by voltage (engines/clock.js)',
  inputs: { guests: { unit: 'in each sheet: with three, or below nothing with five', range: [FIVE, THREE], default: STRAY }, supply: { unit: 'V', range: [V_LOW, V_TOP], default: V_TOP } },
  outputs: { shift: { unit: 'mV', kind: 'modeled' }, spread: { unit: 'mV', kind: 'modeled' }, leak: { unit: "times today's", kind: 'modeled' }, pace: { unit: 'of what it does without them', kind: 'modeled' } },
  run({ guests, supply }) {
    const shift = EACH * (guests - STRAY), v = supply - shift / 1000, spread = EACH * Math.sqrt(Math.max(0, Math.abs(guests) - Math.abs(STRAY)) / ibm('sheets')), leak = 10 ** (-shift / SWING);
    /* past the highest voltage it goes on as steeply as it ended */
    const pace = (v > V_TOP ? 1 + (v - V_TOP) * STEEP : paceAt(v)) / paceAt(supply);
    return { values: { shift, spread, leak, pace: guests === STRAY ? 1 : pace }, verdict: `It opens ${shift.toFixed(0)} mV later, leaks ${leak.toPrecision(2)} times as much, and two switches differ by ${spread.toFixed(0)} mV more.`, tradeoffs: ['More guests with three: it shuts better, opens later, and no two are alike.', 'More with five: quicker, and it never quite shuts.'] };
  }
};
