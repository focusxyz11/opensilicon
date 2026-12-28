/* A mind cast in metal: what it has learned is not kept in a memory but laid as wire, in two layers of metal of a chip that is otherwise
   the same for every mind. Nothing is fetched, nothing has to be on so as to be remembered, and nothing can be changed.

   How long a word takes is worked back from the one that was built, a mind of 8 billion numbers on one chip: so much for each of its layers, and ours has
   more of them. The same sum for a far larger mind comes out within half of what its makers simulated (tests/cast.test.js). Our mind takes as many
   chips as have room for its numbers, and a word passes through all of them.

   It is held up by neither road nor heat. It gets old. It came out of the factory two months after its mind was learned, and there it stays, while
   better minds of its size come: four of them in the nine months since ours, each on its day. After the last one that is known, more are guessed to come as often as
   they did, each better by what a straight line through them gains. All other machines read a new mind in within minutes.

   And the longer it is kept, the more words pay for it. So whoever makes it anew at once pays much, and whoever waits talks to an old mind.

   Guessed: that time goes with the layers; that answers take turns, for nobody says how many can be written at once; that half of the switches that hold no number are memory
   that can be written, six to a digit, where what the answers have said has to lie; and the price of a chip, worked back from what the makers say a
   million words cost when it is made anew every year and never rests. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import { AWAKE, NUMBERS, SAID } from './today.js';
import { warmestOf } from './warm.js';
import fine from './fine.js';

const F = (id, k) => figure(id, k).value, C = k => F('a-mind-in-metal', k), L = k => F('minds-that-came-after', k), DAYS = 365.25, MONTH = DAYS / 12, HOURS = DAYS * 24;
export const LAYERS = F('gemma-4-31b', 'layers'), HOLDS = C('numbers'), CHIPS = Math.ceil(NUMBERS / 1e9 / HOLDS), BITS = C('bits');   // chips for one mind
export const LATE = C('months'), LONGEST = 24, YEARLY = C('kept');   // months: how old its mind is when it comes; how far time can be pulled; how long its makers count on
export const secondsFor = layers => layers / (C('words') * C('layers'));   // for a word of a mind with so many layers
const WRITABLE = (C('switches') - HOLDS) / 2 / 6 / 8;   // GB on a chip that can be written
export const ROOM = Math.floor(CHIPS * WRITABLE * F('answer-in-memory', 'usable') / 100 / SAID);
export const CHIP = C('million') / 1e6 * C('words') * HOURS * 3600 - C('power') / 1000 * HOURS * F('price-of-power', 'kwh') * F('power-for-power', 'each');   // $
const WARM = warmestOf(C('power') * F('nvidia-h100', 'die') / C('die')), OFF = runEngine(fine, { bits: BITS }).values.off;

/* the better minds of its size, each { day, points, known }, in days since ours was learned */
const KNOWN = [1, 2, 3, 4].map(i => ({ day: L(`day${i}`), points: L(`points${i}`), known: true })), APART = L('span') / (L('all') - 1), LAST = KNOWN.at(-1);
export const dayOf = months => (LATE + months) * MONTH, OURS = L('ours');
export const LATER = [...KNOWN, ...Array.from({ length: Math.floor((dayOf(LONGEST) - LAST.day) / APART) }, (_, i) => ({ day: LAST.day + (i + 1) * APART, points: LAST.points + L('gain') * (i + 1) * APART / DAYS, known: false }))];
export const newerAt = months => LATER.filter(m => m.day <= dayOf(months));
export const guessed = months => dayOf(months) > LAST.day + MONTH / 2;   // from here on nobody knows which will come

/* the same things as todayAt (engines/today.js) says; used: months over which it is paid off, with the one that runs; newer: better minds that have come */
export function castAt({ answers, months }) {
  const n = Math.min(answers, ROOM);
  return { n, room: ROOM, kept: 0, leaves: 0, part: { road: 0, sums: n * secondsFor(LAYERS), talk: n * CHIPS * F('a-row-of-chips', 'hop') * 1e-9 }, packages: CHIPS, more: C('power') - AWAKE, warm: WARM, off: OFF, used: months + 1, newer: newerAt(months).length, limit: () => (answers > ROOM ? 'full' : 'old') };
}

export default {
  id: 'cast',
  about: 'A mind laid as wire in a chip: how old it has become, and what a word costs by then',
  source: "What Taalas says of its chip, by EE Times; the minds that came after ours, by Epoch AI (facts.js); the sums are the lab's",
  inputs: { months: { unit: 'months since it came out of the factory', range: [0, LONGEST], default: 0 } },
  outputs: { age: { unit: 'months since its mind was learned', kind: 'modeled' }, newer: { unit: 'better minds of its size that have come', kind: 'modeled' }, behind: { unit: 'points on a scale of what minds can do', kind: 'modeled' }, price: { unit: '$ for all the chips of one mind', kind: 'modeled' } },
  run({ months }) {
    const all = newerAt(months);
    return { values: { age: LATE + months, newer: all.length, behind: (all.at(-1)?.points ?? OURS) - OURS, price: CHIPS * CHIP }, verdict: `${all.length} better minds have come.`, tradeoffs: ['The longer it is kept, the less a word costs, and the older is what it knows.'] };
  }
};
