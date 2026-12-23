/* A chip as a pile of floors that a visitor puts in order. One law judges every order: a floor is made on top of all that
   lies under it, so it may only be as hot as each of them can stand; what is made hotter ruins what is under it. Whoever
   wants memory over the switches has to find a floor that is made cold, or put the memory first.

   A floor: made, the heat it takes; stands, the heat it bears once it is there; does, what it is for. Sources:
   engines/data/making.js. Wires and cold floors are said to stand 400 °C, and one chip was made at 415: up to that they count
   as safe. That memory in pits bears the making of the switches follows from its being made first; how much more is not said. */

import { making as F } from './data/making.js';

const SAFE = F('one-chip-many-floors', 'most');
export const FLOORS = {
  switches: { made: F('hot-switches', 'hot'), stands: F('switches-stand', 'most'), does: 'switch' },
  wires: { made: F('hot-switches', 'cold'), stands: SAFE, does: 'wire' },
  pits: { made: F('memory-in-pits', 'most'), stands: F('hot-switches', 'hot'), does: 'remember' },
  film: { made: SAFE, stands: SAFE, does: 'remember' },
  cold: { made: F('hot-switches', 'cold'), stands: SAFE, does: 'switch' }
};
export const KINDS = Object.keys(FLOORS), MOST = 6;
/* an order of floors, from the ground up, as one number and back: a digit a floor, 0 none */
export const codeOf = order => order.reduce((n, k, i) => n + (KINDS.indexOf(k) + 1) * 6 ** i, 0);
export const orderOf = code => { const out = []; for (let n = code; n > 0; n = Math.floor(n / 6)) if (n % 6) out.push(KINDS[n % 6 - 1]); return out; };

/* what has been made so, by the floors without their wires */
export const MADE = { 'pits switches': 'pits', 'switches film': 'floors', 'switches film cold': 'floors', 'switches cold film': 'floors', switches: 'today' };

export function judgeOrder(order) {
  /* who ruins whom: for each floor, the first one made over it that is too hot, or -1 */
  const by = order.map((k, i) => order.findIndex((o, j) => j > i && FLOORS[o].made > FLOORS[k].stands));
  const whole = by.every(j => j < 0), does = order.map(k => FLOORS[k].does), sw = [], me = [];
  does.forEach((d, i) => { if (d === 'switch') sw.push(i); if (d === 'remember') me.push(i); });
  const wired = does.includes('wire'), wires = (a, b) => does.slice(Math.min(a, b) + 1, Math.max(a, b)).filter(d => d === 'wire').length;
  /* a floor that is made of the ground's own crystal can only lie on the ground, or on what was sunk into it */
  const near = me.length > 0 && me.every(m => sw.some(s => wires(m, s) <= 1 && Math.abs(m - s) <= 2));
  /* what is missing first, then what is ruined */
  const why = !whole ? 'ruined' : !sw.length ? 'noSwitches' : !wired ? 'noWires' : !me.length ? 'noMemory' : !near ? 'far' : 'works';
  return { by, whole, why, ruined: by.filter(j => j >= 0).length, made: why === 'works' || why === 'noMemory' ? MADE[order.filter(k => k !== 'wires').join(' ')] ?? null : null };
}

export default {
  id: 'pile',
  about: 'Whether a chip can be made in a given order of floors, and which of them is ruined by which',
  source: 'the heat each floor takes and bears: engines/data/making.js. The law is that nothing may be made hotter than what lies under it can stand',
  inputs: { order: { unit: 'floors, a digit each', range: [0, 6 ** MOST - 1], default: codeOf(['switches', 'wires']) } },
  outputs: { floors: { unit: 'floors', kind: 'modeled' }, ruined: { unit: 'floors ruined', kind: 'modeled' }, hottest: { unit: '°C, the hottest step after the first floor', kind: 'modeled' } },
  run({ order: code }) {
    const order = orderOf(Math.round(code)), r = judgeOrder(order);
    return {
      values: { floors: order.length, ruined: r.ruined, hottest: Math.max(0, ...order.slice(1).map(k => FLOORS[k].made)) }, passes: r.why === 'works', why: r.why,
      verdict: r.why === 'works' ? 'It can be made.' : `Not yet: ${r.why}.`, tradeoffs: ['Floors that are made cold can lie anywhere; so far they are made far larger.']
    };
  }
};
