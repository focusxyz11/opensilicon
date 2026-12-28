/* A machine with any of the brain's parts in it, together: a gate whose charges move as one, contacts that remember where they work, or a cell whose
   contacts do the sums themselves, a fold that lays its pieces on each other, and vessels that cool it from inside. Each part has an engine of its
   own, which says what it does alone (borrow.js, cells.js, warm.js, veins.js); here they are put into one law, that of engines/wait.js:

     a word takes the time of all its parts, one after the other, and leaves its heat; what gets too warm has to wait.

   With no part, or one, it is what those engines say (tests/brain.test.js). What only comes of two together:
     gate and fold       the adders beneath the memory take less, so a pile stays cooler and may go on longer
     contacts and fold   more memory that adds, on the same few places: read inside so much faster, and so much warmer
     gate and contacts   quicker adders inside the memory, and so a warmer one: with many answers it has to wait
     cell and fold       as many chips, on far fewer places
     vessels             take the limit away wherever it is the warmth, as long as the water runs fast enough; their pump takes power all the time

   Ours, beside what those engines guess: that a pile of memory with adders in it may be twice as high as one is built, and forgets at the same warmth. */

import { figure } from './data/facts.js';
import { ofBrain } from './data/brain.js';
import { PIECE } from './data/beneath.js';
import { runEngine } from './contract.js';
import { FITS, MIND, PER_SUM, READ, REST, ROAD, SAID, SUMS } from './today.js';
import wait from './wait.js';
import { INSIDE, TAKES } from '../machines/adds.js';
import { beneathAt, warmestOf, COOLER, SINGLE, PLACES, ROOM, LOWEST, HIGHEST, MOST_WARM } from './warm.js';
import borrow, { JOINED, LOWEST as LEAST } from './borrow.js';
import cells, { chipsFor } from './cells.js';
import { promises } from '../machines/index.js';
import beneath from '../machines/beneath.js';
import { cooledBy, pumpOf, SLOWEST } from './veins.js';
import { V_TOP } from './clock.js';

const F = (id, k) => figure(id, k).value, AWAKE = F('word-measured', 'awake'), BITES = F('adds-simulated', 'reached') / 100, AREA = F('hbm3-area', 'area'), DEEP = F('a100-package', 'chips'), BIG = F('nvidia-h100', 'die'), yes = { unit: '1 with it', range: [0, 1], default: 0 };

export default {
  id: 'mix',
  about: "What today's machine does with any of the brain's parts in it: how fast it writes, what a word takes, how warm it gets, and how many chips it needs",
  source: 'The law of engines/wait.js, with what each part does alone (engines/borrow.js, cells.js, warm.js, veins.js)',
  inputs: { answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, supply: { unit: 'V', range: [LEAST, V_TOP], default: V_TOP }, high: { unit: 'pieces on each other', range: [LOWEST, HIGHEST], default: LOWEST }, close: { unit: '0 the first chip, 1 the densest piece', range: [0, 1], default: 0 }, gate: yes, contact: yes, cell: yes, fold: yes, veins: yes, stream: { unit: 'of the full stream of water', range: [SLOWEST, 1], default: 1 } },
  outputs: Object.fromEntries(Object.entries({ all: 'words a second for all of them', energy: 'J for a word', busy: '% of its sums', warmest: '°C where it is warmest', chips: 'chips that hold the mind', piles: 'places those chips stand on', alive: '% of the chips', cheap: "of what today's switches take", pace: 'of its fastest', quick: 'times as quick as a switch made to keep', pump: 'W for the pump' }).map(([k, unit]) => [k, { unit, kind: 'modeled' }])),
  run({ answers: n, supply, high, close, gate, contact, cell, fold, veins, stream }) {
    const more = fold ? high / LOWEST : 1, adds = contact && !cell, g = gate ? runEngine(borrow, { supply, joined: JOINED, answers: n, machine: adds ? 1 : 0 }) : null, { pace = 1, cheap = 1, quick = 1, alive = 100 } = g?.values ?? {}, rest = REST / pace, wet = cooledBy(stream), cool = veins ? wet / COOLER : 1;
    /* the gaps that water runs through: over the big chip, or one for every two chips that lie on each other, or both */
    const pump = veins ? pumpOf(fold && !cell && !adds ? PLACES * high * PIECE : adds ? PLACES * DEEP * more / 2 * AREA + BIG : BIG, stream) : 0;
    /* and where it runs too slowly, that chip has to wait too */
    const wait_ = () => { if (!veins || warm() <= MOST_WARM) return; const free = all; let least = 0, most = all; for (let i = 0; i < 40; i++) { all = (least + most) / 2; if (warm() > MOST_WARM) most = all; else least = all; } all = least; busy *= all / free; held = true; };
    let part, leaves, warm, held = false, chips, all, busy;
    if (cell) {
      const w = runEngine(cells, { answers: n, close }).values;
      chips = w.chips; all = w.all; leaves = w.energy - AWAKE / all; busy = w.busy; part = { room: 1 };
      warm = () => ROOM + (warmestOf(all * READ * SAID + AWAKE) - ROOM) * cool; wait_();
    } else if (adds) {
      /* piled higher there is more of it, and all of it reads at once */
      const slow = n * MIND / INSIDE / more, deep = DEEP * more;
      chips = chipsFor.adds; part = { road: n * SAID / (ROAD * 1000), slow: slow * BITES / quick, opens: slow * (1 - BITES), rest };
      const w = g?.values ?? runEngine(wait, { answers: n, machine: 1 }).values; leaves = w.energy - AWAKE / w.all;
      const chipW = a => a * (leaves - TAKES * MIND) + AWAKE, inside = TAKES * MIND / (PLACES * AREA), up = veins ? inside / (deep / 2) * wet : inside * (COOLER + SINGLE * (deep + 1) / 2);
      all = n / Object.values(part).reduce((a, b) => a + b, 0);
      if (ROOM + up * all > MOST_WARM) { held = true; all = (MOST_WARM - ROOM) / up; }
      busy = (part.slow + part.opens) * all / n * 100;
      warm = () => Math.max(ROOM + up * all, ROOM + (warmestOf(chipW(all)) - ROOM) * cool); wait_();
    } else if (fold) {
      const b = beneathAt({ n, ...promises(beneath, { high }).mind, mind: MIND, said: SAID, sums: SUMS / pace, rest, perSum: PER_SUM * cheap, ...(veins && { warms: wet / (PLACES * high * PIECE) }) }), { hot = 0, ...cold } = b.part;
      chips = chipsFor.beneath; leaves = b.leaves; part = cold; held = b.held;
      const free = Object.values(cold).reduce((a, c) => a + c, 0);
      all = n / (free + hot); busy = cold.sums * all / n * 100;
      warm = () => b.hottest;
    } else {
      const r = runEngine(wait, { answers: n }), w = g?.values ?? r.values;
      chips = chipsFor.today; all = w.all; leaves = w.energy - AWAKE / all; busy = w.busy; part = { [g?.passes === false ? r.limit : g?.limit ?? r.limit]: 1 };
      warm = () => ROOM + (r.values.warmest - ROOM) * Math.min(1, (leaves * all + AWAKE) / (r.values.energy * r.values.all)) * cool; wait_();
    }
    const most = Object.keys(part).reduce((a, k) => (part[k] > part[a] ? k : a)), passes = g?.passes ?? true;
    /* what adds slowly and what opens slowly are one thing until one asks which: as in borrow.js */
    const limit = !passes ? 'dies' : held ? 'hot' : adds ? (part.slow + part.opens >= Math.max(part.rest, part.road) ? (part.slow > part.opens ? 'slow' : 'opens') : part.rest > part.road ? 'rest' : 'road') : most;
    return { values: { all, energy: leaves + (AWAKE + pump) / all, busy, warmest: warm(), chips, piles: cell && !fold ? chips : Math.ceil(chips / (2 * LOWEST * more)), alive, cheap, pace, quick, pump }, limit, passes, verdict: `It is held up by: ${limit}.`, tradeoffs: ['Each part takes one trouble away, and leaves the next one to be seen.'] };
  }
};
