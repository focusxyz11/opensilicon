/* Today's machine, for engines/wait.js: how long each part of a word takes in it, and what a word costs in energy, with all that a
   hand can change in it (lab/sliders.js). A new slider is an input in CHANGES, whose default is the machine as it is, and its word in
   todayAt; its law stands in an engine of its own.

     road     how wide the road is
     supply   the voltage of its switches: the sums and the rest get slower (engines/clock.js) and cheaper; the memory does not notice
     guests   in the sheets of its switches: they open later or sooner, and leak less or more (engines/strays.js)
     broad    how wide those sheets are: narrower gates are slower, cheaper, and more of them find room (engines/width.js)
     bits     how fine the numbers of its mind are (engines/fine.js): coarser ones are less to read, and leave room for more answers
     share    how many packages write a word together: each reads and adds its part, and then they have to meet (engines/share.js)
     keeps    how much the chip keeps on itself: less has to cross the road, and fewer calculators are left (engines/keeps.js)
     serves   how many adders one memory serves: a reading is shared by as many answers, if there are so many (engines/serves.js)
     stacks   how many stacks of memory are in place: each has a part of the road and of the room

   An answer that finds no room beside the mind is not written. Where the mind itself finds none, nothing is. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import clock, { V_TOP, V_LOW } from './clock.js';
import fine from './fine.js';
import keep from './keeps.js';
import serve from './serves.js';
import { meets } from './share.js';
import strays from './strays.js';
import width from './width.js';

const F = (id, k) => figure(id, k).value, M = k => F('h100-measured', k);
export const MIND = F('one-mind', 'size'), SAID = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6;   // GB: what the mind has learned, and one answer
export const NUMBERS = MIND * 1e9 / 2, SUMS = 2 * NUMBERS, ROAD = M('road') / 1000;   // numbers of 16 bits; sums for one word; TB a second, of today's machine
export const REST = F('one-mind', 'rest') / 1000, PER_SUM = F('sums-measured', 'perSum') * 1e-12;   // s; J
export const READ = F('word-measured', 'read'), KEPT = M('memoryPower') / M('road');   // J/GB: what a byte takes all the way in, and the memory's own part of it
const LEAKS = F('leaking-away', 'share') / 100 * F('nvidia-h100', 'power');   // W: what of all it may take leaks away in a package that is on: ours, for no maker says it
const STACKS = F('nvidia-h100', 'stacks'), roomFor = (mind, part) => Math.floor((M('holds') * part * F('answer-in-memory', 'usable') / 100 - mind) / SAID);   // answers that find room beside a mind, in so much of today's memory
export const FITS = roomFor(MIND, 1);

export const CHANGES = {
  road: { unit: 'TB a second', range: [1, 22], default: ROAD }, supply: { unit: 'V', range: [V_LOW, V_TOP], default: V_TOP },
  guests: strays.inputs.guests, broad: width.inputs.broad, bits: fine.inputs.bits, share: { unit: 'packages that write one word together', range: [1, 8], default: 1 }, stacks: { unit: 'stacks of memory in place', range: [0, STACKS], default: STACKS },
  keeps: keep.inputs.keeps, serves: serve.inputs.serves
};

/* n: how many answers are written; room: how many would find room; part: s for each part of a word; sum: s for the sums at full pace; leaves: J for a word, without what
   being awake takes; kept: J of it in the memory; packages; off: % of the words that are others; limit: what holds it up, by its longest part; more: W a package takes for being on, over what it does as it is */
export function todayAt({ answers, road, supply, bits, share, stacks, guests, broad, keeps, serves }) {
  const { size: mind, off } = runEngine(fine, { bits }).values, room = roomFor(mind, share * stacks / STACKS), n = Math.max(1, Math.min(answers, room));
  const g = runEngine(strays, { guests, supply }).values, gate = runEngine(width, { broad }).values, pace = runEngine(clock, { supply }).values.pace * g.pace * gate.pace, cheap = (supply / V_TOP) ** 2, wide = road * 1000 * share * Math.max(1, stacks) / STACKS, talk = meets(share);
  const { left, kept } = runEngine(keep, { keeps }).values, block = runEngine(serve, { serves, answers: n }).values, read = mind / n + SAID - kept / n, sum = n * SUMS / (M('sums') * 1e12) / share / gate.many / left / block.many;
  const part = { road: n * read / wide, sums: sum / (1 - block.wait) / pace, rest: REST / pace, ...(talk && { talk }) };
  /* switches made slow hold it up when, at their fastest, something else would */
  const slowed = most => pace < 1 && most !== 'road' && part.road >= Math.max(sum, REST);
  return { n, room: Math.max(0, room), part, sum, pace, packages: share, off, kept: KEPT * read, leaves: (KEPT + (READ - KEPT) * cheap) * read + PER_SUM * SUMS * cheap * gate.flip * block.takes, more: LEAKS * (g.leak * gate.leak - 1), limit: most => (room < 1 ? 'lost' : answers > room ? 'full' : slowed(most) ? 'dim' : most === 'road' && n >= room ? 'full' : most) };
}

export default {
  id: 'today',
  about: "How many answers find room in today's machine, and how long a word takes in it, with what a hand changed",
  source: 'The figures of one mind on one H100 (facts.js); what each change does: the engine of each, named at the head',
  inputs: { answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, ...CHANGES },
  outputs: { room: { unit: 'answers', kind: 'modeled' }, ms: { unit: 'ms for a word', kind: 'modeled' } },
  run(input) {
    const { room, part } = todayAt(input), ms = Object.values(part).reduce((a, b) => a + b, 0) * 1000;
    return { values: { room, ms }, verdict: `A word takes ${ms.toFixed(1)} ms, and ${room} answers find room.`, tradeoffs: ['What gives time takes something else: room, energy, money, or words that are right.'] };
  }
};
