/* How well a gate holds its switch, by two sizes of it: how thick the skin round a sheet is, and how far the gate reaches.

   Over the hill. Shut, the gate keeps the middle of the sheet high; the two ends, which are not, are felt from both sides.
   In a thin sheet between two gates what is felt of an end falls off as e^(-kx), and k solves
     tan(k · sheet / 2) · tan(k · skin) = the skin's permittivity / silicon's
   (Laplace's equation for a sheet and its skin, the slowest part of its answer; Frank, Taur and Wong, 1998, made it the scale
   length of a switch). In the middle, both ends together leave 1 / cosh(k · way / 2) of themselves. The hill is lower by that
   share, and by the law of heat (engines/swing.js) each kT less lets e times as many over.

   Through the skin. An electron that has not the energy still gets through a wall: e^(-2 K skin), K = sqrt(2 m · height) / h-bar.

   Both are against the switch as it was published. The skin is taken to be all glass; a real one has another oxide over
   it, thicker and as good. */

import { figure } from './data/facts.js';

const K_B = 8.617333e-5, WAVE = 5.12317;   // eV/K; sqrt(2 · electron mass · 1 eV) / h-bar, in 1/nm (both CODATA)
const f = (id, k) => figure(id, k).value, ibm = k => f('ibm-2nm-nanosheet', k);
export const SKIN = 1.5;                   // nm: drawn, for no figure is given (places/switch/size.js)

/* 1/nm: how quickly an end is forgotten along a sheet under a skin */
export function forgets(skin, sheet = ibm('sheetThick')) {
  const ratio = f('thin-skin', 'glass') / f('silicon-field', 'silicon');
  let a = 0, b = Math.min(Math.PI / sheet, Math.PI / 2 / skin) - 1e-9;
  for (let i = 0; i < 60; i++) { const k = (a + b) / 2; if (Math.tan(k * sheet / 2) * Math.tan(k * skin) < ratio) a = k; else b = k; }
  return a;
}
/* how much of the two ends is felt in the middle, 0 to 1; a wall stands between the gate and each of them */
export const feltAt = (skin, long, wall = ibm('innerSpacer')) => 1 / Math.cosh(forgets(skin) * (long + 2 * wall) / 2);
const through = skin => Math.exp(-2 * WAVE * Math.sqrt(f('thin-skin', 'mass') * f('thin-skin', 'height')) * skin);

export default {
  id: 'hold',
  about: 'How much a switch leaks when it is shut, over its hill and through its skin, against how thick that skin is and how far the gate reaches',
  source: 'Laplace in a sheet between two gates (after Frank, Taur and Wong, IEEE Electron Device Letters 19, 1998); tunnelling through a square wall, its height and mass from Yang, Niimi and Lucovsky, J. Appl. Phys. 83, 1998',
  inputs: { skin: { unit: 'nm', range: [0.5, 4], default: SKIN }, long: { unit: 'nm', range: [6, 40], default: 12 }, temperature: { unit: 'K', range: [250, 400], default: 300.15 } },
  outputs: {
    felt: { unit: 'of the ends, felt in the middle', kind: 'modeled' }, over: { unit: "times the published switch's leak over the hill", kind: 'modeled' },
    through: { unit: "times the published switch's leak through the skin", kind: 'modeled' }, charge: { unit: 'times the charge that opens it', kind: 'modeled' }
  },
  run({ skin, long, temperature }) {
    const was = ibm('gateLength'), felt = feltAt(skin, long), more = f('sheet-by-length', 'threshold') / (K_B * temperature) * (felt - feltAt(SKIN, was));
    const v = { felt, over: Math.exp(more), through: through(skin) / through(SKIN), charge: long / was * SKIN / skin };
    return { values: v, verdict: `Shut, ${v.over.toFixed(1)} times as much goes over the hill, and ${v.through.toPrecision(2)} times as much through the skin.`, tradeoffs: ['A thinner skin gives the gate a better hold, until electrons go straight through it.', 'A shorter gate opens with less charge, and holds less well.'] };
  }
};
