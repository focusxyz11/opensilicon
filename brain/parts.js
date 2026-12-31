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
   veins: the vessels of its Machine (places/brain/veins.js, engines/veins.js). Alone they change nothing but how warm it is, and how fast the water
   runs in them is in the hand: their pump has to be paid for, and they need room.
   web: the web of its Mind, whose contacts go on changing while it works (places/brain/learns.js, engines/learns.js, brain/learner.js). It makes nothing
   quicker: with it the machine can do something else, and the law of the race has nothing to say about that.
   folded: both of these; the one is what the other needs.
   Any of them lie in the machine together, except that a cell needs no contact and no gate beside it. What stays, stays, and what the last one
   changed is said (saysOf). All of it is one law: engines/mix.js. */

import mix from '../engines/mix.js';
import { waitAt, joules, aSecond } from '../lab/numbers.js';
import { serves } from '../lab/needs.js';
import { LAYERS, MACHINES } from '../lab/atlas.js';
import { closeAt } from '../engines/cells.js';
import { FLOW, WIRES, tallOf } from '../engines/veins.js';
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
  veins: { layer: layerOf('machine'), grips: ['tree'], hand: 'stream', made: 0, goal: null, from: ['water-between-chips', 'driving-water', 'room-for-water'] },
  web: { layer: layerOf('mind'), grips: ['web'], hand: 'ease', made: 0, goal: null, from: ['own-answers-guard', 'rest-guards', 'large-ones-forget'] }
};
/* the parts beside which one cannot lie: a cell brings contacts of its own, and there is no switch in its sum */
const NOT = { cell: ['contact', 'gate'], contact: ['cell'], gate: ['cell'] };
export const beside = (parts, p) => [...parts.filter(q => q !== p && !NOT[p]?.includes(q)), p];
/* the layers that a borrowed cell makes others of */
export const CELL = ['package', 'chip', 'blocks', 'gate', 'switch'];
/* the layers other than its own where a borrowed part has something to say */
export const BESIDE = { cell: CELL, fold: ['package'] };
export const partAt = k => Object.keys(PARTS).find(p => PARTS[p].layer === k) ?? null;
/* what can lie in the machine at once, by its name in the address and in the words: the first few have one of their own, the others are called by
   their parts, `gate+fold`, always in the same order */
export const NAMED = { gate: ['gate'], contact: ['contact'], both: ['gate', 'contact'], cell: ['cell'], fold: ['fold'], veins: ['veins'], folded: ['fold', 'veins'], web: ['web'] };
const ORDER = Object.keys(PARTS), called = parts => ORDER.filter(p => parts.includes(p)).join('+'), BY = Object.fromEntries(Object.entries(NAMED).map(([k, l]) => [called(l), k]));
export const setOf = parts => { const n = called(parts); return n ? BY[n] ?? n : null; };
/* the parts of such a name; of one that means nothing, null */
export const partsOf = set => { if (!set) return []; if (NAMED[set]) return NAMED[set]; const l = set.split('+'); return l.every(p => p in PARTS) && l.reduce((a, p) => beside(a, p), []).length === l.length ? ORDER.filter(p => l.includes(p)) : null; };
export const without = (set, part) => setOf(partsOf(set).filter(p => p !== part));
/* where a machine is held up, by what it was made: today's, memory that adds, a cell, or a pile */
const kindOf = has => (has.includes('cell') ? 3 : has.includes('contact') ? 1 : has.includes('fold') ? 2 : 0);
const WHERE = [0, 1, 2].map(m => ({ ...MACHINES[m].troubles, road: m === 2 ? 'blocks' : 'package', hot: 'package', opens: 'blocks', dies: 'switch' })).concat({ room: 'package' });

const kept = new Map();
/* set: which parts, or null for the machine as it is. all: words a second for all answers; warm: °C where it is warmest; hot: that is what stops it;
   room: chips that hold the mind, and piles, the places they stand on; problem: at which layer it is held up */
export function judge(set, { supply, answers, room = 0, high = 4, stream = 1 }) {
  const has = partsOf(set), v = Math.round(supply * 100) / 100, key = [set, has.includes('gate') ? v : '', answers, has.includes('fold') ? high : '', has.includes('cell') ? room.toFixed(3) : '', has.includes('veins') ? stream.toFixed(3) : ''].join('|');
  if (!kept.has(key)) {
    if (kept.size > 4000) kept.clear();
    const r = runEngine(mix, { answers, supply: has.includes('gate') ? v : V_TOP, high, close: room, stream, ...Object.fromEntries(has.filter(p => p !== 'web').map(p => [p, 1])) }), w = r.values;
    kept.set(key, { all: w.all, energy: w.energy, busy: w.busy / 100, warm: w.warmest, hot: r.limit === 'hot', room: w.chips, piles: w.piles, passes: r.passes, limit: r.limit, cheap: w.cheap, pace: w.pace, quick: w.quick, pump: w.pump, alive: Math.round(w.alive / 100 * CHIPS), problem: layerOf(WHERE[kindOf(has)][r.limit]), supply: v, answers });
  }
  return kept.get(key);
}
/* how such a machine does for somebody who needs one (lab/needs.js), told as the lab tells it of its own. Its price is that of the lab's machine it comes
   nearest to, for nobody has priced these parts. Of a cell nobody knows the price of so many chips, nor how many words its inexact sums change */
export function servedBy(who, set, now) {
  const has = partsOf(set), j = judge(set, now), n = now.answers;
  return serves(who, { answers: n, written: n, all: j.all, words: j.all / n, energy: j.energy, warmest: j.warm, limit: j.limit, machine: has.includes('contact') ? 1 : has.includes('fold') ? 2 : 0, share: 1, guess: has.length > 0, unknown: has.includes('cell') ? ['cost', 'changed'] : [] });
}
const degrees = t => `${Math.round(t)} °C`, two = n => { const d = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / d) * d; };
export const about = n => two(n).toLocaleString('en');
const nearly = n => (n >= 1e6 ? `${(two(n) / 1e6).toFixed(1)} million` : about(n));
/* the numbers its sentences name. alone: what the contacts do without the gate, or the fold without the vessels; than: the machine it is held against, if
   not today's */
export function numbersOf(set, now, than = null) {
  const j = judge(set, now), was = judge(null, now), o = judge(than, now);
  return { joules: joules(j.energy), was: joules(was.energy), after: aSecond(j.all), before: aSecond(was.all), alone: aSecond(judge(set === 'folded' ? 'fold' : 'contact', now).all), warmAlone: degrees(judge('fold', now).warm), sooner: String(Math.round(j.all / was.all)), volts: j.supply.toFixed(2), top: V_TOP.toFixed(2), alive: j.alive, chips: CHIPS, answers: now.answers, room: about(j.room), roomNow: about(was.room), piles: about(j.piles), warm: degrees(j.warm), warmNow: degrees(was.warm), high: now.high ?? 4, pump: aSecond(j.pump), flow: aSecond(FLOW * (now.stream ?? 1)), tall: tallOf(now.high ?? 4, true).toFixed(1), dry: tallOf(now.high ?? 4, false).toFixed(1), wires: about(WIRES), close: nearly(closeAt(now.room ?? 0)),
    thenAll: aSecond(o.all), thenJoules: joules(o.energy), thenWarm: degrees(o.warm), thenPiles: about(o.piles) };
}
/* what is other between two machines, the most telling first: how fast, what a word takes, how warm, how much room; or nothing to speak of */
export function changed(set, than, now) {
  const a = judge(set, now), b = judge(than, now), by = (x, y, much = 0.02) => Math.abs(x / y - 1) > much && aSecond(x) !== aSecond(y);
  if (!a.passes) return 'dies';
  if (by(a.all, b.all)) return a.all > b.all ? 'faster' : 'slower';
  if (a.piles !== b.piles && Math.abs(a.piles / b.piles - 1) > 0.02 && (partsOf(set).includes('cell') || partsOf(than).includes('cell'))) return 'places';
  if (partsOf(set).includes('veins') !== partsOf(than).includes('veins') && Math.abs(a.warm - b.warm) >= 1.5) return a.warm < b.warm ? 'cooler' : 'warmer';   // what vessels are for is said first
  if (by(a.energy, b.energy, 0.04)) return a.energy < b.energy ? 'cheaper' : 'dearer';
  return Math.abs(a.warm - b.warm) >= 1.5 ? (a.warm < b.warm ? 'cooler' : 'warmer') : 'nothing';
}
/* the measure in which a part shows best what it does in this machine */
export const measureOf = (set, part, now) => ({ faster: 'all', slower: 'all', cheaper: 'energy', dearer: 'energy', cooler: 'warm', warmer: 'warm', places: 'piles' })[changed(set, without(set, part), now)] ?? { gate: 'energy', veins: 'warm' }[part] ?? 'all';
/* two that meet, and what comes only of that. It is said where one of them does clearly more because the other is there */
export const MEET = ['gate+contact', 'gate+fold', 'contact+veins', 'fold+veins'];
function because(set, p, now) {
  const gain = s => judge(s, now).all / judge(without(s, p), now).all, all = gain(set);
  const best = partsOf(set).filter(q => q !== p).map(q => [called([p, q]), all / gain(without(set, q))]).filter(([n, more]) => MEET.includes(n) && more > 1.05).sort((a, b) => b[1] - a[1])[0];
  return best?.[0] ?? null;
}
/* which sentences are said of it (words/en/brain.js, borrow), each by its key, joined by `&`: at the layer of a part, or at the whole (null). last: the
   part that was moved last, or null if they came together. alone: no table stands beside it, so how the whole of it does beside today's is said too. A machine that has a name of its own has words of its own; of any other it is said what the part, or the last move, did
   to it, why, if two of them did it together, and what holds it up now */
export function saysOf(set, part, now, last = null, alone = false) {
  const j = judge(set, now), was = judge(null, now), top = now.supply > V_TOP - 0.02, behind = j.all < was.all, whole = !part, here = j.problem === layerOf('package') ? `&mix.now.${j.limit}` : '';   // whoever was sent to the Package to see what holds the machine up is told
  if (part && !(part in PARTS)) { if (partsOf(set).includes('cell')) return part === 'package' ? (partsOf(set).includes('fold') ? 'mix.piled' : `cell.${j.room < 100 ? 'packageNear' : 'package'}`) : `cell.${part}`; if (!['fold', 'folded'].includes(set)) return `mix.package&mix.now.${j.limit}`; }
  if (part === 'web') return 'web.start';
  if (set === 'web') return 'web.whole';
  if (whole && last === 'web') return partsOf(set).includes('web') ? 'mix.learns' : 'mix.learnt';
  if (set === 'cell') return `cell.${whole ? 'whole' : now.answers > 1 ? 'more' : 'first'}`;
  if (set === 'fold') return `fold.${whole ? (j.hot ? 'wholeHot' : 'whole') : part === 'package' ? (j.hot ? 'packageHot' : `package${here}`) : now.answers > 1 ? 'more' : 'first'}`;
  if (set === 'veins') return `veins.${j.hot ? 'slow' : j.warm > was.warm ? 'worse' : whole ? 'whole' : 'lead'}`;
  if (set === 'folded') return j.hot ? `folded.${part === 'package' ? 'slowPackage' : 'slow'}` : part === 'package' ? `folded.package${here}` : part === 'fold' ? 'folded.fold' : j.all < 1.02 * judge('fold', now).all ? 'folded.few' : `folded.${whole ? 'whole' : 'veins'}`;
  if (set === 'contact') return `contact.${behind ? 'many' : now.answers > 1 ? 'more' : whole ? 'whole' : 'first'}`;
  if (!j.passes) return `gate.${whole ? 'wholeDies' : 'dies'}`;
  if (set === 'gate') return `gate.${top ? (whole ? 'wholeFirst' : 'first') : whole ? 'whole' : 'saves'}`;
  if (set === 'both' && !j.hot) {
    if (behind && part !== 'gate') return whole ? 'both.many' : 'contact.many';
    if (j.problem === layerOf('package')) return `both.${part === 'contact' ? 'blocksFew' : whole ? 'few' : 'switchFew'}`;
    return part !== 'contact' ? `both.${whole ? 'whole' : 'switch'}` : j.problem === layerOf('blocks') ? 'both.blocks' : 'contact.more';
  }
  const has = partsOf(set), p = part ?? last, than = thanOf(set, part, last), did = changed(set, than, now), pair = did === 'faster' && !p ? has.map(q => because(set, q, now)).find(Boolean) : did === 'faster' && has.includes(p) ? because(set, p, now) : did === 'places' && (!p || has.includes(p)) ? 'cell+fold' : null, [at, before, then] = [j, was, judge(than, now)].map(v => aSecond(v.all));
  if (alone && whole && p && at !== before && then !== before) return `mix.${did}&mix.${did === 'faster' || did === 'slower' ? 'today' : 'all'}`;
  return `mix.${did}&${pair && !j.hot ? `mix.why.${pair}` : `mix.now.${j.limit}`}`;
}
/* and at the web, by what the small mind knows after so many days: how much of the boy's, and of what it knew; [0 to 1, 0 to 1]. rest: whether it rests at all */
export const webSays = ({ his, old }, day, rest) => `web.${day < 1 ? 'start' : his < 0.6 ? (old < 0.85 ? 'soon' : 'stiff') : old < 0.85 ? (rest ? 'less' : 'forgets') : old < 0.92 ? 'nearly' : 'both'}`;
/* the machine that such a sentence compares with: this one without the part, or with it again if it was taken out; today's, if all of them came together */
export const thanOf = (set, part, last) => { const has = partsOf(set), p = part ?? last; return p ? (has.includes(p) ? without(set, p) : setOf(beside(has, p))) : null; };
