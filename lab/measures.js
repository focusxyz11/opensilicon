/* What the machines on the stack may be judged by, one at a time: the visitor turns from one to the next over the race
   (kit/frame.js). Each: id, its words in words/en/lab.js (measures); of, its number for a machine as waitAt tells it
   (lab/numbers.js); show, that number in words; less, where less of it is better; undared, where half or twice of it would say nothing (lab/dare.js); guess, for which machines (all, or those that
   nobody has built) it is one; so is what a slider makes of a machine past all that was measured. To add one: its engine, a line here, its words. */

import { runEngine } from '../engines/contract.js';
import cost from '../engines/cost.js';
import slips from '../engines/slips.js';
import { ROOM } from '../engines/warm.js';
import { aSecond, joules } from './numbers.js';

const two = v => Number(v.toPrecision(2)).toLocaleString('en-US');
export const MEASURES = [
  { id: 'speed', guess: 'others', of: w => w.all, show: v => aSecond(v) },
  { id: 'energy', less: true, guess: 'others', of: w => w.energy, show: v => joules(v) },
  { id: 'cost', less: true, guess: 'others', of: w => runEngine(cost, { all: w.all / w.share, each: w.all / w.share * w.energy, machine: w.machine }).values.million, show: v => `$${v < 10 ? Number(v.toPrecision(2)).toFixed(2) : Math.round(v)}` },
  { id: 'slips', guess: 'all', of: w => runEngine(slips, { answers: w.written, machine: w.machine, bits: w.bits }).values.years, show: two },
  { id: 'heat', less: true, undared: true, guess: 'all', of: w => w.warmest - ROOM, show: v => `${Math.round(v + ROOM)} °C` }
];
/* how a machine does by a measure: its number, and that in words, with a guess marked; none, where no chip is left that works */
export const judged = (m, w) => { if (w.none) return { v: 0, said: null }; const v = m.of(w); return { v, said: `${m.guess === 'all' || (m.guess && w.machine) || w.guess ? '≈ ' : ''}${m.show(v)}` }; };
