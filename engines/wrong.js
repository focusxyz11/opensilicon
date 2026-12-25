/* Something is wrong. Somebody brings today's machine: eight packages that write one word together, and it has become slow, or hot, or
   unsure of its words. One thing in it is not as it should be, at one layer. It is judged by the law that judges the machine when it is
   well (engines/today.js), with that one thing changed; so what is noticed, and what can be measured at each layer, is worked out.

   Three laws do it, all from elsewhere:
     a chip that gets too hot, or draws more than it may, slows itself down, voltage and clock together, until it is just well again
     (facts: h100-too-hot, nvidia-h100); if that is not enough it goes off, and nothing is written;
     packages that share a word wait for the slowest of them (engines/share.js);
     an adder slower than the rest is wrong when it is not done by the tick.

   What is broken, and what was read about it, all opened on 25 December 2026:
     air       Machine   the coolers get only a part of their air. Failed fans and what spoils between chip and cooler are the usual causes
                         (jingchaozhang.github.io/Thermal-Throttling-Impact-on-Multi-Node-Training)
     supplies  Machine   with three of its six dead the machine "continues to function, but at a reduced performance level" (NVIDIA, DGX
                         H100 user guide; NVIDIA's guide for halls says that it stops). A supply can pull a brake on the
                         chips that halves their clock, or more (NVIDIA, NVML reference)
     joint     Package   between one chip and its cooler. One such H100 among sixteen made all of them 5.1 times slower (the same page as air)
     flipped   Package   one number in the memory, by itself (engines/slips.js)
     bits      Mind      somebody loaded the mind with coarser numbers (engines/fine.js)
     worn      Switch    the switches of one adder have worn and open late. Google finds a few such cores in several thousand machines; they are wrong now
                         and then, get worse with the years, and a lower clock can make it worse, for the voltage goes down with it
                         (Hochschild and others, Cores that don't count, HotOS 2021)
     guests    Atom      one chip was made with too many guests of the wrong kind in its switches: they never quite shut (engines/strays.js)

   Ours, and guesses: how bad each fault is (FAULTS); that a quarter of the air cools a quarter as well, and that a
   bad joint makes the whole way of the heat so much harder; that the brake takes just half; how
   much later than the others an adder may be done (SPARE); how often a late adder is wrong (RARE); and how often a wrong number is noticed in a word (SHOWS,
   LIES). Leaking does not grow with warmth here, nor fall with the voltage, as it does in a real chip, and only whole packages are warm or cool.
   With nothing broken it does just what engines/wait.js says, but where one package has a road about twice as wide as today's or more: it
   would draw more than it may, which wait.js does not ask, and here it slows down. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import { CHANGES, FITS, todayAt } from './today.js';
import clock, { V_LOW, V_TOP } from './clock.js';
import cooling, { HOT, MOST, PACKAGES } from './cooling.js';
import fine from './fine.js';
import slips from './slips.js';
import strays, { EACH, FIVE, STRAY } from './strays.js';
import { ROOM, warmestOf } from './warm.js';

const F = (id, k) => figure(id, k).value, AWAKE = F('word-measured', 'awake');   // W
const SUPPLIES = F('dgx-h100-box', 'supplies'), NEEDS = SUPPLIES - F('dgx-h100-box', 'spare');   // in the machine; and so many it needs to go at full speed
const TICKS = F('shared-memory-measured', 'clock') * 1e6;   // a second: an adder does one sum in each
const BRAKE = 0.5;     // of the clock, when too few supplies are left
const SPARE = 5;       // %: so much later than all others an adder may be done, and still be in time. Guess
const RARE = 1e-5;     // of its sums a late adder gets wrong. Guess: cores that were found differ by many powers of ten
const SHOWS = 0.2;     // of the words a wrong sum went into come out as others. Guess, after single faults put into small minds: 15 to 30% did harm (arXiv 2601.19912)
const LIES = 3;        // % of the words come out as others for one number that has flipped: it is in every word, and seldom matters. Guess

/* what can be broken: the layer it lies at, and how it is when it is well */
export const PARTS = {
  bits: { at: 'mind', well: CHANGES.bits.default }, air: { at: 'machine', well: 1 }, supplies: { at: 'machine', well: SUPPLIES }, joint: { at: 'package', well: 1 },
  flipped: { at: 'package', well: 0 }, worn: { at: 'switch', well: 0 }, guests: { at: 'atom', well: STRAY }
};
const WELL = Object.fromEntries(Object.entries(PARTS).map(([k, p]) => [k, p.well]));
/* the faults: the one part that is not as it should be, and how it is instead */
export const FAULTS = [
  { id: 'dust', part: 'air', is: 0.25 }, { id: 'brake', part: 'supplies', is: 3 }, { id: 'paste', part: 'joint', is: 4 }, { id: 'leaky', part: 'guests', is: -8 },
  { id: 'coarse', part: 'bits', is: 4 }, { id: 'flip', part: 'flipped', is: 1 }, { id: 'late', part: 'worn', is: 60 }
];
export const WORK = { answers: 64, share: 8 };   // a day like any other
export const brokenBy = id => { const f = FAULTS.find(x => x.id === id); return { [f.part]: f.is }; };
/* the change that mends: a part is put right. One that was right stays as it was */
export const mended = (broken, part) => ({ ...broken, [part]: PARTS[part].well });

const paceAt = supply => runEngine(clock, { supply }).values.pace, timeOf = t => Object.values(t.part).reduce((a, b) => a + b, 0);
/* the highest voltage up to `top` at which it is so, or the lowest there is */
const highest = (top, so) => { if (so(top)) return top; let lo = V_LOW, hi = top; for (let i = 0; i < 30; i++) { const v = (lo + hi) / 2; if (so(v)) lo = v; else hi = v; } return lo; };

/* the whole machine as it runs: every package at the voltage it can hold, and those that write a word together as fast as the slowest of them */
function runs(input) {
  const { air, supplies, joint, flipped, worn, bits, guests, ...rest } = input, packages = Math.round(rest.share);
  /* one package, by how well it is cooled and what is in its switches */
  const one = (hard, guests) => {
    const at = supply => todayAt({ ...rest, bits, guests, supply }), draws = (t, all) => all * t.leaves / packages + AWAKE + t.more, warm = (t, all) => ROOM + (warmestOf(draws(t, all) - all * t.kept / packages) - ROOM) * hard;
    const holds = v => { const t = at(v), all = t.n / timeOf(t); return warm(t, all) <= HOT && draws(t, all) <= MOST; };
    const most = supplies >= NEEDS ? rest.supply : highest(rest.supply, v => paceAt(v) <= BRAKE * paceAt(rest.supply)), supply = highest(most, holds), t = at(supply), all = t.n / timeOf(t);
    return { t, supply, all, off: !holds(supply), draws: all => draws(t, all), warm: all => warm(t, all) };
  };
  /* eight stand in the machine. One may be odd; it and those that write with it wait for each other, the rest go on by themselves */
  const sound = one(1 / air, STRAY), bad = one(joint / air, guests), slow = packages > 1 && sound.all < bad.all ? sound : bad, still = bad.off || (packages > 1 && sound.off), all = still ? 0 : slow.all;
  const list = Array.from({ length: PACKAGES }, (_, i) => { const p = i ? sound : bad, does = i < packages ? all : sound.all; return p.off ? { watts: 0, warm: ROOM } : { watts: p.draws(does), warm: p.warm(does) }; });
  const warm = list.map(p => p.warm), sum = list => list.reduce((a, p) => a + p.watts, 0);
  /* and what it says. The late adder sits in the odd package, and does its part of every word. Below the lowest voltage the lab has a pace for, it is taken as late as there */
  const later = 100 * (1 / runEngine(strays, { guests: STRAY + worn / EACH, supply: Math.min(V_TOP, Math.max(bad.supply, V_LOW + worn / 1000)) }).values.pace - 1), wrong = later > SPARE, through = bad.t.sum / bad.t.n * TICKS;
  const off = still ? 0 : Math.min(100, bad.t.off + flipped * LIES + (wrong ? 100 * (1 - (1 - RARE * SHOWS) ** through) : 0)), most = Object.entries(slow.t.part).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  return {
    words: all / slow.t.n, energy: still ? 0 : sum(list.slice(0, packages)) / all, warmest: Math.max(...warm), off, through, still, limit: still ? 'hot' : slow.t.limit(most),
    down: {
      bits, varies: +wrong,
      supplies, out: runEngine(cooling, { each: sum(list) / PACKAGES }).values.warmer / air, apart: Math.max(...warm) - Math.min(...warm),
      watts: list[0].watts, joint, unlike: flipped,
      warm: warm[0], pace: bad.off ? 0 : 100 * paceAt(bad.supply),
      fails: +wrong,
      later,
      volts: bad.off ? 0 : bad.supply, opens: runEngine(strays, { guests, supply: bad.supply }).values.shift, behind: worn,
      guests: Math.abs(guests)
    }
  };
}

/* what can be measured on the way down, from the top: at which layer, and from which difference on a hand would notice. Where one of the
   eight packages is not like the others, it is that one that is measured */
export const READINGS = {
  bits: { at: 'mind', unit: 'bits for each number', tells: 1 }, varies: { at: 'mind', unit: '1 if the same question, asked alone and again, gets another answer', tells: 1 },
  supplies: { at: 'machine', unit: 'supplies that are on', tells: 1 }, out: { at: 'machine', unit: '°C that the air is warmer, going out', tells: 3 }, apart: { at: 'machine', unit: '°C between the warmest package and the coolest', tells: 5 },
  watts: { at: 'package', unit: 'W', tells: 25 }, joint: { at: 'package', unit: "times as hard for heat to get from the chip into its cooler", tells: 0.5 }, unlike: { at: 'package', unit: 'numbers in the memory that are not as they were learned', tells: 1 },
  warm: { at: 'chip', unit: '°C', tells: 5 }, pace: { at: 'chip', unit: '% of its fastest clock', tells: 5 },
  fails: { at: 'blocks', unit: 'adders that now and then fail a sum whose answer is known', tells: 1 },
  later: { at: 'gate', unit: '% later than all others, the gates of its slowest adder', tells: 2 },
  volts: { at: 'switch', unit: 'V', tells: 0.03 }, opens: { at: 'switch', unit: 'mV later than they should, all of them', tells: 10 }, behind: { at: 'switch', unit: 'mV later than all others, those of one adder', tells: 10 },
  guests: { at: 'atom', unit: 'guests in a sheet', tells: 3 }
};
const SLOW = 0.9, WARMER = 10, OTHERS = 1;   // of its words a second; °C; % of the words: from here on somebody complains. Ours

/* a machine with something broken in it, beside the same machine at the same work with nothing broken.
   work: the answers and what a hand has changed; a part of PARTS is given in `broken`, and nowhere else.
   says: what is complained of; whole: { words, energy, warmest, off }, now and as it was; through: how many sums of a word go through any one adder;
   down: every reading, now and as it was, and whether it is odd */
export function wrongAt(broken = {}, work = {}) {
  const supply = V_TOP, rest = Object.fromEntries(Object.entries(CHANGES).filter(([k]) => !(k in PARTS)).map(([k, c]) => [k, c.default])), base = { ...rest, supply, ...WORK, ...work, ...WELL };
  const now = runs({ ...base, ...broken }), was = runs(base), pair = k => ({ now: now[k], was: was[k] });
  const says = now.still ? ['still'] : [now.words < SLOW * was.words && 'slow', now.warmest > was.warmest + WARMER && 'hot', now.off >= was.off + OTHERS && 'unsure'].filter(Boolean);
  const down = Object.entries(READINGS).map(([id, r]) => ({ id, at: r.at, now: now.down[id], was: was.down[id], odd: Math.abs(now.down[id] - was.down[id]) >= r.tells }));
  return { says, whole: Object.fromEntries(['words', 'energy', 'warmest', 'off'].map(k => [k, pair(k)])), limit: now.limit, through: now.through, down };
}

export default {
  id: 'wrong',
  about: "What is noticed of today's machine, and what can be measured at each layer of it, when one thing in it is broken",
  source: 'The law of engines/today.js with one part changed; which faults there are: the pages named at the head; how bad each one is, is ours',
  inputs: {
    ...CHANGES, answers: { unit: 'answers at once', range: [1, FITS], default: WORK.answers }, share: { ...CHANGES.share, default: WORK.share }, bits: fine.inputs.bits,
    air: { unit: 'of the air that should pass', range: [0.2, 1], default: 1 }, supplies: { unit: 'supplies that are on', range: [3, SUPPLIES], default: SUPPLIES }, joint: { unit: 'times as hard for heat to pass, in one package', range: [1, 5], default: 1 },
    flipped: { unit: 'numbers that have flipped unnoticed', range: [0, 1], default: 0 }, worn: { unit: 'mV that the switches of one adder open later', range: [0, 100], default: 0 }, guests: { ...strays.inputs.guests, range: [FIVE, STRAY] }
  },
  outputs: {
    words: { unit: 'words a second for each answer', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }, warmest: { unit: '°C where it is warmest', kind: 'modeled' }, off: { unit: '% of the words are others', kind: 'modeled' },
    years: { unit: 'years until another number is wrong and nobody notices', kind: 'modeled' }, ...Object.fromEntries(Object.entries(READINGS).map(([k, r]) => [k, { unit: r.unit, kind: 'modeled' }]))
  },
  run(input) {
    const broken = Object.fromEntries(Object.keys(PARTS).map(k => [k, input[k]])), work = Object.fromEntries(Object.entries(input).filter(([k]) => !(k in PARTS))), { says, whole, limit, down } = wrongAt(broken, work);
    const values = { ...Object.fromEntries(Object.entries(whole).map(([k, v]) => [k, v.now])), years: runEngine(slips, { answers: input.answers, bits: input.bits }).values.years, ...Object.fromEntries(down.map(r => [r.id, r.now])) };
    return { values, limit, passes: !says.length && limit !== 'lost', verdict: limit === 'lost' ? 'The mind finds no room.' : says.length ? `Something is wrong: it is ${says.join(' and ')}.` : 'Nobody complains.', tradeoffs: ['Where it is noticed is seldom where it began.'] };
  }
};
