/* What can be borrowed from the brain, one part at a time, and what today's machine does with it: judged by the law of the race
   (engines/wait.js), for as many answers at once as the visitor asks for. The words of each part: words/en/brain.js, borrow.

   gate: the gate of the brain's Switch lies in today's (places/brain/joined.js, engines/borrow.js); its voltage is in the hand.
   contact: the contact points of its Block, which remember and work in one place. What comes nearest to them and has been built is memory
   that adds, so the machine becomes that one, with the lab's own plates (places/stack/adds.js) and its own numbers. How many answers it is
   asked for is in the hand. */

import { waitAt, joules, aSecond } from '../lab/numbers.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import borrow, { JOINED } from '../engines/borrow.js';
import { CHIPS } from '../engines/copies.js';
import { V_TOP } from '../engines/clock.js';

const layerOf = id => LAYERS.findIndex(l => l.id === id);
/* layer: where it is taken and where it lies; grips: what it is taken hold of by; hand: what can be changed there; made: which of the lab's
   machines it makes, by its number; from: who says so */
export const PARTS = {
  gate: { layer: layerOf('switch'), grips: ['arm', 'middle'], hand: 'supply', made: 0, goal: 'pull', from: ['steep-and-unlike', 'joined-in-silicon'] },
  contact: { layer: layerOf('blocks'), grips: ['contact', 'ending'], hand: 'answers', made: 1, goal: 'memory', from: ['memory-with-adders', 'memory-that-adds'] }
};
export const partAt = k => Object.keys(PARTS).find(p => PARTS[p].layer === k) ?? null;

const kept = new Map();
/* part: which one, or null for the machine as it is. all: words a second for all answers; problem: at which layer it is held up */
export function judge(part, { supply, answers }) {
  const v = Math.round(supply * 100) / 100, key = `${part}|${part === 'gate' ? v : ''}|${answers}`;
  if (!kept.has(key)) {
    const m = part ? PARTS[part].made : 0, r = part === 'gate' ? borrow.run({ supply: v, joined: JOINED, batch: 1, answers }) : null, w = r ? { ...r.values, limit: r.limit } : waitAt(answers, m);
    kept.set(key, { all: w.all, energy: w.energy, busy: w.busy / 100, passes: r?.passes ?? true, cheap: w.cheap ?? 1, pace: w.pace, alive: r ? Math.round(w.alive / 100 * CHIPS) : CHIPS, problem: layerOf(MACHINES[m].troubles[w.limit]), supply: v, answers });
  }
  return kept.get(key);
}
/* the numbers its sentences name */
export function numbersOf(part, now) {
  const j = judge(part, now), was = judge(null, now);
  return { joules: joules(j.energy), was: joules(was.energy), after: aSecond(j.all), before: aSecond(was.all), sooner: String(Math.round(j.all / was.all)), volts: j.supply.toFixed(2), top: V_TOP.toFixed(2), alive: j.alive, chips: CHIPS, answers: now.answers };
}
/* which sentence is said of it: at its own layer, and at the whole */
export function saysOf(part, now, whole) {
  const j = judge(part, now), was = judge(null, now);
  if (part === 'gate') return now.supply > V_TOP - 0.02 ? (whole ? 'wholeFirst' : 'first') : whole ? (j.passes ? 'whole' : 'wholeDies') : j.passes ? 'saves' : 'dies';
  return j.all < was.all ? 'many' : now.answers > 1 ? 'more' : whole ? 'whole' : 'first';
}
