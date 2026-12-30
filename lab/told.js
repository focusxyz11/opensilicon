/* What is told at more length on the page of a big question (kit/worlds.js): the numbers its words are filled with (words/en/questions.js, `more`), each by its engine
   or from its source, and where to read them. A question that is not here yet is told by what the lab says of it anyway.
   A brain is never set beside a machine because the two look alike: the same question is put to both, and the same thing is measured. */

import { fact, figure } from '../engines/data/facts.js';
import { brainFact, ofBrain } from '../engines/data/brain.js';
import moving from '../engines/moving.js';
import wafer from '../engines/wafer.js';
import signal from '../engines/signal.js';
import fluid, { asInput, MOST, YEARS } from '../engines/fluid.js';
import sums, { STREAMS, asInput as asStreams } from '../engines/sums.js';
import grip, { SOFT } from '../engines/grip.js';
import foresee, { KINDS } from '../engines/foresee.js';
import vote, { PLAIN, FAILS, COUNTERS } from '../engines/vote.js';
import turning from '../engines/turning.js';
import line, { evenly } from '../engines/line.js';
import { big } from '../kit/say.js';
import { BOARD, MOST as TRIES, onBoard } from '../engines/tries.js';
import flock, { BIRDS } from '../engines/flock.js';
import marks from '../engines/marks.js';
import exhaust from '../engines/exhaust.js';
import { runEngine } from '../engines/contract.js';
import { FITS } from '../engines/today.js';
import wait from '../engines/wait.js';
import { LIGHT } from '../engines/rebound.js';
import looking, { ASKED, LOOKS, nearestOf } from '../engines/looking.js';
import plans, { MOST as PLANS } from '../engines/plans.js';
import scribe, { TIGHT } from '../engines/scribe.js';
import topple, { DIGITS } from '../engines/topple.js';
import { NANDS } from '../engines/adder.js';
import { MACHINES } from '../machines/index.js';

const wires = k => (2 ** ofBrain('wiring-rule', k)).toFixed(2);   // of a piece with twice the parts: how many times as many lead out of it
const F = (id, k) => figure(id, k).value, twice = power => Math.round((2 ** power - 1) * 100), near = (x, n) => `≈ ${(Math.round(x / n) * n).toLocaleString('en')}`;   // twice: by how many in a hundred it grows where a city is twice as large

export const TOLD = {
  physics: {
    from: ['pictures-by-current', 'a-mind-in-currents', 'tides-on-a-chain', 'soap-and-pegs', 'one-link-in-so-many'].map(fact),
    fill: () => {
      const all = noise => runEngine(sums, { noise, ...asStreams(Array(STREAMS).fill(1)) }).values, little = 0.08, [calm, wild] = [little, 3 * little].map(all), chip = k => F('pictures-by-current', k), tide = k => F('tides-on-a-chain', k), mind = k => F('a-mind-in-currents', k), say = x => (100 * x).toFixed(1);
      return { little: 100 * little, off: say(calm.matter), far: say(wild.matter), rare: big(1 / calm.bits), often: big(1 / wild.bits), holds: chip('holds'), step: chip('step'), right: chip('right'), exact: chip('exact'), nine: mind('nine'), sound: mind('sound'), from: tide('from'), to: tide('to'), waves: tide('waves'), link: big(1e4 / F('one-link-in-so-many', 'wrong')) };
    }
  },
  geometry: {
    from: [brainFact('brain-spends'), brainFact('wiring-rule'), fact('energy-moving-data')],
    fill: () => { const v = moving.run({ far: 1, cheap: 1 }).values; return { machine: `≈ ${Math.round(v.machine / 10) * 10}`, brain: `≈ ${Math.round(v.brain)}`, people: `${wires('people')} and ${wires('peopleToo')}`, worm: `${wires('worm')}`, chip: `${wires('chip')}` }; }
  },
  digital: {
    from: ['bits-on-a-mountain', 'three-steps', 'one-number-of-seven-billion', 'just-below-a-c', 'pulses-not-alike', 'sizes-of-a-contact'].map(fact),
    fill: () => {
      const oneOf = energy => big(Number((1 / runEngine(signal, { swing: Math.sqrt(energy) }).values.wrong).toPrecision(2))), flips = k => F('bits-on-a-mountain', k), one = k => F('one-number-of-seven-billion', k);
      return { plain: oneOf(1), half: oneOf(0.5), twice: oneOf(2), high: big(flips('high')), rock: big(flips('rock')), more: (flips('up') / flips('down')).toFixed(1), size: F('three-steps', 'size'), full: F('three-steps', 'full'), whole: one('size'), others: big(one('others')), fewer: F('just-below-a-c', 'fewer'), stronger: F('pulses-not-alike', 'stronger'), steps: F('sizes-of-a-contact', 'steps') };
    }
  },
  efficiency: {
    from: ['two-centuries-of-light', 'what-cheaper-light-did', 'sums-for-a-kwh', 'halls-that-stood-still', 'halls-of-the-world', 'cities-and-cables', 'what-a-nerve-cell-takes', 'coal-and-engines'].map(fact),
    fill: () => {
      const light = k => F('two-centuries-of-light', k), cheaper = light('gives') / light('gaveThen'), [one, many] = [1, FITS].map(answers => runEngine(wait, { answers }).values), drawn = v => v.energy * v.all, watts = v => near(drawn(v), 10), of = id => runEngine(wait, { answers: 1, machine: MACHINES.findIndex(m => m.id === id) }).values;
      return { cheaper: Math.round(cheaper), more: near(light('uses') / light('usedThen'), 100), total: Math.round(cheaper ** (LIGHT - 1)), doubles: F('sums-for-a-kwh', 'doubles'), answers: FITS, less: Math.round(one.energy / many.energy), words: Math.round(many.all / one.all), before: watts(one), after: watts(many), higher: Math.round(drawn(of('flows')) / drawn(of('cast'))), ran: F('halls-that-stood-still', 'ran'), sixth: F('halls-that-stood-still', 'more'), cable: twice(F('cities-and-cables', 'cable')), used: twice(F('cities-and-cables', 'used')), year: F('halls-of-the-world', 'grew') };
    }
  },
  copy: {
    from: ['moved-onto-a-chip', 'dies-with-the-hardware', 'owls-in-numbers', 'same-genes-other-wires', 'map-of-a-fly', 'song-of-a-lone-finch'].map(fact),
    fill: () => {
      const loose = 0.2, lessons = 20, less = n => Math.round(1 / runEngine(scribe, { loose, one: n, two: n, three: n, four: n, five: n }).values.energy), chip = k => F('moved-onto-a-chip', k);
      return { differ: Math.round(loose / TIGHT), less: less(0), lessons, still: less(lessons), before: chip('before'), moved: chip('moved'), after: chip('after'), owls: F('owls-in-numbers', 'before'), then: F('owls-in-numbers', 'after'), unlike: F('same-genes-other-wires', 'unlike'), years: F('map-of-a-fly', 'years') };
    }
  },
  fluid: {
    from: ['told-what-to-do', 'set-again-or-for-good', 'what-the-chips-did', 'when-one-walks'].map(fact),
    fill: () => {
      /* the work drifts away; cast whole, half of it, and whole again every year and a half */
      const run = (builds, fixed) => { const { away, energy } = runEngine(fluid, { world: 0, ...asInput(Array.from({ length: builds }, (_, k) => YEARS * k / builds), Array(builds).fill(fixed)) }).values; return { done: Math.round(100 * (1 - away)), energy }; }, one = run(1, 1), half = run(1, 0.5), often = run(MOST, 1), costs = k => F('set-again-or-for-good', k), did = k => F('what-the-chips-did', k);
      return { years: YEARS, cast: Math.round(100 * one.energy), done: one.done, half: half.done, energy: Math.round(100 * half.energy), often: often.done, dearer: Math.round(often.energy / one.energy), room: costs('room'), slow: costs('slow'), power: costs('power'), plainThen: did('plainThen'), plain: did('plain'), whole: did('whole'), since: did('since'),
        kinds: F('when-one-walks', 'kinds') };
    }
  },
  trust: {
    from: ['how-long-to-test-a-flight', 'five-empty-places', 'proved-not-tried', 'cores-that-err', 'code-with-a-helper', 'knows-its-own', 'copying-a-cell'].map(fact),
    fill: () => {
      const flight = k => F('how-long-to-test-a-flight', k), cell = k => F('copying-a-cell', k), bits = 32;
      return { bits, years: near(runEngine(exhaust, { bits }).values.seconds / 3.15576e7, 10), places: F('five-empty-places', 'places'), once: F('five-empty-places', 'once'), through: F('proved-not-tried', 'through'), people: F('code-with-a-helper', 'people'), knows: F('knows-its-own', 'knows'),
        hours: flight('hours'), one: big(flight('one')), copies: big(flight('copies')), many: flight('many'), first: big(cell('first')), last: big(cell('first') * cell('read') * cell('mended')) };
    }
  },
  build: {
    from: ['parts-it-would-take', 'adder-nobody-drew', 'who-lays-out-better', 'code-that-rewrites-itself', 'fewest-genes', 'cell-that-recovers', 'clumps-that-make-clumps'].map(fact),
    fill: () => {
      /* the line in the picture, at two places of its slider */
      const more = 1.6, [well, broke] = [more, 2].map(times => runEngine(line, evenly(times)).made), lays = k => F('who-lays-out-better', k), code = k => F('code-that-rewrites-itself', k), clumps = k => F('clumps-that-make-clumps', k);
      return { more, first: well[0].parts, last: well.at(-1).parts, works: well.filter(m => m.works).length, stops: broke.filter(m => m.works).length + 1, bits: F('adder-nobody-drew', 'bits'), room: Math.round(F('adder-nobody-drew', 'room')), people: lays('people'), all: lays('all'),
        rounds: code('rounds'), before: code('before'), after: code('after'), genes: F('fewest-genes', 'genes'), unknown: F('fewest-genes', 'unknown'), generations: big(F('cell-that-recovers', 'generations')), few: clumps('rounds'), shaped: clumps('shaped') };
    }
  },
  time: {
    from: [...['two-memories-of-a-hand', 'minds-that-go-stale'].map(fact), brainFact('large-ones-forget'), ...['first-chip-for-ai', 'fifty-thousand-generations', 'shared-memory-measured', 'memory-keeps'].map(fact)],
    fill: () => {
      const pace = 0.5, long = 50, short = 10, late = memory => Math.round(runEngine(turning, { pace, memory }).values.behind), hand = k => F('two-memories-of-a-hand', k);
      return { round: 100 / pace, long, late: late(long), short, soon: late(short), near: F('shared-memory-measured', 'near'), far: Math.round(F('shared-memory-measured', 'far')), keeps: F('memory-keeps', 'every'), months: F('first-chip-for-ai', 'months'),
        stale: F('minds-that-go-stale', 'most'), least: ofBrain('large-ones-forget', 'least'), most: ofBrain('large-ones-forget', 'most'), quick: 100 * hand('quick'), slow: 100 * hand('slow'), slower: `≈ ${Number((hand('learns') / hand('learnsSlow')).toPrecision(1))}`, generations: big(F('fifty-thousand-generations', 'generations')) };
    }
  },
  compute: {
    from: ['deep-blue-looks', 'a-person-looks', 'taught-only-the-rules', 'less-to-teach-the-same', 'parts-moved-by-chance', 'enzyme-by-chance', 'words-of-a-child'].map(fact),
    fill: () => {
      /* the board of the picture: all ways past the pins, one and the same from either end; and the try at which chance first has the shorter thread */
      const wire = tries => onBoard(tries).values.wire, pins = BOARD.length, ways = BOARD.reduce((n, _, k) => n * (k + 1), 1) / 2, zero = k => F('taught-only-the-rules', k), placed = k => F('parts-moved-by-chance', k), words = k => F('words-of-a-child', k);
      let even = 1, over = TRIES; while (over - even > 1) { const t = (even + over) >> 1; if (wire(t) < 1) over = t; else even = t; }
      return { pins, ways: big(ways), years: big(Number((ways / 1e9 / 3.15576e7).toPrecision(1))), first: wire(1).toFixed(1), even: Math.round(over / 100) * 100, better: Math.round(100 * (1 - wire(TRIES))), parts: big(placed('parts')), months: placed('months'), larger: placed('larger'), hours: placed('hours'),
        blue: F('deep-blue-looks', 'positions'), zero: zero('zero'), fish: zero('fish'), games: zero('games'), ideas: F('less-to-teach-the-same', 'ideas'), enzyme: F('enzyme-by-chance', 'times'), age: words('age'), child: words('child'), model: words('model') };
    }
  },
  whole: {
    from: ['too-bad-to-vote', 'memory-that-is-mended', 'forty-answers', 'contacts-that-fail', 'wrong-together'].map(fact),
    fill: () => {
      /* counted by five who can be wrong too, so that it is not they who decide */
      const wrong = (on1, shared = 0) => 100 * runEngine(vote, { on1, shared, part: PLAIN, counters: COUNTERS }).values.whole, asked = k => F('forty-answers', k), apart = k => F('wrong-together', k), cell = k => 100 * F('contacts-that-fail', k);
      return { part: Math.round(1 / PLAIN), three: Math.round(wrong(3)), nine: big(Math.round(100 / wrong(9) / 100) * 100), fails: 100 * FAILS, tied: Math.round(wrong(9, FAILS)), sixth: F('too-bad-to-vote', 'sixth'), left: F('memory-that-is-mended', 'left'),
        once: asked('once'), often: asked('often'), times: asked('times'), contact: cell('one'), missed: cell('fails'), programs: apart('programs'), together: big(apart('together')), chance: `≈ ${apart('chance')}`, less: apart('less') };
    }
  },
  humans: {
    from: ['a-thousand-plans', 'better-and-more-alike', 'ten-bits-a-second', 'few-leave-the-thymus', 'one-song-in-eight-worlds'].map(fact),
    fill: () => {
      /* the same wish said twice: the second time so strictly that it rules out the one that was meant */
      const [strict, more] = [0.07, 0.06].map(halo => runEngine(looking, { made: ASKED, halo }).values.left), plan = k => F('a-thousand-plans', k), told = k => F('better-and-more-alike', k), song = k => F('one-song-in-eight-worlds', k);
      return { looks: LOOKS, made: big(ASKED), seen: Math.round(100 * LOOKS / ASKED), near: (nearestOf(LOOKS).off / nearestOf(ASKED).off).toFixed(1), left: strict, few: more, plans: big(plan('plans')), cells: plan('cells'), hours: plan('hours'), kept: plan('kept'), all: big(PLANS), unbeaten: runEngine(plans, { made: PLANS }).values.left,
        writers: told('writers'), newer: told('newer'), useful: told('useful'), alike: told('alike'), does: F('ten-bits-a-second', 'does'), least: F('few-leave-the-thymus', 'least'), most: F('few-leave-the-thymus', 'most'), songs: song('songs'), groups: song('groups'), last: song('last') };
    }
  },
  moore: {
    from: ['the-first-line', 'transistor-trend', 'the-plan-was-printed', 'ideas-get-dearer', 'doubling-in-ai', 'which-lines-hold', 'price-of-a-genome', 'largest-on-land'].map(fact),
    fill: () => {
      /* one year, one way of looking back, and two lines */
      const now = 2002, held = which => runEngine(foresee, { now, from: 1985, which: KINDS.indexOf(which) }).values.held, grew = F('largest-on-land', 'begins') - F('largest-on-land', 'flat');
      return { points: F('the-first-line', 'points'), parts: big(F('the-first-line', 'parts')), now, switches: held('transistors'), clock: held('clock'), researchers: F('ideas-get-dearer', 'times'), months: F('doubling-in-ai', 'months'), dollar: Math.round(F('doubling-in-ai', 'dollar')), cost: F('doubling-in-ai', 'cost'),
        things: F('which-lines-hold', 'things'), genome: `≈ ${Math.round(F('price-of-a-genome', 'before') / F('price-of-a-genome', 'after'))}`, grew, flat: F('largest-on-land', 'flat') };
    }
  },
  body: {
    from: ['bag-of-coffee', 'touch-in-a-hand', 'silicon-under-both', 'a-pen-in-a-bag', 'legs-that-swing', 'cells-of-an-octopus', 'an-arm-by-itself'].map(fact),
    fill: () => {
      /* the same plan, for fingers that do not give and for some that do: they close as far, and take the stone to be round */
      const hold = soft => { const { values, fingers } = runEngine(grip, { soft, squeeze: 0.24, knows: 0 }); return { carried: Math.round(100 * values.carried), hard: values.hard, misses: fingers.filter(f => f.is === 'misses').length }; }, stiff = hold(SOFT[0]), soft = hold(0.1), wires = k => F('silicon-under-both', k), pen = k => F('a-pen-in-a-bag', k), walk = k => F('legs-that-swing', k), cells = k => F('cells-of-an-octopus', k);
      return { hard: stiff.hard, misses: stiff.misses, stiff: stiff.carried, soft: soft.carried, touch: big(F('touch-in-a-hand', 'fibres')), wires: big(wires('stacks') * wires('lanes')), tries: pen('tries'), seen: pen('seen'), felt: pen('felt'), times: Math.round(walk('steered') / walk('swings')), cells: cells('all'), arms: cells('arms') };
    }
  },
  emergence: {
    from: ['seven-neighbours', 'birds-by-one-rule', 'memory-in-a-core', 'jumps-by-size', 'jumps-by-marks', 'ants-on-two-ways', 'two-genes-that-remember'].map(fact),
    fill: () => {
      /* a bit is held by one loop of two gates */
      const pct = sees => Math.round(100 * runEngine(flock, { sees }).values.speed), whole = right => Math.round(100 * runEngine(marks, { right }).values.chance), ants = k => F('ants-on-two-ways', k), genes = k => F('two-genes-that-remember', k), few = 3;
      return { birds: BIRDS, none: pct(0), few, little: pct(few), more: few + 1, much: pct(few + 1), loops: big(Math.round(F('memory-in-a-core', 'holds') * 1024 * 8 / 1e4) * 1e4), size: F('jumps-by-size', 'adds'), two: F('jumps-by-marks', 'two'), six: whole(0.6), nine: whole(0.9), all: ants('short'), late: ants('late'), of: ants('of'), push: genes('push'), hours: genes('hours') };
    }
  },
  perfect: {
    from: ['eighty-cores-unlike', 'nvidia-gh100-plan', 'work-that-breaks-off', 'built-to-break-off', 'bridge-that-twisted', 'many-ways-to-a-rhythm'].map(fact),
    fill: () => {
      const run = clock => runEngine(wafer, { clock }).values, core = k => F('eighty-cores-unlike', k), gate = k => F('many-ways-to-a-rhythm', k), broke = k => F('work-that-breaks-off', k);
      return { drawn: run(1).late, all: run(1).all, tenth: run(1.1).late, cores: core('cores'), high: core('high'), low: core('low'), made: F('nvidia-gh100-plan', 'cores'), on: F('nvidia-gh100-plan', 'sold'), hours: Math.round(broke('days') * 24 / broke('times')), machines: F('built-to-break-off', 'machines'), helped: F('built-to-break-off', 'helped'),
        wind: F('bridge-that-twisted', 'wind'), versions: Math.round(gate('all') / 1e6), rhythm: Math.round(gate('all') / gate('rhythm')), least: gate('least'), most: gate('most') };
    }
  },
  nature: {
    from: ['how-fast-dominoes-fall', 'dominoes-that-add', 'moving-on-chip', 'a-gap-no-program-finds', 'no-program-can-tell', 'does-it-ever-end', 'longest-that-stops', 'rule-110', 'one-life-in-a-computer'].map(fact),
    fill: () => {
      /* the sum in the picture, to its end; its numbers have as many digits as those of the dominoes in Manchester had */
      const [a, b] = [11, 5], { down, seconds, sum } = runEngine(topple, { a, b }).values, long = k => F('longest-that-stops', k), life = k => F('one-life-in-a-computer', k);
      return { a, b, stones: down, sum, many: big(F('dominoes-that-add', 'stones')), digits: DIGITS, largest: 2 ** DIGITS - 1, gates: NANDS * sum.toString(2).length, quicker: big(seconds / (F('moving-on-chip', 'addTime') * 1e-12)), programs: big(F('does-it-ever-end', 'programs')), proof: Math.round(F('does-it-ever-end', 'proof')),
        steps: long('steps').toLocaleString('en'), proved: long('proved'), minutes: life('minutes'), from: life('from'), to: life('to') };
    }
  }
};
