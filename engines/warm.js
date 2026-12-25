/* How warm memory gets when something calculates in it or under it, and what that costs. All the heat of a pile leaves through its
   roof, so what lies lowest is warmest: the room, and more by the cooler for all that passes it, and more again for every joint
   between two pieces. Twice as high means twice the heat through the same roof.

   Memory forgets, the sooner the warmer, so it is read and written back all the time. From 85 °C on that has to be done twice as
   often, and then there is less time for reading. Over 95 °C it may not go: the work has to wait until the pile has cooled.

   The cooler is as good as the one that keeps a real package of today at 72 °C in moving air. The heat is taken as even over the
   whole pile. In a real one some spots are warmer, and studies of such piles allow from half as much heat to about as much as this
   (tests/engines.test.js). So how warm it gets is a guess; that a higher pile is a warmer one is not. */

import { figure } from './data/facts.js';
import { PIECE, PER_GB, reads, adds } from './data/beneath.js';

const F = (id, k) => figure(id, k).value, KEEP = F('refresh-share', 'least') / 200 + F('refresh-share', 'most') / 200;   // of its time memory spends on keeping, while it is cool: the middle of what is said
export const ROOM = F('h100-in-air', 'room'), OFTEN = F('warm-memory', 'often'), MOST_WARM = F('warm-memory', 'most'), PLACES = 6, LOWEST = 4, HIGHEST = 8;   // °C; places beside the big chip; how many pieces lie on each other: as many as hold what today's machine holds, and as high as today's memory is piled
export const COOLER = (F('h100-in-air', 'hottest') - ROOM) / ((F('nvidia-h100', 'power') - F('h100-measured', 'memoryPower')) / F('nvidia-h100', 'die'));   // °C for a W on each mm²: all that is not the memory's own
const JOINT = F('heat-through-chips', 'joint') / F('heat-through-chips', 'through') + 2 * F('heat-through-chips', 'chip') / F('heat-through-chips', 'silicon');   // the same, through two thin chips and what holds them on the next two
const ROOF = PLACES * PIECE;   // mm²
/* °C in the lowest chip, for each W of all the piles together */
const each = high => (COOLER + JOINT * (high + 1) / 2) / ROOF;
/* how much longer reading takes while the memory is kept twice as often */
export const KEPT_TWICE = (1 - KEEP) / (1 - 2 * KEEP);

/* The machine whose adders lie on a chip of their own beneath the memory, for engines/wait.js: how long each part of a word takes, by
   the same law, with what the heat adds to it (part.hot); the J that a word leaves in the piles; how warm the lowest chip is then,
   and whether it is the heat that holds the machine up. Six places, and `high` pieces in each: more to read from, and one roof */
export function beneathAt({ n, ways, own, high, mind, said, sums, rest, perSum, cooled = null }) {   // cooled: °C for each W, by another way than the roof (engines/veins.js)
  const more = high / LOWEST, part = { road: (mind + n * said) / (reads(ways) * more), sums: n * sums / (adds(ways, own) * more), rest };
  const leaves = PER_GB * (mind / n + said) + perSum * sums, up = (cooled ?? each(high)) * leaves, allAt = slower => n / (part.road * slower + part.sums + part.rest), most = t => (t - ROOM) / up;
  let all = allAt(1), held = false;
  if (all > most(OFTEN)) {
    all = Math.max(allAt(KEPT_TWICE), most(OFTEN));   // kept twice as often it may cool down again: then it goes on right at the edge
    held = all > most(MOST_WARM);
    if (held) all = most(MOST_WARM);
    part.hot = Math.max(0, n / all - n / allAt(1));
  }
  return { part, leaves, hottest: ROOM + up * all, held };
}

/* The warmest place of the two other machines, by the same cooler and the same joints. In today's it is the big chip: nothing lies on it,
   and the memory beside it takes far less. Where memory adds, a pile of eight chips is warm all through, and the one that lies lowest
   warmest. That their heat is even, and that all three machines have the cooler of a real one, is a guess. W: chip, the big chip's; piles, of all the
   adding memory together */
export const SINGLE = F('heat-through-chips', 'joint') / F('heat-through-chips', 'through') + F('heat-through-chips', 'chip') / F('heat-through-chips', 'silicon'), DEEP = F('a100-package', 'chips');
export const warmestOf = (chip, piles = 0) => ROOM + Math.max(COOLER * chip / F('nvidia-h100', 'die'), (COOLER + SINGLE * (DEEP + 1) / 2) * piles / (PLACES * F('hbm3-area', 'area')));

/* °C in each piece of a pile, from the lowest up, when the lowest chip is that warm: even heat all the way, so every joint passes what lies under it */
export function pileAt(hottest, high) {
  const joints = JOINT * (high + 1) / 2, rise = (hottest - ROOM) * joints / (COOLER + joints);
  return Array.from({ length: high }, (_, k) => hottest - rise * k * (k + 1) / (high * (high + 1)));
}

export default {
  id: 'warm',
  about: 'How warm the lowest chip of a pile of memory gets, by the heat in it and by how high it is',
  source: "The cooler from an H100 measured at work in moving air; the joints from VOXEL (arXiv 2604.26821); when memory has to be kept twice as often from Intel's notes on HBM2 (facts.js)",
  inputs: { heat: { unit: 'W in all the piles together', range: [0, 1500], default: 270 }, high: { unit: 'pieces on each other', range: [LOWEST, HIGHEST], default: LOWEST } },
  outputs: { hottest: { unit: '°C in the lowest chip', kind: 'modeled' }, roof: { unit: 'W through each square centimetre of roof', kind: 'modeled' }, most: { unit: 'W that all the piles can bear', kind: 'modeled' } },
  run({ heat, high }) {
    const hottest = ROOM + each(high) * heat;
    return { values: { hottest, roof: heat / ROOF * 100, most: (MOST_WARM - ROOM) / each(high) }, passes: hottest <= MOST_WARM, verdict: `The lowest chip is ${hottest.toFixed(0)} °C warm.`, tradeoffs: ['A higher pile holds more and can be read faster, and sends more heat through the same roof.'] };
  }
};
