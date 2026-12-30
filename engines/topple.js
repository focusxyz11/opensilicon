/* Two numbers added by falling stones. What is fallen is a 1. For every digit a line of stones leads to the next, larger digit; where both numbers have a 1, a finger pushes its first stone; where one of them has, the line stands
   ready, and falls when the carry comes; where neither has, there are no stones, and a carry ends there. A digit of the answer is blank until it is known whether a carry comes to it: it is
   shown once two stones of its own line are down, or, if it has none, as soon as it is known. Whether both numbers, one or neither have a 1 is seen beforehand, where the stones are set up; the stones carry. How long a stone
   takes to reach the next was measured; that it does from the first stone on, and that a digit holds nothing up, is ours. */

import { figure } from './data/facts.js';

export const DIGITS = 4, EACH = 6, MOST = 2 ** DIGITS - 1, STEP = figure('how-fast-dominoes-fall', 'step').value;   // stones in a line; s from one stone to the next
const digit = (n, i) => Math.floor(n / 2 ** i) % 2;

/* every stone, by its line and its place in it, and which one it is to fall, counted in steps from the push, or never; what the answer is, digit by digit, and from which step on each is shown */
export function setUp(a, b) {
  const stones = [], digits = [], shown = []; let carry = Infinity, known = 0;   // when the carry is at this digit, if one comes; when it is known whether it does
  for (let i = 0; i < DIGITS; i++) {
    const n = digit(a, i) + digit(b, i), from = n === 2 ? 0 : n === 1 ? carry : Infinity; digits.push((n + (carry < Infinity ? 1 : 0)) % 2); shown.push(known + (n ? 2 : 0));
    if (n) for (let k = 0; k < EACH; k++) stones.push({ line: i, k, at: from + k + 1 });
    carry = from + EACH; known = n === 2 ? EACH : n === 1 ? known + EACH : 0;
  }
  digits.push(carry < Infinity ? 1 : 0); shown.push(known);
  return { stones, digits, shown };
}

export default {
  id: 'topple',
  about: 'Two numbers added by lines of dominoes: which stones are down, how much of the answer is shown, and how long it has taken',
  source: 'First principles: a carry goes on where one of two digits is 1; the time from stone to stone is measured (engines/data/facts.js, how-fast-dominoes-fall)',
  inputs: { a: { unit: 'a number', range: [0, MOST], default: 11 }, b: { unit: 'a number', range: [0, MOST], default: 5 }, steps: { unit: 'steps since the push, each from one stone to the next', range: [0, DIGITS * EACH], default: DIGITS * EACH } },
  outputs: { down: { unit: 'stones that are down', kind: 'modeled' }, shown: { unit: 'digits of the answer that are shown', kind: 'modeled' }, seconds: { unit: 's since the push', kind: 'modeled' }, sum: { unit: 'the answer', kind: 'modeled' } },
  run({ a, b, steps }) {
    const { stones, digits, shown } = setUp(a, b), there = shown.filter(t => t <= steps).length;
    return { values: { down: stones.filter(s => s.at <= steps).length, shown: there, seconds: steps * STEP, sum: digits.reduce((n, d, i) => n + d * 2 ** i, 0) }, stones, digits, shown, verdict: `${there} of ${DIGITS + 1} digits are there.`, tradeoffs: ['Nothing has to be fed while it falls, and it adds only once.'] };
  }
};
