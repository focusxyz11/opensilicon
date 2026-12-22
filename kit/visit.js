/* A visit. No two begin alike: another place to start, another batch of chips. What a visitor has met is kept in their
   own browser and nowhere else; if the browser keeps nothing, every visit is a first one. Pure but for load and save. */

import { FINDINGS } from '../lab/atlas.js';

const KEY = 'open-silicon', EMPTY = { met: [], starts: [], heard: [], size: 0 };
export function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); return { ...EMPTY, ...v, met: (v?.met ?? []).filter(a => FINDINGS.some(f => f.address === a)) }; } catch { return { ...EMPTY }; } }
export function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* a browser that keeps nothing */ } }

/* n findings to go to next, from anywhere in the lab: those not met yet first, never one of `not`, no two at one place
   while there is a choice. `roll` gives numbers from 0 to 1 */
export function elsewhere(met, not = [], n = 1, roll = Math.random) {
  const left = FINDINGS.filter(f => !not.includes(f.address)).map(f => ({ f, k: (met.includes(f.address) ? 1 : 0) + roll() * 0.99 })).sort((a, b) => a.k - b.k).map(x => x.f), out = [];
  for (const f of left) if (out.length < n && !out.some(o => o.place === f.place)) out.push(f);
  for (const f of left) if (out.length < n && !out.includes(f)) out.push(f);
  return out.map(f => f.address);
}
/* where a visit begins: the first among the chips, any later one somewhere it has not begun lately, always at Real */
export function startOf({ met, starts }, roll = Math.random) {
  if (!starts.length) return 'chips/real';
  const real = FINDINGS.filter(f => f.level === 'real').map(f => f.address);
  return elsewhere(met, [...FINDINGS.map(f => f.address).filter(a => !real.includes(a)), ...starts.slice(-5)], 1, roll)[0];
}
