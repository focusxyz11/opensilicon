/* Physics that adds. A number is kept as how well a small piece of a thing conducts. What it is to be multiplied by comes in along its row, a current flows, and where the
   currents of a whole wire meet they have added themselves: nobody adds, and nothing is fetched. But a current is not a number. At the end of the wire stands a door out to the
   digital world, which reads it in steps, and that costs as much for one sum as for a thousand. So the more numbers meet on a wire, the less of the door each has to pay.

   It fails as no machine before it: not slow, not hot, but quietly wrong. Every reading is a little off, and off by something else each time. A mind bears that up to an edge
   and not beyond, and what it says beyond that still sounds right.

   How far off a reading may be, for the largest mind that was tried in one study, and what the doors cost: engines/data/facts.js, a-mind-in-currents (simulated).
   What the sums cost: sums-in-currents (measured, on a chip that was built). Ours, and so guesses:
   - what is off in the currents and what the steps of the door leave out come together as two mishaps that know nothing of each other;
   - how far the steps of a door have to reach is worked back from the one place where that mind fell over for want of steps, and is the same however many numbers meet;
   - between where wrong answers still end as they should and where all are gibberish, it goes evenly;
   - the sums and the doors come from different chips, and the energy of that chip's own simple doors is still in its sums. So this is rather too much than too little.
   Left out: that a long wire takes something of the current for itself, that what was written fades (AGED says how much worse a month makes it), and that what comes in is coarse too. */

import { figure } from './data/facts.js';

const mind = k => figure('a-mind-in-currents', k).value, chip = k => figure('sums-in-currents', k).value, digital = k => figure('energy-moving-data', k).value;
const OPS = 2;   // a multiply and an add are counted as two
export const SUM = OPS * 1000 / chip('wires');   // fJ for a number multiplied and added, on the wires
export const DIGITAL = 1000 * (digital('multiply') + digital('add'));   // fJ for the same by an adder of today, its numbers already there
export const BESIDE = chip('all') / chip('wires');   // of all that such a chip takes, what goes into the wires; the rest carries numbers about
export const AGED = mind('month'), KEEPS = 0.9, IN = 8;   // how much more a reading is off a month after it was written; what has to be left, of ten nine; bits of what comes in
const EACH = mind('door'), ENTRY = mind('entry'), ABREAST = chip('rows');   // fJ for each step of a door out, and of one in; a number that comes in serves so many wires

/* how far off a reading is, against the usual size of the numbers that are kept */
const against = noise => noise / mind('size'), HALF = against(mind('half')), NINE = against(mind('nine')), SLOPE = (HALF - NINE) / Math.log(KEEPS / (1 - KEEPS));
/* how far a door has to reach: from where half was left for want of steps */
const REACH = Math.sqrt(12 * (HALF ** 2 - against(mind('noiseThere')) ** 2)) * 2 ** mind('bitsHalf');
export const offBy = (noise, bits) => ({ current: against(noise), door: REACH / 2 ** bits / Math.sqrt(12) });

export default {
  id: 'analog',
  about: 'What sums cost that a current makes, with the doors out to the digital world, and how much of what a mind could do is left when every reading is a little off',
  source: 'the crossbar: Ambrogio et al. 2023, measured; Faria et al. 2026, simulated (facts.js, sums-in-currents and a-mind-in-currents)',
  inputs: {
    noise: { unit: 'thousandths that a reading is off, against the size of all that comes in', range: [0.1, 20], default: mind('fresh') },
    rows: { unit: 'numbers that meet on one wire', range: [4, 2048], default: ABREAST },
    bits: { unit: 'bits a door out reads', range: [2, 12], default: 8 }
  },
  outputs: {
    sums: { unit: 'fJ for each number, on the wires', kind: 'modeled' }, doors: { unit: 'fJ for each number, at the doors', kind: 'modeled' }, energy: { unit: 'fJ for each number', kind: 'modeled' },
    all: { unit: 'fJ for each number, with all else on such a chip', kind: 'modeled' }, less: { unit: 'times less than an adder of today', kind: 'modeled' },
    off: { unit: '% that a sum is off, against its usual size', kind: 'modeled' }, left: { unit: '% of what it could do', kind: 'modeled' }, quiet: { unit: '% of what it can no longer do that still sounds right', kind: 'modeled' }
  },
  run({ noise, rows, bits }) {
    const out = EACH * 2 ** bits / rows, doors = out + ENTRY * 2 ** IN / ABREAST, energy = SUM + doors, less = DIGITAL / energy;
    const { current, door } = offBy(noise, bits), off = Math.hypot(current, door), left = 1 / (1 + Math.exp((off - HALF) / SLOPE));
    const [sound, babble] = [mind('sound'), mind('babble')].map(against), quiet = Math.max(0, Math.min(1, (babble - off) / (babble - sound))), right = left >= KEEPS, cheap = energy < DIGITAL;
    return {
      values: { sums: SUM, doors, energy, all: energy / BESIDE, less, off: off * 100, left: left * 100, quiet: quiet * 100 },
      verdict: !right ? (quiet > 0.5 ? 'It is wrong, and nothing it says shows it.' : 'It is wrong, and one can hear it.') : !cheap ? 'It is right, and its doors cost more than currents save.' : `It is right, and a sum takes ${less.toFixed(1)} times less.`,
      tradeoffs: ['The more numbers meet on a wire, the less of its door each pays.', 'A door that reads one bit finer costs twice as much.', 'A door however fine does not mend what is off in the current.'],
      passes: right && cheap, dearer: doors > SUM ? 'doors' : 'sums', why: right ? null : current > door ? 'current' : 'door'
    };
  }
};
