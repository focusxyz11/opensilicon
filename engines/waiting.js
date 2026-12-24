/* What a block is about: numbers come, wait, are used, go. Time is in beats. Pairs come down a road of one lane or more,
   two rows a beat, on average one pair a beat in each lane, but in gusts, as real numbers do: the same gusts every time.
   Each adder takes one waiting pair a beat. Between them is a waiting room; when it has no room left, the road stands
   still until it has. Nothing gets lost: what came was used, or is waiting. The smaller of the two sets the pace.
   Modeled: the gusts, the size of the room and one beat for a sum are ours. */

import { mulberry } from './copies.js';

export const MOST = 6, ROOM = 12, ROWS = 2, BEATS = 4000;
const GUST = 8;   // rows of a gust, and of the lull that comes before or after it

const roll = (a, b) => mulberry(a * 7919 + b * 104729 + 17)();
/* how close behind each other the pairs of a row come: gusts and lulls go two by two, and even out to one half */
function thick(row) { const g = Math.floor(row / GUST), two = Math.floor(g / 2), more = 0.1 + 0.35 * roll(two, 99), first = roll(two, 77) < 0.5; return 0.5 + ((g % 2 === 0) === first ? more : -more); }
/* whether a pair stands on the road in this lane, in this row */
export const stands = (lane, row) => roll(lane + 1, row) < thick(row);

export const START = { row: 0, passed: [], waiting: 0 };
/* one beat on from `was`: { row: the one at the door, passed: its lanes that are in already, waiting }. lanes: which are
   open. Also what happened: came, the pairs that came in, { lane, row }; taken; and whether the road had to stop */
export function beat(was, lanes, adders) {
  const taken = Math.min(adders, was.waiting), came = [];
  let { row, passed } = was, waiting = was.waiting - taken, stopped = false;
  for (let n = 0; n < ROWS && !stopped; n++) {
    for (const lane of lanes) if (!passed.includes(lane) && stands(lane, row)) { if (waiting < ROOM) { came.push({ lane, row }); passed = [...passed, lane]; waiting++; } else stopped = true; }
    if (!stopped) { row++; passed = []; }
  }
  return { row, passed, waiting, came, taken, stopped };
}
/* the whole course, beat by beat */
export function course(come, adders, beats = BEATS) {
  const lanes = [...Array(come).keys()], out = [];
  for (let k = 0, now = START; k < beats; k++) out.push(now = beat(now, lanes, adders));
  return out;
}

export default {
  id: 'waiting',
  about: 'Numbers come unevenly and adders take them: how long the adders stand idle, and how often the road has to stop',
  source: 'First principles: a queue with a waiting room of a fixed size, followed beat by beat; the gusts are drawn at random, the same every time',
  inputs: { come: { unit: 'pairs a beat', range: [1, MOST], default: 1 }, adders: { unit: 'adders', range: [1, MOST], default: 5 } },
  outputs: {
    idle: { unit: '% of the time an adder stands idle', kind: 'modeled' }, stopped: { unit: '% of the beats in which the road stops', kind: 'modeled' },
    done: { unit: 'pairs added a beat', kind: 'modeled' }, full: { unit: '% of the waiting room taken', kind: 'modeled' }
  },
  /* waits: the one that waits, `adders` or `road`, or `both` where neither waits far more than the other */
  run({ come, adders }) {
    const all = course(Math.round(come), Math.round(adders)), sum = f => all.reduce((n, b) => n + f(b), 0) / BEATS;
    const done = sum(b => b.taken), idle = 100 * (1 - done / Math.round(adders)), stopped = 100 * sum(b => (b.stopped ? 1 : 0)), full = 100 * sum(b => b.waiting) / ROOM;
    const waits = idle > 4 * stopped ? 'adders' : stopped > 4 * idle ? 'road' : 'both';
    return { values: { idle, stopped, done, full }, waits, verdict: `The adders stand idle ${idle.toFixed(0)}% of the time, and the road stops in ${stopped.toFixed(0)}% of the beats.`, tradeoffs: ['More adders than numbers stand idle; more numbers than adders stand on the road.'] };
  }
};
