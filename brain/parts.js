/* What can be borrowed from the brain, one part or both, and what today's machine does with it: judged by the law of the race
   (engines/wait.js), for as many answers at once as the visitor asks for. The words of each part: words/en/brain.js, borrow.

   gate: the gate of the brain's Switch lies in today's (places/brain/joined.js, engines/borrow.js); its voltage is in the hand.
   contact: the contact points of its Block, which remember and work in one place. What comes nearest to them and has been built is memory
   that adds, so the machine becomes that one, with the lab's own plates (places/stack/adds.js) and its own numbers. How many answers it is
   asked for is in the hand.
   both: the gate then lies in the memory's own switches, and does there what it could not do alone. */

import { waitAt, joules, aSecond } from '../lab/numbers.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import borrow, { JOINED } from '../engines/borrow.js';
import { CHIPS } from '../engines/copies.js';
import { V_TOP } from '../engines/clock.js';
import { runEngine } from '../engines/contract.js';

const layerOf = id => LAYERS.findIndex(l => l.id === id);
/* layer: where it is taken and where it lies; grips: what it is taken hold of by; hand: what can be changed there; made: which of the lab's
   machines it makes, by its number; from: who says so */
export const PARTS = {
  gate: { layer: layerOf('switch'), grips: ['arm', 'middle'], hand: 'supply', made: 0, goal: 'pull', from: ['steep-and-unlike', 'joined-in-silicon'] },
  contact: { layer: layerOf('blocks'), grips: ['contact', 'ending'], hand: 'answers', made: 1, goal: 'memory', from: ['memory-with-adders', 'memory-that-adds'] }
};
export const partAt = k => Object.keys(PARTS).find(p => PARTS[p].layer === k) ?? null;
/* what can lie in the machine at once, by its name in the address and in the words */
export const SETS = { gate: ['gate'], contact: ['contact'], both: ['gate', 'contact'] };
export const setOf = parts => Object.keys(SETS).find(k => SETS[k].length === parts.length && SETS[k].every(p => parts.includes(p))) ?? null;
/* and what it is without one of them */
export const without = (set, part) => setOf(SETS[set].filter(p => p !== part));
/* where the machine is held up. With both, the rows of the memory can be what takes longest: they lie at the Block */
const WHERE = MACHINES.map(m => ({ ...m.troubles, opens: 'blocks', dies: 'switch' }));

const kept = new Map();
/* set: which parts, or null for the machine as it is. all: words a second for all answers; problem: at which layer it is held up */
export function judge(set, { supply, answers }) {
  const has = SETS[set] ?? [], gate = has.includes('gate'), m = Math.max(0, ...has.map(p => PARTS[p].made)), v = Math.round(supply * 100) / 100, key = `${set}|${gate ? v : ''}|${answers}`;
  if (!kept.has(key)) {
    const r = gate ? runEngine(borrow, { supply: v, joined: JOINED, answers, machine: m }) : null, w = r ? { ...r.values, limit: r.limit } : waitAt(answers, m);
    kept.set(key, { all: w.all, energy: w.energy, busy: w.busy / 100, passes: r?.passes ?? true, cheap: w.cheap ?? 1, pace: w.pace, quick: w.quick ?? 1, alive: r ? Math.round(w.alive / 100 * CHIPS) : CHIPS, problem: layerOf(WHERE[m][w.limit]), supply: v, answers });
  }
  return kept.get(key);
}
/* the numbers its sentences name. alone: what the contacts do without the gate */
export function numbersOf(set, now) {
  const j = judge(set, now), was = judge(null, now);
  return { joules: joules(j.energy), was: joules(was.energy), after: aSecond(j.all), before: aSecond(was.all), alone: aSecond(judge('contact', now).all), sooner: String(Math.round(j.all / was.all)), volts: j.supply.toFixed(2), top: V_TOP.toFixed(2), alive: j.alive, chips: CHIPS, answers: now.answers };
}
/* which sentence is said of it (words/en/brain.js, borrow): at the layer of a part, or at the whole (null) */
export function saysOf(set, part, now) {
  const j = judge(set, now), was = judge(null, now), top = now.supply > V_TOP - 0.02, behind = j.all < was.all, whole = !part;
  if (set === 'contact') return `contact.${behind ? 'many' : now.answers > 1 ? 'more' : whole ? 'whole' : 'first'}`;
  if (!j.passes) return `gate.${whole ? 'wholeDies' : 'dies'}`;
  if (set === 'gate') return `gate.${top ? (whole ? 'wholeFirst' : 'first') : whole ? 'whole' : 'saves'}`;
  if (behind && part !== 'gate') return whole ? 'both.many' : 'contact.many';
  if (j.problem === layerOf('package')) return `both.${part === 'contact' ? 'blocksFew' : whole ? 'few' : 'switchFew'}`;
  return part !== 'contact' ? `both.${whole ? 'whole' : 'switch'}` : j.problem === layerOf('blocks') ? 'both.blocks' : 'contact.more';
}
