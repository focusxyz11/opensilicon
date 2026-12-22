/* What a machine does that was put together by hand on an empty ground, piece by piece. Nobody says which machine it is:
   it is only matter at places, and these laws.

   A piece is a cube of ground that holds one to four kinds of matter (KINDS): it remembers, it adds, it sends by light,
   it wakes only for news. Kinds that share a piece share its room, so a piece of two holds half as much of each.

     need       a job holds so many numbers, and every one of them must be added once a round
     memory     numbers lie spread over all that remembers; what finds no room comes from far outside
     moving     every number goes to the nearest piece that adds and still has time for it. It costs by the step: a long
                step across, a short one up or down, none if it is added where it lies
     light      costs a little to make and to read, and then nothing, however far
     news       a piece that wakes only for news lets numbers rest that have not changed, and pays a little to look
     heat       energy is spent somewhere, and warms what stands near it, most of all what stands under something. Too
                hot, and a piece stops
     exact      light that adds is almost right

   So distance, room and heat pull against each other, and no arrangement is written down here as the good one. */

import { figure } from './data/facts.js';

const F = (id, k) => figure(id, k).value;
export const SIDE = 9, FLOORS = 4;
export const KINDS = { remembers: 1, adds: 2, light: 4, news: 8 };
const { remembers: M, adds: A, light: L, news: D } = KINDS;

/* pJ a number. From the table: an add, a fetch on the chip (split between reading and four steps of wire), a fetch from
   outside. Measured elsewhere: a step up through a bond between two layers. The rest is ours, and said to be. */
const ADD = F('energy-moving-data', 'add'), ON = F('energy-moving-data', 'onChip'), OUT = F('energy-moving-data', 'outside'), UP = F('bond-between-layers', 'perBit') * 16;
const READ = ON * (1 - F('memory-that-adds', 'saved') / 100), STEP = (ON - READ) / 4;
const LIGHT = 2.4, OUT_BY_LIGHT = 90, LOOK = 0.12;      // ours: a light made and read; a number from outside by light; looking whether it changed, as a share of reading and adding it
const OFF = F('sums-by-current', 'exact') - F('sums-by-current', 'right');   // answers of 100 that change where matter does the sum: IBM's, lent to light
const ROOM = 27, WARMTH = 2.05, UNDER = 0.42;           // °C; ours: how much a piece warms its place, and what stands on it

/* what somebody needs. holds, sums: in pieces that only remember, only add; same: % that has not changed since the last
   round; slack: answers of 100 that may be wrong; cool: °C it must stay under; pieces: how many there are to build with; ground: how
   many places wide it may be;
   goal: how many times today's machine it must beat; busy: the heat its pace makes. Drawn from life, not measured */
export const NEEDS = {
  forest: { holds: 4, sums: 3, same: 95, slack: 2, cool: 85, pieces: 14, ground: 9, goal: 10, busy: 0.1 },
  pocket: { holds: 16, sums: 8, same: 15, slack: 1, cool: 55, pieces: 34, ground: 5, goal: 40, busy: 0.36 },
  ledger: { holds: 30, sums: 5, same: 5, slack: 0, cool: 85, pieces: 24, ground: 9, goal: 8, busy: 0.1 }
};
/* whether a place may be built on: the ground of a need lies in the middle */
export const inside = (i, need) => { const m = (SIDE - need.ground) / 2, x = i % SIDE, z = Math.floor(i / SIDE); return x >= m && x < SIDE - m && z >= m && z < SIDE - m; };
const bits = v => (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1) + ((v >> 3) & 1);

/* columns: SIDE × SIDE lists of pieces from the ground up. Returns every piece with its warmth, every way numbers take
   { from, to, much, cost, by: 'wire' | 'light' | 'place' | 'far' | 'farlight' }, and what the whole comes to */
export function live(columns, need) {
  const P = [];
  columns.forEach((c, i) => c.forEach((v, y) => P.push({ i, x: i % SIDE, z: Math.floor(i / SIDE), y, v, over: c.length - 1 - y, room: 1 / bits(v), heat: 0 })));
  const mem = P.filter(p => p.v & M), add = P.filter(p => p.v & A), lamps = P.filter(p => p.v & L), room = mem.reduce((s, p) => s + p.room, 0), hands = add.reduce((s, p) => s + p.room, 0);
  const none = { pieces: P, ways: [], held: Math.min(1, room / need.holds), pace: Math.min(1, hands / need.sums), energy: null, warmest: ROOM, wrong: 0 };
  if (!hands || (!room && !P.length)) return none;
  const step = (a, b) => (Math.abs(a.x - b.x) + Math.abs(a.z - b.z)) * STEP + Math.abs(a.y - b.y) * UP;
  const near = new Map(), lampOf = new Map();   // the way to the nearest lamp, and which it is
  for (const p of P) { let best = Infinity; for (const l of lamps) { const s = step(p, l); if (s < best) { best = s; lampOf.set(p, l); } } near.set(p, best); }
  const held = Math.min(1, room / need.holds), ways = [], left = new Map(add.map(p => [p, p.room / Math.max(hands, need.sums)])), wants = new Map(mem.map(p => [p, (p.room / room) * held]));
  /* the nearest first, then the next, while there is time left */
  const pairs = [];
  for (const m of mem) for (const a of add) { const wire = m === a ? 0 : step(m, a), light = near.get(m) + near.get(a) + LIGHT; pairs.push([Math.min(wire, light), m, a, m === a ? 'place' : wire <= light ? 'wire' : 'light']); }
  pairs.sort((p, q) => p[0] - q[0]);
  for (const [cost, from, to, by] of pairs) { const much = Math.min(wants.get(from), left.get(to)); if (much > 1e-9) { wants.set(from, wants.get(from) - much); left.set(to, left.get(to) - much); ways.push({ from, to, much, cost, by }); } }
  /* what the ground does not hold comes from outside, past its right-hand edge */
  const far = add.map(a => { const wire = OUT + (SIDE - a.x) * STEP, light = OUT_BY_LIGHT + near.get(a); return [Math.min(wire, light), a, wire <= light ? 'far' : 'farlight']; }).sort((p, q) => p[0] - q[0]);
  let out = 1 - held;
  for (const [cost, to, by] of far) { const much = Math.min(out, left.get(to)); if (much > 1e-9) { out -= much; left.set(to, left.get(to) - much); ways.push({ from: null, to, much, cost, by }); } }

  let energy = 0, done = 0, byLight = 0;
  const kinds = { place: 0, wire: 0, light: 0, far: 0, farlight: 0, news: 0, up: 0 }, spent = { moving: 0, outside: 0, reading: 0, adding: 0, looking: 0 };
  for (const w of ways) {
    const read = w.from ? READ : 0, sum = w.to.v & L ? 0 : ADD, byLamp = w.by === 'light' || w.by === 'farlight', wakes = ((w.from?.v ?? 0) | w.to.v | (byLamp ? (lampOf.get(w.from)?.v ?? 0) | lampOf.get(w.to).v : 0)) & D, go = wakes ? 1 - need.same / 100 : 1, look = wakes ? LOOK * (read + ADD) : 0;
    const e = { move: w.cost * go, read: read * go, sum: sum * go, look };
    if (byLamp) w.lamps = [lampOf.get(w.from) ?? null, lampOf.get(w.to)];
    w.e = e.move + e.read + e.sum + e.look; w.go = go;
    energy += w.much * w.e; done += w.much; kinds[w.by] += w.much; if (wakes) kinds.news += w.much; if (w.from && w.from.y !== w.to.y) kinds.up += w.much; if (w.to.v & L) byLight += w.much;
    spent[w.from ? 'moving' : 'outside'] += w.much * e.move; spent.reading += w.much * e.read; spent.adding += w.much * e.sum; spent.looking += w.much * look;
    if (w.from) w.from.heat += w.much * (e.read + e.look + e.move / 2);
    w.to.heat += w.much * (e.sum + (w.from ? e.move / 2 : e.move * 0.02));
  }
  if (!done) return none;
  for (const p of P) p.warm = ROOM + WARMTH * need.busy * need.holds * P.reduce((s, q) => s + q.heat / (0.6 + Math.hypot(p.x - q.x, p.z - q.z, 0.6 * (p.y - q.y))), 0) * (1 + UNDER * p.over);
  return { pieces: P, ways, held, pace: Math.min(1, hands / need.sums), energy: energy / done, kinds: Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, v / done])), spent: Object.fromEntries(Object.entries(spent).map(([k, v]) => [k, v / energy])), warmest: Math.max(...P.map(p => p.warm)), wrong: OFF * byLight / done };
}

/* one number's way on the ground, by itself, under the same laws: what live() adds up over all of them */
export default {
  id: 'ground',
  about: 'The energy of bringing one number to be added on the ground: across, up, or by light',
  source: 'Adding and fetching: Table I of arXiv:1602.04183. A step up: Arm Research (facts.js). Light, and how a fetch splits into reading and steps: ours',
  inputs: { across: { unit: 'steps', range: [0, 2 * SIDE], default: 4 }, up: { unit: 'floors', range: [0, FLOORS], default: 0 }, light: { unit: 'no or yes', range: [0, 1], default: 0 } },
  outputs: { energy: { unit: 'pJ', kind: 'modeled' }, saved: { unit: 'pJ, by light', kind: 'modeled' } },
  run({ across, up, light }) { const wire = across * STEP + up * UP; return { values: { energy: READ + ADD + (light >= 0.5 ? LIGHT : wire), saved: wire - LIGHT }, verdict: wire > LIGHT ? 'Light would be cheaper here.' : 'A wire is cheaper here.', tradeoffs: ['Near is cheap, and warm.'] }; }
};
