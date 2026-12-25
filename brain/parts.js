/* What can be borrowed from the brain, and what today's machine does with it: judged by the law of the race
   (engines/wait.js), for as many answers at once as the visitor asks for. The words of each part: words/en/brain.js, borrow.

   gate: the gate of the brain's Switch lies in today's (places/brain/joined.js, engines/borrow.js); its voltage is in the hand.
   contact: the contact points of its Block, which remember and work in one place. What comes nearest to them and has been built is memory
   that adds, so the machine becomes that one, with the lab's own plates (places/stack/adds.js) and its own numbers. How many answers it is
   asked for is in the hand.
   both: the gate then lies in the memory's own switches, and does there what it could not do alone.
   cell: a whole nerve cell, with the contacts that come with it. They do the sum themselves (engines/cells.js), so no switch and no adder is left in
   it, and it takes the place of the other two. Its plates: places/brain/sums.js. What it needs is room, and that lies at the Package.
   fold: the folded sheet of its Chip. A flat chip can be laid on another, so the machine becomes the lab's third, with its adders beneath the
   memory (places/stack/beneath.js), and how high its piles stand is in the hand. What it needs is to stay cool.
   veins: the vessels of its Machine (places/brain/veins.js, engines/veins.js). Alone they change nothing but how warm it is.
   folded: both of these; the one is what the other needs. */

import veins from '../engines/veins.js';
import { warmestOf, ROOM } from '../engines/warm.js';
import { READ, SAID } from '../engines/today.js';
import { MOST } from '../engines/data/beneath.js';
import { figure } from '../engines/data/facts.js';
import { waitAt, joules, aSecond } from '../lab/numbers.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import borrow, { JOINED } from '../engines/borrow.js';
import cells, { chipsFor, closeAt } from '../engines/cells.js';
import { CHIPS } from '../engines/copies.js';
import { V_TOP } from '../engines/clock.js';
import { runEngine } from '../engines/contract.js';

const layerOf = id => LAYERS.findIndex(l => l.id === id);
/* layer: where it is taken and where it lies; grips: what it is taken hold of by; hand: what can be changed there; made: which of the lab's
   machines it makes, by its number; from: who says so */
export const PARTS = {
  gate: { layer: layerOf('switch'), grips: ['arm', 'middle'], hand: 'supply', made: 0, goal: 'pull', from: ['steep-and-unlike', 'joined-in-silicon'] },
  contact: { layer: layerOf('blocks'), grips: ['contact', 'ending'], hand: 'answers', made: 1, goal: 'memory', from: ['memory-with-adders', 'memory-that-adds'] },
  cell: { layer: layerOf('gate'), grips: ['body', 'listens', 'speaks'], hand: 'answers', made: 0, goal: null, from: ['contacts-that-sum', 'contacts-in-depth'] },
  fold: { layer: layerOf('chip'), grips: ['sheet', 'cut'], hand: 'answers', made: 2, goal: null, from: ['doors-or-adders', 'heat-through-chips'] },
  veins: { layer: layerOf('machine'), grips: ['heart', 'skin'], hand: 'answers', made: 0, goal: null, from: ['water-between-chips'] }
};
/* which of them can lie in the machine together: those of one family */
const FAMILY = { gate: 0, contact: 0, cell: 1, fold: 2, veins: 2 };
export const beside = (parts, p) => [...parts.filter(q => q !== p && FAMILY[q] === FAMILY[p]), p];
/* the layers that a borrowed cell makes others of */
export const CELL = ['package', 'chip', 'blocks', 'gate', 'switch'];
/* the layers other than its own where a borrowed part has something to say */
export const BESIDE = { cell: CELL, fold: ['package'] };
export const partAt = k => Object.keys(PARTS).find(p => PARTS[p].layer === k) ?? null;
/* what can lie in the machine at once, by its name in the address and in the words */
export const SETS = { gate: ['gate'], contact: ['contact'], both: ['gate', 'contact'], cell: ['cell'], fold: ['fold'], veins: ['veins'], folded: ['fold', 'veins'] };
export const setOf = parts => Object.keys(SETS).find(k => SETS[k].length === parts.length && SETS[k].every(p => parts.includes(p))) ?? null;
/* and what it is without one of them */
export const without = (set, part) => setOf(SETS[set].filter(p => p !== part));
/* where the machine is held up. With both, the rows of the memory can be what takes longest: they lie at the Block */
const WHERE = MACHINES.map(m => ({ ...m.troubles, opens: 'blocks', dies: 'switch' }));

/* how many chips hold the mind; what stands in the hand at the Package only changes that */
const roomOf = (set, close) => (set === 'cell' ? chipsFor.cells(close) : SETS[set]?.includes('contact') ? chipsFor.adds : SETS[set]?.includes('fold') ? chipsFor.beneath : chipsFor.today), kept = new Map();
const warmBy = (answers, m, energy) => { const w = waitAt(answers, m); return ROOM + (w.warmest - ROOM) * Math.min(1, energy / w.energy); };
/* set: which parts, or null for the machine as it is. all: words a second for all answers; problem: at which layer it is held up */
export function judge(set, { supply, answers, room = 0, high = 4 }) {
  return { ...timed(set, { supply, answers, high }), room: roomOf(set, room) };
}
const plain = (r, answers, v) => ({ cheap: 1, pace: 1, quick: 1, alive: CHIPS, passes: true, supply: v, answers, all: r.all, energy: r.energy, busy: r.busy / 100, warm: r.warmest });
function timed(set, { supply, answers, high }) {
  const has = SETS[set] ?? [], gate = has.includes('gate'), m = Math.max(0, ...has.map(p => PARTS[p].made)), v = Math.round(supply * 100) / 100, key = `${set}|${gate ? v : has.includes('fold') ? high : ''}|${answers}`;
  if (!kept.has(key)) {
    const keep = o => { kept.set(key, o); return o; };
    if (set === 'cell') { const { values: w } = runEngine(cells, { answers }); return keep({ ...plain({ ...w, warmest: warmestOf(w.all * READ * SAID + figure('word-measured', 'awake').value) }, answers, v), problem: layerOf('package') }); }
    if (has.includes('veins')) { const { values: w, limit } = runEngine(veins, { answers, machine: m, high }); return keep({ ...plain(w, answers, v), problem: layerOf(WHERE[m][limit]) }); }
    if (set === 'fold') { const w = waitAt(answers, 2, { high, ways: MOST, own: 1 }); return keep({ ...plain(w, answers, v), hot: w.limit === 'hot', problem: layerOf(WHERE[2][w.limit]) }); }
    const r = gate ? runEngine(borrow, { supply: v, joined: JOINED, answers, machine: m }) : null, w = r ? { ...r.values, limit: r.limit } : waitAt(answers, m);
    kept.set(key, { all: w.all, energy: w.energy, busy: w.busy / 100, passes: r?.passes ?? true, cheap: w.cheap ?? 1, pace: w.pace, quick: w.quick ?? 1, alive: r ? Math.round(w.alive / 100 * CHIPS) : CHIPS, warm: warmBy(answers, m, w.energy), problem: layerOf(WHERE[m][w.limit]), supply: v, answers });
  }
  return kept.get(key);
}
/* a machine with a borrowed gate is as much less warm as it takes less for a word */
const degrees = t => `${Math.round(t)} °C`, two = n => { const d = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / d) * d; };
export const about = n => two(n).toLocaleString('en');
const nearly = n => (n >= 1e6 ? `${(two(n) / 1e6).toFixed(1)} million` : about(n));
/* the numbers its sentences name. alone: what the contacts do without the gate */
export function numbersOf(set, now) {
  const j = judge(set, now), was = judge(null, now);
  return { joules: joules(j.energy), was: joules(was.energy), after: aSecond(j.all), before: aSecond(was.all), alone: aSecond(judge(set === 'folded' ? 'fold' : 'contact', now).all), warmAlone: degrees(judge('fold', now).warm), sooner: String(Math.round(j.all / was.all)), volts: j.supply.toFixed(2), top: V_TOP.toFixed(2), alive: j.alive, chips: CHIPS, answers: now.answers, room: about(j.room), roomNow: about(was.room), warm: degrees(j.warm), warmNow: degrees(was.warm), high: now.high ?? 4, close: nearly(closeAt(now.room ?? 0)) };
}
/* which sentence is said of it (words/en/brain.js, borrow): at the layer of a part, or at the whole (null); a cell has one at each layer it changes */
export function saysOf(set, part, now) {
  const j = judge(set, now), was = judge(null, now), top = now.supply > V_TOP - 0.02, behind = j.all < was.all, whole = !part;
  if (set === 'cell') return `cell.${whole ? 'whole' : part !== 'cell' ? (part === 'package' && j.room < 100 ? 'packageNear' : part) : now.answers > 1 ? 'more' : 'first'}`;
  if (set === 'fold') return `fold.${whole ? (j.hot ? 'wholeHot' : 'whole') : part === 'package' ? (j.hot ? 'packageHot' : 'package') : now.answers > 1 ? 'more' : 'first'}`;
  if (set === 'veins') return `veins.${whole ? 'whole' : 'lead'}`;
  if (set === 'folded') return part === 'package' ? 'folded.package' : part === 'fold' ? 'folded.fold' : j.all < 1.02 * judge('fold', now).all ? 'folded.few' : `folded.${whole ? 'whole' : 'veins'}`;
  if (set === 'contact') return `contact.${behind ? 'many' : now.answers > 1 ? 'more' : whole ? 'whole' : 'first'}`;
  if (!j.passes) return `gate.${whole ? 'wholeDies' : 'dies'}`;
  if (set === 'gate') return `gate.${top ? (whole ? 'wholeFirst' : 'first') : whole ? 'whole' : 'saves'}`;
  if (behind && part !== 'gate') return whole ? 'both.many' : 'contact.many';
  if (j.problem === layerOf('package')) return `both.${part === 'contact' ? 'blocksFew' : whole ? 'few' : 'switchFew'}`;
  return part !== 'contact' ? `both.${whole ? 'whole' : 'switch'}` : j.problem === layerOf('blocks') ? 'both.blocks' : 'contact.more';
}
