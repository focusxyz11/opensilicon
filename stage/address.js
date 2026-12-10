/* The address always says where you are: `#/<place>/<level>` is a cell on the stage. An address with no place (or
   an unknown one) is home, which opens the first place at its Intuition level until the island, a system of its own,
   is built (docs/DECISIONS.md). Pure: tested in node. */

import { PLACE_IDS } from '../kernel/places.js';
import { LEVEL_IDS } from '../kernel/levels.js';

export const ENTRY_LEVEL = 'intuition';
export const HOME_PLACE = 'switch';

export function parseAddress(hash = '') {
  const [place, level = ENTRY_LEVEL] = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!place) return { view: 'home' };
  if (PLACE_IDS.includes(place) && LEVEL_IDS.includes(level)) return { view: 'cell', place, level };
  return { view: 'home', unknown: hash };
}

export const addressOf = (place = HOME_PLACE, level = ENTRY_LEVEL) => `#/${place}/${level}`;

/* one level up or down, held at the ends */
export function stepLevel(level, by) {
  const i = LEVEL_IDS.indexOf(level) + by;
  return LEVEL_IDS[Math.max(0, Math.min(LEVEL_IDS.length - 1, i))];
}
