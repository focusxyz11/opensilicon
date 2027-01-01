/* How long it takes to try everything: every pair of numbers an adder could be given, at a billion a second for each
   machine that tries. An adder may be cut into pieces: then every piece is tried whole, with and without a carry coming in,
   and that the pieces are joined as drawn is taken on trust. A day is spent on the smaller pieces first. A join can be
   tried as well: all that crosses it is one carry, a 0 or a 1, and where both arrive, two pieces that are right make a
   whole that is right, however wide (proofs/adder/Adder.lean says so for the adder of engines/adder.js). Exact arithmetic;
   the fault that may be hidden is ours. Old repo: src/engines/floor.js exhaust. */

const DAY = 86400, EACH = 1e9;
export const ASKED = 64, MOST = 64, LEAST = 8, MACHINES = 1e6, CUTS = 3;
const CORNERS = [[21, 9], [6, 25], [27, 18], [12, 4]];   // where a fault of the first kind lies, in thirty-seconds of the square

/* the fault that is hidden on a visit: one that shows for a few of the numbers, only by their first five bits; one that shows
   only where a carry runs all the way through; or none */
export function faultOf(turn) {
  const kind = ['block', 'carry', 'none'][turn % 3];
  return { kind, at: CORNERS[Math.floor(turn / 3) % CORNERS.length].map(n => n / 32), wide: 1 / 32 };
}

/* what arrives beyond a join when a carry leaves the piece before it, and whether the join is proved by that */
export const CARRIES = [0, 1], arrives = (carry, broken) => (broken ? 0 : carry), proves = broken => CARRIES.every(c => arrives(c, broken) === c);
/* the one join of these that hides the fault on such a visit: the nearest to a place that is another each time, and never the one that is tried first while there are others, so that one join that
   holds is not enough to trust the rest */
export function hidesIn(turn, cuts, bits, first = null) {
  if (faultOf(turn).kind !== 'carry' || !cuts.length) return null;
  const at = bits * [0.7, 0.4, 0.2][Math.floor(turn / 3) % 3], others = cuts.filter(c => c !== first);
  return (others.length ? others : cuts).reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
}

export default {
  id: 'exhaust',
  about: 'Every pair of numbers of a given width, how long trying them all takes, whole or in pieces, and how much one day covers',
  source: 'arithmetic, at a billion tries a second for each machine',
  inputs: {
    bits: { unit: 'bits in each number', range: [LEAST, MOST], default: 26 }, machines: { unit: 'machines that try', range: [1, MACHINES], default: 1 },
    first: { unit: 'bits left of a cut, 0 for none', range: [0, MOST], default: 0 }, second: { unit: 'bits left of a cut, 0 for none', range: [0, MOST], default: 0 }, third: { unit: 'bits left of a cut, 0 for none', range: [0, MOST], default: 0 },
    tested: { unit: 'joins that both were sent across', range: [0, CUTS], default: 0 }
  },
  outputs: { cases: { unit: 'pairs', kind: 'modeled' }, seconds: { unit: 's', kind: 'modeled' }, day: { unit: 'of them tried in a day', kind: 'modeled' }, joins: { unit: 'that nobody tried', kind: 'modeled' } },
  run({ bits, machines, first, second, third, tested }) {
    const b = Math.round(bits), ends = [...new Set([first, second, third].map(Math.round))].filter(c => c > 0 && c < b).sort((x, y) => x - y), from = [0, ...ends], to = [...ends, b];
    /* the first piece holds the leading bits; every piece but the last takes a carry from the one after it */
    const pieces = from.map((f, k) => { const wide = to[k] - f; return { from: f, wide, cases: 2 ** (2 * wide + (k < from.length - 1 ? 1 : 0)) }; }), cases = pieces.reduce((s, p) => s + p.cases, 0), seconds = cases / EACH / machines;
    let left = DAY * EACH * machines;
    for (const p of [...pieces].sort((x, y) => x.cases - y.cases)) { p.share = Math.min(1, left / p.cases); left = Math.max(0, left - p.cases); }
    const day = Math.min(1, DAY / seconds), whole = day >= 1, joins = Math.max(0, ends.length - Math.round(tested));
    return { values: { cases, seconds, day, joins }, verdict: whole ? 'All of it is tried within a day.' : 'A day is not enough.', tradeoffs: ['Two more bits, one in each number, and there are four times as many cases.', 'What is cut can be tried, but then the join has to be tried as well.', 'More machines have to be paid for, and trusted.'], passes: whole && b >= ASKED && !joins, pieces, perDay: DAY * EACH };
  }
};
