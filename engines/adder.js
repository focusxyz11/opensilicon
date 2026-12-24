/* The plainest adder there is, gate by gate: a step for each digit, nine NAND gates to a step, and the carry of each step
   goes into the next. Every gate takes the same time to answer, so the whole of it is followed tick by tick, a tick being
   one gate's time: until the carry has come by, the answer reads something else. How long a tick is depends on the voltage
   alone (engines/clock.js). Computed, not measured: a real gate is slower the more it feeds. */

import clock, { V_TOP, V_LOW } from './clock.js';
import { runEngine } from './contract.js';
import { DIGITS, NANDS } from './word.js';

export { DIGITS, NANDS };
export const MOST = 2 ** DIGITS - 1;
/* what each of a step's nine gates listens to: the two digits, the carry that comes in, or another gate of the step. The
   eighth gives the digit of the answer, the ninth the carry */
export const FEEDS = [['a', 'b'], ['a', 0], ['b', 0], [1, 2], [3, 'c'], [3, 4], ['c', 4], [5, 6], [0, 4]];
export const SUM = 7, CARRY = 8;

const digit = (n, i) => Math.floor(n / 2 ** i) % 2;
/* what every gate says one tick after `was` */
function tick(was, a, b) {
  const now = new Uint8Array(was.length);
  for (let i = 0; i < DIGITS; i++) {
    const of = { a: digit(a, i), b: digit(b, i), c: i ? was[(i - 1) * NANDS + CARRY] : 0 };
    FEEDS.forEach(([x, y], k) => { const v = q => (typeof q === 'number' ? was[i * NANDS + q] : of[q]); now[i * NANDS + k] = v(x) && v(y) ? 0 : 1; });
  }
  return now;
}
/* two numbers are put in: what every gate says at each tick from then on, until nothing changes any more. from: what they
   said before; with none, the adder has been at rest on 0 and 0 */
export function follow(a, b, from = null) {
  const out = [from ?? follow(0, 0, new Uint8Array(DIGITS * NANDS)).at(-1)];
  for (let t = 0; t < DIGITS * NANDS; t++) {
    const next = tick(out.at(-1), a, b);
    if (next.every((v, i) => v === out.at(-1)[i])) break;
    out.push(next);
  }
  return out;
}
/* the number the answer reads when the gates say this, the last carry with it */
export const reads = gates => { let n = gates[(DIGITS - 1) * NANDS + CARRY] * 2 ** DIGITS; for (let i = 0; i < DIGITS; i++) n += gates[i * NANDS + SUM] * 2 ** i; return n; };
/* the most digits any one carry goes through on its way: it is made where both digits are 1, and goes on for as long as
   exactly one of the two is */
export function furthest(a, b) {
  let most = 0, now = 0;
  for (let i = 0; i < DIGITS; i++) { const n = digit(a, i) + digit(b, i); now = n === 2 ? 1 : n === 1 && now ? now + 1 : 0; most = Math.max(most, now); }
  return most;
}

export default {
  id: 'adder',
  about: 'Two numbers added by a row of gates: what comes out, how far a carry runs, and how long it takes',
  source: 'First principles: nine NAND gates for each digit (engines/word.js), each as slow as its voltage makes it (engines/clock.js)',
  inputs: { a: { unit: 'a number', range: [0, MOST], default: 0 }, b: { unit: 'a number', range: [0, MOST], default: 0 }, supply: { unit: 'V', range: [V_LOW, V_TOP], default: V_TOP } },
  outputs: {
    sum: { unit: 'the answer', kind: 'modeled' }, far: { unit: 'digits the longest carry goes through', kind: 'modeled' },
    ticks: { unit: "gates' times until the answer stands", kind: 'modeled' }, longer: { unit: 'times as long as at its fastest', kind: 'modeled' }
  },
  run({ a, b, supply }) {
    const all = follow(a, b), sum = reads(all.at(-1)), far = furthest(a, b), longer = 1 / runEngine(clock, { supply }).values.pace;
    return { values: { sum, far, ticks: all.length - 1, longer }, verdict: `The answer stands after ${all.length - 1} gates' times, each ${longer.toFixed(1)} times as long as at ${V_TOP} V.`, tradeoffs: ['The plainest adder is the smallest, and every digit waits for the one before it.'] };
  }
};
