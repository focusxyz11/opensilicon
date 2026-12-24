/* A machine from the lab, and where its parts are made. Memory that adds (engines/wait.js) can be made in two ways, and the way
   changes the machine.

   In the memory: its adders are made with it, by the memory's own recipe. One line, nothing to join. But such adders only keep up
   with what is read, one sum for each byte. So every answer has to read the whole mind again.

   Beneath it: the adders get a chip of their own, joined to the memory face to face. Then it is today's machine again, only with
   another road, one that goes straight down: the mind is read once for all answers, and each has its own sums. The law is the
   same, a sum of times. But the ways down have to be controlled, and their controls and the adders share one chip: more of the
   one is less of the other. And somebody has to make that chip: an old line, or the visitor's own (engines/lap.js), whose
   switches are far finer, and whose wafers would otherwise become big chips.

   So a machine is judged twice: by the words it writes, and by the words that one wafer of the finest line writes in the end. */

import { figure } from './data/facts.js';
import { making } from './data/making.js';
import { runEngine } from './contract.js';
import wait, { WORD, FITS } from './wait.js';
import { lapOf, goodAfter, TODAY as LINE, GOAL, YEAR, LAYERS } from './lap.js';

const F = (id, k) => figure(id, k).value, D = k => making('doors-or-adders', k);
export const FEWEST = D('least'), MOST = D('most'), WHERE = ['memory', 'old', 'own'];
/* the machine is as many pieces as hold what today's holds; a piece is sixteen banks */
const HOLDS = F('h100-measured', 'holds'), BANKS = HOLDS / D('bank'), BIG = F('nvidia-h100', 'die');   // GB; mm²
export const PIECE = D('banks') * D('room'), PIECES = Math.round(BANKS / D('banks'));                  // mm²; pieces in a machine
/* under one bank: how much of the room the controls take, and the most sums a second beside them, by the ways (doors) down */
const WAYS = [128, 256, 512, 1024], CONTROL = [0.046, 0.107, 0.197, 0.402], SUMS = [256, 204.8, 153.6, 102.4];
const between = (list, ways) => { const u = Math.max(0, Math.min(2.999999, Math.log2(ways / WAYS[0]))), i = Math.floor(u), t = (ways - WAYS[i]) / (WAYS[i + 1] - WAYS[i]); return list[i] + (list[i + 1] - list[i]) * t; };
export const controls = ways => between(CONTROL, ways);
const FINE = F('h100-measured', 'sums') * 1e12 / BIG;      // sums a second on a mm² of the finest line: today's big chip with all that is on it
const OLD = making('layers-before', 'layers'), KEEPS = 55; // layers of an old line; and of a memory line, a guess
const DAY = lapOf(LINE).parts.line.days / LAYERS, JOIN = 6;   // days a layer, as in today's line; days to join, thin and cut, a guess
const WAFER = 60 * BIG;                                    // mm² of a wafer that become chips: about sixty big ones
export const STORED = 0.95;                                // guess: of a hundred pieces of memory, tried and mended, so many are good
export const JOINED = Math.exp(-making('whole-or-tried', 'particles') * PIECE / 100);   // no particle between the two

export const START = { where: 0, ways: MOST, answers: 32, tried: 0 };
const today = answers => runEngine(wait, { answers }).values.words;

/* where: 0 in the memory, 1 beneath, by an old line, 2 beneath, by the visitor's own; ways: down from each bank; tried: whether
   pieces are tried before they are joined; line, houses: days a new chip takes through the visitor's line, and in the houses beside it */
export function madeAs({ where, ways, answers, tried, line, houses }) {
  const good = goodAfter(GOAL.years * YEAR / (line + houses)), small = good ** (PIECE / BIG);   // a small piece meets fewer faults than a large one
  const read = BANKS * ways * D('rate') / 8, room = BANKS * D('room') * (1 - controls(ways)), sums = where === 2 ? room * FINE : BANKS * between(SUMS, ways) * 1e9;
  const parts = where ? { road: (WORD.mind + answers * WORD.said) / read, sums: answers * WORD.sums / sums, rest: WORD.rest } : null;
  const words = parts ? 1 / Object.values(parts).reduce((a, b) => a + b, 0) : runEngine(wait, { answers, machine: 1 }).values.words;
  /* what it takes of the finest line, faulty ones counted: the big chip, and the pieces beneath the memory */
  const pairs = JOINED * (tried ? 1 : STORED), below = where === 2 ? PIECES * PIECE / (small * pairs) : 0, silicon = BIG / good + below, machines = WAFER / silicon;
  const days = where === 0 ? KEEPS * DAY + houses : (where === 1 ? OLD * DAY : line) + JOIN + houses;
  const was = today(answers), wafers = WAFER / (BIG / good);
  return { words, all: words * answers, parts, silicon, machines, perWafer: machines * words * answers, days, good: where ? 100 * pairs * (tried ? 1 : where === 2 ? small : STORED) : 100 * STORED, today: { words: was, machines: wafers, perWafer: wafers * was * answers }, inMemory: runEngine(wait, { answers, machine: 1 }).values.words };
}

export default {
  id: 'made',
  about: 'What memory that adds becomes when its adders are made in one place or another: how fast it writes, and how many come out of a wafer',
  source: 'the law of engines/wait.js; adders in and under memory from Li and others (ISCA 2025); the line from engines/lap.js',
  inputs: {
    where: { unit: 'where its adders are made: 0 in the memory, 1 an old line, 2 the visitor\'s', range: [0, 2], default: START.where }, ways: { unit: 'ways down from each bank', range: [FEWEST, MOST], default: START.ways },
    answers: { unit: 'answers at once', range: [1, FITS], default: START.answers }, tried: { unit: '1 if pieces are tried before they are joined', range: [0, 1], default: START.tried },
    line: { unit: 'days through the visitor\'s line', range: [1, 1e5], default: lapOf(LINE).parts.line.days }, houses: { unit: 'days in the houses beside it', range: [1, 1000], default: lapOf(LINE).days - lapOf(LINE).parts.line.days }
  },
  outputs: { words: { unit: 'words a second for each answer', kind: 'modeled' }, perWafer: { unit: 'words a second from one wafer of the finest line', kind: 'modeled' }, machines: { unit: 'machines from that wafer', kind: 'modeled' }, days: { unit: 'days until a change is a chip', kind: 'modeled' }, good: { unit: 'good pieces in a hundred', kind: 'modeled' } },
  run(input) {
    const m = madeAs(input), faster = m.words >= m.today.words, more = m.perWafer >= m.today.perWafer;
    return { values: { words: m.words, perWafer: m.perWafer, machines: m.machines, days: m.days, good: m.good }, passes: faster && more, why: !faster ? 'slow' : more ? 'works' : 'dear', verdict: !faster ? "Today's machine writes faster." : more ? 'It writes faster, and more comes out of a wafer.' : 'It writes faster, but fewer come out of a wafer.', tradeoffs: ['Adders made with the memory cost nothing more, and read everything again for every answer.', 'More ways down leave less room for adders.', 'The finest adders use up wafers that would have been big chips.'] };
  }
};
