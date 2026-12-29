/* Two numbers added by falling stones. What is fallen is a 1. For every digit a line of stones leads to the next, larger digit; where both numbers have a 1, a finger pushes its first stone; where one of them has, the line stands
   ready, and falls when the carry comes; where neither has, there are no stones, and a carry ends there. At the end of each line the last stone turns the digit of the answer over: it was put up as if nothing were carried. So people
   set up the digits, and the stones carry. How long a stone takes to reach the next was measured; that it does from the first stone on, and that a digit holds nothing up, is ours. */

import { figure } from './data/facts.js';

export const DIGITS = 4, EACH = 6, MOST = 2 ** DIGITS - 1, STEP = figure('how-fast-dominoes-fall', 'step').value;   // stones in a line; s from one stone to the next
const digit = (n, i) => Math.floor(n / 2 ** i) % 2;

/* every stone, by its line and its place in it, and which one it is to fall, counted in steps from the push, or never; and when each digit is turned */
export function setUp(a, b) {
  const stones = [], turns = [Infinity]; let carry = Infinity;   // when the carry is at this digit
  for (let i = 0; i < DIGITS; i++) {
    const n = digit(a, i) + digit(b, i), from = n === 2 ? 0 : n === 1 ? carry : Infinity;
    if (n) for (let k = 0; k < EACH; k++) stones.push({ line: i, k, at: from + k + 1 });
    carry = from + EACH; turns.push(carry);
  }
  return { stones, turns, first: turns.map((_, i) => (digit(a, i) + digit(b, i)) % 2) };
}

export default {
  id: 'topple',
  about: 'Two numbers added by lines of dominoes: which stones are down, what the answer reads, and how long it has taken',
  source: 'First principles: a carry goes on where one of two digits is 1; the time from stone to stone is measured (engines/data/facts.js, how-fast-dominoes-fall)',
  inputs: { a: { unit: 'a number', range: [0, MOST], default: 11 }, b: { unit: 'a number', range: [0, MOST], default: 5 }, steps: { unit: 'steps since the push, each from one stone to the next', range: [0, DIGITS * EACH], default: DIGITS * EACH } },
  outputs: { down: { unit: 'stones that are down', kind: 'modeled' }, reads: { unit: 'what the answer reads', kind: 'modeled' }, seconds: { unit: 's since the push', kind: 'modeled' }, sum: { unit: 'what it reads in the end', kind: 'modeled' } },
  run({ a, b, steps }) {
    const { stones, turns, first } = setUp(a, b), now = t => first.reduce((n, d, i) => n + (turns[i] <= t ? 1 - d : d) * 2 ** i, 0), sum = now(DIGITS * EACH);
    return { values: { down: stones.filter(s => s.at <= steps).length, reads: now(steps), seconds: steps * STEP, sum }, stones, turns, first, verdict: `The answer reads ${now(steps)}.`, tradeoffs: ['Nothing has to be fed while it falls, and it adds only once.'] };
  }
};
