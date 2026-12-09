/* The switch at Principle: how steeply a transistor can turn on. Below its threshold, the current through a
   transistor rises tenfold for every n · ln(10) · kT/q of gate voltage, because only the electrons hot enough to
   climb the barrier get across. At room temperature that is about 60 mV per tenfold for an ideal device (n = 1):
   the floor no ordinary transistor can beat, however small it is made. So a gate that lowers the barrier by `gate`
   volts lets through ten times more for every swing it lowers it by. Old repo: the switch's Principle level
   (src/engines/levelmodel.js principle, #/level/transistor/principle). */

const K_B = 1.380649e-23;    // J/K, exact (SI 2019)
const Q = 1.602176634e-19;   // C, exact (SI 2019)

/* the floor, mV of gate voltage per tenfold of current, for carriers over a barrier at T kelvin */
export const swingLimit = (T = 300) => Math.LN10 * K_B * T / Q * 1000;

export default {
  id: 'switch.swing',
  place: 'switch',
  levels: ['principle'],
  inputs: {
    temperature: { unit: 'K', range: [4, 500], default: 300 },
    ideality: { unit: '1', range: [1, 3], default: 1 },
    gate: { unit: 'V', range: [0, 0.6], default: 0.3 }
  },
  outputs: {
    swing: { unit: 'mV per tenfold', kind: 'modeled' },
    tenfolds: { unit: 'tenfolds', kind: 'modeled' },
    heat: { unit: 'meV', kind: 'modeled' }
  },
  run({ temperature, ideality, gate }) {
    const swing = ideality * swingLimit(temperature);
    return {
      /* tenfolds: how many times tenfold the current is, against the gate at 0 V; heat: kT, the energy heat gives */
      values: { swing, tenfolds: gate * 1000 / swing, heat: K_B * temperature / Q * 1000 },
      verdict: `Ten times the current for every ${swing.toFixed(1)} mV the gate lowers the hill. Nothing over a hill is steeper.`,
      tradeoffs: ['Colder turns on more steeply, but cooling costs energy of its own.'],
      /* physics allows a switch over a barrier, at this swing or gentler: never steeper */
      passes: true
    };
  }
};
