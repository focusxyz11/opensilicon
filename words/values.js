/* Every number the words may name, at the world's state, each from an engine or a sourced fact. */

import { runEngine } from '../engines/contract.js';
import sky130 from '../engines/sky130.js';
import swing from '../engines/swing.js';
import fetch from '../engines/fetch.js';
import { figure } from '../engines/data/facts.js';

const nm = (k, id = 'ibm-2nm-nanosheet') => `${figure(id, k).value} nm`;
const sig2 = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
const sup = n => String(n).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);

export const count = n => n >= 9.5e9 ? 'ten billion' : n >= 9.5e8 ? (n < 1.05e9 ? 'a billion' : `${(n / 1e9).toFixed(1)} billion`) : n >= 1e6 ? `${sig2(n / 1e6).toLocaleString('en-US')} million` : sig2(n).toLocaleString('en-US');
export const span = y => (y === 1 ? 'one year' : `${y} years`);

/* the numbers a reader can pull: [least, most, steps from end to end, log scale] */
export const PULL = {
  supply: { min: 0.8, max: 1.8, steps: 100, name: 'Supply voltage', show: v => `${v.toFixed(2)} V` },
  copies: { min: 1e3, max: 1e10, steps: 70, log: true, name: 'Switches on a chip', show: count },
  years: { min: 1, max: 20, steps: 19, name: 'Years of use', show: span }
};
export const pulled = (k, v, by) => {
  const p = PULL[k], f = p.log ? Math.log10 : x => x, g = p.log ? x => 10 ** x : x => x;
  const t = Math.max(0, Math.min(p.steps, Math.round(((f(v) - f(p.min)) / (f(p.max) - f(p.min))) * p.steps) + by));
  const out = g(f(p.min) + (t / p.steps) * (f(p.max) - f(p.min)));
  return k === 'years' ? Math.round(out) : k === 'supply' ? Math.round(out * 100) / 100 : out;
};

const fixed = (() => {
  const s = runEngine(sky130, { temperature: 27 }).values, f = runEngine(fetch).values, x = s.on * 1e6 / s.off, e = Math.floor(Math.log10(x));
  return {
    pitch: nm('gatePitch'), glen: nm('gateLength'), thick: nm('sheetThick'), m0: nm('m0Pitch', 'intel-4-wiring'),
    on: `${Math.round(s.on)} µA`, off: `${s.off.toFixed(2)} pA`, ratio: `about ${(x / 10 ** e).toFixed(1)} × 10${sup(e)} times`,
    floor: `${runEngine(swing, { temperature: 300.15 }).values.swing.toFixed(1)} mV`,
    sram: String(sig2(f.onChip)), dram: sig2(f.outside).toLocaleString('en-US')
  };
})();

/* state: { supply, copies, years, alive, heat, passes, reads } */
export const valuesAt = s => ({
  ...fixed, alive: String(s.alive), heat: `${s.heat.toFixed(0)}%`,
  reads: s.reads === 'neither' ? 'neither' : `a ${s.reads}`,
  room: s.passes ? `At ${s.supply.toFixed(2)} V the hill still has room for the worst switch among a billion.` : `At ${s.supply.toFixed(2)} V the room has run out for too many: chips of a billion no longer last ten years.`
});
