/* The heat of one flip. Each time a switch flips, the charge on the wire it drives is moved through the supply's
   voltage and ends as heat: E = C · V², the charge (C · V) times the voltage (V). Halve the voltage and each flip
   costs a quarter. The engine says the energy against the highest supply in its range, never in joules: the wire's
   capacitance is the same on both sides of the ratio, so it cancels, and no figure has to be assumed for it.
   Textbook dynamic power (Rabaey, Chandrakasan and Nikolić, Digital Integrated Circuits, 2nd ed., 2003, ch. 5). */

export const V_START = 1.8;   // V: the nominal supply of SkyWater's 130 nm transistor (engines/sky130.js)

export default {
  id: 'flip',
  about: 'The heat one flip of a switch leaves behind, against where you began: it goes as the square of the voltage',
  source: 'E = C · V² (Rabaey, Chandrakasan and Nikolić, Digital Integrated Circuits, 2nd ed., 2003, ch. 5)',
  inputs: {
    supply: { unit: 'V', range: [0.8, 1.8], default: V_START }
  },
  outputs: {
    heat: { unit: '% of the start', kind: 'modeled' }
  },
  run({ supply }) {
    const heat = (supply / V_START) ** 2 * 100;
    return {
      values: { heat },
      verdict: `At ${supply.toFixed(2)} V each flip leaves ${heat.toFixed(0)}% of the heat it left at ${V_START} V.`,
      tradeoffs: ['A lower voltage cuts the heat by its square, and leaves every switch less room to turn on.']
    };
  }
};
