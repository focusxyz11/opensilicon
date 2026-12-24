/* One lap of a factory: from a new set of masks, through the line, to a tested chip that says what to change. A factory learns
   once a lap, so what counts is how long a lap takes, and most of a lap is waiting.

   The wait before a machine is the ordinary law of queues: it grows with u / (1 - u), where u is how full the machine is kept
   (Kingman, 1961). A wafer waits for the others in its box too. Two numbers set the work of a layer, and one the length of a
   queue; with them the line takes about 125 days for a hundred layers in boxes of 25, and about 45 one wafer at a time. What is
   published is 120 and 50 (engines/data/making.js, one-at-a-time). */

import { making } from './data/making.js';

export const BOX = 25, LAYERS = making('layers-in-all', 'layers'), YEAR = 365;
const ALONE = making('one-at-a-time', 'hurried') / LAYERS;                                  // days of work a layer, for one wafer
const FULL_BOX = making('small-boxes', 'layer') / making('small-boxes', 'times');           // and for a box of 25, with no queue
const QUEUE = 0.314;   // guess: how strongly a line that varies as real ones do punishes being full; set so that an ordinary line takes a day and a quarter a layer
const HANDLED = 2;     // guess: taking a box to a machine and away costs as much of the machine as two wafers do
const HOUSES = { masks: { work: 4, full: 0.9 }, pack: { work: 9.5, full: 0.9 } };           // guess: days of work there, and how full a house runs that works for everyone
const ROAD = 3;        // guess: days for a parcel from one house to the next, far away
export const FIRST = making('laps-to-learn', 'first') / 100, GOOD = making('laps-to-learn', 'good') / 100;
const LAPS = (making('laps-to-learn', 'good') - making('laps-to-learn', 'first')) / making('laps-to-learn', 'lap');
/* the share of its faults that is left after each lap: what takes it from the first to the good in so many laps */
export const KEEPS = (Math.log(GOOD) / Math.log(FIRST)) ** (1 / LAPS);
export const TODAY = { full: 0.85, together: BOX, masks: 1, pack: 1 }, GOAL = { years: 2, wafers: 0.5 };

const slow = u => 1 + QUEUE * u / (1 - u), pace = n => n / (n + HANDLED);
/* a house beside the line is part of it, and as full as it is; far away it works for everyone, and there is a road each way */
const house = (h, far, u) => ({ work: h.work, queue: h.work * (slow(u) + (slow(h.full) - slow(u)) * far - 1), box: 0, road: 2 * ROAD * far });

/* full: how full the line is kept; together: how many wafers travel in a box; masks, pack: how far those houses are, 0 beside the line to 1 far away */
export function lapOf({ full, together, masks, pack }) {
  const work = ALONE * LAYERS, box = (FULL_BOX - ALONE) * LAYERS * (together - 1) / (BOX - 1);
  const parts = { masks: house(HOUSES.masks, masks, full), line: { work, box, queue: (work + box) * (slow(full) - 1), road: 0 }, pack: house(HOUSES.pack, pack, full) };
  const sum = p => p.work + p.box + p.queue + p.road, all = k => Object.values(parts).reduce((n, p) => n + p[k], 0);
  const days = Object.values(parts).reduce((n, p) => n + sum(p), 0), wafers = full * pace(together) / (TODAY.full * pace(TODAY.together));
  return { parts: Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, { ...p, days: sum(p) }])), days, work: all('work'), box: all('box'), queue: all('queue'), road: all('road'), wafers, waiting: parts.line.queue / LAYERS * wafers };
}
/* how many of a hundred chips are good after so many laps */
export const goodAfter = laps => FIRST ** (KEEPS ** laps);
export const yearsToGood = days => LAPS * days / YEAR;

export default {
  id: 'lap',
  about: 'How long a factory needs from a change to a tested chip, and how good its chips are after two years of such laps',
  source: 'the law of queues (Kingman, 1961), with the days a layer takes from Schmidt and others (2008) and Rapidus (2025), and the learning of each lap from the industry roadmap of 2003',
  inputs: { full: { unit: 'share of the time a machine is kept busy', range: [0.4, 0.97], default: TODAY.full }, together: { unit: 'wafers in a box', range: [1, BOX], default: BOX }, masks: { unit: 'how far, 0 beside the line', range: [0, 1], default: 1 }, pack: { unit: 'how far, 0 beside the line', range: [0, 1], default: 1 } },
  outputs: { days: { unit: 'days a lap', kind: 'modeled' }, good: { unit: 'good chips in 100, after two years', kind: 'modeled' }, wafers: { unit: 'times the wafers of today', kind: 'modeled' } },
  run(input) {
    const l = lapOf(input), good = goodAfter(GOAL.years * YEAR / l.days), learned = good >= GOOD, enough = l.wafers >= GOAL.wafers;
    return { values: { days: l.days, good: 100 * good, wafers: l.wafers }, passes: learned && enough, why: learned && enough ? 'works' : learned ? 'few' : 'slow', verdict: learned && enough ? 'It learns in time.' : learned ? 'It learns in time, and makes too little.' : 'It learns too slowly.', tradeoffs: ['A fuller line makes more wafers and learns more slowly.', 'Small boxes hurry, and each costs the machines more handling.'] };
  }
};
