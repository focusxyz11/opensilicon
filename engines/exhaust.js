/* How long it takes to try everything: every pair of numbers an adder could be given, at a billion a second.
   Exact arithmetic. Old repo: src/engines/floor.js exhaust. */

export default {
  id: 'exhaust',
  about: 'Every pair of numbers of a given width, how long trying them all takes, and how much one day covers',
  source: 'arithmetic, at a billion tries a second',
  inputs: { bits: { unit: 'bits in each number', range: [4, 64], default: 26 } },
  outputs: { cases: { unit: 'pairs', kind: 'modeled' }, seconds: { unit: 's', kind: 'modeled' }, day: { unit: 'of them tried in a day', kind: 'modeled' } },
  run({ bits }) { const b = Math.round(bits), cases = 2 ** (2 * b), seconds = cases / 1e9, day = Math.min(1, 86400 / seconds); return { values: { cases, seconds, day }, verdict: day >= 1 ? 'All of it is tried within a day.' : 'A day is not enough.', tradeoffs: ['Two more bits, one in each number, and there are four times as many cases.'], passes: day >= 1 }; }
};
