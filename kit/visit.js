/* A visit. It begins at the whole stack, with another batch of chips each time. What a visitor has met is kept in their
   own browser and nowhere else; if the browser keeps nothing, every visit is a first one. Pure but for load and save. */

import { FINDINGS } from '../lab/atlas.js';

const KEY = 'open-silicon', EMPTY = { met: [], heard: [], size: 0 };
export function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); return { ...EMPTY, ...v, met: (v?.met ?? []).filter(a => FINDINGS.some(f => f.address === a)) }; } catch { return { ...EMPTY }; } }
export function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* a browser that keeps nothing */ } }

/* memory that adds as this visitor made it last in the fab (fab/adds.js): how many ways go down, and whether the finest line made its
   adders; nothing, where it was never made */
export const visitorsOwn = () => { try { const { ways, own } = JSON.parse(localStorage.getItem(KEY))?.made ?? {}; return ways >= 128 && ways <= 1024 ? { ways, own: own ? 1 : 0 } : {}; } catch { return {}; } };
export const keepOwn = made => { try { localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY)), made })); } catch { /* nor here */ } };

/* n findings to go to next, from anywhere in the lab: those not met yet first, never one of `not`, no two at one place
   while there is a choice. `roll` gives numbers from 0 to 1 */
export function elsewhere(met, not = [], n = 1, roll = Math.random) {
  const left = FINDINGS.filter(f => !not.includes(f.address)).map(f => ({ f, k: (met.includes(f.address) ? 1 : 0) + roll() * 0.99 })).sort((a, b) => a.k - b.k).map(x => x.f), out = [];
  for (const f of left) if (out.length < n && !out.some(o => o.place === f.place)) out.push(f);
  for (const f of left) if (out.length < n && !out.includes(f)) out.push(f);
  return out.map(f => f.address);
}
