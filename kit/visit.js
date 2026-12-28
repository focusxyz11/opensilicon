/* A visit. It begins at the whole stack, and a visitor who comes back finds it another one: other chips, the story of one word
   from another layer on, another question, and by its name one thing not looked at before. What was just seen does not come
   again while there is something else. Nothing of this is counted or told; it is kept in the visitor's own browser and nowhere
   else, and if the browser keeps nothing, every visit is a first one. Pure but for load and save.

   met: the addresses stood at; heard: the questions; bets: those met as the bet of a machine (lab/bets.js); seen: the things looked at closely, `address.thing`; began: the layers the
   story began at; in each the last one last. won: the ways by
   which the dare over the race was met (lab/dare.js). helped: who has got the machine they need (lab/needs.js). solved: what was wrong and is put right (lab/cases.js). stuck: the small questions that were taken up (lab/stuck.js). batch: the chips that were drawn; size: of the words on the page. */

import { FINDINGS, LAYERS, find, has } from '../lab/atlas.js';
import { linkKey, splitThing, thingsAt } from '../lab/things.js';
import { FITS } from '../engines/today.js';
import { LOWEST, HIGHEST } from '../engines/warm.js';

const KEY = 'open-silicon', KEPT = 150, empty = () => ({ met: [], heard: [], bets: [], seen: [], began: [], won: [], helped: [], solved: [], stuck: [], batch: 0, size: 0 });
const list = (v, good) => (Array.isArray(v) ? v.filter(good) : []), isThing = to => { const { address, id } = splitThing(String(to)); return has(address) && thingsAt(address).includes(id); };
/* named: this visit was named by a link (?batch=7); it is the same for everyone and every time, a first one, and is not kept */
export function load(named = false) { if (!named) try { const v = JSON.parse(localStorage.getItem(KEY)); return { ...empty(), ...v, met: list(v?.met, has), heard: list(v?.heard, Boolean), bets: list(v?.bets, x => typeof x === 'string'), seen: list(v?.seen, isThing), began: list(v?.began, i => !!LAYERS[i]), won: list(v?.won, w => typeof w === 'string'), helped: list(v?.helped, w => typeof w === 'string'), stuck: list(v?.stuck, x => typeof x === 'string'), solved: list(v?.solved, w => typeof w === 'string') }; } catch { /* a first visit */ } return { ...empty(), named }; }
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

/* The experiment: the third machine as it was made in the fab (fab/adds.js): ways, how many go down from each bank, own, whether the finest
   line made its adders; answers, how many are asked for at once, and high, how high it is piled. What was made is kept for the next
   visit; how it is used only for this one (sessionStorage), and both go along between the lab and the fab. A link may bring somebody
   else's, `?made=own-544-71-4`, and with it for whom it was built, `&for=library`: then this visit is about that one, and the visitor's own waits untouched. lent: how it came by a link,
   so that it can be told what was changed since, and be brought back */
const NOW = 'open-silicon-now', GOOD = { ways: v => v >= 128 && v <= 1024, own: v => v === 0 || v === 1, answers: v => v >= 1 && v <= FITS, high: v => v >= LOWEST && v <= HIGHEST };
const only = o => Object.fromEntries(Object.entries(GOOD).filter(([k, ok]) => Number.isInteger(o?.[k]) && ok(o[k])).map(([k]) => [k, o[k]]));
const read = (store, key) => { try { return JSON.parse(globalThis[store].getItem(key)) ?? {}; } catch { return {}; } }, write = (store, key, v) => { try { globalThis[store].setItem(key, JSON.stringify(v)); } catch { /* a browser that keeps nothing */ } };
export const experiment = () => { const now = read('sessionStorage', NOW); return { ...only(read('localStorage', KEY).made), ...only(now), lent: lentBy(now.lent) }; };
export const visitorsOwn = () => { const { ways, own } = experiment(); return ways ? { ways, own: own ?? 1 } : {}; };
export function keepOwn(made) { if (experiment().lent) write('sessionStorage', NOW, { ...read('sessionStorage', NOW), ...made }); else write('localStorage', KEY, { ...read('localStorage', KEY), made }); }
/* and what a hand changed in the machines (lab/sliders.js), { road: 15 }: for this visit too, so that it is still there after the fab */
export const keepChanges = changes => write('sessionStorage', NOW, { ...read('sessionStorage', NOW), changes });
export const changesKept = () => { const c = read('sessionStorage', NOW).changes; return c && typeof c === 'object' ? c : {}; };
/* and for whom it is built: { who, taken, sent: whether they came by a link }, also only on this visit */
export const keepNeed = need => write('sessionStorage', NOW, { ...read('sessionStorage', NOW), need });
export const needKept = () => { const n = read('sessionStorage', NOW).need; return n && typeof n.who === 'string' ? { who: n.who, taken: !!n.taken, ...(n.sent && { sent: true }) } : null; };
/* and what is wrong with whose machine, how far it was looked into (lab/cases.js): { id, taken, left, seen: [layers], tried: [parts], pairs: [the numbers that were tried] } */
export const keepCase = c => write('sessionStorage', NOW, { ...read('sessionStorage', NOW), wrong: c });
export const caseKept = () => { const c = read('sessionStorage', NOW).wrong; return c && typeof c.id === 'string' ? { id: c.id, taken: !!c.taken, left: !!c.left, seen: list(c.seen, x => typeof x === 'string'), tried: list(c.tried, x => typeof x === 'string'), pairs: list(c.pairs, x => Number.isInteger(x) && x >= 0 && x < 64) } : null; };
export const keepUse = use => write('sessionStorage', NOW, { ...read('sessionStorage', NOW), ...use });
/* as a link says it, and back; null where it says nothing that can be */
export const written = ({ ways, own, answers, high }) => [own ? 'own' : 'old', ways, answers, high].join('-');
export function lentBy(text) { const m = /^(own|old)-(\d+)-(\d+)-(\d+)$/.exec(text ?? ''), e = m && only({ own: m[1] === 'own' ? 1 : 0, ways: +m[2], answers: +m[3], high: +m[4] }); return e && Object.keys(e).length === 4 ? e : null; }
export const lendAgain = lent => write('sessionStorage', NOW, { ...lent, lent: written(lent) });
/* a page begins: what its link brings is taken up, and leaves the address, so that what the visitor changes is not undone by loading the page again */
export function takeUp() {
  const at = new URL(location.href), lent = lentBy(at.searchParams.get('made'));
  if (at.searchParams.has('batch')) write('sessionStorage', NOW, {});   // a visit that is the same for everyone begins with nothing
  const who = at.searchParams.get('for');
  if (lent) { lendAgain(lent); if (/^[a-z]+$/.test(who ?? '')) keepNeed({ who, taken: true, sent: true }); }
  if (at.searchParams.has('wrong')) { keepCase({ id: at.searchParams.get('wrong'), taken: true }); at.searchParams.delete('wrong'); history.replaceState(history.state, '', at); }
  if (at.searchParams.has('made')) { keepCase(null); for (const k of ['made', 'for']) at.searchParams.delete(k); history.replaceState(history.state, '', at); }   // whoever is sent a machine looks at that one first
}

/* n findings to go to next, from anywhere in the lab: those not met yet first, then those met longest ago; never one of `not`
   nor the last two before it, no two at one place while there is a choice. `roll` gives numbers from 0 to 1 */
export function elsewhere(met, not = [], n = 1, roll = Math.random) {
  const just = [...not, ...met.filter(a => !not.includes(a)).slice(-2)], left = FINDINGS.filter(f => !just.includes(f.address)).map(f => ({ f, k: met.includes(f.address) ? 1 + met.lastIndexOf(f.address) : roll() * 0.99 })).sort((a, b) => a.k - b.k).map(x => x.f), out = [];
  for (const f of left) if (out.length < n && !out.some(o => o.place === f.place)) out.push(f);
  for (const f of left) if (out.length < n && !out.includes(f)) out.push(f);
  return out.map(f => f.address);
}
