/* What a block is about: numbers come, wait, are used, go. Time is in beats. Pairs come down a road of one lane or more,
   two rows a beat, on average one pair a beat in each lane, but in gusts, as real numbers do: the same gusts every time.
   Each adder takes one waiting pair a beat, or fewer when its voltage is low, for the road has a clock of its own and does
  not notice (engines/clock.js). Between them is a waiting room; when it has no room left, the road stands
   still until it has. Nothing gets lost: what came was used, or is waiting. The smaller of the two sets the pace.
   Modeled: the gusts, the size of the room and one beat for a sum are ours. */

import { mulberry } from './copies.js';

export const MOST = 6, ROOM = 12, ROWS = 2, BEATS = 4000;
const SEEN = 6;   // pairs of each lane that are followed, counted from the door
const GUST = 8;   // rows of a gust, and of the lull that comes before or after it

const roll = (a, b) => mulberry(a * 7919 + b * 104729 + 17)();
/* how close behind each other the pairs of a row come: gusts and lulls go two by two, and even out to one half */
function thick(row) { const g = Math.floor(row / GUST), two = Math.floor(g / 2), more = 0.1 + 0.18 * roll(two, 99), first = roll(two, 77) < 0.5; return 0.5 + ((g % 2 === 0) === first ? more : -more); }
/* whether a pair stands on the road in this lane, in this row */
export const stands = (lane, row) => roll(lane + 1, row) < thick(row);

export const START = { row: 0, passed: [], seats: [], came: [], taken: [], done: [], left: {}, stopped: false };
/* one beat on from `was`: { row: the one at the door, passed: its lanes that are in already, seats: the places in the
   room that are taken, counted from the adders }. lanes: which are open; adders: who they are, in the order they are asked.
   pace: how much of a sum an adder does in a beat; left: how much each still has to do. And what happened: came, the pairs
   that came in, { lane, row, seat }; taken, { seat, by }; done, who had finished a sum; stopped, whether the road had to stop. Who sat down last is taken first, so those who wait are one heap, that grows back to the road */
export function beat(was, lanes, adders, pace = 1) {
  const seats = [...was.seats].sort((a, b) => a - b), taken = [], came = [], done = [], left = {};
  for (const by of adders) {
    const more = (was.left[by] ?? 0) - pace, had = was.left[by] !== undefined;
    if (had && more > 1e-9) { left[by] = more; continue; }
    if (had) done.push(by);
    if (seats.length) { taken.push({ seat: seats.pop(), by }); left[by] = 1 + (had ? more : 0); }   // what is over of the beat goes into the next sum
  }
  let { row, passed } = was, stopped = false;
  for (let n = 0; n < ROWS && !stopped; n++) {
    for (const lane of lanes) if (!passed.includes(lane) && stands(lane, row)) {
      if (seats.length === ROOM) { stopped = true; continue; }
      let seat = 0; while (seats.includes(seat)) seat++;
      seats.push(seat); came.push({ lane, row, seat }); passed = [...passed, lane];
    }
    if (!stopped) { row++; passed = []; }
  }
  return { row, passed, seats, came, taken, done, left, stopped };
}
/* where every pair is when `u` of a beat has gone by, 0 to 1: { lane, row, ahead } on the road, so many rows from the door, the
   next few of each lane; { lane, seat, since } come in, since so much of a beat; { seat } waiting; { seat, by, since } taken */
export function pairs(was, now, u, lanes) {
  const road = was.row + Math.min(now.row - was.row, u * ROWS), out = now.taken.map(q => ({ ...q, since: u })), since = c => u - (c.row - was.row) / ROWS;
  for (const lane of lanes) for (let row = was.row, n = 0; n < SEEN; row++) {
    const c = now.came.find(q => q.lane === lane && q.row === row);
    if (stands(lane, row) && !(row === was.row && was.passed.includes(lane)) && !(c && since(c) >= 0)) { out.push({ lane, row, ahead: row - road }); n++; }
  }
  for (const seat of now.seats) { const c = now.came.find(q => q.seat === seat); if (!c) out.push({ seat }); else if (since(c) >= 0) out.push({ lane: c.lane, seat, since: since(c) }); }
  return out;
}
/* from which row on, of the next few hundred, the first pairs of these lanes come closest behind each other */
export function closest(from, lanes, pairs = 4) {
  let best = from, least = Infinity;
  for (let row = from; row < from + 300; row++) {
    let long = 0;
    for (const lane of lanes) for (let r = row, n = 0; n < pairs && long < least; r++) if (stands(lane, r)) { long += r - row; n++; }
    if (long < least) { least = long; best = row; }
  }
  return best;
}
/* the whole course, beat by beat */
export function course(come, adders, pace = 1, beats = BEATS) {
  const some = n => [...Array(n).keys()], lanes = some(come), by = some(adders), out = [];
  for (let k = 0, now = START; k < beats; k++) out.push(now = beat(now, lanes, by, pace));
  return out;
}

export default {
  id: 'waiting',
  about: 'Numbers come unevenly and adders take them: how long the adders stand idle, and how often the road has to stop',
  source: 'First principles: a queue with a waiting room of a fixed size, followed beat by beat; the gusts are drawn at random, the same every time',
  inputs: { come: { unit: 'pairs a beat', range: [1, MOST], default: 1 }, adders: { unit: 'adders', range: [1, MOST], default: 5 }, pace: { unit: 'sums an adder does in a beat', range: [0.02, 1], default: 1 } },
  outputs: {
    idle: { unit: '% of the time an adder stands idle', kind: 'modeled' }, stopped: { unit: '% of the beats in which the road stops', kind: 'modeled' },
    done: { unit: 'pairs added a beat', kind: 'modeled' }, full: { unit: '% of the waiting room taken', kind: 'modeled' }
  },
  /* waits: the one that waits, `adders` or `road`, `both` where both do now and then, or `little` where hardly anyone does */
  run({ come, adders, pace }) {
    const all = course(Math.round(come), Math.round(adders), pace), sum = f => all.reduce((n, b) => n + f(b), 0) / BEATS;
    const done = sum(b => b.taken.length), idle = 100 * (1 - sum(b => Object.keys(b.left).length) / Math.round(adders)), stopped = 100 * sum(b => (b.stopped ? 1 : 0)), full = 100 * sum(b => b.seats.length) / ROOM;
    const waits = idle + stopped < 15 ? 'little' : Math.min(idle, stopped) > 0.5 && Math.max(idle, stopped) < 25 ? 'both' : idle > stopped ? 'adders' : 'road';
    return { values: { idle, stopped, done, full }, waits, verdict: `The adders stand idle ${idle.toFixed(0)}% of the time, and the road stops in ${stopped.toFixed(0)}% of the beats.`, tradeoffs: ['More adders than numbers stand idle; more numbers than adders stand on the road.'] };
  }
};
