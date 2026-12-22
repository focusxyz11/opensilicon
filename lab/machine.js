/* The machine a visitor is making, as plain data: which memories of the city add, and the four other moves. It has an
   address of its own, `#machine-1f1211`, so it can be kept and handed on. What it does is the engine's to say
   (engines/machine.js), for all three jobs at once; it is never shown at Real (tests/system.test.js). */

import machine, { JOBS, GOES } from '../engines/machine.js';
import { runEngine } from '../engines/contract.js';
import { figure } from '../engines/data/facts.js';
import { word } from '../words/index.js';
import { BLOCKS } from '../places/chip/blocks.js';

export const JOB_IDS = Object.keys(JOBS);
/* the city's large memories, and how much of all its memory each is */
export const MEMORIES = BLOCKS.filter(b => b[5] === 0 && b[4] === 'memory');
const area = b => (b[1] - b[0]) * (b[3] - b[2]), ALL = MEMORIES.reduce((s, b) => s + area(b), 0), FULL = 2 ** MEMORIES.length - 1;
export const START = Object.freeze({ cells: 0, currents: 0, nearer: 0, outAdds: 0, skip: 0 });

export const codeOf = m => `${m.cells.toString(16).padStart(2, '0')}${m.currents}${m.nearer}${m.outAdds}${m.skip}`;
export function readCode(code) {
  const g = /^([0-9a-f]{2})([01])([012])([01])([01])$/.exec(code ?? ''), cells = g && parseInt(g[1], 16);
  return g && cells <= FULL ? { cells, currents: +g[2], nearer: +g[3], outAdds: +g[4], skip: +g[5] } : null;
}
export const isToday = m => codeOf(m) === codeOf(START);
export const adding = (m, i) => !!(m.cells & (1 << i));
export const addsOf = m => MEMORIES.reduce((s, b, i) => s + (adding(m, i) ? area(b) / ALL : 0), 0);
export const countOf = m => MEMORIES.filter((_, i) => adding(m, i)).length;

/* every job on this machine: { eye: the engine's answer, … } */
export const judged = m => Object.fromEntries(JOB_IDS.map(j => [j, runEngine(machine, { adds: Math.min(1, addsOf(m)), currents: m.currents, nearer: m.nearer, outAdds: m.outAdds, skip: m.skip, ...JOBS[j] })]));
/* one machine for everything: the most any job costs on it, or null if one does not run */
export const worst = r => (Object.values(r).every(o => o.passes) ? Math.max(...Object.values(r).map(o => o.values.energy)) : null);
export const percent = v => `${v < 9.5 ? v.toFixed(1) : Math.round(v)}%`;

/* its name, from what was done to it */
export function nameOf(m) {
  if (isToday(m)) return word('blocks.machine.today');
  const n = countOf(m), how = [m.skip && 'skip', m.currents && n && 'currents', n && !m.currents && (n === MEMORIES.length ? 'all' : 'some'), m.outAdds && 'outAdds'].filter(Boolean).slice(0, 2);
  return word('blocks.machine.name', { how: how.map(k => word(`blocks.machine.how.${k}`)).join(' '), what: word(`blocks.machine.what.${m.nearer}`) }).replace(/ {2,}/g, ' ');
}
/* who has tried the move that was made last: a real machine and what it measured, or nothing */
const F = (id, k) => figure(id, k).value;
const KIN = {
  currents: () => ({ right: `${F('sums-by-current', 'right')}%`, exact: `${F('sums-by-current', 'exact')}%`, year: F('sums-by-current', 'year') }),
  outAdds: () => ({ saved: `${F('memory-that-adds', 'saved')}%`, year: F('memory-that-adds', 'year') }),
  nearer1: () => ({ beside: F('memory-beside', 'beside'), board: F('memory-beside', 'board') }),
  nearer2: () => ({ hot: `${Math.round(F('memory-on-top', 'onTop'))} °C`, cool: `${Math.round(F('memory-on-top', 'beside'))} °C`, year: F('memory-on-top', 'year') }),
  skip: () => ({ power: `${F('only-what-changes', 'power')} mW`, year: F('only-what-changes', 'year') })
};
export const kinOf = move => (KIN[move] ? word(`blocks.machine.kin.${move}`, KIN[move]()) : '');
/* the numbers its words may name */
export function machineWords(m, job) {
  const r = judged(m), o = r[job], w = worst(r);
  return { machine: nameOf(m), neck: word(`blocks.machine.goes.${o.most}`), job: word(`blocks.machine.jobs.${job}`), costs: percent(o.values.energy), across: percent(o.values.across), outside: percent(o.values.outside), degrees: `${Math.round(o.values.degrees)} °C`, all: w === null ? word('blocks.machine.notAll') : word('blocks.machine.runsAll', { worst: percent(w) }) };
}
export { GOES, JOBS };
