/* Today's machine with a nerve cell's way of adding: a contact lets through a share of what pushes on it, and where the lines of many contacts join,
   the flows are one flow. That is the sum, without an adder, and without a row of memory that has to open. Chips that do it have been built and
   measured (engines/data/brain.js, contacts-that-sum and contacts-in-depth).

   A word then waits for what is left: what the big chip does besides, what has been said, which still lies in its memory and comes over the
   road (engines/wait.js), and one pass through each layer of the mind. What it costs is room. A contact holds one number and stays where it is, so
   a whole mind has to lie there, spread out. close: how closely the contacts lie, from the chip that was built first to the densest piece measured.

   Ours: that a layer needs four such steps, one after another; that so many chips, side by side, are as good as one, and that sending from chip to
   chip and keeping them awake is free; and that such inexact sums are good enough for a mind of this size. Nobody has built one so large. */

import { figure } from './data/facts.js';
import { ofBrain } from './data/brain.js';
import { PIECES } from './data/beneath.js';
import { NUMBERS, FITS } from './today.js';

const F = (id, k) => figure(id, k).value, SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6;   // GB: what has been said, for one answer
export const TILE = 144, FIRST = ofBrain('contacts-that-sum', 'holds') * 1e6 / ofBrain('contacts-that-sum', 'area'), DENSEST = ofBrain('contacts-in-depth', 'close') * 1e6;   // mm2 of one chip; numbers in a square millimetre
const STEPS = 4, PASS = F('gemma-4-31b', 'layers') * STEPS * ofBrain('contacts-that-sum', 'step') * 1e-6;   // ms: a word goes once through every layer
const SUMS = 2 * NUMBERS / (ofBrain('contacts-that-sum', 'perWatt') * 1e12);   // J a word, for all of its sums
/* how many chips hold the whole mind: of ordinary memory, of memory that adds, of memory that lies on its adders, and of these */
export const chipsFor = { today: Math.ceil(F('one-mind', 'size') / (F('hbm3-area', 'holds') / F('a100-package', 'chips'))), adds: Math.ceil(F('one-mind', 'size') / F('memory-with-adders', 'holds')), beneath: Math.ceil(F('one-mind', 'size') / (F('h100-measured', 'holds') / PIECES)), cells: close => Math.ceil(NUMBERS / (closeAt(close) * TILE)) };
export const closeAt = u => FIRST * (DENSEST / FIRST) ** u;   // the slider goes by times, not by steps

export default {
  id: 'cells',
  about: 'What today\'s machine does when its contacts do the sums: how fast it writes, what a word takes, and how many chips it needs',
  source: 'The law of engines/wait.js, and two chips that were measured (engines/data/brain.js)',
  inputs: { answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, close: { unit: '0 the first chip, 1 the densest piece', range: [0, 1], default: 0 } },
  outputs: { all: { unit: 'words a second for all of them', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }, ms: { unit: 'ms for a word', kind: 'modeled' }, busy: { unit: '% of the time its contacts add', kind: 'modeled' }, chips: { unit: 'chips', kind: 'modeled' } },
  run({ answers, close }) {
    const rest = F('one-mind', 'rest'), road = answers * SAID / F('h100-measured', 'road') * 1000, ms = rest + road + PASS, all = answers / ms * 1000, energy = F('word-measured', 'awake') / all + F('word-measured', 'read') * SAID + SUMS, chips = chipsFor.cells(close);
    return { values: { all, energy, ms, busy: PASS / ms * 100, chips }, limit: 'room', passes: true, verdict: `It is quick, and needs ${chips} chips.`, tradeoffs: ['Nothing is fetched, so everything has to lie there.', 'The closer the contacts, the fewer chips, and the harder to make them alike.'] };
  }
};
