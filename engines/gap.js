/* The gap. In a solid an electron is either held, where it joins atoms, or free to run, and between the two lies a step
   it has to be lifted over: the gap. Heat lifts them, one by one, by chance; the higher the step, the rarer. How rare is
   one law for metal, silicon and glass alike: the number that is free goes as the places there are, times F(-gap / 2kT),
   which for any step worth the name is exp(-gap / 2kT). Below nothing the two overlap, and whole crowds run: a metal.

   The places are silicon's own, for every solid (a guess, and it matters little beside the exponent). */

import { figure } from './data/facts.js';

export const BOLTZMANN = 8.617333e-5, ZERO = 273.15;   // eV a kelvin, exact since 2019; 0 °C
const own = k => figure('silicon-gap', k).value;
export const PLACES = Math.sqrt(own('upper') * own('lower')) * 1e-21;   // free places for each nm³ at 300 K, the mean of the two sides
export const ATOMS = 8 / figure('silicon-crystal', 'cell').value ** 3;   // in a nm³ of the crystal
export const kT = celsius => BOLTZMANN * (celsius + ZERO);
/* silicon's own gap gets smaller as it gets warmer */
export const gapAt = celsius => { const T = celsius + ZERO; return own('cold') - own('bend') * T * T / (T + own('knee')); };

/* and so, we take it, does every step there is, as far as it is one */
export const sunk = (gap, celsius) => gap - (SILICON - gapAt(celsius)) * Math.max(0, Math.min(1, gap / SILICON));

/* how many of a band's places are taken when the crowd's edge lies `e` (in kT) over its floor: the Fermi integral of 1/2 */
const taken = new Map();
export function fermi(e) {
  if (e < -6) return Math.exp(e);
  const key = Math.round(e * 200);
  if (!taken.has(key)) { const x = key / 200, top = Math.sqrt(Math.max(0, x) + 30), n = 400, h = top / n; let s = 0; for (let i = 1; i < n; i++) { const u = i * h; s += u * u / (1 + Math.exp(u * u - x)); } taken.set(key, 4 / Math.sqrt(Math.PI) * s * h); }
  return taken.get(key);
}
/* free electrons in a nm³ */
export const free = (gap, celsius) => PLACES * ((celsius + ZERO) / 300) ** 1.5 * fermi(-gap / 2 / kT(celsius));

export const LOWEST = -2.4, HIGHEST = 8.9, COLD = -250, HOT = 1000, ROOM = 27, SILICON = gapAt(ROOM);   // eV and °C

export default {
  id: 'gap',
  about: 'How many electrons are free in a solid, by the step between held and free, and by how hot it is',
  source: 'the law of a pure semiconductor in balance, with silicon\'s figures (facts: silicon-gap)',
  inputs: { gap: { unit: 'eV', range: [LOWEST, sunk(HIGHEST, COLD)],   // in the cold the highest step is a little higher still
      default: SILICON }, celsius: { unit: '°C', range: [COLD, HOT], default: ROOM } },
  outputs: {
    share: { unit: 'chance that one electron is up', kind: 'modeled' },
    atoms: { unit: 'atoms for one free electron', kind: 'modeled' },
    wide: { unit: 'nm, a cube that holds one', kind: 'modeled' }
  },
  run({ gap, celsius }) {
    const n = Math.max(1e-240, Math.min(ATOMS, free(gap, celsius))), wide = n ** (-1 / 3);   // rarer than that is none in any universe, and still a number
    return { values: { share: 1 / (1 + Math.exp(Math.min(700, gap / 2 / kT(celsius)))), atoms: ATOMS / n, wide } };
  }
};
