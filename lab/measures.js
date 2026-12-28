/* What the machines on the stack may be judged by, one at a time: the visitor turns from one to the next over the race
   (kit/frame.js). Each: id, its words in words/en/lab.js (measures); of, its number for a machine as waitAt tells it
   (lab/numbers.js); show, that number in words, and more, with one digit more; less, where less of it is better; undared, where half or twice of it would say nothing (lab/dare.js); guess, for which machines (all, or those that
   nobody has built) it is one; so is what a slider makes of a machine past all that was measured. To add one: its engine, a line here, its words. */

import { runEngine } from '../engines/contract.js';
import cost from '../engines/cost.js';
import slips from '../engines/slips.js';
import { ROOM } from '../engines/warm.js';
import { aSecond, joules } from './numbers.js';

const sig = (v, d) => v.toLocaleString('en-US', { minimumSignificantDigits: d, maximumSignificantDigits: d }), two = v => Number(v.toPrecision(2)).toLocaleString('en-US');
/* Two numbers that are set against each other never read the same: each is said as show says it, and with one digit more until they differ. (Whoever asks says it in words where they are as good as the same.) */
export function apart(a, b, show) {
  let x = show(a), y = show(b);
  for (let d = 2; x === y && a !== b && d < 7; d++) { x = sig(a, d); y = sig(b, d); }
  return [x, y];
}
/* and two that lie this near each other are the same, for whoever reads them */
export const SAME = 0.015;
export const MEASURES = [
  { id: 'speed', guess: 'others', of: w => w.all, show: v => aSecond(v), more: v => sig(v, 3) },
  { id: 'energy', less: true, guess: 'others', of: w => w.energy, show: v => joules(v), more: v => sig(v, 3) },
  { id: 'cost', less: true, guess: 'others', of: w => runEngine(cost, { all: w.all / w.share, each: w.all / w.share * w.energy, machine: w.machine, ...(w.used && { months: w.used }) }).values.million, show: v => `$${v < 10 ? Number(v.toPrecision(2)).toFixed(2) : Math.round(v)}`, more: v => `$${sig(v, 3)}` },
  { id: 'slips', guess: 'all', of: w => runEngine(slips, { answers: w.written, machine: w.machine, bits: w.bits }).values.years, show: two, more: v => sig(v, 3) },
  { id: 'heat', less: true, undared: true, guess: 'all', of: w => w.warmest - ROOM, show: v => `${Math.round(v + ROOM)} °C`, more: v => `${(v + ROOM).toFixed(1)} °C` }
];
/* how a machine does by a measure: its number, and that in words, with a guess marked; none, where no chip is left that works */
export const judged = (m, w, show = m.show) => { if (w.none) return { v: 0, said: null }; const v = m.of(w); return { v, said: `${m.guess === 'all' || (m.guess && w.machine) || w.guess ? '≈ ' : ''}${show(v)}` }; };
/* whether two of those read the same: a guess that is marked does not make it another number */
export const reads = (a, b) => a.said !== null && b.said !== null && a.said.replace('≈ ', '') === b.said.replace('≈ ', '');
/* and how several do that stand under one another: where two of them read the same and are not, both have one digit more */
export const judgedBeside = (m, all) => { const as = all.map(w => judged(m, w)); return as.map((a, i) => (a.said !== null && as.some(b => reads(b, a) && Math.abs(b.v / a.v - 1) >= SAME) ? judged(m, all[i], m.more) : a)); };
