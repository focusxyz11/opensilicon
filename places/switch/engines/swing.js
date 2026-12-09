/* The switch at Principle: how steeply a transistor can turn on. Below its threshold, the current through a
   transistor rises tenfold for every n · ln(10) · kT/q of gate voltage, because only the electrons hot enough to
   climb the barrier get across. At room temperature that is about 60 mV per tenfold for an ideal device (n = 1):
   the floor no ordinary transistor can beat, however small it is made. Old repo: the switch's Principle level
   (src/engines/levelmodel.js, #/level/transistor/principle). */

const K_B = 1.380649e-23;    // J/K, exact (SI 2019)
const Q = 1.602176634e-19;   // C, exact (SI 2019)

export default {
  id: 'switch.swing',
  place: 'switch',
  levels: ['principle'],
  inputs: {
    temperature: { unit: 'K', range: [4, 500], default: 300 },
    ideality: { unit: '1', range: [1, 3], default: 1 }
  },
  outputs: {
    swing: { unit: 'mV per tenfold', kind: 'modeled' }
  },
  run({ temperature, ideality }) {
    const swing = ideality * Math.LN10 * K_B * temperature / Q * 1000;
    return {
      values: { swing },
      verdict: `${swing.toFixed(1)} mV of gate voltage for every tenfold of current`,
      tradeoffs: ['Colder turns on more steeply, but cooling costs energy of its own.']
    };
  }
};
