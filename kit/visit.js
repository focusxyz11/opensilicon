/* A visit. It begins at the whole stack, and a visitor who comes back finds it another one: other chips, the story of one word
   from another layer on, another question, and by its name one thing not looked at before. What was just seen does not come
   again while there is something else. Nothing of this is counted or told; it is kept in the visitor's own browser and nowhere
   else, and if the browser keeps nothing, every visit is a first one. Pure but for load and save.

   met: the addresses stood at; heard: the questions; seen: the things looked at closely, `address.thing`; began: the layers the
   story began at; in each the last one last. won: the ways by
   which the dare over the race was met (lab/dare.js). batch: the chips that were drawn; size: of the words on the page. */

import { FINDINGS, LAYERS, find, has } from '../lab/atlas.js';
import { linkKey, splitThing, thingsAt } from '../lab/things.js';

const KEY = 'open-silicon', KEPT = 150, empty = () => ({ met: [], heard: [], seen: [], began: [], won: [], batch: 0, size: 0 });
const list = (v, good) => (Array.isArray(v) ? v.filter(good) : []), isThing = to => { const { address, id } = splitThing(String(to)); return has(address) && thingsAt(address).includes(id); };
/* named: this visit was named by a link (?batch=7); it is the same for everyone and every time, a first one, and is not kept */
export function load(named = false) { if (!named) try { const v = JSON.parse(localStorage.getItem(KEY)); return { ...empty(), ...v, met: list(v?.met, has), heard: list(v?.heard, Boolean), seen: list(v?.seen, isThing), began: list(v?.began, i => !!LAYERS[i]), won: list(v?.won, w => typeof w === 'string') }; } catch { /* a first visit */ } return { ...empty(), named }; }
export function save(v) { if (!v.named) try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* a browser that keeps nothing */ } }

/* what was met now is the last of its list */
export const again = (of, x) => [...of.filter(y => y !== x), x].slice(-KEPT);
/* the chips of this visit: those a link names, else others than the last time */
export function batchOf(asked, last, roll = Math.random) { if (asked >= 1 && asked <= 9999) return Math.floor(asked); const b = 1 + Math.floor(roll() * 9998); return b >= last && last ? b + 1 : b; }
/* the layer at which the story of one word begins: at first the top; then one the visitor has not stood at, or longest ago,
   and not one it has just begun at. just: the layer they come from, if they were at one on this visit */
export function beginsAt({ met, began }, just = null) {
  const been = LAYERS.map(p => met.findLastIndex(a => find(a).place === p.id)), last = just ?? (Math.max(...been) < 0 ? null : been.indexOf(Math.max(...been))), all = LAYERS.map((_, i) => i).filter(i => i !== last && i !== began.at(-1));
  return all.reduce((a, i) => (been[i] - been[a] || began.lastIndexOf(i) - began.lastIndexOf(a)) < 0 ? i : a);
}
/* how long ago a thing was looked at, wherever that was: -1 never, else the larger the later */
export const seenAt = (seen, to) => { const key = t => { const { address, id } = splitThing(t); return linkKey(address, id); }, k = key(to); return seen.findLastIndex(t => key(t) === k); };
/* at an address the visitor comes back to, the first of the things `named` in the picture that they have not looked at yet; null
   where they are for the first time, and where they have looked at all of them */
export const freshAt = ({ met, seen }, address, named) => (met.includes(address) && named.find(id => seenAt(seen, `${address}.${id}`) < 0)) || null;

/* memory that adds as this visitor made it last in the fab (fab/adds.js): how many ways go down, and whether the finest line made its
   adders; nothing, where it was never made */
export const visitorsOwn = () => { try { const { ways, own } = JSON.parse(localStorage.getItem(KEY))?.made ?? {}; return ways >= 128 && ways <= 1024 ? { ways, own: own ? 1 : 0 } : {}; } catch { return {}; } };
export const keepOwn = made => { try { localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY)), made })); } catch { /* nor here */ } };

/* n findings to go to next, from anywhere in the lab: those not met yet first, then those met longest ago; never one of `not`
   nor the last two before it, no two at one place while there is a choice. `roll` gives numbers from 0 to 1 */
export function elsewhere(met, not = [], n = 1, roll = Math.random) {
  const just = [...not, ...met.filter(a => !not.includes(a)).slice(-2)], left = FINDINGS.filter(f => !just.includes(f.address)).map(f => ({ f, k: met.includes(f.address) ? 1 + met.lastIndexOf(f.address) : roll() * 0.99 })).sort((a, b) => a.k - b.k).map(x => x.f), out = [];
  for (const f of left) if (out.length < n && !out.some(o => o.place === f.place)) out.push(f);
  for (const f of left) if (out.length < n && !out.includes(f)) out.push(f);
  return out.map(f => f.address);
}
