/* Something is wrong. Whoever has a machine comes with a complaint, and nobody says where it began: one can look at any layer, in any order, and
   measure what can be measured there. Most of it is as it should be. What is read, and what a repair does, is worked out by the law (engines/wrong.js);
   that it is odd is said, never where to look next. A repair that is wrong changes nothing, and that is worth knowing too.

   id: what is broken (FAULTS in engines/wrong.js); at: at each layer where something is odd, the thing of its plate that stays lit (places/stack);
   off: where the broken part can be put out of work.
   REPAIRS: what can be done at a layer, by the part it puts right.
   Their words: words/en/cases.js. To add one: a line here and its words. */

import { FAULTS, brokenBy, mended, wrongAt } from '../engines/wrong.js';
import { needOf } from './needs.js';
import { word } from '../words/index.js';

export const CASES = [
  { id: 'late', who: 'nurse', at: { mind: 'words', blocks: 'one', gate: 'out', switch: 'pull' }, off: ['blocks', 'gate', 'switch'] },
  { id: 'coarse', who: 'voice', at: { mind: 'words', package: 'memory' }, off: [] }];
export const caseOf = id => CASES.find(c => c.id === id) ?? null;
const REPAIRS = { mind: 'bits', machine: 'air', package: 'joint' }, partOf = c => FAULTS.find(f => f.id === c.id).part;
const work = c => ({ answers: needOf(c.who).n }), kept = new Map();
const judge = (c, parts) => { const key = `${c.id} ${parts}`; if (!kept.has(key)) kept.set(key, wrongAt(parts.reduce(mended, brokenBy(c.id)), work(c))); return kept.get(key); };

/* what of it can be seen on the plates before anything is measured (places/plates/mind.js), once these parts were put right: how long the numbers of its mind are */
export const drawnAt = (id, parts = []) => ({ bits: judge(caseOf(id), parts).down.find(d => d.id === 'bits').now });
/* what can be repaired at a layer: the part, or null */
export const repairAt = (id, place) => { const c = caseOf(id); return c.off.includes(place) ? partOf(c) : REPAIRS[place] ?? null; };
/* what is seen where one measures: { odd, says, note }. The machine is measured as it stands there, once these parts were put right: a worn part stays worn where it is, also when it has no work any more, so one can still go down and see why */
export function seenAt(id, place, parts = []) {
  const c = caseOf(id), of = Object.fromEntries(judge(c, c.off.includes(place) ? [] : parts).down.map(d => [d.id, d])), odd = Object.values(of).some(d => d.at === place && d.odd), whole = v => String(Math.round(v));
  const fill = { less: `${whole(of.watts.was - of.watts.now)} W`, fills: `${whole(100 * of.bits.now / of.bits.was)}%`, supplies: whole(of.supplies.now), out: `${whole(of.out.now)} °C`, watts: `${whole(of.watts.now)} W`, warm: `${whole(of.warm.now)} °C`, later: `${whole(of.later.now)}%`, behind: `${whole(of.behind.now)} mV` };
  return { odd, says: word(`lab.cases.${odd ? id : 'look'}.${place}${odd ? '.says' : '.fine'}`, fill), note: odd ? word(`lab.cases.${id}.${place}.note`, fill) : word('lab.cases.usual') };
}
/* how the machine does after these parts were put right: { met, asks: [{ want, now, ok }] }, as lab/needs.js says it */
export function complaint(id, parts = []) {
  const c = caseOf(id), r = judge(c, parts), off = Math.round(r.whole.off.now), met = !r.says.length, a = r.whole.words, quick = judge(c, []).whole.words.now > a.was * 1.05;
  return { met, off, asks: [{ want: word(`lab.cases.${id}.want`), now: met ? word('lab.cases.right') : word('lab.cases.strange', { n: off }), ok: met }, { want: word(`lab.cases.${!quick ? 'fast' : a.now > a.was * 1.05 ? 'quicker' : 'before'}`), now: word('lab.cases.asEver', { v: Math.round(a.now * work(c).answers).toLocaleString('en-US') }), ok: true }] };
}
