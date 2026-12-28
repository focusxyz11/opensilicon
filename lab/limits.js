/* What holds a machine up, asked in two more ways (engines/swap.js), both where the problem is told (kit/words.js).

   Wanted: how much better that part would have to be until something else holds the machine up. A slider of that layer or another
   machine may answer it; if nothing in the lab does, the part is said to be missing, and is never invented here.

   A world without it: one rule of the world is gone, for every machine at once, and the race is judged again by the same law. That is
   never real, and says so. What kind of limit each rule is, money, habit or a law of nature, is our judgment. */

import { MACHINES } from '../machines/index.js';
import { PULL, changes, steps, valueAt } from './sliders.js';
import { waitAt } from './numbers.js';
import { RULES, wanted, without } from '../engines/swap.js';
import { word } from '../words/index.js';

/* which rule stands behind what an engine says holds a machine up; the others are no rule of the world: a memory that is full, a voltage
   somebody chose */
const RULE = { road: 'moving', sums: 'sums', slow: 'sums', rest: 'rest', hot: 'heat' };
export const ruleOf = limit => RULE[limit] ?? null;

/* the layer where that lies. In a world without a rule something may hold a machine up that never does in the real one */
const ONLY_THERE = { adds: { road: 'package' }, flows: { road: 'blocks', talk: 'machine' } };
export const layerOf = (made, limit) => MACHINES[made].troubles[limit] ?? ONLY_THERE[MACHINES[made].id]?.[limit];

/* what a machine would do in that world, as waitAt tells it, for the race and the plates */
export const inWorld = (rule, now, change) => { const w = without(rule, now.answers, now.machine, change), limit = w.limit === 'sums' && !('sums' in MACHINES[now.machine].troubles) ? 'slow' : w.limit; return { ...now, ...w, limit, guess: true }; };

/* the machines after this one that are an answer to it, by their numbers; and the one of them to be offered: the first that this visitor has
   not stood at, else the one they left longest ago (met: kit/visit.js), so that several answers to one problem take turns. -1: none */
export const answersTo = (made, limit) => MACHINES.flatMap((m, i) => (i > made && [m.answers].flat().includes(limit) ? [i] : []));
export const offered = (made, limit, met) => { const last = i => met.findLastIndex(a => a.endsWith(`~${MACHINES[i].id}`)); return answersTo(made, limit).reduce((a, i) => (a < 0 || last(i) < last(a) ? i : a), -1); };

/* whether anything in the lab takes this problem away: a slider at that layer, or another machine */
const helped = (made, answers, limit) => answersTo(made, limit).length > 0 || Object.entries(changes(MACHINES[made].id)).some(([k, layer]) => layer === MACHINES[made].troubles[limit] && Array.from({ length: steps(k) + 1 }, (_, i) => valueAt(k, i / steps(k))).some(v => waitAt(answers, made, { [k]: v }).limit !== limit));
const known = new Map();
/* { text, missing }: the part that is wanted, or null where more of it would not say anything: none of the rules, or as good as there */
export function wantedAt(made, answers, limit, change = {}) {
  const rule = ruleOf(limit), key = JSON.stringify([made, answers, limit, change]);
  if (!rule || rule === 'heat') return null;
  if (!known.has(key)) {
    if (known.size > 400) known.clear();
    const w = wanted(answers, made, change), says = `lab.wanted.${MACHINES[made].id}.${limit}`;
    known.set(key, RULES.find(r => r.id === rule).part !== w.part || w.times < 1.15 ? null : { text: word(says, { times: w.times < 2.95 ? w.times.toFixed(1) : String(Math.round(w.times)) }), missing: !helped(made, answers, limit) });
  }
  return known.get(key);
}
