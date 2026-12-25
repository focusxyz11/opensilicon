/* Water between the chips of a pile, as a brain has its blood between its folds: how warm they stay, what the pump takes, and how much higher the pile
   gets. Every piece has a cooler of its own then, and the first is as close to it as the last (engines/warm.js says what happens without).

   How well it cools is IBM's own measure of three chips on each other (engines/data/brain.js, water-between-chips): the warmest place, for all the
   heat that each of them gave, so the lab does not flatter it. The water comes in as cool as the room. What it takes to drive it is a count for sixty
   such piles on one pump (driving-water). Two papers: but water that runs as in the second is warmed about as much as the first has measured, by
   nothing but its own heat (tests/brain.test.js).

   stream: how fast it runs, of the full stream of those two. Half as fast it is warmed twice as much, and here everything gets warmer with it, the walls
   too, which is harder on it than it is. The pump then takes half as much; by the law of a pipe alone it would be a quarter.

   Ours: that a large machine is as many of these small ones side by side, cooled the same everywhere, and that its pump loses as much on the way. */

import { figure } from './data/facts.js';
import { ofBrain } from './data/brain.js';
import { ROOM } from './warm.js';

const W = k => ofBrain('water-between-chips', k), D = k => ofBrain('driving-water', k), H = k => figure('heat-through-chips', k).value / 1000;
export const WATER = W('warmer') / (W('heat') / W('chips') / (W('side') * 100));   // °C for a W on each mm², as COOLER is for a roof
export const FLOW = D('flow'), SLOWEST = 0.1;
export const cooledBy = stream => WATER / stream, pumpOf = (area, stream) => D('watts') / D('piles') / D('gaps') / D('area') * area * stream;   // W for the gaps over so many mm²
/* mm: a piece is two chips and the joint between them; without water the next one is joined to it, with water there is a gap */
const PIECE_HIGH = 2 * H('chip') + H('joint');
export const tallOf = (high, wet) => high * (PIECE_HIGH + (wet ? ofBrain('room-for-water', 'high') / 1000 : H('joint')));
export const WIRES = 1 / (ofBrain('room-for-water', 'apart') / 1000) ** 2;   // that cross the water, on a mm²

export default {
  id: 'veins',
  about: 'How warm chips stay with water between them, and what its pump takes',
  source: 'Water between three chips, measured by IBM; a pump for sixty such piles, by EPFL, Boston University and IBM (engines/data/brain.js)',
  inputs: { heat: { unit: 'W in all the chips together', range: [0, 3000], default: 270 }, area: { unit: 'mm² that the water runs over', range: [100, 6000], default: 814 }, stream: { unit: 'of the full stream', range: [SLOWEST, 1], default: 1 } },
  outputs: { warmest: { unit: '°C where it is warmest', kind: 'modeled' }, pump: { unit: 'W for the pump', kind: 'modeled' }, flow: { unit: 'ml a minute through a gap of one pile', kind: 'modeled' } },
  run({ heat, area, stream }) {
    const warmest = ROOM + heat / area * cooledBy(stream), pump = pumpOf(area, stream);
    return { values: { warmest, pump, flow: FLOW * stream }, verdict: `The water keeps it at ${warmest.toFixed(0)} °C, and its pump takes ${pump.toFixed(0)} W.`, tradeoffs: ['Slower water costs less to drive, and gets warmer on its way.', 'A gap for water is as high as the two chips beside it.'] };
  }
};
