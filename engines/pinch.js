/* A pinch of something else. Pure water hardly carries a current, for hardly anything in it is free to go; nor does pure silicon. Salt in the one,
   a guest with an electron too many in the other, and both carry. Here the same pinch goes into both: one guest for so many waters, or atoms.

   What carries is how much is free, times how easily it gets on. Water: how easily salt gets on was measured in ever stronger salt water; between
   those points, and a little past the last, it is a straight line over the root of how much there is, as Kohlrausch found. What water carries by
   itself is added. Silicon: each guest gives one electron, which holds for as few and as many as are here (engines/guests.js has the exceptions);
   the more guests, the more an electron is turned aside, by the curve that Masetti and others drew through their measurements.

   Checked against what is not used here: the water of a brain, measured in people, carries 1.45 S/m in a warm room (tests/brain.test.js).

   Ours: that both are at room temperature, and that nothing else is in either. Water in air is never as pure as this. */

import { ofBrain } from './data/brain.js';

const CHARGE = 1.602e-19, M = k => ofBrain('electrons-get-on', k), S = k => ofBrain('salt-gets-on', k);
const WATERS = 55.3, ATOMS = 5e22;   // water in a litre, in mol; atoms in a cm³ of silicon
export const PURE = { water: ofBrain('pure-water', 'carries') * 1e-4, silicon: 100 / ofBrain('pure-silicon', 'resists') };   // S/m
export const AS_BRAIN = WATERS / (ofBrain('salt-of-a-brain', 'sodium') / 1000), LEAST = 1e9;   // so many waters for one sodium; and the smallest pinch here
const POINTS = [[0, 'none'], [0.0005, 'a'], [0.001, 'b'], [0.005, 'c'], [0.01, 'd'], [0.02, 'e'], [0.05, 'f'], [0.1, 'g']].map(([c, k]) => [Math.sqrt(c), S(k)]);
const salty = c => { const x = Math.sqrt(c); let i = 1; while (i < POINTS.length - 1 && x > POINTS[i][0]) i++; const [[a, p], [b, q]] = [POINTS[i - 1], POINTS[i]]; return p + (q - p) * (x - a) / (b - a); };   // S cm² a mol
export const easeOf = n => M('least') + (M('most') - M('least')) / (1 + (n / M('many')) ** M('bend')) - M('drop') / (1 + (M('crowd') / n) ** M('fall'));   // cm² a volt and second
export const SODIUM = S('sodium') / 96485;   // the same for one grain of sodium

export default {
  id: 'pinch',
  about: 'How much better water and silicon carry a current with one guest among so many',
  source: 'salt water, measured (Harned and Owen); electrons among guests, Masetti and others; pure water and pure silicon (engines/data/brain.js)',
  inputs: { among: { unit: 'waters, or atoms, for one guest', range: [300, LEAST], default: 1e6 } },
  outputs: { water: { unit: 'S/m', kind: 'modeled' }, silicon: { unit: 'S/m', kind: 'modeled' }, wetter: { unit: 'times pure water', kind: 'modeled' }, dryer: { unit: 'times pure silicon', kind: 'modeled' } },
  run({ among }) {
    const c = WATERS / among, n = ATOMS / among, water = PURE.water + salty(c) * c / 10, silicon = PURE.silicon + CHARGE * n * easeOf(n) * 100;
    return { values: { water, silicon, wetter: water / PURE.water, dryer: silicon / PURE.silicon }, verdict: `One in ${Math.round(among)}: water carries ${(water / PURE.water).toPrecision(2)} times as well, silicon ${(silicon / PURE.silicon).toPrecision(2)} times.`, tradeoffs: ['The more guests, the more carry, and the harder it is for each to get on.', 'What a pinch can do for you, dirt can do against you.'] };
  }
};
