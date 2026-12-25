/* A machine that is cooled from inside, as a brain is by its blood: water runs between its chips, and every one of them has a cooler of its own.
   Heat then has no longer way out of a high pile than out of a low one, and nothing has to wait until it is cool (engines/warm.js says what
   happens without). machine: today's, whose big chip is cooled so, or the one with its adders beneath the memory, piled as high as `high`.

   How well it cools is IBM's own measure of three chips on each other with water between them (engines/data/brain.js, water-between-chips): the
   warmest place, for all the heat that each of them gave, so the lab does not flatter it. The water comes in as cool as the room.

   Ours: that it does as well for a machine of this size, all over it, and that driving the water costs nothing. */

import { figure } from './data/facts.js';
import { ofBrain } from './data/brain.js';
import { PIECE, MOST } from './data/beneath.js';
import { runEngine } from './contract.js';
import { FITS, MIND, PER_SUM, REST, SAID, SUMS } from './today.js';
import { beneathAt, COOLER, PLACES, ROOM, LOWEST, HIGHEST } from './warm.js';
import wait from './wait.js';

const W = k => ofBrain('water-between-chips', k), AWAKE = figure('word-measured', 'awake').value;
export const WATER = W('warmer') / (W('heat') / W('chips') / (W('side') * 100));   // °C for a W on each mm², as COOLER is for a roof

export default {
  id: 'veins',
  about: 'What a machine does whose chips are cooled from inside: how fast it writes, and how warm it gets',
  source: 'The law of engines/wait.js without the wait for cooling; water between chips as IBM measured it (engines/data/brain.js)',
  inputs: { answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, machine: { unit: '0 for today\'s, 2 for adders beneath', range: [0, 2], default: 0 }, high: { unit: 'pieces on each other', range: [LOWEST, HIGHEST], default: LOWEST } },
  outputs: { all: { unit: 'words a second for all of them', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }, busy: { unit: '% of the time', kind: 'modeled' }, warmest: { unit: '°C where it is warmest', kind: 'modeled' } },
  run({ answers: n, machine, high }) {
    if (!machine) { const { values: v, limit } = runEngine(wait, { answers: n }); return { values: { all: v.all, energy: v.energy, busy: v.busy, warmest: ROOM + (v.warmest - ROOM) * WATER / COOLER }, limit, verdict: 'Cooler, and no sooner.', tradeoffs: [] }; }
    const b = beneathAt({ n, ways: MOST, own: 1, high, mind: MIND, said: SAID, sums: SUMS, rest: REST, perSum: PER_SUM }), part = { road: b.part.road, sums: b.part.sums, rest: b.part.rest }, time = part.road + part.sums + part.rest, all = n / time;
    return { values: { all, energy: b.leaves + AWAKE / all, busy: part.sums / time * 100, warmest: ROOM + b.leaves * all / (PLACES * high * PIECE) * WATER }, limit: Object.keys(part).reduce((a, k) => (part[k] > part[a] ? k : a)), verdict: 'It never waits to cool.', tradeoffs: ['Water needs room between the chips, where wires would like to go.'] };
  }
};
