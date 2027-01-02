/* Every number the words may name, at the world's state, each from an engine or a sourced fact, never typed. The words
   round a number (a billion, ten years) come from words/. */

import { THINKS } from './needs.js';
import { runEngine } from '../engines/contract.js';
import sky130 from '../engines/sky130.js';
import swing from '../engines/swing.js';
import fetch from '../engines/fetch.js';
import job from '../engines/job.js';
import wire from '../engines/wire.js';
import flip, { V_START } from '../engines/flip.js';
import { figure } from '../engines/data/facts.js';
import { word } from '../words/index.js';
import { PULL, pulled, volts, wide, count, span, sig2, low, ofHundred } from './sliders.js';
import { controls, MOST, PIECES } from '../engines/data/beneath.js';
import { LOWEST, OFTEN, MOST_WARM } from '../engines/warm.js';
import { madeAs, START } from '../engines/made.js';
import { visitorsOwn } from '../kit/visit.js';
import { SIZE, BENT } from '../places/switch/size.js';
import { DIE, STACK_TOP, LAYERS as WIRES } from '../places/chip/size.js';
import under from '../engines/under.js';
import wait from '../engines/wait.js';
import { PER_SUM, SUMS, FITS, ROAD } from '../engines/today.js';
import { V_TOP, V_LOW } from '../engines/clock.js';
import adder, { DIGITS, NANDS } from '../engines/adder.js';
import { drawnTimes } from '../places/blocks/adder.js';
import oneWord from '../engines/word.js';
import bank, { BITES, OPEN, CLOSE } from '../engines/bank.js';
import mind from '../engines/next.js';
import { lapOf, TODAY as LINE } from '../engines/lap.js';
import cost from '../engines/cost.js';
import outward from '../engines/outward.js';
import cooling, { WARM, PACKAGES } from '../engines/cooling.js';
import { GOAL } from '../engines/copies.js';
import gap, { ROOM, HOT as GLOWS } from '../engines/gap.js';
import guests from '../engines/guests.js';
import keep, { SKIN, WAY, REFRESH, RAISED, YEARS } from '../engines/keep.js';
import { MEASURES, judged } from './measures.js';
import trip, { BITS, STRETCH, LIGHT } from '../engines/trip.js';
import fine from '../engines/fine.js';
import shared from '../engines/share.js';
import keep_ from '../engines/keeps.js';
import serve from '../engines/serves.js';
import { CHIPS, STAGES, HOLDS } from '../engines/flows.js';
import * as metal from '../engines/cast.js';
import * as currents from '../engines/analog.js';
import { ANSWER, PIECES as NET, TEACHING, WIDE as CROSSINGS } from '../engines/taught.js';
import { SLOWER } from './lessons.js';
import meeting, { offOf, MEETS, NUMBERS as KEPT_HERE, STEPS as MARKS } from '../engines/meet.js';
import spread from '../engines/spread.js';
import onward, { ROWS, ALONG } from '../engines/onward.js';
import { PACKAGE } from '../places/machine/size.js';
import { BALL, ballsFor } from '../places/cooled/index.js';
import pack, { SIDE, EACH, GAP, STACKS } from '../engines/pack.js';

const nm = (k, id = 'ibm-2nm-nanosheet') => `${figure(id, k).value} nm`;

const say = (k, n) => word(`lab.numbers.${k}`, { n }), say2 = (k, fill) => word(`lab.numbers.${k}`, fill);
export { PULL, pulled, volts, wide, count, span };   // what can be pulled: lab/sliders.js

/* the machine at true size, and what its packages draw at the work they are given; the mind the lab follows, and the small one */
const watts = w => (w >= 1000 ? `${(w / 1000).toFixed(1)} kW` : `${sig2(w)} W`);
const boxNumbers = () => {
  const b = k => figure('dgx-h100-box', k).value, h = k => figure('hgx-h100-board', k).value, g = k => figure('gemma-4-31b', k).value, much = n => sig2(n).toLocaleString('en-US');
  return {
    boxWide: `${Math.round(b('wide'))} mm`, boxLong: `${Math.round(b('long'))} mm`, boxWeight: `${Math.round(figure('nvidia-dgx-h100', 'weight').value)} kg`, boxAir: say('litres', Math.round(b('air') * 1000)), fans: String(b('fans')), supplies: String(b('supplies')), supplyEach: `${b('each')} kW`, coils: String(figure('h100-coils', 'coils').value), chipThick: `${PACKAGE.thick.toFixed(1)} mm`, ballIs: watts(BALL), mostAsked: String(FITS), processors: String(b('processors')), sticks: String(b('sticks')),
    switchRoad: `${b('between') / 2} GB`, roadToday: `${sig2(figure('h100-measured', 'road').value).toLocaleString('en-US')} GB`, boardLong: `${h('long')} mm`, boardWide: `${h('wide')} mm`, boardHigh: `${Math.round(h('high'))} mm`, boardWeight: `${Math.round(h('weight'))} kg`, atWork: `${WARM} °C`,
    realLayers: String(g('layers')), realLooks: much(g('layers') * g('looks')), realPieces: much(g('pieces')), realBack: much(g('back'))
  };
};
const eachAt = w => Math.min(cooling.inputs.each.range[1], w.all * w.energy / w.share);
const drawn = (answers, change) => { const w = waitAt(answers, 0, change), each = eachAt(w), c = runEngine(cooling, { each }).values; return { eachPower: watts(each), mostPower: watts(eachAt(waitAt(FITS, 0, change))), balls: String(ballsFor(each)), amps: sig2(each / figure('about-a-volt', 'volts').value).toLocaleString('en-US'), allPower: watts(c.all * 1000), wallTakes: say('joules', joules(c.all * 1000 / (PACKAGES / w.share * w.all))), packTakes: say('joules', joules(each * w.share / w.all)), chipShare: `${Math.round(c.chips)}%`, airWarmer: `${Math.round(c.warmer)} °C`, lasts: say('ofSecond', c.lasts.toFixed(2)), carried: watts(each) }; };

/* and from the machine outward (engines/outward.js): one power plant, and all the halls of the world */
const outwardNumbers = (answers, change) => {
  const w = waitAt(answers, 0, change), each = Math.min(cooling.inputs.each.range[1], w.all * w.energy / w.share), h = k => String(figure('halls-of-the-world', k).value);
  const v = runEngine(outward, { draws: runEngine(cooling, { each }).values.all, writes: w.none ? 0 : PACKAGES / w.share * w.all }).values;
  return { hallMore: `${Math.round(v.more)}%`, plantRuns: count(v.runs), plantWrites: w.none ? '0' : count(v.together), plants: String(Math.round(v.plants)), hallsYear: h('year'), hallsThen: h('then'), hallsMore: say('timesAsMuch', (v.later / v.plants).toFixed(1)).replace(/^2\.0 .*/, say('twice')) };
};
/* what a newer package than the one we draw costs to make, what is asked for it, and what inventing it cost */
const priceNumbers = () => { const c = k => figure('package-cost', k).value, p = k => figure('package-price', k).value, usd = n => `$${n.toLocaleString('en-US')}`; return { packCost: usd(c('all')), packLow: usd(c('low')), packHigh: usd(c('high')), packMemory: usd(c('memory')), packChips: usd(c('chips')), packLost: usd(c('lost')), packHolds: `${c('holds')} GB`, packAsked: `${usd(p('low'))} to ${usd(p('high'))}`, packIdea: `$${say('billions', p('inventing'))}` }; };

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
  return { timesAdds: String(Math.round(waitAt(1, 1).words / waitAt(1).words)), banks: String(f('banks')), inside: String(f('inside') / f('outside')), abreast: String(Math.round(f('inside') / f('banks') / f('clock') / 2)), slowerMade: r('slower'), roomier: r('room'), wires: r('wires'), pimYear: p('year'), pimFaster: p('faster'), pimSaved: `${p('saved')}%`, ...rowNumbers() };
};
/* and with its adders beneath, as the visitor made it: ways, pieces, the room the controls take, how many machines a wafer gives in
   today's line, and how warm the piles get */
const degrees = t => `${Math.round(t)} °C`;
const beneathNumbers = (answers, high = LOWEST, ways = visitorsOwn().ways ?? MOST) => {
  const { own = 1 } = visitorsOwn(), today = lapOf(LINE), more = high / LOWEST, m = madeAs({ ...START, where: own ? 2 : 1, ways, high, line: today.parts.line.days, houses: today.days - today.parts.line.days }), now = waitAt(answers, 2, { high, ways });
  return { waysBeneath: ways.toLocaleString('en-US'), waysDrawn: String(Math.round(ways / 24)), piecesBeneath: String(PIECES * more), controlsBeneath: `${Math.round(100 * controls(ways))}%`, wafersBeneath: String(Math.round(m.machines)), wafersToday: String(Math.round(m.today.machines)), eachBeneath: aSecond(now.words), timesArea: ((m.silicon - m.today.silicon) / m.today.silicon).toFixed(1).replace(/\.0$/, ''),
    hottest: degrees(now.hottest), warmOften: degrees(OFTEN), warmMost: degrees(MOST_WARM), ...underNumbers(ways, own) };
};
/* under one of its banks (engines/under.js): what one reading takes, what one takes in memory that adds, how many answers make up for it, and how many one reading serves */
const underNumbers = (ways, own) => { const u = runEngine(under, { ways, own }).values, ms = v => `${v.toFixed(1)} ms`; return { underOnce: ms(u.here), underAgain: ms(u.there), underAll: ms(u.there), underTurns: String(u.turns), underRoom: String(u.room) }; };
/* and where numbers flow, over so many chips (engines/flows.js) */
const flowNumbers = (answers, chips = PULL.chips.start) => {
  const w = waitAt(answers, 3, { chips }), f = (id, k) => figure(id, k).value, a = k => f('memory-on-the-chip-only', k);
  return { flowChips: say('chips', chips), flowEach: String(chips / STAGES), flowHolds: `${HOLDS * 1000} MB`, flowWaits: say2('ofChips', { idle: String(Math.round(w.idle * chips / 100)), all: chips }), flowWorks: `${Math.round(100 - w.idle)}%`, flowNow: PULL.answers.show(w.written), flowRoom: PULL.answers.show(w.room), flowHop: `${f('a-row-of-chips', 'hop')} ns`, flowWay: `${Math.round(w.talks)}%`, flowMs: `${Math.round(w.ms)} ms`, flowWarm: degrees(w.warmest), flowSide: `${f('chips-in-strips', 'wide')} × ${f('chips-in-strips', 'long')} mm`,
    flowInside: String(a('inside')), flowRoad: ROAD.toFixed(1), flowLine: `${f('chips-in-strips', 'line')} nm`, nextHolds: `${f('the-next-row', 'holds')} MB`, nextWords: f('the-next-row', 'words').toLocaleString('en-US'), rowWords: String(f('words-from-a-row', 'words')), eachFlows: aSecond(w.words), takesFlows: say('joules', joules(w.energy)), costFlows: judged(MEASURES.find(m => m.id === 'cost'), w).said.replace('≈ ', ''), timesFlows: String(Math.round(waitAt(1, 3).words / waitAt(1).words)) };
};
/* and where the mind is cast in metal, so many months ago (engines/cast.js) */
const castNumbers = (answers, months = PULL.months.start) => {
  const at = m => waitAt(answers, 4, { months: m }), w = at(months), f = (k, id = 'a-mind-in-metal') => figure(id, k).value, many = n => (n === 1 ? say('newerOne') : say('newer', n)), costs = m => judged(MEASURES.find(x => x.id === 'cost'), at(m)).said, first = metal.newerAt(0).length;
  return { castChips: word(`lab.numbers.few.${metal.CHIPS}`), castAll: say('chips', metal.CHIPS), castHolds: say('billion', 1).replace('1', f('numbers')), castMs: `${waitAt(1, 4).ms.toFixed(2)} ms`, castWhole: aSecond(w.all), castEach: aSecond(w.words), castRoom: PULL.answers.show(metal.ROOM), castNow: PULL.answers.show(w.written), castAnew: word(`lab.numbers.few.${f('anew')}`), castMakes: PULL.months.show(f('months')),
    castAge: PULL.months.show(metal.LATE + months), castSince: months === 0 ? say('sinceNow') : months === 1 ? say('sinceOne') : say('since', months), castNewer: many(w.newer), castNewerFirst: `${first === 1 ? say('newerOne') : say('newer', first)} come`, castKnown: word(`lab.numbers.few.${metal.LATER.filter(m => m.known).length}`), castFirst: String(metal.LATER[0].day), castCost: costs(months), castCostFirst: costs(0).replace('≈ ', ''), castCostYear: costs(11).replace('≈ ', ''),
    castPower: watts(f('power')), castWarm: degrees(w.warmest), castLine: `${f('line')} nm`, castLarge: say('billions', f('numbers', 'a-large-mind-in-metal')), castLargeChips: String(f('chips', 'a-large-mind-in-metal')) };
};
/* and where currents add, with every sum made so many times (engines/analog.js) */
const analogNumbers = (answers, again = PULL.again.start) => {
  const w = waitAt(answers, 5, { again }), f = k => figure('sums-in-flash', k).value;
  return { anWrong: ofHundred(w.wrong), anRight: ofHundred(100 - w.wrong), anFresh: ofHundred(100 - currents.rightAt(1, 1)), anAll: say('pieces', currents.CHIPS), anHolds: say('billions', Math.round(currents.HOLDS / 1e9)), anFloors: String(f('floors')), anHeights: String(f('steps')), anMeet: String(f('meet')), anOut: String(f('out')), anEach: `${f('ns')} ns`, anBefore: sig2(currents.BEFORE).toLocaleString('en-US'),
    anMs: `${w.ms < 9.95 ? w.ms.toFixed(1) : Math.round(w.ms)} ms`, anPass: `${Math.round(currents.PASS * again * 1e6).toLocaleString('en-US')} µs`, anWhole: aSecond(w.all), anTakes: say('joules', joules(w.energy)), anRoom: PULL.answers.show(currents.FULL) };
};
/* and of the net that teaches itself (engines/taught.js) */
const taughtNumbers = () => ({ tnPieces: String(NET.length), tnCrossings: String(CROSSINGS ** 2), tnSlower: String(SLOWER), tnAnswer: (ANSWER * 1e9).toFixed(1), tnTeaching: TEACHING.toFixed(0), tnStore: String(figure('it-never-settles', 'holds').value) });
/* and on one wire of it, where so many numbers meet (engines/meet.js, places/meet) */
export const meetNumbers = (n = PULL.meet.start, gone = 0) => {   // gone: how many a hand has taken out, which tremble no more
  const values = runEngine(meeting, { meet: n }).values, v = { ...values, off: offOf(n, gone) }, half = Math.round(v.off * 2) / 2, percent = x => `${Math.round(100 * x)}%`, says = (k, x) => word(`analog.meets.${k}`, { n: x });
  return { meets: String(n), meetsLeft: String(n - gone), meetsOff: v.off < 0.9 ? says('less') : half === 1 ? says('single') : says('about', `${Math.floor(half)}${half % 1 ? '½' : ''}`), meetsStep: v.step < 0.95 ? says('part') : says('about', v.step.toFixed(1)), meetsMeant: KEPT_HERE.slice(0, n).reduce((a, b) => a + b, 0).toLocaleString('en-US'), meetsDoor: `${Math.round(v.door)}%`, meetsTakes: percent(v.takes), meetsDear: percent(runEngine(meeting, { meet: MEETS[0] }).values.takes), meetsSteps: String(MARKS), meetsAgain: String(currents.AGAIN.find(a => currents.rightAt(a) >= 100 * currents.KEEPS)) };
};
/* what the chips of that machine keep and do, for so many answers (engines/spread.js), and one field of adders in one of them, for so many words at once */
const inFlow = (answers, chips, words = 1) => { const s = runEngine(spread, { answers, chips }).values, o = runEngine(onward, { words }).values, percent = v => `${Math.round(100 * v)}%`; return { mindTakes: percent(s.mind), saidTakes: percent(s.said), asked: String(answers), chipsWork: String(s.work), chipsWait: String(chips - s.work), beats: String(o.beats), used: String(o.used), rows: String(ROWS), rowsWork: String(ROWS) }; };
/* a field of adders that hand on (engines/onward.js): the beats one answer takes to cross the drawn one, and Google's */
const onwardNumbers = () => { const f = k => figure('handed-on', k).value, least = CHIPS[0]; return { flowLeast: say('chips', least), flowMind: `${figure('one-mind', 'size').value} GB`, groups: String(STAGES), inGroup: String(least / STAGES), flowOthers: String(least - least / STAGES), ...inFlow(1, least), oneBeats: String(runEngine(onward).values.beats), tpuRows: String(f('rows')), tpuBeats: String(runEngine(onward, { rows: f('rows'), along: f('along') }).values.beats), field: String(ROWS * ALONG) }; };
/* one row of it (engines/bank.js), all of it used, and as little as can be */
const rowNumbers = () => { const all = runEngine(bank).values, sip = runEngine(bank, { bites: 1 }).values; return { rowHolds: all.used.toLocaleString('en-US'), rowNs: `${all.ns} ns`, rowBites: String(BITES), rowOpen: `${OPEN} ns`, rowClose: `${CLOSE} ns`, rowShare: `${Math.round(all.works)}%`, sipNs: `${sip.ns} ns`, sipDearer: String(sig2(all.each / sip.each)) }; };
/* the package from inside, with today's road or the visitor's (engines/pack.js) */
const packNumbers = ({ road = ROAD, stacks = STACKS } = {}) => {
  const f = (id, k) => figure(id, k).value, mm = um => `${um / 1000} mm`, v = runEngine(pack, { road, stacks }).values;
  return {
    packSide: `${f('a100-package', 'side')} mm`, stackSide: `${SIDE} mm`, stackHigh: mm(f('memory-thin', 'stack')), chipThin: mm(f('memory-thin', 'chip')), under: mm(f('silicon-under-both', 'thick')), apart: mm(GAP),
    lanes: f('silicon-under-both', 'lanes').toLocaleString('en-US'), lane: `${f('fine-wires', 'line')} µm`, wayLong: `${f('road-at-the-edge', 'long')} mm`, ofEdge: `${v.edge < SIDE ? v.edge.toFixed(1) : SIDE} mm`, roadLayers: String(v.layers),
    each: `${f('silicon-under-both', 'each')} GB`, ofStack: `${EACH} GB`,
    holds: `${v.holds} GB`, stacks: String(stacks), roadLeft: wide(v.road), stays: word(`package.said.${v.fits ? 'fits' : 'lost'}`)   // with nothing taken out: its place says these again when something is
  };
};
/* a number's way over the chip (engines/trip.js): how far in a tick, what a millimetre and the whole width of it take, and how long a real fetch does */
const tripNumbers = () => {
  const t = far => runEngine(trip, { far }).values, asked = k => String(Math.round(figure('shared-memory-measured', k).value));
  return { tripBits: String(BITS), stretch: `${STRETCH.toFixed(1)} mm`, perMm: String(Math.round(t(1).energy)), acrossAdds: String(Math.floor(t(Math.sqrt(figure('nvidia-h100', 'die').value)).energy / 10) * 10), sharedHolds: `${figure('nvidia-gh100-plan', 'shared').value} MB`, sharedPart: (Math.floor(figure('nvidia-h100', 'holds').value * 1000 / figure('nvidia-gh100-plan', 'shared').value / 100) * 100).toLocaleString('en-US'), askedNear: asked('near'), askedFar: asked('far') };
};
const HOT = 125;   // °C: the hottest run of the measured switch
const fixed = () => {
  const s = runEngine(sky130, { temperature: 27 }).values, hot = runEngine(sky130, { temperature: HOT }).values, f = runEngine(fetch).values, x = s.on * 1e6 / s.off;
  return [{
    pitch: nm('gatePitch'), glen: nm('gateLength'), thick: nm('sheetThick'), m0: nm('m0Pitch', 'intel-4-wiring'),
    ratio: say('times', long(x)),
    floor: `${runEngine(swing, { temperature: 300.15 }).values.swing.toFixed(1)} mV`,
    floorHot: `${runEngine(swing, { temperature: HOT + 273.15 }).values.swing.toFixed(1)} mV`, hotAt: `${HOT} °C`, hotter: say('times', Math.round(hot.off / s.off)),
    wear: `${figure('wear-in-ten-years', 'low').value} or ${figure('wear-in-ten-years', 'high').value} mV`, start: volts(V_START), gates: String(sig2(runEngine(wire).values.gates)),
    transistors: say('billions', figure('nvidia-h100', 'transistors').value), die: `${figure('nvidia-h100', 'die').value} mm²`, clusters: String(figure('nvidia-gh100-plan', 'clusters').value), cores: String(figure('nvidia-gh100-plan', 'cores').value), boxPower: `${figure('nvidia-dgx-h100', 'power').value} kW`, sumsGrew: String(figure('sums-and-road', 'sums').value), roadGrew: String(figure('sums-and-road', 'road').value), cell: `${figure('silicon-crystal', 'cell').value.toFixed(2)} nm`, cells: String(Math.round(SIZE.sheetThick / figure('silicon-crystal', 'cell').value)),
    behindSag: `more than ${figure('power-from-behind', 'sag').value}%`, behindFaster: `${figure('power-from-behind', 'faster').value}%`,
    sram: String(sig2(f.onChip)), dram: sig2(f.outside).toLocaleString('en-US'),
    skin: (BENT.oxide / SIZE.oxide).toFixed(1), sheets: (BENT.sheetThick / SIZE.sheetThick).toFixed(1)
  }, addsNumbers(), onwardNumbers(), wordNumbers(), tinyMind(), boxNumbers(), freeNumbers(), smallNumbers(), tripNumbers(), priceNumbers()];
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
  return { freeNow: '1', holesNow: '0', warmNow: celsiusOf(ROOM), oneIn: long(g({}).atoms), oneInNow: long(g({}).atoms), pieceNow: wideSay(g({}).wide), pieceDiamond: piece('diamond-gap'), pieceGlass: piece('glass-gap'), warmRoom: celsiusOf(ROOM), warmHot: celsiusOf(GLOWS), warmCold: celsiusOf(-200), hotPairs: String(Math.round(hot.electrons)) };
};
/* a switch from a memory factory (engines/keep.js), as thick in the skin and as long in the way as the hand has made it: what its two vessels say */
export const keepNumbers = (skin = SKIN, way = WAY) => {
  const { values: v, passes } = runEngine(keep, { skin, way }), told = (k, n) => word(`adds.keep.${k}`, { n }), two_ = x => Number(x.toPrecision(2)).toLocaleString('en-US'), part = x => `${x > 0 && x < 1 ? '<1' : Math.round(x)}%`;
  const time = ms => { const [k, by] = [['years', 3.156e10], ['days', 8.64e7], ['hours', 3.6e6], ['seconds', 1000]].find(([, by]) => ms >= by * 0.995) ?? ['ms', 1]; return ms < 1 ? told('short') : two_(ms / by) === '1' && k !== 'ms' ? told(`one.${k}`) : told(k, two_(ms / by)); };
  return { keepLeft: part(v.left), keepFull: part(v.full), slower: v.longer.toFixed(1).replace(/^([2-9])\.0$/, '$1'), keepHalf: time(v.half), skinLasts: time(v.lasts * 3.156e10), skinHolds: passes ? told('holds', YEARS) : word('adds.keep.gives', { time: time(v.lasts * 3.156e10) }), raised: `${RAISED} V`, skinNow: `${skin.toFixed(1)} nm`, wayNow: `${Math.round(way)} nm`, skinThen: `${SKIN} nm`, wayThen: `${WAY} nm`, skinThin: `${figure('memory-skins', 'thin').value} nm`, refresh: `${REFRESH} ms` };
};
let kept = null;

/* how much of a machine waits and how fast it writes (engines/wait.js): { busy: %, all: words a second, limit: what
   holds it up, … }. machine: which one, counted as in lab/atlas.js; change: what the visitor changed in it, { road } or another (lab/sliders.js) */
/* the third machine is as the visitor made it (kit/visit.js) */
export const waitAt = (answers, machine = 0, change = {}) => { const r = runEngine(wait, { answers, machine, ...(machine === 2 ? visitorsOwn() : {}), ...change }); return { ...r.values, ...(r.unknown && { unknown: r.unknown }), limit: r.limit, machine, answers, none: r.limit === 'lost' || !r.passes, guess: Object.entries(change).some(([k, v]) => PULL[k]?.guess?.(v)) }; };
export const aSecond = v => sig2(v * (1 + 1e-9)).toLocaleString('en-US');   // a hair up, so that the same speed is never rounded two ways
/* joules, short enough for a race */
export const joules = v => (v >= 99.5 ? String(Math.round(v)) : v >= 0.995 ? v.toFixed(1) : v.toPrecision(2));
/* a mind with coarser numbers (engines/fine.js), and what packages that share a word lose (engines/share.js) */
/* what the chip keeps on itself, today, at the most and as it is set, and how many such chips would hold the mind (engines/keeps.js) */
const keptNumbers = ({ keeps: now = PULL.keeps.start, bits = 16 } = {}) => { const v = keeps => runEngine(keep_, { keeps }).values; return { leftNow: v(now).left > 0.995 ? say('all') : `${Math.round(100 * v(now).left)}%`, chipsNow: Math.ceil(runEngine(fine, { bits }).values.size * 1000 / now).toLocaleString('en-US'), adderSame: `${Math.round(100 * runEngine(serve, { serves: PULL.serves.among.at(-1), answers: FITS }).values.takes)}%` }; };
/* how many of the adders at one memory have nothing to do, on average (engines/serves.js) */
const idleOf = (answers, { serves = 1 } = {}) => { const idle = runEngine(serve, { serves, answers }).values.wait * serves; return { idleNow: idle < 0.05 ? say('none') : word('lab.numbers.idleOf', { idle: idle % 1 ? idle.toFixed(1) : idle, all: serves }) }; };
/* what all its sums, with the fetching beside them, are of a whole word's energy in today's machine as it is, at the most answers too, and what they would be then with the most adders at one memory */
const blockNumbers = answers => { const part = n => 100 * PER_SUM * SUMS / waitAt(n).energy; return { blockPart: share(part(answers)), blockMost: share(part(FITS)), blockBest: share(part(FITS) * runEngine(serve, { serves: PULL.serves.among.at(-1), answers: FITS }).values.takes) }; };
const madeCoarser = ({ bits = 16 } = {}) => { const v = runEngine(fine, { bits }).values; return { mindSize: `${Number(v.size.toPrecision(2))} GB`, heights: v.heights.toLocaleString('en-US'), others: v.off ? (v.off < 10 ? v.off.toFixed(1) : String(Math.round(v.off))) : say('none') }; };
const sharedOut = (w, { share = 1, ...rest } = {}) => { const v = runEngine(shared, { packages: Math.max(2, share) }).values; return { meetings: String(v.often), meeting: `${Math.round(v.one)} µs`, talks: w.talks < 0.5 ? say('none') : `${Math.round(w.talks)}`, sooner: share === 1 ? say('alone') : soonerBy(w.words / waitAt(w.answers, 0, rest).words) }; };
const soonerBy = x => (x <= 0.95 ? say('later') : x > 0.95 && x < 1.05 ? say('asSoon') : say('timesSoon', x > 0 && x < Infinity ? x.toFixed(1) : '0'));   // by sharing alone, whatever else was changed
const waitWords = (answers, change) => {
  const w = waitAt(answers, 0, change), n = waitAt(answers, 1), hundred = b => b > 99.5 ? say('all') : say('ofHundred', b < 1 ? say('lessThanOne') : Math.min(100, Math.round(b < 10 ? Math.max(1, sig2(b)) : b)));
  return { busy: w.none ? say('none') : hundred(w.busy), could: String(sig2(figure('h100-measured', 'sums').value * 1e3 / figure('h100-measured', 'road').value)), fits: w.room.toLocaleString('en-US'), ...madeCoarser(change), ...sharedOut(w, change), wait: `${Math.round(w.waits)}`, wordsNow: w.none ? '0' : String(sig2(w.words)), busyAdds: hundred(n.busy), allNow: w.none ? '0' : aSecond(w.all), allToday: aSecond(waitAt(answers).all), allAdds: aSecond(n.all), eachToday: aSecond(waitAt(answers).words), eachAdds: aSecond(n.words), takesToday: word('lab.numbers.joules', { n: joules(w.energy) }), takesAdds: word('lab.numbers.joules', { n: joules(n.energy) }) };
};

/* and by what else it can be judged (lab/measures.js): what a million words cost, how much of that is its power, and how long
   until a number is wrong unnoticed */
const judgedAs = answers => {
  const by = (id, m) => judged(MEASURES.find(x => x.id === id), waitAt(answers, m)).said.replace('≈ ', ''), w = waitAt(answers);
  return { thinks: String(THINKS), costToday: by('cost', 0), costAdds: by('cost', 1), costPower: `${Math.round(runEngine(cost, { all: w.all, each: w.all * w.energy }).values.power)}%`, slipsToday: by('slips', 0), slipsAdds: by('slips', 1) };
};

/* where the energy of the plain job goes, in percent: { adds, near, away } */
export const jobAt = far => runEngine(job, { far }).values;
/* the heat of a flip at the lowest voltage a chip lives on, in percent of a flip at the start */
export const needOf = v => runEngine(flip, { supply: v }).values.heat;

/* state: { supply, copies, years, far, batch, alive, heat, passes, reads, least, most: the lowest voltages of the
   luckiest and the unluckiest chip } */
/* how long a gate takes at a voltage, in words, against its fastest */
const slowness = supply => { const n = runEngine(adder, { supply: Math.max(V_LOW, Math.min(V_TOP, supply)) }).values.longer; return n < 1.05 ? say('asFast') : say('timesLong', n < 10 ? n.toFixed(1) : String(Math.round(n))); };
/* every number in its group; no two of them have one name, or one place would say the other's (tests/words.test.js) */
export const groupsAt = s => [
  { lightFar: `${Math.round(runEngine(trip, { far: STRETCH, supply: Math.max(V_LOW, Math.min(V_TOP, s.supply)) }).values.ns * LIGHT / 1e7)} cm`,
    lowestNow: volts(low(s.change?.guests ?? PULL.guests.start)),   // the lowest voltage a chip lives at with so many guests
    slowness: slowness(s.supply), toOpen: count(runEngine(oneWord, { supply: 1 }).values.electrons * s.supply) },
  waitWords(s.answers ?? 1, s.change), beneathNumbers(s.answers ?? 1, s.high, s.ways), flowNumbers(s.answers ?? 1, s.chips), castNumbers(s.answers ?? 1, s.months), analogNumbers(s.answers ?? 1, s.again), taughtNumbers(), meetNumbers(s.meet), drawn(s.answers ?? 1, s.change), outwardNumbers(s.answers ?? 1, s.change), judgedAs(s.answers ?? 1), packNumbers(s.change), keptNumbers(s.change), idleOf(s.answers ?? 1, s.change), blockNumbers(s.answers ?? 1),
  ...(kept ??= fixed()), Object.fromEntries(Object.entries(jobAt(s.far ?? 1)).map(([k, v]) => [k, share(v)])),
  keepNumbers(s.glass, s.reach),
  { batch: String(s.batch ?? 1), least: s.least ? `${Math.round(needOf(s.least))}%` : '', most: s.most ? `${Math.round(needOf(s.most))}%` : '', alive: String(s.alive), heat: `${s.heat.toFixed(0)}%`,
  reads: s.reads === 'neither' ? say('neither') : word('lab.numbers.bit', { bit: s.reads }),
  room: word(s.passes ? 'lab.numbers.room' : 'lab.numbers.noRoom', { supply: volts(s.supply), switches: count(GOAL.copies) }) }
];
export const valuesAt = s => Object.assign({}, ...groupsAt(s), s.alive === 0 ? { allNow: '0', wordsNow: '0' } : {});   // where no chip works any more, nothing is written
