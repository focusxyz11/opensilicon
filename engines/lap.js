/* One lap of a factory: from a new set of masks, through the line, to a tested chip that says what to change. A factory learns
   once a lap, so what counts is how long a lap takes, and most of a lap is waiting.

   The line is a floor of 20 machines of five kinds, and a wafer goes round all five for every layer. The wait before a kind is
   the ordinary law of queues: it grows with u / (1 - u), where u is how busy that kind is (Kingman, 1961). So the busiest kind
   has the longest wait, and it sets the pace of all: no more wafers come out than it can take. A wafer waits for the others in
   its box too. But where a machine stands right beside one of the next kind, a wafer can go straight on, without its box: no
   waiting for the others, and no handling. The price is that when one of the two stops, the other stops as well. So the same 20
   machines are another factory when they stand another way. With today's floor the line takes about 125 days for a hundred layers in boxes of 25.

   And the light. How long a machine that prints takes for a wafer is known (engines/tools/print.js): with less light for each place it is quicker, so it
   is less busy, and the wait before it gets shorter. The price is the edge of every line. What rougher edges cost in good chips nobody tells us, so it is not
   counted; but where so few grains come that a line breaks in one small spot, no chip can work.

   And the memory. Today it is made elsewhere, tried, and set down beside the chip. It can be made in this line too, film over
   film on the chip (engines/pile.js says why cold). Then what is read has a hair's length to go; but every film is more layers
   for the same machines, and a chip is good only if all its layers are: nothing can be tried first and left out. */

import { making } from './data/making.js';
import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import wait from './wait.js';
import { ROAD as BESIDE } from './today.js';
import { LIGHT, speedAt, breaksAt } from './tools/print.js';

export const BOX = 25, LAYERS = making('layers-in-all', 'layers'), YEAR = 365;
/* the kinds in the order a wafer meets them. share: of the work of a layer; busy: today. Both are guesses, but for this: the
   machines that print are the dearest by far, so a factory has no more of them than it must, and they are the busiest */
export const KINDS = { cover: { share: 0.25, busy: 0.7 }, print: { share: 0.2, busy: 0.92 }, carve: { share: 0.2, busy: 0.84 }, fill: { share: 0.2, busy: 0.78 }, polish: { share: 0.15, busy: 0.8 } };
export const NAMES = Object.keys(KINDS);
/* the floor: four rows of five on two aisles, and one track over both, which boxes go round one way. A machine is named by its
   place: 0 to 9 on the far aisle, from left to right, the back row first; 10 to 19 on the near one */
export const ROW = 5, PLACES = 4 * ROW;
export const FLOOR = [...Array(5).fill('cover'), ...Array(5).fill('carve'), ...Array(2).fill('print'), ...Array(3).fill('polish'), ...Array(3).fill('fill'), ...Array(2).fill('print')];
const LONG = 0.4;   // of the track lies over each aisle; the rest joins them
export const trackAt = i => { const near = i >= 2 * ROW, x = (i % ROW + 0.5) / ROW; return near ? 0.5 + LONG * (1 - x) : LONG * x; };

const ALONE = making('one-at-a-time', 'hurried') / LAYERS;                                  // days of work a layer, for one wafer
const FULL_BOX = making('small-boxes', 'layer') / making('small-boxes', 'times');           // and for a box of 25, with no queue
const QUEUE = 0.29;    // guess: how strongly a line as uneven as real ones is punished for being busy; set so that today's line takes a day and a quarter a layer
const HANDLED = 2;     // guess: taking a box to a machine and away costs as much of the machine as two wafers do
const STOPS = 0.04;    // guess: what a machine loses of its time for each neighbour it is joined to, because that one stops now and then
const ROUND = 0.5 / 24, LOAD = 0.1 / 24;                                                    // guess: days once round the track, and to hang a box and take it
export const MOST = 0.98;                                                                   // no kind can be busier than this
const HOUSES = { masks: { work: 4, busy: 0.89 }, pack: { work: 9.5, busy: 0.89 } };         // guess: days of work there, and how busy a house is that works for everyone
const ROAD = 3;        // guess: days for a parcel from one house to the next, far away
export const FIRST = making('laps-to-learn', 'first') / 100, GOOD = making('laps-to-learn', 'good') / 100;
const LAPS = (making('laps-to-learn', 'good') - making('laps-to-learn', 'first')) / making('laps-to-learn', 'lap');
/* the share of its faults that is left after each lap: what takes it from the first to the good in so many laps */
export const KEEPS = (Math.log(GOOD) / Math.log(FIRST)) ** (1 / LAPS);
export const TODAY = { start: 1, together: BOX, masks: 1, pack: 1, floor: FLOOR, films: 0, light: LIGHT.usual }, GOAL = { years: 2, work: 0.5 };

/* memory made on the chip: how much one film holds, how many hold all that a mind has learned, how many layers each is */
const MIND = figure('one-mind', 'size').value, FILM = making('film-holds', 'bits') * figure('nvidia-h100', 'die').value / 8000;   // GB
const PER_FILM = making('film-masks', 'masks') + 2;   // guess: beside its own masks each film needs two layers of wire to be reached
export const FILMS = Math.ceil(MIND / FILM), layersOf = films => LAYERS + PER_FILM * films, holdsOf = films => Math.min(MIND, films * FILM);
const JOINING = 3;     // guess: of the days a package takes, those for the stacks of memory
/* how much sooner a word is there: what lies on the chip comes over the short road, the rest over today's (engines/wait.js) */
export const fasterBy = films => { const ms = road => runEngine(wait, { road }).values.ms, far = 2 * (ms(1) - ms(2)), rest = ms(1) - far, on = holdsOf(films) / MIND; return ms(BESIDE) / (rest + far * ((1 - on) / BESIDE + on / making('road-on-top', 'road'))); };

const slow = u => 1 + QUEUE * u / (1 - u), countOf = floor => Object.fromEntries(NAMES.map(k => [k, floor.filter(f => f === k).length])), HAD = countOf(FLOOR);
/* the pairs that are joined: a machine and, right beside it in its row, one of the next kind; each has one before it and one after it at most */
export const linksOf = floor => { const out = [], given = new Set(), taken = new Set(); floor.forEach((k, i) => { const next = NAMES[(NAMES.indexOf(k) + 1) % NAMES.length]; for (const j of [i + 1, i - 1]) if (j >= 0 && j < PLACES && Math.floor(j / ROW) === Math.floor(i / ROW) && floor[j] === next && !given.has(i) && !taken.has(j)) { given.add(i); taken.add(j); out.push([i, j]); } }); return out; };
/* how far a box rides for one layer, in rounds of the track: from each kind to the nearest one of the next, ahead of it */
const rides = floor => NAMES.reduce((n, k, i) => { const from = [], to = []; floor.forEach((f, p) => { if (f === k) from.push(trackAt(p)); if (f === NAMES[(i + 1) % NAMES.length]) to.push(trackAt(p)); }); return n + (from.length && to.length ? from.reduce((m, a) => m + Math.min(...to.map(b => (b - a + 1) % 1)), 0) / from.length : 1); }, 0);

/* start: the wafers that are begun, against today; together: how many travel in a box; masks, pack: how far those houses are,
   0 beside the line to 1 far away; floor: which kind of machine stands at each place; light: for each place of a wafer, in mJ/cm². Printing with the light that
   is usual is as quick as in today's line */
const printsIn = light => speedAt(light).wafer / speedAt(LIGHT.usual).wafer;
export function lapOf({ start, together, masks, pack, floor, films = 0, light = LIGHT.usual }) {
  const layers = layersOf(films), deep = layers / LAYERS;   // deep: times the layers of today
  const n = countOf(floor), links = linksOf(floor), into = k => links.filter(([, j]) => floor[j] === k).length / Math.max(1, n[k], n[NAMES[(NAMES.indexOf(k) + NAMES.length - 1) % NAMES.length]]);
  /* joined: the share of the wafers that come to a kind straight from the one before; ends: how many neighbours a machine of that kind is joined to */
  const joined = Object.fromEntries(NAMES.map(k => [k, into(k)])), ends = k => links.reduce((m, [i, j]) => m + (floor[i] === k) + (floor[j] === k), 0) / Math.max(1, n[k]), handling = k => (1 + (1 - joined[k]) * HANDLED / together) / (1 + HANDLED / BOX);
  const each = k => KINDS[k].busy * HAD[k] / Math.max(1e-6, n[k]) * handling(k) * deep * (k === 'print' ? printsIn(light) : 1) / (1 - STOPS * ends(k));
  const missing = NAMES.filter(k => !n[k]), worst = NAMES.reduce((a, b) => (each(b) > each(a) ? b : a)), most = MOST / each(worst), wafers = Math.min(start, most);
  const boxOf = k => KINDS[k].share * (1 - joined[k]) * (FULL_BOX - ALONE) * layers * (together - 1) / (BOX - 1), work = ALONE * layers, box = NAMES.reduce((a, k) => a + boxOf(k), 0), busy = Object.fromEntries(NAMES.map(k => [k, each(k) * wafers]));
  const waits = Object.fromEntries(NAMES.map(k => [k, (KINDS[k].share * work + boxOf(k)) * (slow(busy[k]) - 1)])), queue = Object.values(waits).reduce((a, b) => a + b, 0);
  const mean = NAMES.reduce((a, k) => a + busy[k], 0) / NAMES.length, alone = 1 - NAMES.reduce((a, k) => a + joined[k], 0) / NAMES.length, road = layers * alone * (rides(floor) * ROUND + NAMES.length * LOAD);
  /* a house beside the line is part of it, and as busy as it is; far away it works for everyone, and there is a road each way */
  const house = (h, far) => ({ work: h.work, queue: h.work * (slow(mean) + (slow(h.busy) - slow(mean)) * far - 1), box: 0, road: 2 * ROAD * far });
  const sum = p => p.work + p.box + p.queue + p.road, all = k => Object.values(parts).reduce((m, p) => m + p[k], 0), parts = { masks: house(HOUSES.masks, masks), line: { work, box, queue, road }, pack: house({ ...HOUSES.pack, work: HOUSES.pack.work - JOINING * holdsOf(films) / MIND }, pack) };
  /* the same lap in the order in which one wafer meets it: on the road, waiting before a kind, waiting there for the others in its box, worked on.
     It comes to every kind once for each layer; here all those times stand together as one, so that the wait before a kind is as long as it is said to be */
  const away = NAMES.reduce((a, k) => a + 1 - joined[k], 0), legs = (at, p) => [{ at, does: 'road', days: p.road / 2 }, { at, does: 'queue', days: p.queue }, { at, does: 'work', days: p.work }, { at, does: 'road', days: p.road / 2, out: true }];
  const course = [...legs('masks', parts.masks), ...NAMES.flatMap(k => [{ at: 'line', kind: k, does: 'road', days: away ? road * (1 - joined[k]) / away : 0 }, { at: 'line', kind: k, does: 'queue', days: waits[k] }, { at: 'line', kind: k, does: 'box', days: boxOf(k) }, { at: 'line', kind: k, does: 'work', days: KINDS[k].share * work }]), ...legs('pack', parts.pack)].filter(q => q.days > 1e-9);
  return {
    course,
    parts: Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, { ...p, days: sum(p) }])), days: Object.values(parts).reduce((m, p) => m + sum(p), 0),
    work: all('work'), box: all('box'), queue: all('queue'), road: all('road'), wafers: missing.length ? 0 : wafers, missing, held: start > most, worst, busy, waits, count: n, links, joined, layers
  };
}
/* where the wafer is on a day, lap after lap: { ...that part of its course, i: which one, into: days it has been there } */
export function whereAt({ course, days }, day) {
  let t = ((day % days) + days) % days, i = 0;
  while (i < course.length - 1 && t >= course[i].days) t -= course[i++].days;
  return { ...course[i], i, into: Math.min(t, course[i].days) };
}
/* when a lap has become another one: the day on which the wafer is as far there as it was on this day here, in the same lap and at the same place */
export function sameIn(was, now, day) {
  const q = whereAt(was, day), same = now.course.findIndex(c => c.at === q.at && c.kind === q.kind && c.does === q.does && !!c.out === !!q.out), share = (day % was.days) / was.days;
  return (Math.floor(day / was.days) + (same < 0 ? share : (now.course.slice(0, same).reduce((a, c) => a + c.days, 0) + q.into / q.days * now.course[same].days) / now.days)) * now.days;
}
/* how many of a hundred chips are good after so many laps */
export const goodAfter = (laps, films = 0) => FIRST ** (KEEPS ** laps * layersOf(films) / LAYERS);
export const yearsToGood = (days, films = 0) => Math.log(Math.log(GOOD) / Math.log(FIRST) * LAYERS / layersOf(films)) / Math.log(KEEPS) * days / YEAR;
/* a floor as one number, a digit a place, so that the contract holds for it too */
export const codeOf = floor => floor.reduce((n, k) => n * NAMES.length + NAMES.indexOf(k), 0);
export const floorOf = code => { const out = []; for (let i = 0; i < PLACES; i++) { out.unshift(NAMES[code % NAMES.length]); code = Math.floor(code / NAMES.length); } return out; };

export default {
  id: 'lap',
  about: 'How long a factory needs from a change to a tested chip, and how good its chips are after two years of such laps',
  source: 'the law of queues (Kingman, 1961), with the days a layer takes from Schmidt and others (2008) and Rapidus (2025), and the learning of each lap from the industry roadmap of 2003',
  inputs: { start: { unit: 'wafers begun, times those of today', range: [0.2, 1.2], default: 1 }, together: { unit: 'wafers in a box', range: [1, BOX], default: BOX }, masks: { unit: 'how far, 0 beside the line', range: [0, 1], default: 1 }, pack: { unit: 'how far, 0 beside the line', range: [0, 1], default: 1 }, floor: { unit: 'machines, a digit each', range: [0, NAMES.length ** PLACES - 1], default: codeOf(FLOOR) }, films: { unit: 'films of memory on the chip', range: [0, FILMS], default: 0 }, light: { unit: 'mJ/cm², for each place that is printed', range: [LIGHT.least, LIGHT.most], default: LIGHT.usual } },
  outputs: { days: { unit: 'days a lap', kind: 'modeled' }, good: { unit: 'good chips in 100, after two years', kind: 'modeled' }, wafers: { unit: 'times the wafers of today', kind: 'modeled' }, faster: { unit: 'times as fast as the machine of today', kind: 'modeled' } },
  run({ floor, ...input }) {
    const l = lapOf({ ...input, floor: floorOf(floor) }), broken = breaksAt(Math.round(input.light)) > 0, good = l.missing.length || broken ? 0 : goodAfter(GOAL.years * YEAR / l.days, input.films), learned = good >= GOOD, enough = l.wafers * fasterBy(input.films) >= GOAL.work;
    return { values: { days: Math.min(1e5, l.days), good: 100 * good, wafers: l.wafers, faster: fasterBy(input.films) }, passes: learned && enough, why: l.missing.length ? 'missing' : broken ? 'ragged' : learned && enough ? 'works' : learned ? 'few' : 'slow', verdict: l.missing.length ? 'A kind of machine is missing.' : broken ? 'Its lines break.' : learned && enough ? 'It learns in time.' : learned ? 'It learns in time, and makes too little.' : 'It learns too slowly.', tradeoffs: ['More wafers make the busiest machine busier, and every lap longer.', 'Less light prints quicker, and its edges are rougher.', 'Small boxes hurry, and each costs the machines more handling.', 'A machine more of one kind is one fewer of another.', 'Memory on the chip is near, and every film is more layers that can fail.'] };
  }
};
