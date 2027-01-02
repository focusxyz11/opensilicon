/* What a hand can change. Every slider has its one home here, one line each: kit/frame.js draws it, kit/app.js keeps what it is
   set to, and the same line stands behind a number that is pulled in the text. There is one slider for each layer, no more.

   To give a layer its slider, add its line; nothing in kit/ has to know of it.
     id      its key: what it is set to is `set.<id>` everywhere (a place's update and a plate's get `set`), and {<id>} in the words
     at      the addresses where it stands. The plate first, `gate/stack`, for that makes it a change of the machine; then the levels
             inside it where the picture answers to it. `package/stack~beneath`: it changes that other machine. A machine it is not
             listed for does not have it, and that is right where it would not be honest
     layer   for what is set in the picture and has no slider of its own, instead of at: `package/stack`, the layer it changes. Its
             place sets it by `pull(id, value)`, which every update is given (places/own.js)
     min, max, start      its ends, left and right, and how things are today; log: every step is a share more, not an amount;
             grid: only whole multiples of this; or, in place of all these but start, among: the few values there are, left to right
     show    what it is set to, in words; short, the same over the slider, where that should be shorter
     tells   what it gives up, where the race cannot say it: a line under the slider, { text, bad } or null, from how its machine does
             (waitAt) and all that is set (kit/app.js, answer), with `lined`: a word in sight has a line under it
     ages    it changes when, and not what: in the race such a machine is older, and not changed
     steps   how many, by the arrow keys. guess: from where on nobody has measured it, so that the race says ≈
   and its words, in lab.sliders of words/en/lab.js: do, what it is called; name, for whoever cannot see it; with, the name of the
   changed machine in the race. In the words of its layer `changed` may say what one word takes there then (words/en/switch.js).

   The law: a slider that changes a machine is an input of engines/wait.js with the same id, whose default is `start`, so that the
   machine left alone does as it did (tests/sliders.test.js). Changes add up: the law takes all of them at once, so a slider has to be
   right beside every other, and what the last one did is said by lab/why.js. */

import { word } from '../words/index.js';
import { figure } from '../engines/data/facts.js';

import { CHANGES, FITS, ROAD } from '../engines/today.js';
import { V_TOP, V_LOW } from '../engines/clock.js';
import { LOWEST, HIGHEST } from '../engines/warm.js';
import { MOST } from '../engines/data/beneath.js';
import flows, { CHIPS } from '../engines/flows.js';
import { LONGEST, guessed } from '../engines/cast.js';
import { AGAIN } from '../engines/analog.js';
import { MEETS } from '../engines/meet.js';
import { slowerAt } from './lessons.js';
import { KEEPS, LEAST, MOST as OPEN, NEW, OFTEN } from '../engines/taught.js';
import { visitorsOwn } from '../kit/visit.js';
import { LIMIT, SMALLEST, LARGEST } from '../engines/dark.js';
import { GOAL, lowestWith } from '../engines/copies.js';
import width, { WIDE, NARROWEST, WIDEST } from '../engines/width.js';
import { STRAY, FIVE, THREE } from '../engines/strays.js';
import { BITS } from '../engines/fine.js';
import { SHARES } from '../engines/share.js';
import { runEngine } from '../engines/contract.js';
import pack from '../engines/pack.js';
import keep, { TODAY as KEPT, MOST as MOST_KEPT } from '../engines/keeps.js';
import serve, { ADDERS } from '../engines/serves.js';
import hurry from '../engines/hurry.js';

const STACKS = CHANGES.stacks.default;
const MEASURED = figure('h100-measured', 'roadNext').value / 1000;   // TB a second: the widest road the law was held against, an H200's
const layersAt = road => runEngine(pack, { road }).values.layers;   // of wire, between the chip and its memory
const say = (k, n) => word(`lab.numbers.${k}`, { n });
export const sig2 = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
/* so many of a hundred */
export const ofHundred = x => (x > 99.5 ? word('lab.numbers.all') : x < 0.5 ? word('lab.numbers.none') : String(Math.round(x)));
export const volts = v => `${v.toFixed(2)} V`;
/* a road, in TB a second */
export const wide = v => say('perSecond', v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
export const count = n => n >= 1.05e10 ? say('billions', sig2(n / 1e9)) : n >= 9.5e9 ? say('tenBillion') : n >= 9.5e8 ? (n < 1.05e9 ? say('billion') : say('billions', (n / 1e9).toFixed(1))) : n >= 1e6 ? say('millions', sig2(n / 1e6).toLocaleString('en-US')) : sig2(n).toLocaleString('en-US');
export const span = y => (y === 1 ? say('year') : say('years', y));

/* the lowest voltage a chip lives at with so many guests, worked out once for each */
const lows = new Map();
export const low = n => lows.get(n) ?? lows.set(n, lowestWith(n)).get(n);
const hurried = a => runEngine(hurry, { glass: a.glass, reach: a.reach });   // memory that adds, with the switches a hand has made
const percent = x => `${Math.round(100 * x)}%`;
function toldOfSwitch(a) {
  if (a.reach === PULL.reach.start && a.glass === PULL.glass.start) return null;
  const { limit, values: { back } } = hurried(a);
  return limit === 'gives' ? { text: word('lab.sliders.glass.tells'), bad: true } : { text: word('lab.sliders.reach.tells', { back: back < 1 ? say('small') : `${Math.round(back)}%` }), bad: back > 30 };
}
let begun = null;   // the ways of the visitor's own machine, as this visit finds them: read when they are first asked for, for a link may have brought them (kit/visit.js)
export const SLIDERS = [
  /* the work: how much every machine is asked for */
  { id: 'answers', at: ['whole/stack', 'machine/real', 'machine/cutaway'], min: 1, max: FITS, start: 1, log: true, grid: 1, steps: 40, show: n => (n === 1 ? say('oneAnswer') : say('answers', n.toLocaleString('en-US'))), short: n => n.toLocaleString('en-US') },
  /* a layer each */
  { id: 'bits', at: ['mind/stack'], among: BITS, start: BITS[0], show: n => say('bits', n), short: n => (n === BITS[0] ? word('lab.sliders.bits.none') : word('lab.sliders.bits.to', { bits: say('bits', n) })), tells: (w, a) => (w.off ? { text: word(`lab.sliders.bits.${a?.lined ? 'lined' : 'tells'}`, { n: w.off < 10 ? w.off.toFixed(1) : Math.round(w.off) }), bad: w.off > 5 } : null) },
  { id: 'share', at: ['machine/stack'], among: SHARES, start: SHARES[0], show: n => (n === 1 ? say('onePackage') : say('packages', n)) },
  { id: 'road', at: ['package/stack', 'package/real', 'package/cutaway'], min: 1, max: 22, start: ROAD, log: true, steps: 60, show: (v, { stacks = STACKS } = {}) => wide(v * stacks / STACKS), guess: v => v > MEASURED, tells: (w, a) => (layersAt(a.road) > layersAt(ROAD) ? { text: word('lab.sliders.road.tells', { layers: layersAt(a.road), were: layersAt(ROAD) }) } : null) },
  { id: 'stacks', at: [], layer: 'package/stack', min: 0, max: STACKS, start: STACKS, grid: 1, steps: STACKS, show: n => (n === 1 ? say('oneStack') : say('stacksOf', n)) },
  { id: 'keeps', at: ['chip/stack'], min: KEPT, max: MOST_KEPT, start: KEPT, grid: 10, steps: 49, guess: v => v !== KEPT, show: v => `${v.toLocaleString('en-US')} MB`, tells: (w, a) => (a.keeps === KEPT ? null : { text: word('lab.sliders.keeps.tells', { chips: String(runEngine(keep, { keeps: a.keeps }).values.chips) }) }) },
  { id: 'serves', at: ['blocks/stack'], among: ADDERS, start: ADDERS[0], guess: v => v !== ADDERS[0], show: n => (n === 1 ? say('oneAdder') : say('adders', n)), tells: (w, a) => { if (a.serves === ADDERS[0]) return null; const { wait, takes } = runEngine(serve, { serves: a.serves, answers: w.written }).values, idle = wait * a.serves; return idle >= 0.05 ? { text: word(`lab.sliders.serves.${w.written === 1 ? 'one' : 'idle'}`, { idle: idle % 1 ? idle.toFixed(1) : idle, all: a.serves }), bad: wait > 0.5 } : { text: word('lab.sliders.serves.tells', { takes: percent(takes) }) }; } },
  { id: 'broad', at: ['gate/stack'], min: NARROWEST, max: WIDEST, start: WIDE, grid: 1, steps: WIDEST - NARROWEST, show: v => `${v} nm`, tells: (w, a) => { const { pace, many } = runEngine(width, { broad: a.broad }).values; return { text: word('lab.sliders.broad.tells', { takes: percent(1 / pace), many: percent(many) }) }; } },
  { id: 'supply', at: ['switch/stack', 'switch/real+heat'], min: V_LOW, max: V_TOP, start: V_TOP, grid: 0.01, steps: 58, show: volts, tells: (w, a) => ({ text: word(a.alive < a.fates.length / 2 ? 'lab.frame.worst' : 'lab.frame.alive', { alive: a.alive, all: a.fates.length, years: span(a.years) }), bad: !a.passes }) },
  { id: 'guests', at: ['atom/stack'], min: FIVE, max: THREE, start: STRAY, grid: 1, steps: THREE - FIVE, show: n => (n === STRAY ? say('strays') : n < 0 ? say('five', 1 - n) : say('three', n + 2)), tells: (w, a) => (volts(low(a.guests)) === volts(low(STRAY)) ? null : { text: word(`lab.sliders.guests.${low(a.guests) > low(STRAY) ? 'tells' : 'less'}`, { now: volts(low(a.guests)), was: volts(low(STRAY)) }), bad: low(a.guests) > low(STRAY) + 0.1 }) },
  { id: 'high', at: ['package/stack~beneath'], min: LOWEST, max: HIGHEST, start: LOWEST, grid: 1, steps: HIGHEST - LOWEST, show: n => say('piled', n) },
  /* the line between controls and adders, dragged in the picture (places/beneath); it begins where the visitor's own machine has it */
  { id: 'ways', at: [], layer: 'blocks/stack~beneath', get start() { return begun ??= visitorsOwn().ways ?? MOST; }, get among() { return [...new Set([256, 512, MOST, this.start])].sort((a, b) => a - b); }, show: n => n.toLocaleString('en-US') },
  /* the slow switch of memory that adds. Its skin is made thinner in the picture (places/keep), its way by the slider or by dragging an end */
  { id: 'reach', at: ['switch/stack~adds', 'switch/cutaway~adds'], min: hurry.inputs.reach.range[0], max: hurry.inputs.reach.range[1], start: hurry.inputs.reach.default, grid: 1, steps: 55, show: v => `${v} nm`, tells: (w, a) => toldOfSwitch(a) },
  { id: 'glass', at: [], layer: 'switch/stack~adds', min: hurry.inputs.glass.range[0], max: hurry.inputs.glass.range[1], start: hurry.inputs.glass.default, grid: 0.1, steps: 65, show: v => `${v.toFixed(1)} nm`, tells: (w, a) => toldOfSwitch(a) },
  { id: 'chips', at: ['machine/stack~flows'], among: CHIPS, start: CHIPS[0], show: n => say('chips', n), tells: (w, a) => { if (a.chips === CHIPS[0]) return null; const { waiting, price } = runEngine(flows, { answers: w.answers, chips: a.chips }).values; return w.idle > 50 ? { text: word('lab.sliders.chips.idle', { idle: String(Math.round(waiting)), all: a.chips }), bad: true } : { text: word('lab.sliders.chips.tells', { price: price.toFixed(1) }) }; } },
  /* how long ago a mind was cast in metal: the longer, the older it is, and the more words have paid for it */
  { id: 'months', ages: true, at: ['mind/stack~cast'], min: 0, max: LONGEST, start: 0, grid: 1, steps: LONGEST, guess: guessed, show: n => (n === 0 ? say('justCast') : n === 1 ? say('oneMonth') : say('months', n)), tells: (w, a) => ({ text: word(`lab.sliders.months.${w.newer === 1 ? 'one' : 'tells'}`, { n: w.newer }), bad: w.newer > 1 }) },
  /* how often every sum is made, where currents add: the mistakes are others each time, and what comes out is the middle */
  { id: 'again', at: ['mind/stack~analog'], among: AGAIN, start: AGAIN[0], show: n => (n < 3 ? say(['once', 'twice'][n - 1]) : say('timesAsMuch', n)) },
  /* who shows the net its two kinds of thing: the visitor, or both by turns, ever quicker. And what a hand holds in its pictures: the lesson, which ends when it lets go, and the charge of one piece, which stays as it is then.
     quiet: it is held in the picture only (kit/grip.js), and nothing else has to be worked out anew */
  { id: 'turn', at: ['mind/stack~taught', 'switch/stack~taught', 'blocks/stack~taught'], among: OFTEN, start: OFTEN[0], show: v => (v ? say('each', Number((1 / v).toFixed(v > 10 ? 2 : 1))) : say('byHand')), tells: (w, a) => (a.turn ? { text: word(`lab.sliders.turn.${a.turn >= KEEPS ? 'tells' : 'slow'}`, { slower: slowerAt(a.turn) }), bad: a.turn < KEEPS } : null) },
  { id: 'lesson', quiet: true, springs: true, at: [], min: -1, max: 1, start: 0, steps: 20, show: v => say(Math.abs(v) < 0.25 ? 'neitherLamp' : v < 0 ? 'leftLamp' : 'rightLamp') },
  { id: 'charge', quiet: true, springs: true, at: [], min: LEAST, max: OPEN, start: NEW, steps: 20, show: v => say('charged', `${Math.round(100 * v / OPEN)}%`) },
  /* inside one picture only: no machine is changed by them, so nothing races */
  { id: 'daring', at: ['mind/larger'], min: 0, max: 3, start: 1, grid: 0.1, steps: 30, show: v => (v < 0.05 ? say('notAtAll') : Math.abs(v - 1) < 0.05 ? say('asLearned') : say('timesOf', v.toFixed(1))) },
  { id: 'words', at: ['blocks/larger~flows'], min: 1, max: 60, start: 1, log: true, grid: 1, steps: 40, show: n => (n === 1 ? say('oneWord') : say('wordsOf', n)) },
  { id: 'meet', at: ['blocks/larger~analog', 'blocks/idea~analog'], among: MEETS, start: 64, show: n => say('meet', n) },
  { id: 'carries', at: ['chip/idea'], min: SMALLEST, max: LARGEST, start: LIMIT, grid: 10, steps: (LARGEST - SMALLEST) / 50, show: v => `${Math.round(v)} W` },
  /* pulled in the text only */
  { id: 'copies', at: [], min: 1e3, max: 1e11, start: GOAL.copies, log: true, steps: 80, show: count },
  { id: 'years', at: [], min: 1, max: 20, start: GOAL.years, grid: 1, steps: 19, show: span },
  { id: 'far', at: ['blocks/real+heat'], min: 0, max: 20, start: 1, grid: 1, steps: 20, show: String }
];
/* where nothing in the picture answers to a slider there is none; two of these have a grip of their own */
export const NONE = ['switch/real', 'atom/real', 'atom/larger', 'atom/idea', ...['machine', 'package', 'chip', 'gate', 'atom'].map(l => `${l}/stack~taught`)];

export const PULL = Object.fromEntries(SLIDERS.map(s => [s.id, s]));
/* where a place on the slider is, 0 to 1, and what stands there; a road next to today's is today's */
const near = (s, v, by) => (s.log && Math.abs(Math.log(v / s.start)) < by ? s.start : v);
export const placeOf = (k, v) => { const s = PULL[k]; return s.among ? s.among.indexOf(v) / (s.among.length - 1) : s.log ? Math.log(v / s.min) / Math.log(s.max / s.min) : (v - s.min) / (s.max - s.min); };
/* what lies there exactly, also between two of a few: a hand on the thing itself takes it through there */
export function between(k, t) {
  const s = PULL[k];
  if (!s.among) return s.log ? s.min * (s.max / s.min) ** t : s.min + t * (s.max - s.min);
  const i = Math.min(s.among.length - 2, Math.floor(t * (s.among.length - 1))), [a, b] = s.among.slice(i);
  return a ? a * (b / a) ** (t * (s.among.length - 1) - i) : b * (t * (s.among.length - 1) - i);
}
export function valueAt(k, t, by = 0.05) {
  const s = PULL[k];
  if (s.among) return s.among[Math.round(t * (s.among.length - 1))];
  const v = between(k, t);
  return s.grid ? Number((Math.round(v / s.grid) * s.grid).toFixed(6)) : Math.min(s.max, Math.max(s.min, near(s, v, by)));
}
/* so many steps on from what it is set to; a step that changes nothing is not one */
export function pulled(k, v, by) {
  const s = PULL[k], steps = s.among ? s.among.length - 1 : s.steps, at = Math.round(placeOf(k, v) * steps), go = n => valueAt(k, Math.max(0, Math.min(steps, n)) / steps, 0.026);
  let n = at + by;
  while (by && go(n) === v && n > 0 && n < steps) n += Math.sign(by);
  return go(n);
}
export const steps = k => (PULL[k].among ? PULL[k].among.length - 1 : PULL[k].steps);

/* which slider stands at an address: its own; on every other plate the work; inside a layer that has none the voltage, for every
   switch in there answers to it; or null */
const machineOf = address => address.split('~')[1] ?? 'today';
export function sliderAt(address) {
  const at = address.replace(/\+\w+/, ''), own = SLIDERS.find(s => s.at.includes(address)) ?? SLIDERS.find(s => s.at.includes(at));
  return own ? own.id : NONE.includes(at) ? null : at.includes('/stack') || at.includes('~') ? 'answers' : 'supply';
}
/* what changes a machine, by its id: { road: 'package', … }, each with the layer it belongs to */
const layersOf = s => [...s.at, s.layer ?? ''].filter(a => a.includes('/stack') && !a.startsWith('whole/'));
export const changes = machine => Object.fromEntries(SLIDERS.flatMap(s => layersOf(s).filter(a => machineOf(a) === machine).map(a => [s.id, a.split('/')[0]])));
/* what of it a hand has moved, by its ids; and that as the engine wants it (waitAt in lab/numbers.js) */
export const changedIn = (machine, set) => Object.keys(changes(machine)).filter(k => set[k] !== PULL[k].start);
export const changeOf = (machine, set) => Object.fromEntries(changedIn(machine, set).map(k => [k, set[k]]));
/* and what the changed machine is called in the race */
export const withWhat = (moved, set) => (new Set(moved.map(k => changes('today')[k])).size > 1 ? word('lab.frame.yours') : moved.length > 1 ? word('lab.frame.asChanged') : word(`lab.sliders.${moved[0]}.with`, { [moved[0]]: PULL[moved[0]].show(set[moved[0]]) }));
/* of what a browser kept, only what a slider that changes a machine can be set to */
export const settable = kept => Object.fromEntries(Object.entries(kept).filter(([k, v]) => PULL[k] && layersOf(PULL[k]).length && Number.isFinite(v) && (PULL[k].among ? PULL[k].among.includes(v) : v >= PULL[k].min && v <= PULL[k].max)));
/* how everything is set to begin with */
export const asItIs = () => Object.fromEntries(SLIDERS.map(s => [s.id, s.start]));
