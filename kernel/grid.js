/* Reading the grid. Everything that draws or lists the lab asks here; nothing keeps its own copy. */

import { LEVELS, LEVEL_IDS, SYSTEMS } from './levels.js';
import { PLACES, PLACE_IDS } from './places.js';
import { CELLS } from './cells.js';
import { QUESTIONS } from './questions.js';

export const level = id => LEVELS.find(l => l.id === id);
export const place = id => PLACES.find(p => p.id === id);
export const question = id => QUESTIONS.find(q => q.id === id);

/* the visual system that draws a level: the one and only renderer for that column */
export const systemOf = levelId => level(levelId)?.system;

/* one cell, with what draws it and what judges it */
export function cell(placeId, levelId) {
  const c = CELLS[placeId]?.[levelId];
  if (!c) return null;
  const l = level(levelId);
  return { place: placeId, level: levelId, system: l.system, judge: l.judge, ...c };
}

/* every cell, row by row */
export const cells = () => PLACE_IDS.flatMap(p => LEVEL_IDS.map(l => cell(p, l)));

/* the questions that light a cell */
export const lightsOn = (placeId, levelId) =>
  QUESTIONS.filter(q => q.lights.some(([p, l]) => p === placeId && l === levelId));

/* the grid as text: `node kernel/grid.js` */
export function table() {
  const mark = { filled: '■', gap: '·', frontier: '◌' };
  const head = 'place'.padEnd(18) + LEVELS.map(l => SYSTEMS[l.system].name.slice(0, 10).padEnd(12)).join('');
  const rows = PLACES.map(p => p.name.padEnd(18) +
    LEVEL_IDS.map(l => (mark[CELLS[p.id][l].state] + ' ' + CELLS[p.id][l].state).padEnd(12)).join(''));
  return [head, ...rows].join('\n');
}

if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) console.log(table());
