/* Five of the machines that Turing thought of, each really run: it stands over a long tape, reads the sign under it, writes one, goes one place on or back, and is in one of a few states. The first four run longer
   than any other of as many states that stops: 6 steps with two, 21 with three, 107 with four, 47,176,870 with five. Of the last, with six states, nobody can say whether it ever stops.
   Their tables are those of the paper that proved the fourth, bbchallenge, arXiv 2509.12337 (engines/data/facts.js, longest-that-stops); the first three are run to their end by its test. */

const TABLES = ['1RB1LB_1LA1RH', '1RB1RH_1LB0RC_1LC1LA', '1RB1LB_1LA0LC_1RH1LD_1RD0RA', '1RB1LC_1RC1RB_1RD0LE_1LA1LD_1RH0LA', '1RB1RA_0LC1LE_1LD1LC_1LA0LB_1LF1RE_1RH0RA'];
export const MACHINES = TABLES.length, LIMIT = 200, STATES = TABLES.map(t => t.split('_').length);
/* every step of each, up to the last that is looked at: where it stands and what it has written there; which places it has been to; and at which step it stopped, if it has */
const RUNS = TABLES.map(table => {
  const rules = table.split('_').map(r => r.match(/.../g)), tape = new Map(), steps = [{ at: 0, wrote: null }]; let at = 0, state = 0, end = 0;
  for (let n = 1; n <= LIMIT && !end; n++) { const [sign, way, next] = rules[state][tape.get(at) ?? 0], from = at; tape.set(at, Number(sign)); at += way === 'R' ? 1 : -1; if (next === 'H') end = n; else state = next.charCodeAt(0) - 65; steps.push({ at, wrote: [from, Number(sign)] }); }
  const seen = steps.map(s => s.at); return { steps, end, low: Math.min(...seen), high: Math.max(...seen) };
});
/* one of them after so many steps: where it stands, its tape, whether it has stopped, and between which places it ever is */
export function tapeAt(machine, steps) {
  const { steps: all, end, low, high } = RUNS[machine], n = Math.min(Math.round(steps), all.length - 1), ones = new Set();
  for (let k = 1; k <= n; k++) { const [at, sign] = all[k].wrote; if (sign) ones.add(at); else ones.delete(at); }
  return { at: all[n].at, ones, stopped: end > 0 && n >= end, low, high };
}

export default {
  id: 'tape',
  about: 'How many of five small machines have stopped after so many steps, and how much each has written',
  source: 'run, not modeled: the machines of 2 to 5 states that run longest and stop, and one of 6 states; tables in bbchallenge, arXiv 2509.12337',
  inputs: { machine: { unit: 'which of the five', range: [0, MACHINES - 1], default: 0 }, steps: { unit: 'steps', range: [0, LIMIT], default: LIMIT } },
  outputs: { ran: { unit: 'steps until it stopped, or so far', kind: 'modeled' }, stopped: { unit: 'of the five', kind: 'modeled' }, ones: { unit: 'signs on its tape', kind: 'modeled' } },
  run({ machine, steps }) {
    const m = Math.round(machine), { end } = RUNS[m], n = Math.round(steps), it = tapeAt(m, n);
    return { values: { ran: it.stopped ? end : n, stopped: RUNS.filter(r => r.end && r.end <= n).length, ones: it.ones.size }, verdict: it.stopped ? `It stopped after ${end} steps.` : `It still runs, after ${n} steps.`, tradeoffs: ['To see whether one stops, one can run it on. One that has not stopped yet has told nothing.'], passes: it.stopped };
  }
};
