/* The switch, many times over: a chip's worth of copies, each a little different, over years; the worst decides. How many
   is a chip's worth is the figure of the chip on the stack. 240
   seeded chips; each chip's worst copy is drawn exactly from P(max ≤ x) = Φ(x)^N. The spread between neighbours comes
   from ngspice's 300 mismatch copies of SkyWater's transistor (data/sky130.js, Pelgrom's rule: A_Vt / √(W·L)); chip to
   chip, the slow and fast corners are taken as three spreads out each side (an assumption). A copy works while four
   tenfolds fit between its threshold and the supply. Wear: the threshold creeps up as years to the power 0.2 (the
   usual shape); its size, 30 mV in ten years, is a guess and is said to be one.

   The judge: a chip of that many copies, alive in 99 of 100 after ten years. The terms are fixed, so only the
   voltage, the size and the temperature move the verdict; the copies and years you set are for looking.
   Old repo: src/engines/levelmodel.js ensemble (#/level/transistor/ensemble). */

import D from './data/sky130.js';
import { figure } from './data/facts.js';
import { keyOf } from './sky130.js';
import { V_TOP } from './clock.js';
import strays, { STRAY, FIVE, THREE } from './strays.js';
import { runEngine } from './contract.js';

/* The transistor whose spread is known is an old one, made for 1.8 V; the lab's voltages are a new chip's. Each is taken as
   the same share of its own highest: a guess, for no maker says how many of its chips die at a low voltage. */
const NOMINAL = 1.8;
export const asOld = v => v * NOMINAL / V_TOP;
export const CHIPS = 240, LEAST = 0.05;   // V: as low as anyone can ask
export const GOAL = { copies: figure('nvidia-h100', 'transistors').value * 1e9, years: 10, alive: 0.99 };
const DECADES = 4, WEAR_EXP = 0.2;
/* the wear model on its own, for pictures of a switch growing old: how far the threshold has crept after some years,
   in mV, for a creep of `wear` mV in ten years (its size a guess, its shape the usual one) */
export const wearShift = (years, wear = 30) => (years > 0 ? wear * Math.pow(years / 10, WEAR_EXP) : 0);

export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* the upper tail of the normal: z with P(Z > z) = p (Acklam's rational approximation) */
function zUpper(p) {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const q = p < 0.5 ? p : 1 - p, s = p < 0.5 ? 1 : -1;
  if (q < 0.02425) { const r = Math.sqrt(-2 * Math.log(q)); return s * -(((((c[0] * r + c[1]) * r + c[2]) * r + c[3]) * r + c[4]) * r + c[5]) / ((((d[0] * r + d[1]) * r + d[2]) * r + d[3]) * r + 1); }
  const r = q - 0.5, t = r * r; return s * -(((((a[0] * t + a[1]) * t + a[2]) * t + a[3]) * t + a[4]) * t + a[5]) * r / (((((b[0] * t + b[1]) * t + b[2]) * t + b[3]) * t + b[4]) * t + 1);
}
const AVT = (() => { const v = Object.values(D.mc).map(m => m.avt); return v.reduce((x, y) => x + y, 0) / v.length; })();
const nearest = (list, v) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), list[0]);
/* between the three temperatures run (the typical corner), straight in °C */
function between(Tc, f) {
  const T = D.T, v = T.map(f);
  if (Tc <= T[1]) return v[0] + (Tc - T[0]) / (T[1] - T[0]) * (v[1] - v[0]);
  return v[1] + (Tc - T[1]) / (T[2] - T[1]) * (v[2] - v[1]);
}

function ensemble({ supply: given, copies, years, width, length, temperature, wear, batch, joined, guests }) {
  const stray = runEngine(strays, { guests }).values, supply = asOld(given) - asOld(stray.shift / 1000), W = nearest(D.W, width), L = nearest(D.L, length), run = (c, t) => D.runs[keyOf(c, t, W, L)];
  const vt = between(temperature, t => run('tt', t).vt) / joined, ss = between(temperature, t => run('tt', t).ss) / 1000 / joined;
  const g = between(temperature, t => (run('ss', t).vt - run('ff', t).vt) / 6);
  const sigma = Math.hypot(AVT / Math.sqrt(W * L) / 1000, asOld(stray.spread / 1000));   // V, copy to copy within one chip
  const limit = supply - DECADES * ss;           // a copy works while four tenfolds fit above its threshold
  const fates = [];
  let dead = 0, worn = 0;
  for (let j = 0; j < CHIPS; j++) {
    const rnd = mulberry(9001 + j * 7919 + (batch - 1) * 104729);
    const gz = zUpper(Math.min(Math.max(rnd(), 1e-12), 1 - 1e-12));
    const u = Math.max(rnd(), 1e-300), eps = -Math.expm1(Math.log(u) / copies);
    const worst = vt + g * gz + sigma * zUpper(Math.min(eps, 0.5));
    let fail = worst > limit ? 0 : null;
    if (fail === null && wear > 0) { const need = (limit - worst) * 1000 / wear; fail = need > 0 ? 10 * Math.pow(need, 1 / WEAR_EXP) : 0; }
    const fate = fail === 0 ? 2 : fail !== null && fail <= years ? 1 : 0;   // 0 alive, 1 worn out, 2 dead from the start
    fates.push(fate);
    if (fate === 2) dead++; else if (fate === 1) worn++;
  }
  return { fates, dead: dead / CHIPS, worn: worn / CHIPS, alive: 1 - (dead + worn) / CHIPS, sigma, limit: limit / asOld(1) };
}

const copies = {
  id: 'copies',
  about: "A chip's worth of copies, each a little different, over years: the worst decides whether the chip lives",
  source: "before-zero places/switch/engines/copies.js; spreads from engines/data/sky130.js (Pelgrom's rule)",
  inputs: {
    supply: { unit: 'V', range: [LEAST, V_TOP], default: V_TOP },
    copies: { unit: 'copies', range: [1e3, 1e11], default: GOAL.copies },
    years: { unit: 'years', range: [1, 20], default: GOAL.years },
    width: { unit: 'µm', range: [D.W[0], D.W.at(-1)], default: 1 },
    length: { unit: 'µm', range: [D.L[0], D.L.at(-1)], default: 0.15 },
    temperature: { unit: '°C', range: [D.T[0], D.T.at(-1)], default: 27 },
    wear: { unit: 'mV in ten years (a guess)', range: [0, 60], default: 30 },
    joined: { unit: 'charges that move as one: so much less it takes to turn it on, and each copy differs as much as ever', range: [1, 10], default: 1 },
    guests: { unit: 'in each sheet, as in engines/strays.js: they shift every switch, and make no two alike', range: [FIVE, THREE], default: STRAY },
    batch: { unit: 'which 240 chips: another number is another draw', range: [1, 9999], default: 1 }
  },
  outputs: {
    alive: { unit: '% alive', kind: 'modeled' },
    dead: { unit: '% dead', kind: 'modeled' },
    worn: { unit: '% worn', kind: 'modeled' },
    spread: { unit: 'mV', kind: 'modeled' },
    limit: { unit: 'V', kind: 'modeled' }
  },
  run(input) {
    const r = ensemble(input);
    const passes = ensemble({ ...input, copies: GOAL.copies, years: GOAL.years }).alive >= GOAL.alive;
    return {
      values: { alive: r.alive * 100, dead: r.dead * 100, worn: r.worn * 100, spread: r.sigma * 1000, limit: r.limit },
      verdict: passes ? `It holds at ${input.supply.toFixed(2)} V: 99 of 100 chips live ten years.`
        : `Not at ${input.supply.toFixed(2)} V: too many chips die within ten years.`,
      tradeoffs: ['A lower voltage saves energy on every switch, and leaves the worst copy less room.'],
      /* for the picture: each chip's fate (0 alive, 1 worn out, 2 dead from the start) and the fixed-terms verdict */
      passes, fates: r.fates
    };
  }
};
export default copies;
/* the lowest voltage at which 99 of 100 chips live, with so many guests in their sheets */
export function lowestWith(guests) {
  let low = V_TOP * 0.4, high = V_TOP;
  for (let i = 0; i < 8; i++) { const v = (low + high) / 2; if (runEngine(copies, { supply: v, guests }).passes) high = v; else low = v; }
  return high;
}
