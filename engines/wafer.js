/* Copies of one drawing on one wafer: how long the slowest signal of each takes, against the tick the design was made
   for (1). They differ at random, and by where they lie: at one wafer the edge comes out slow, at another one side, at a third
   a ring; factories know all three. More voltage makes every copy faster, by less than its share, and takes energy by its
   square. What lies outside the cut is thrown away. The shapes, the spread and how much a voltage helps are ours, not a
   factory's. Old repo: src/engines/lens.js wafer, lateAt. */

import { mulberry } from './copies.js';

const N = 14, MEAN = 0.845, SPREAD = 0.045, SLOW = 0.1, RIM = 0.94, HELPS = 0.7;
export const WAFERS = 3, FASTER = 1.15;   // what is asked: this much faster than it was drawn for
const SHAPES = [(x, y) => (x * x + y * y) ** 1.6, (x, y) => ((x * 0.8 + y * 0.6 + 1) / 2) ** 3, (x, y) => Math.exp(-(((Math.hypot(x, y) - 0.5) / 0.16) ** 2)) * 0.8];
const kept = new Map();
export function copiesOf(k) {
  if (!kept.has(k)) {
    const r = mulberry(7 + 100 * k), g = () => { let u = 0; while (u < 1e-9) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }, out = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, far = Math.hypot(x, y); if (far * far <= RIM) out.push({ i, j, far, drawn: MEAN + SPREAD * g() + SLOW * (SHAPES[k](x, y) - 0.15) }); }
    kept.set(k, out);
  }
  return kept.get(k);
}

export default {
  id: 'wafer',
  about: 'Of the copies of one drawing on one wafer, how many are late for the clock asked of them, at a voltage, with the outermost thrown away',
  source: 'a model of ours: a random spread, and an edge, a side or a ring that comes out slower',
  inputs: { clock: { unit: 'times the clock it was drawn for', range: [0.75, 1.45], default: 1 }, volts: { unit: 'times the voltage', range: [0.8, 1.35], default: 1 }, cut: { unit: "of the wafer's radius kept", range: [0.25, 1], default: 1 }, wafer: { unit: 'which wafer', range: [0, WAFERS - 1], default: 0 } },
  outputs: { late: { unit: 'copies', kind: 'modeled' }, all: { unit: 'copies', kind: 'modeled' }, energy: { unit: "times today's for one sum", kind: 'modeled' } },
  run({ clock, volts, cut, wafer }) {
    const tick = 1 / clock, copies = copiesOf(Math.round(wafer)).map(k => ({ ...k, time: k.drawn / volts ** HELPS, out: k.far > cut })), of = copies.filter(k => !k.out), late = of.filter(k => k.time > tick).length, passes = clock >= FASTER - 1e-9 && of.length > 0 && late <= of.length / 100;
    return { values: { late, all: of.length, energy: volts ** 2 }, verdict: `${late} of ${of.length} are late.`, tradeoffs: ['A faster clock leaves more copies behind.', 'More voltage brings them along, and takes more energy.', 'What is thrown away was paid for.'], passes, tick, copies, across: N, middle: MEAN / volts ** HELPS };
  }
};
