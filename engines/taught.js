/* A thing that is taught by being shown. A net of pieces that conduct: each is one switch, and how far it is open is what it knows. What goes in is laid on some of its
   ends as a voltage, and the rest settles by itself: where it settles is the answer. To teach it, the end where the answer stands is pulled towards the right one. Every piece
   feels only its own two ends, before and after the pull, and opens or shuts a little by that. No piece knows what is being learned, and nothing works it out for them.

   It fails as no machine before it: it cannot stop learning. A piece should come to rest once the answer is right, for then it feels the same before the pull and after it. But none
   of them measures that quite fairly. So each goes on opening a little, or shutting, for as long as learning is switched on. What the answer needs is held in place, and all the rest
   wanders. That is more than losing the old to the new, as any net does (engines/learns.js): shown two things by turns, it walks round and round between them, though there is a place
   where both would be right, and it would walk away from that place if it began there.

   It is no noise: it goes round the same way every time. And there is a way out that was tried: always pull equally hard, and for a shorter time the nearer it is.

   The law of a piece, how fast it learns and how unfairly each compares: engines/data/facts.js, a-net-that-teaches-itself and it-never-settles (both measured, on nets that were
   built). The one here is the smallest of them: two pieces that learn and one that does not. Ours, and so guesses:
   - that each piece is always equally unfair; in the real one that changes a little with what it is shown;
   - that the even pull helps here too: it was tried where things had to be told apart, with answers near nothing; and how long it lasts (SOON);
   - how close is close enough (KNOWS).
   Left out: what a piece forgets when nobody teaches it, for its makers only say that it does; and somebody still has to choose what is shown, and to switch learning on and off. */

import { figure } from './data/facts.js';

const N = k => figure('a-net-that-teaches-itself', k).value, B = k => figure('it-never-settles', k).value;
const OPENS = B('opens'), LEARNS = B('learns'), LEAST = N('least'), MOST = B('widest');   // V where a piece begins to conduct; V a second for each V squared; V, between which it can be set
export const STEP = N('step') / 1e6, PIECES = N('pieces'), UNFAIR = [B('one'), B('other')];   // s that one thing is shown; pieces of the larger net; V a second by which each of two pieces goes on by itself
const HIGH = B('high'), LOW = B('low');   // V at the two ends that are held
export const TASKS = [{ in: HIGH, want: B('first') }, { in: LOW, want: B('second') }];   // V that goes in, and V that should come out
const THIRD = 1 / (B('third') * B('conducts'));   // V: how open a piece would be that conducts as well as the third
const EVEN = B('pull'), SOON = STEP / 0.1;   // V: the even pull, as it was tried; s of it for each V that the answer is off
export const KNOWS = 15;   // mV

/* where the answer settles: what comes in through the three pieces goes out through them. A piece conducts the less, the higher its ends stand */
export function settles([a, b], v) {
  const p = a - OPENS, q = b - OPENS, half = (p + q + THIRD) / 2, all = p * LOW + q * HIGH - (LOW ** 2 + HIGH ** 2) / 2 + THIRD * v;
  return half - Math.sqrt(half ** 2 - all);
}
/* what one showing does to the two pieces. bias: how unfair they are, 1 as measured; even: pulled always equally hard */
export function shown(at, { in: v, want }, { bias = 1, even = false } = {}) {
  const free = settles(at, v), off = want - free, pulled = free + (even ? EVEN * Math.sign(off) : off), time = even ? Math.min(STEP, SOON * Math.abs(off)) : STEP;
  return at.map((g, i) => { const end = i ? HIGH : LOW; return Math.min(MOST, Math.max(LEAST, g + time * (LEARNS * ((end - free) ** 2 - (end - pulled) ** 2) + bias * UNFAIR[i]))); });
}
/* mV that each of the two answers is off */
export const offBy = at => TASKS.map(t => 1000 * Math.abs(t.want - settles(at, t.in)));
/* a whole round once it goes the same way every time: how the two pieces stand after each showing, first one thing, then the other, `turn` seconds each */
export function round({ turn, bias, even }, from = [4, 4]) {
  const each = Math.max(1, Math.round(turn / STEP)), rounds = Math.ceil(Math.max(12, 1 / (2 * each * STEP))); let at = from, way = [];
  for (let r = 0; r < rounds; r++) { way = []; for (const t of TASKS) for (let i = 0; i < each; i++) way.push(at = shown(at, t, { bias, even })); }
  return { way, each };
}

/* what a whole net of 32 pieces takes: J while it is taught for a second, and for an answer, whose time is that of settling */
export const TEACHING = PIECES * N('teaching') / 1000, ANSWER = PIECES * N('answer') * 1e-12, SETTLES = N('settles') * 1e-6;

export default {
  id: 'taught',
  about: 'A net that learns in what it is made of, shown two things by turns: how much it has lost of the one while it was shown the other',
  source: 'Coupled learning: Dillavou, Beyer, Stern, Liu, Miskin and Durian, PNAS 2024; why it never settles: Dillavou, Guzman, Liu and Durian 2025 (facts.js, a-net-that-teaches-itself and it-never-settles)',
  inputs: {
    turn: { unit: 's that it is shown one thing before the other', range: [STEP, 1], default: 0.1 },
    bias: { unit: 'times as unfair as the pieces that were measured', range: [0, 2], default: 1 },
    even: { unit: '1 if it is always pulled equally hard, and the shorter the nearer it is', range: [0, 1], default: 0 }
  },
  outputs: {
    first: { unit: 'mV that the first answer is off, after the second was shown', kind: 'modeled' }, second: { unit: 'mV that the second is off, after the first was shown', kind: 'modeled' },
    now: { unit: 'mV that an answer is off just after it was shown', kind: 'modeled' }, walks: { unit: 'V that the pieces move in a turn', kind: 'modeled' }
  },
  run({ turn, bias, even }) {
    const { way, each } = round({ turn, bias, even: even >= 0.5 }), [a, b] = [way[each - 1], way.at(-1)], first = offBy(b)[0], second = offBy(a)[1], now = Math.max(offBy(a)[0], offBy(b)[1]), both = Math.max(first, second) <= KNOWS;
    return {
      values: { first, second, now, walks: Math.hypot(a[0] - b[0], a[1] - b[1]) },
      verdict: both ? 'It knows both.' : now <= KNOWS ? 'It knows what it was shown last, and has lost the other.' : 'It knows neither.',
      tradeoffs: ['The longer it is shown one thing, the more it loses of the other.', 'While it learns it takes many thousand times as much as when it answers.', 'Pulled always equally hard it comes to rest, if each showing is the shorter the nearer it is.'],
      passes: both, way, each
    };
  }
};
