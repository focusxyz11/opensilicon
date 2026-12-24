/* Every number the words may name, at the world's state, each from an engine or a sourced fact, never typed. The words
   round a number (a billion, ten years) come from words/. */

import { runEngine } from '../engines/contract.js';
import sky130 from '../engines/sky130.js';
import swing from '../engines/swing.js';
import fetch from '../engines/fetch.js';
import job from '../engines/job.js';
import wire from '../engines/wire.js';
import flip, { V_START } from '../engines/flip.js';
import { figure } from '../engines/data/facts.js';
import { word } from '../words/index.js';
import { controls, MOST, PIECES } from '../engines/data/beneath.js';
import { LOWEST, HIGHEST, OFTEN, MOST_WARM } from '../engines/warm.js';
import { madeAs, START } from '../engines/made.js';
import { visitorsOwn } from '../kit/visit.js';
import { SIZE, BENT } from '../places/switch/size.js';
import { DIE, STACK_TOP, LAYERS as WIRES } from '../places/chip/size.js';
import wait, { FITS, ROAD } from '../engines/wait.js';
import { V_TOP, V_LOW } from '../engines/clock.js';
import adder, { DIGITS, NANDS } from '../engines/adder.js';
import { drawnTimes } from '../places/blocks/adder.js';
import oneWord from '../engines/word.js';
import bank, { BITES, OPEN, CLOSE } from '../engines/bank.js';
import mind from '../engines/next.js';
import { lapOf, TODAY as LINE } from '../engines/lap.js';
import cost from '../engines/cost.js';
import { LIMIT, SMALLEST, LARGEST } from '../engines/dark.js';
import cooling, { WARM, PACKAGES } from '../engines/cooling.js';
import { GOAL } from '../engines/copies.js';
import gap, { ROOM, HOT as GLOWS } from '../engines/gap.js';
import guests from '../engines/guests.js';
import keep, { SKIN, WAY, REFRESH } from '../engines/keep.js';
import { MEASURES, judged } from './measures.js';
import trip, { BITS, STRETCH, LIGHT } from '../engines/trip.js';
import pack, { SIDE, EACH, GAP, STACKS } from '../engines/pack.js';

const nm = (k, id = 'ibm-2nm-nanosheet') => `${figure(id, k).value} nm`;
const sig2 = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
const sup = n => String(n).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);

const say = (k, n) => word(`lab.numbers.${k}`, { n });
export const volts = v => `${v.toFixed(2)} V`;
/* a road, in TB a second */
export const wide = v => say('perSecond', v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
export const count = n => n >= 1.05e10 ? say('billions', sig2(n / 1e9)) : n >= 9.5e9 ? say('tenBillion') : n >= 9.5e8 ? (n < 1.05e9 ? say('billion') : say('billions', (n / 1e9).toFixed(1))) : n >= 1e6 ? say('millions', sig2(n / 1e6).toLocaleString('en-US')) : sig2(n).toLocaleString('en-US');
export const span = y => (y === 1 ? say('year') : say('years', y));

/* the numbers a reader can pull: least, most, steps from end to end, whether the steps multiply, its name in words */
export const PULL = {
  supply: { min: V_LOW, max: V_TOP, steps: 58, name: 'voltage', show: volts },
  road: { min: 1, max: 22, steps: 60, log: true, name: 'roadWide', show: wide },
  copies: { min: 1e3, max: 1e11, steps: 80, log: true, name: 'copies', show: count },
  years: { min: 1, max: 20, steps: 19, name: 'yearsOfUse', show: span },
  far: { min: 0, max: 20, steps: 20, name: 'fromOutside', show: String },
  daring: { min: 0, max: 3, steps: 30, name: 'daring', show: v => (v < 0.05 ? say('notAtAll') : Math.abs(v - 1) < 0.05 ? say('asLearned') : say('timesOf', v.toFixed(1))) },
  high: { min: LOWEST, max: HIGHEST, steps: HIGHEST - LOWEST, name: 'pilesHigh', show: n => say('piled', n) },
  carries: { min: SMALLEST, max: LARGEST, steps: (LARGEST - SMALLEST) / 50, name: 'coolerCarries', show: v => `${Math.round(v)} W` },
  answers: { min: 1, max: FITS, steps: 40, log: true, name: 'atOnce', show: n => (n === 1 ? say('oneAnswer') : say('answers', n.toLocaleString('en-US'))) }
};
export const pulled = (k, v, by) => {
  const p = PULL[k], f = p.log ? Math.log10 : x => x, g = p.log ? x => 10 ** x : x => x;
  const t = Math.max(0, Math.min(p.steps, Math.round(((f(v) - f(p.min)) / (f(p.max) - f(p.min))) * p.steps) + by));
  const out = g(f(p.min) + (t / p.steps) * (f(p.max) - f(p.min)));
  return k === 'years' || k === 'far' || k === 'answers' || k === 'high' || k === 'carries' ? Math.round(out) : k === 'daring' ? Math.round(out * 10) / 10 : k === 'supply' ? Math.round(out * 100) / 100 : k === 'road' && Math.abs(Math.log(out / ROAD)) < 0.026 ? ROAD : out;
};

/* the machine at true size, and what its packages draw at the work they are given; the mind the lab follows, and the small one */
const watts = w => (w >= 1000 ? `${(w / 1000).toFixed(1)} kW` : `${sig2(w)} W`);
const boxNumbers = () => {
  const b = k => figure('dgx-h100-box', k).value, h = k => figure('hgx-h100-board', k).value, g = k => figure('gemma-4-31b', k).value, much = n => sig2(n).toLocaleString('en-US');
  return {
    boxWide: `${Math.round(b('wide'))} mm`, boxLong: `${Math.round(b('long'))} mm`, boxWeight: `${Math.round(figure('nvidia-dgx-h100', 'weight').value)} kg`, boxAir: say('litres', Math.round(b('air') * 1000)), fans: String(b('fans')), supplies: String(b('supplies')), supplyEach: `${b('each')} kW`, processors: String(b('processors')), sticks: String(b('sticks')),
    switchRoad: `${b('between') / 2} GB`, roadToday: `${figure('nvidia-h100', 'road').value.toLocaleString('en-US')} GB`, boardLong: `${h('long')} mm`, boardWide: `${h('wide')} mm`, boardHigh: `${Math.round(h('high'))} mm`, boardWeight: `${Math.round(h('weight'))} kg`, atWork: `${WARM} °C`,
    realNumbers: say('billions', Math.round(runEngine(oneWord).values.numbers / 1e9)), realLayers: String(g('layers')), realLooks: much(g('layers') * g('looks')), realPieces: much(g('pieces')), realBack: much(g('back'))
  };
};
const drawn = (answers, change) => { const w = waitAt(answers, 0, change), each = Math.min(cooling.inputs.each.range[1], w.all * w.energy), c = runEngine(cooling, { each }).values; return { eachPower: watts(each), allPower: watts(c.all * 1000), wallTakes: say('joules', joules(c.all * 1000 / (PACKAGES * w.all))), packTakes: say('joules', joules(each / w.all)), chipShare: `${Math.round(c.chips)}%`, airWarmer: `${Math.round(c.warmer)} °C`, lasts: say('ofSecond', c.lasts.toFixed(2)), carried: watts(each) }; };

/* a share, never shown as none when there is some */
const share = x => (x > 0 && x < 1 ? say('small') : `${Math.round(x)}%`);
/* what one word takes (engines/word.js) */
const wordNumbers = () => { const w = runEngine(oneWord).values; return { wordSums: say('billions', Math.round(w.sums / 1e9)), wordNumbers: say('billions', Math.round(w.numbers / 1e9)), addGates: String(w.gates), addSteps: String(DIGITS), stepGates: String(NANDS), addLarge: sig2(drawnTimes(figure('nvidia-h100', 'die').value * 1e12 / (figure('nvidia-h100', 'transistors').value * 1e9), w.gates * w.switches)).toLocaleString('en-US') }; };
/* the small mind that can be watched (engines/next.js) */
const tinyMind = () => { const t = runEngine(mind).values; return { tinyNumbers: t.numbers.toLocaleString('en-US'), tinyWords: String(t.words) }; };
/* memory that adds, in numbers: how many times today's words for one answer, how many banks and how much wider the way
   inside, how many numbers fall at once into one bank's adders, and what its switches are like */
const addsNumbers = () => {
  const f = k => figure('memory-with-adders', k).value, r = k => String(figure('memory-recipe', k).value), p = k => String(figure('memory-that-adds', k).value);
  return { timesAdds: String(Math.round(waitAt(1, 1).words / waitAt(1).words)), banks: String(f('banks')), inside: String(f('inside') / f('outside')), abreast: String(Math.round(f('inside') / f('banks') / f('clock') / 2)), slower: r('slower'), roomier: r('room'), wires: r('wires'), pimYear: p('year'), pimFaster: p('faster'), pimSaved: `${p('saved')}%`, ...rowNumbers() };
};
/* and with its adders beneath, as the visitor made it: ways, pieces, the room the controls take, how many machines a wafer gives in
   today's line, and how warm the piles get */
const degrees = t => `${Math.round(t)} °C`;
const beneathNumbers = (answers, high = LOWEST) => {
  const { ways = MOST, own = 1 } = visitorsOwn(), today = lapOf(LINE), more = high / LOWEST, m = madeAs({ ...START, where: own ? 2 : 1, ways, line: today.parts.line.days, houses: today.days - today.parts.line.days }), now = waitAt(answers, 2, { high }), below = m.silicon - m.today.silicon;
  return { waysBeneath: ways.toLocaleString('en-US'), waysDrawn: String(Math.round(ways / 24)), piecesBeneath: String(PIECES * more), controlsBeneath: `${Math.round(100 * controls(ways))}%`, wafersBeneath: String(Math.round(m.machines * m.silicon / (m.today.silicon + below * more))), wafersToday: String(Math.round(m.today.machines)), eachBeneath: aSecond(now.words), timesArea: (below * more / m.today.silicon).toFixed(1).replace(/\.0$/, ''),
    hottest: degrees(now.hottest), warmOften: degrees(OFTEN), warmMost: degrees(MOST_WARM) };
};
/* one row of it (engines/bank.js), all of it used, and as little as can be */
const rowNumbers = () => { const all = runEngine(bank).values, sip = runEngine(bank, { bites: 1 }).values; return { rowHolds: all.used.toLocaleString('en-US'), rowNs: `${all.ns} ns`, rowBites: String(BITES), rowOpen: `${OPEN} ns`, rowClose: `${CLOSE} ns`, rowShare: `${Math.round(all.works)}%`, sipNs: `${sip.ns} ns`, sipDearer: String(sig2(all.each / sip.each)) }; };
/* the package from inside, with today's road or the visitor's (engines/pack.js) */
const packNumbers = ({ road = ROAD } = {}) => {
  const f = (id, k) => figure(id, k).value, mm = um => `${um / 1000} mm`, v = runEngine(pack, { road }).values;
  return {
    packSide: `${f('a100-package', 'side')} mm`, stackSide: `${SIDE} mm`, stackHigh: mm(f('memory-thin', 'stack')), chipThin: mm(f('memory-thin', 'chip')), under: mm(f('silicon-under-both', 'thick')), apart: mm(GAP),
    lanes: f('silicon-under-both', 'lanes').toLocaleString('en-US'), lane: `${f('fine-wires', 'line')} µm`, wayLong: `${f('road-at-the-edge', 'long')} mm`, ofEdge: `${v.edge < SIDE ? v.edge.toFixed(1) : SIDE} mm`, roadLayers: String(v.layers),
    each: `${f('silicon-under-both', 'each')} GB`, ofStack: `${EACH} GB`, mindSize: `${f('one-mind', 'size')} GB`,
    holds: `${v.holds} GB`, stacks: String(STACKS), roadLeft: wide(road), stays: word('package.said.fits')   // with nothing taken out: its place says these again when something is
  };
};
/* a number's way over the chip (engines/trip.js): how far in a tick, what a millimetre and the whole width of it take, and how long a real fetch does */
const tripNumbers = () => {
  const t = far => runEngine(trip, { far }).values, asked = k => String(Math.round(figure('shared-memory-measured', k).value));
  return { tripBits: String(BITS), stretch: `${STRETCH.toFixed(1)} mm`, perMm: String(Math.round(t(1).energy)), acrossAdds: String(Math.floor(t(Math.sqrt(figure('nvidia-h100', 'die').value)).energy / 10) * 10), sharedHolds: `${figure('nvidia-gh100-plan', 'shared').value} MB`, sharedPart: (Math.floor(figure('nvidia-h100', 'holds').value * 1000 / figure('nvidia-gh100-plan', 'shared').value / 100) * 100).toLocaleString('en-US'), askedNear: asked('near'), askedFar: asked('far') };
};
const HOT = 125;   // °C: the hottest run of the measured switch
const fixed = () => {
  const s = runEngine(sky130, { temperature: 27 }).values, hot = runEngine(sky130, { temperature: HOT }).values, f = runEngine(fetch).values, x = s.on * 1e6 / s.off, e = Math.floor(Math.log10(x));
  return {
    pitch: nm('gatePitch'), glen: nm('gateLength'), thick: nm('sheetThick'), m0: nm('m0Pitch', 'intel-4-wiring'),
    on: `${Math.round(s.on)} µA`, off: `${s.off.toFixed(2)} pA`, ratio: say('times', `${(x / 10 ** e).toFixed(1)} × 10${sup(e)}`),
    floor: `${runEngine(swing, { temperature: 300.15 }).values.swing.toFixed(1)} mV`,
    floorHot: `${runEngine(swing, { temperature: HOT + 273.15 }).values.swing.toFixed(1)} mV`, hotAt: `${HOT} °C`, hotter: say('times', Math.round(hot.off / s.off)),
    start: volts(V_START), gates: String(sig2(runEngine(wire).values.gates)),
    transistors: say('billions', figure('nvidia-h100', 'transistors').value), die: `${figure('nvidia-h100', 'die').value} mm²`, clusters: String(figure('nvidia-gh100-plan', 'clusters').value), cores: String(figure('nvidia-gh100-plan', 'cores').value), boxPower: `${figure('nvidia-dgx-h100', 'power').value} kW`, sumsGrew: String(figure('sums-and-road', 'sums').value), roadGrew: String(figure('sums-and-road', 'road').value), cell: `${figure('silicon-crystal', 'cell').value.toFixed(2)} nm`, cells: String(Math.round(SIZE.sheetThick / figure('silicon-crystal', 'cell').value)),
    ...addsNumbers(), ...keepNumbers(), ...wordNumbers(), ...tinyMind(), ...boxNumbers(), ...freeNumbers(), ...smallNumbers(), ...tripNumbers(),
    sram: String(sig2(f.onChip)), dram: sig2(f.outside).toLocaleString('en-US'),
    skin: (BENT.oxide / SIZE.oxide).toFixed(1), sheets: (BENT.sheetThick / SIZE.sheetThick).toFixed(1)
  };
};
/* the chip cut open (places/die/cut.js): how high its layer of switches is, how many layers of atoms that is, and against the
   silicon under it; the same of all its wires with them; and how much further apart the top wires stand than the lowest */
const skinNumbers = (cell, nail) => {
  const high = SIZE.rise + SIZE.contact, all = STACK_TOP;
  return { slab: `${(DIE.thick / 1e6).toFixed(2)} mm`, switchHigh: `${high} nm`, switchLayers: String(sig2(high / (cell / 4))), switchUnder: sig2(DIE.thick / high).toLocaleString('en-US'), nailSwitch: nail(high), skinHigh: `${(all / 1e6).toFixed(3)} mm`, skinUnder: String(sig2(DIE.thick / all)), coarser: String(sig2(WIRES.at(-1).pitch / WIRES[0].pitch)) };
};
/* how small a switch is, against what a newcomer knows: how long a fingernail takes to grow as far, and how many atoms there are.
   A sheet's atoms lie in layers a quarter of a cell apart, eight atoms to a cell, each a bond from the next */
const smallNumbers = () => {
  const cell = figure('silicon-crystal', 'cell').value, grows = figure('nail-growth', 'month').value * 1e6 / (365.25 / 12 * 86400), nail = nm => say('seconds', Math.round(nm / grows));
  return {
    nailGate: nail(SIZE.gateLength), nailPitch: nail(SIZE.gatePitch), nailWire: nail(SIZE.wirePitch), layers: String(Math.round(SIZE.sheetThick / (cell / 4))), flat: String(Math.round(SIZE.sheetWidth / SIZE.sheetThick)),
    sheetAtoms: count(SIZE.gateLength * SIZE.sheetWidth * SIZE.sheetThick * 8 / cell ** 3), inLine: count(1e6 / (cell * Math.sqrt(3) / 4)),
    ...skinNumbers(cell, nail)
  };
};
/* what is free in silicon, and how rare it is (engines/guests.js, engines/gap.js): as it stands before a hand has changed it */
export const long = n => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'long', maximumSignificantDigits: 1 }).format(n);
/* a length in nm, in the unit one would say it in */
const LONGS = [['nm', 1], ['um', 1e3], ['mm', 1e6], ['m', 1e9], ['km', 1e12], ['ly', 9.46e24]];
export const wideSay = nm => { if (nm > 9e10 * 9.46e24) return word('atom.sizes.all'); const [u, by] = LONGS.findLast(([k, by]) => nm >= by * (k === 'ly' ? 0.3 : 0.95)) ?? LONGS[0], v = nm / by; return word(`atom.sizes.${u}`, { n: Number(v.toPrecision(v < 1 ? 1 : 2)).toLocaleString('en-US') }); };
export const celsiusOf = c => word('atom.warm', { n: c.toLocaleString('en-US').replace('-', '−') });
const freeNumbers = () => {
  const g = i => runEngine(gap, i).values, f = i => runEngine(guests, i).values, hot = f({ five: 0, celsius: GLOWS }), piece = id => wideSay(g({ gap: figure(id, 'gap').value }).wide);
  return { freeNow: '1', holesNow: '0', warmNow: celsiusOf(ROOM), oneIn: long(g({}).atoms), pieceNow: wideSay(g({}).wide), pieceDiamond: piece('diamond-gap'), pieceGlass: piece('glass-gap'), warmRoom: celsiusOf(ROOM), warmHot: celsiusOf(GLOWS), warmCold: celsiusOf(-200), hotPairs: String(Math.round(hot.electrons)) };
};
/* a switch from a memory factory (engines/keep.js), as thick in the skin and as long in the way as the hand has made it: what its two vessels say */
export const keepNumbers = (skin = SKIN, way = WAY) => {
  const v = runEngine(keep, { skin, way }).values, part = x => `${x > 0 && x < 1 ? '<1' : Math.round(x)}%`, told = (k, n) => word(`adds.keep.${k}`, { n }), ms = t => (t >= 995 ? (s => told(s === '1' ? 'second' : 'seconds', s))((t / 1000).toFixed(t < 9500 ? 1 : 0).replace('.0', '')) : t < 1 ? told('short') : `${Number(t.toPrecision(2))} ms`);
  return { keepLeft: part(v.left), keepFull: part(v.full), keepLonger: v.longer < 1.05 ? told('asQuick') : told('longer', v.longer.toFixed(1).replace(/\.0$/, '')), keepHalf: ms(v.half), skinNow: `${skin.toFixed(1)} nm`, wayNow: `${Math.round(way)} nm`, skinThen: `${SKIN} nm`, wayThen: `${WAY} nm`, skinThin: `${figure('memory-skins', 'thin').value} nm`, refresh: `${REFRESH} ms` };
};
let kept = null;

/* how much of a machine waits and how fast it writes (engines/wait.js): { busy: %, all: words a second, limit: what
   holds it up, … }. machine: which one, counted as in lab/atlas.js; change: what the visitor changed in today's, { road } or { supply } */
/* the third machine is as the visitor made it (kit/visit.js) */
export const waitAt = (answers, machine = 0, change = {}) => { const r = runEngine(wait, { answers, machine, ...(machine === 2 ? visitorsOwn() : {}), ...change }); return { ...r.values, limit: r.limit, machine, answers }; };
export const aSecond = v => sig2(v * (1 + 1e-9)).toLocaleString('en-US');   // a hair up, so that the same speed is never rounded two ways
/* joules, short enough for a race */
export const joules = v => (v >= 99.5 ? String(Math.round(v)) : v >= 0.995 ? v.toFixed(1) : v.toPrecision(2));
const waitWords = (answers, change) => {
  const w = waitAt(answers, 0, change), n = waitAt(answers, 1), hundred = b => b > 99.5 ? say('all') : say('ofHundred', b < 1 ? say('lessThanOne') : Math.min(100, Math.round(b < 10 ? Math.max(1, sig2(b)) : b)));
  return { busy: hundred(w.busy), could: String(sig2(figure('h100-measured', 'sums').value * 1e3 / figure('h100-measured', 'road').value)), fits: String(FITS), wait: `${Math.round(w.waits)}`, words: String(sig2(w.words)), busyAdds: hundred(n.busy), allNow: aSecond(w.all), allToday: aSecond(waitAt(answers).all), allAdds: aSecond(n.all), eachToday: aSecond(waitAt(answers).words), eachAdds: aSecond(n.words), takesToday: word('lab.numbers.joules', { n: joules(w.energy) }), takesAdds: word('lab.numbers.joules', { n: joules(n.energy) }) };
};

/* and by what else it can be judged (lab/measures.js): what a million words cost, how much of that is its power, and how long
   until a number is wrong unnoticed */
const judgedAs = answers => {
  const by = (id, m) => judged(MEASURES.find(x => x.id === id), waitAt(answers, m)).said.replace('≈ ', ''), w = waitAt(answers);
  return { costToday: by('cost', 0), costAdds: by('cost', 1), costPower: `${Math.round(runEngine(cost, { all: w.all, each: w.all * w.energy }).values.power)}%`, slipsToday: by('slips', 0), slipsAdds: by('slips', 1) };
};

/* where the energy of the plain job goes, in percent: { adds, near, away } */
export const jobAt = far => runEngine(job, { far }).values;
/* the heat of a flip at the lowest voltage a chip lives on, in percent of a flip at the start */
export const needOf = v => runEngine(flip, { supply: v }).values.heat;

/* state: { supply, copies, years, far, batch, alive, heat, passes, reads, least, most: the lowest voltages of the
   luckiest and the unluckiest chip } */
/* how long a gate takes at a voltage, in words, against its fastest */
const slowness = supply => { const n = runEngine(adder, { supply: Math.max(V_LOW, Math.min(V_TOP, supply)) }).values.longer; return n < 1.05 ? say('asFast') : say('timesLong', n < 10 ? n.toFixed(1) : String(Math.round(n))); };
export const valuesAt = s => ({
  lightFar: `${Math.round(runEngine(trip, { far: STRETCH, supply: Math.max(V_LOW, Math.min(V_TOP, s.supply)) }).values.ns * LIGHT / 1e7)} cm`,
  slowness: slowness(s.supply), toOpen: count(runEngine(oneWord, { supply: 1 }).values.electrons * s.supply),
  ...waitWords(s.answers ?? 1, s.change), ...beneathNumbers(s.answers ?? 1, s.high), ...drawn(s.answers ?? 1, s.change), ...judgedAs(s.answers ?? 1), ...packNumbers(s.change),
  ...(kept ??= fixed()), ...Object.fromEntries(Object.entries(jobAt(s.far ?? 1)).map(([k, v]) => [k, share(v)])),
  ...(s.alive === 0 ? { allNow: '0', words: '0' } : {}),   // where no chip works any more, nothing is written
  batch: String(s.batch ?? 1), least: s.least ? `${Math.round(needOf(s.least))}%` : '', most: s.most ? `${Math.round(needOf(s.most))}%` : '', alive: String(s.alive), heat: `${s.heat.toFixed(0)}%`,
  reads: s.reads === 'neither' ? say('neither') : word('lab.numbers.bit', { bit: s.reads }),
  room: word(s.passes ? 'lab.numbers.room' : 'lab.numbers.noRoom', { supply: volts(s.supply), switches: count(GOAL.copies) })
});
