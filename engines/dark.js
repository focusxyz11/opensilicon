/* The dark budget: a chip has more calculators than its cooler can carry the heat of. Its eight clusters each get a speed of
   their own, and what all of them may give off together has a limit. Asked for more, the chip slows down as a whole
   until it fits, as a real one does.

   What a cluster gives off: a part for being on at all, and one for its sums, which goes with its speed and the square of
   the voltage that speed needs (engines/clock.js). Two measurements fix both: what the chip takes just for being awake, and
   what its sums take with every calculator at work. Full speed is here the one its maker names; measured it reached less,
   and that less is what engines/wait.js counts as the whole.

   What gets done: one part of the work only a single cluster can do, and the fastest does it; the rest is shared by all
   (Amdahl, 1967; for clusters under one limit Hill and Marty, 2008). That it is the heat that keeps a real one below its
   named speed, that a dark cluster takes nothing, and that each has a voltage of its own, are guesses. */

import { figure } from './data/facts.js';
import { runEngine } from './contract.js';
import clock, { V_TOP, V_LOW } from './clock.js';

const M = figure('h100-measured', 'sums').value;
export const CLUSTERS = figure('nvidia-gh100-plan', 'clusters').value, LIMIT = figure('nvidia-h100', 'power').value, REACHED = M / figure('nvidia-h100', 'sums').value;   // W; of the named speed
const AWAKE = figure('word-measured', 'awake').value / CLUSTERS, SUMS = M * figure('sums-measured', 'perSum').value;   // W: a cluster that is on; the chip with every calculator at work, as measured
/* the voltage a speed needs, from the same curve read the other way */
const CURVE = Array.from({ length: 117 }, (_, i) => { const supply = Math.min(V_TOP, V_LOW + i * 0.005); return [runEngine(clock, { supply }).values.pace, supply]; });
export const SLOWEST = CURVE[0][0];   // slower than this it is not worth being on
const needs = r => { const i = CURVE.findIndex(p => p[0] >= r); if (i < 1) return i ? V_TOP : V_LOW; const [a, b] = [CURVE[i - 1], CURVE[i]]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); };
const drive = r => r * needs(r) ** 2, FULL = (SUMS - AWAKE * CLUSTERS) / CLUSTERS / drive(REACHED);
/* W a cluster gives off at a speed, 0 to 1 */
export const heatOf = r => (r < SLOWEST ? 0 : AWAKE + FULL * drive(r));
const sum = list => list.reduce((a, b) => a + b, 0), halve = (lo, hi, f) => { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return lo; };
/* what it asks for, and how fast it really goes: all of it slowed alike until the cooler can carry it */
export function heldBack(asked, limit = LIMIT) {
  const on = asked.map(r => (r < SLOWEST ? 0 : r)), at = s => on.map(r => (r ? Math.max(SLOWEST, r * s) : 0)), hot = list => sum(list.map(heatOf)), asks = hot(on);
  return { asks, goes: asks <= limit ? on : at(halve(0, 1, s => hot(at(s)) <= limit)) };
}
/* what gets done, against the same chip if heat were no matter. alone: the share only one can do */
export function doneBy(goes, alone) { const top = Math.max(...goes); return top ? (alone + (1 - alone) / CLUSTERS) / (alone / top + (1 - alone) / sum(goes)) : 0; }
/* and the most this cooler allows: one of them fast, some of the others alike, looked for one after another */
export function bestFor(alone, limit = LIMIT) {
  let best = { done: 0 };
  for (let k = 0; k < CLUSTERS; k++) for (let x = 1; x >= SLOWEST; x -= 0.01) {
    const left = limit - heatOf(x), y = !k ? 0 : left / k < heatOf(SLOWEST) ? null : halve(SLOWEST, x, r => heatOf(r) <= left / k);
    if (left < 0 || y === null) continue;
    const goes = Array.from({ length: CLUSTERS }, (_, i) => (!i ? x : i <= k ? y : 0)), done = doneBy(goes, alone);
    if (done > best.done) best = { done, goes };
  }
  return best;
}
export const SMALLEST = 100, LARGEST = Math.ceil(CLUSTERS * heatOf(1) / 100) * 100;   // W: coolers to try, from a small one to one that carries all of it at full speed
export const ENOUGH = 95;   // % of the best, to have won
const bests = new Map(), bestOf = (alone, limit) => { const k = `${alone.toFixed(2)} ${limit.toFixed(0)}`; if (!bests.has(k)) bests.set(k, bestFor(...k.split(' ').map(Number))); return bests.get(k); };

export default {
  id: 'dark',
  about: 'How much a chip gets done when its cooler cannot carry the heat of all of it at full speed',
  source: "NVIDIA's H100: its named and its measured sums, its power (facts.js); Amdahl's law, 1967, and Hill and Marty, IEEE Computer, 2008",
  inputs: { ...Object.fromEntries(Array.from({ length: CLUSTERS }, (_, i) => [`c${i}`, { unit: 'of full speed', range: [0, 1], default: 1 }])), alone: { unit: 'of the work', range: [0, 0.6], default: 0.2 }, limit: { unit: 'W the cooler carries', range: [SMALLEST, LARGEST], default: LIMIT } },
  outputs: { asks: { unit: 'W', kind: 'modeled' }, heat: { unit: 'W', kind: 'modeled' }, done: { unit: '% of the same chip if heat were no matter', kind: 'modeled' }, best: { unit: '% of the same', kind: 'modeled' }, near: { unit: '% of the best', kind: 'modeled' }, dark: { unit: 'clusters', kind: 'modeled' } },
  run({ alone, limit, ...c }) {
    const { asks, goes } = heldBack(Array.from({ length: CLUSTERS }, (_, i) => c[`c${i}`]), limit), heat = sum(goes.map(heatOf)), done = doneBy(goes, alone) * 100, best = bestOf(alone, limit).done * 100, near = Math.min(100, done / best * 100), dark = goes.filter(r => !r).length;
    return { values: { asks, heat, done, best, near, dark }, passes: near >= ENOUGH, verdict: near >= ENOUGH ? 'Hardly anything gets more done with this cooler.' : asks > limit ? 'It asks for more than its cooler carries, and slows down.' : 'There is more in it.', tradeoffs: ['One fast cluster leaves less heat for all the others.', 'Many slow ones share the work well, and nobody hurries for the part that waits for one.'] };
  }
};
