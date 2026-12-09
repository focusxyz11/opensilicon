/* The address always says where you are: `#/` is the island, `#/<place>/<level>` a cell on the stage. Entering a
   place from the island opens its Intuition level (the dive), the way a zoom would. Pure: tested in node. */

import { PLACE_IDS } from '../kernel/places.js';
import { LEVEL_IDS } from '../kernel/levels.js';

export const ENTRY_LEVEL = 'intuition';

export function parseAddress(hash = '') {
  const [place, level = ENTRY_LEVEL] = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!place) return { view: 'island' };
  if (PLACE_IDS.includes(place) && LEVEL_IDS.includes(level)) return { view: 'cell', place, level };
  return { view: 'island', unknown: hash };
}

export const addressOf = (place, level = ENTRY_LEVEL) => place ? `#/${place}/${level}` : '#/';

/* one level up or down, held at the ends */
export function stepLevel(level, by) {
  const i = LEVEL_IDS.indexOf(level) + by;
  return LEVEL_IDS[Math.max(0, Math.min(LEVEL_IDS.length - 1, i))];
}
