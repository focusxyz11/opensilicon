/* Every number the words may name, at the world's state, each from an engine or a sourced fact, never typed. The words
   round a number (a billion, ten years) come from words/. */

import { runEngine } from '../engines/contract.js';
import sky130 from '../engines/sky130.js';
import swing from '../engines/swing.js';
import fetch from '../engines/fetch.js';
import job from '../engines/job.js';
import wire from '../engines/wire.js';
import flip, { V_START } from '../engines/flip.js';
import { figure } from '../engines/data/facts.js';
import { word } from '../words/index.js';
import { SIZE, BENT } from '../places/switch/size.js';
import { madeWords, bare, judge, NEED_IDS } from './made.js';

const nm = (k, id = 'ibm-2nm-nanosheet') => `${figure(id, k).value} nm`;
const sig2 = x => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
const sup = n => String(n).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);

const say = (k, n) => word(`lab.numbers.${k}`, { n });
export const volts = v => `${v.toFixed(2)} V`;
export const count = n => n >= 9.5e9 ? say('tenBillion') : n >= 9.5e8 ? (n < 1.05e9 ? say('billion') : say('billions', (n / 1e9).toFixed(1))) : n >= 1e6 ? say('millions', sig2(n / 1e6).toLocaleString('en-US')) : sig2(n).toLocaleString('en-US');
export const span = y => (y === 1 ? say('year') : say('years', y));

/* the numbers a reader can pull: least, most, steps from end to end, whether the steps multiply, its name in words */
export const PULL = {
  supply: { min: 0.8, max: 1.8, steps: 100, name: 'voltage', show: volts },
  copies: { min: 1e3, max: 1e10, steps: 70, log: true, name: 'copies', show: count },
  years: { min: 1, max: 20, steps: 19, name: 'yearsOfUse', show: span },
  far: { min: 0, max: 20, steps: 20, name: 'fromOutside', show: String }
};
export const pulled = (k, v, by) => {
  const p = PULL[k], f = p.log ? Math.log10 : x => x, g = p.log ? x => 10 ** x : x => x;
  const t = Math.max(0, Math.min(p.steps, Math.round(((f(v) - f(p.min)) / (f(p.max) - f(p.min))) * p.steps) + by));
  const out = g(f(p.min) + (t / p.steps) * (f(p.max) - f(p.min)));
  return k === 'years' || k === 'far' ? Math.round(out) : k === 'supply' ? Math.round(out * 100) / 100 : out;
};

/* a share, never shown as none when there is some */
const share = x => (x > 0 && x < 1 ? say('small') : `${Math.round(x)}%`);
const HOT = 125;   // °C: the hottest run of the measured switch
const fixed = () => {
  const s = runEngine(sky130, { temperature: 27 }).values, hot = runEngine(sky130, { temperature: HOT }).values, f = runEngine(fetch).values, x = s.on * 1e6 / s.off, e = Math.floor(Math.log10(x));
  return {
    pitch: nm('gatePitch'), glen: nm('gateLength'), thick: nm('sheetThick'), m0: nm('m0Pitch', 'intel-4-wiring'),
    on: `${Math.round(s.on)} µA`, off: `${s.off.toFixed(2)} pA`, ratio: say('times', `${(x / 10 ** e).toFixed(1)} × 10${sup(e)}`),
    floor: `${runEngine(swing, { temperature: 300.15 }).values.swing.toFixed(1)} mV`,
    floorHot: `${runEngine(swing, { temperature: HOT + 273.15 }).values.swing.toFixed(1)} mV`, hotAt: `${HOT} °C`, hotter: say('times', Math.round(hot.off / s.off)),
    start: volts(V_START), gates: String(sig2(runEngine(wire).values.gates)),
    sram: String(sig2(f.onChip)), dram: sig2(f.outside).toLocaleString('en-US'),
    skin: (BENT.oxide / SIZE.oxide).toFixed(1), sheets: (BENT.sheetThick / SIZE.sheetThick).toFixed(1)
  };
};
let kept = null;

/* where the energy of the plain job goes, in percent: { adds, near, away } */
export const jobAt = far => runEngine(job, { far }).values;
/* the heat of a flip at the lowest voltage a chip lives on, in percent of a flip at the start */
export const needOf = v => runEngine(flip, { supply: v }).values.heat;

/* state: { supply, copies, years, far, batch, alive, heat, passes, reads, least, most: the lowest voltages of the
   luckiest and the unluckiest chip } */
export const valuesAt = s => ({
  ...madeWords(s.made ?? { columns: bare(), need: NEED_IDS[0], judged: judge(bare(), NEED_IDS[0]) }),
  ...(kept ??= fixed()), ...Object.fromEntries(Object.entries(jobAt(s.far ?? 1)).map(([k, v]) => [k, share(v)])),
  batch: String(s.batch ?? 1), least: s.least ? `${Math.round(needOf(s.least))}%` : '', most: s.most ? `${Math.round(needOf(s.most))}%` : '', alive: String(s.alive), heat: `${s.heat.toFixed(0)}%`,
  reads: s.reads === 'neither' ? say('neither') : word('lab.numbers.bit', { bit: s.reads }),
  room: word(s.passes ? 'lab.numbers.room' : 'lab.numbers.noRoom', { supply: volts(s.supply) })
});
