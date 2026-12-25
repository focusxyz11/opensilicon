/* Numbers that flow: a machine with no memory beside its chips. Each chip holds a small part of the mind right among its adders, so a
   mind lies over hundreds of them: every layer of it in a group of chips of its own, the groups one after the other. A word goes
   from group to group until it is written. What each group has read and added is handed on, and never fetched.

   How long a word takes is the law of every machine (engines/wait.js): reading, adding, and all the rest, one after the other, and
   what handing on takes. The rest, what a group does besides, is worked out from a machine that was measured: a mind of 70 billion
   numbers on 576 chips. That it goes with the layers is a guess, as it is for today's.

   It is held up in two ways that no fetching machine knows.
     idle   only the group where a word is has anything to do. Asked for few answers, most of the chips wait for their turn: when they
            wait longer than they work, that is what holds the machine up.
     full   what an answer has said has to lie on the chips too, and beside the mind there is hardly any room. More chips bring more.

   Guessed: that a layer needs three handings on, that a chip takes as much while it waits as at work, for nobody says what it takes
   then, and that as much of its memory can be used as of today's. The mind has 16 bits to a number, as everywhere in the lab. */

import { figure } from './data/facts.js';
import { warmestOf } from './warm.js';

const F = (id, k) => figure(id, k).value, C = k => F('memory-on-the-chip-only', k), HANDS = 3;   // to the next group, and twice among its own
export const STAGES = F('gemma-4-31b', 'layers'), HOLDS = C('holds') / 1000;   // groups, one for each layer; GB on a chip
const POWER = C('power'), AREA = F('chips-in-strips', 'wide') * F('chips-in-strips', 'long');   // W; mm²
export const CHIPS = [5, 6, 8, 12, 16].map(each => each * STAGES);   // from as few as hold the mind to as many in a group as the largest such machine has
const MIND = F('one-mind', 'size'), SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6, USABLE = F('answer-in-memory', 'usable') / 100;   // GB, as in engines/today.js
export const roomFor = chips => Math.floor((chips * HOLDS * USABLE - MIND) / SAID);   // answers that find room beside the mind
/* what the mind takes of the memory of so many chips, and what the answers do that are written: shares of what can be used */
export function takenOf(chips = CHIPS[0], answers = 1) { const all = chips * HOLDS * USABLE; return { mind: Math.min(1, MIND / all), said: Math.min(answers, roomFor(chips)) * SAID / all }; }
/* s for a word, without the rest: numbers of 16 bits, over so many layers and chips; many: answers that a group has at once */
const partsFor = (numbers, layers, chips, many = 1) => { const each = chips / layers; return { road: 2 * numbers / (C('inside') * 1e12 * each), sums: many * 2 * numbers / (C('sums') * 1e12 * each), talk: layers * HANDS * F('a-row-of-chips', 'hop') * 1e-9 }; };
const total = p => Object.values(p).reduce((a, b) => a + b, 0), M = k => F('seventy-billion-in-a-row', k);
const REST = (1 / F('words-from-a-row', 'words') - total(partsFor(M('numbers'), M('layers'), M('chips')))) / M('layers') * STAGES;   // s for a word

const AWAKE = F('word-measured', 'awake'), WARM = warmestOf(POWER * F('nvidia-h100', 'die') / AREA);   // W that the law gives every package for being on; °C: each chip's heat leaves through a roof of its own

/* the same things as todayAt (engines/today.js) says. Every chip is on, whatever it does */
export function flowsAt({ answers, chips }) {
  const room = roomFor(chips), n = Math.min(answers, room), waits = Math.max(0, 1 - n / STAGES);
  return { n, room, kept: 0, leaves: 0, part: { ...partsFor(MIND * 1e9 / 2, STAGES, chips, Math.max(1, n / STAGES)), rest: REST }, packages: chips, idle: 100 * waits, more: POWER - AWAKE, warm: WARM, limit: most => (answers > room ? 'full' : waits > 0.5 ? 'idle' : most) };
}

export default {
  id: 'flows',
  about: 'A mind laid over hundreds of chips: how many answers find room, how long a word takes, and how much of the machine waits',
  source: "The data sheet of the GroqCard; Bitar and others on the machines built of it, MLSys 2026; the speed of one with a mind of 70 billion numbers (facts.js); the law is the lab's",
  inputs: { answers: { unit: 'answers at once', range: [1, 1000], default: 1 }, chips: { unit: 'chips the mind lies on', range: [CHIPS[0], CHIPS.at(-1)], default: CHIPS[0] } },
  outputs: { room: { unit: 'answers that find room', kind: 'modeled' }, ms: { unit: 'ms for a word', kind: 'modeled' }, idle: { unit: '% of the chips that wait, on average', kind: 'modeled' }, waiting: { unit: 'chips that wait, on average', kind: 'modeled' }, price: { unit: 'million $ for all the chips, each at what a shop asked for one', kind: 'modeled' } },
  run(input) {
    const f = flowsAt(input), ms = total(f.part) * 1000, waiting = f.idle / 100 * input.chips;
    return { values: { room: f.room, ms, idle: f.idle, waiting, price: input.chips * F('price-of-a-chip-alone', 'one') / 1e6 }, verdict: `${Math.round(waiting)} of ${input.chips} chips wait.`, tradeoffs: ['More chips bring room for more answers, and more of them stand idle when few are asked for.'] };
  }
};
