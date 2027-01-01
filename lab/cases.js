/* Something is wrong. Whoever has a machine comes with a complaint, and nobody says where it began: one can look at any layer, in any order, and
   measure what can be measured there. Most of it is as it should be. What is read, and what a repair does, is worked out by the law (engines/wrong.js);
   that it is odd is said, never where to look next. A repair that is wrong changes nothing, and that is worth knowing too.

   id: what is broken (FAULTS in engines/wrong.js); at: at each layer where something is odd, the thing of its plate that stays lit (places/stack);
   off: where the broken part can be put out of work.
   shows: where one sees what caused it. A repair may come before that was looked at; then the machine is right, one question is left, and the layers can be looked at until it is seen (`why`).
          Only then does what is behind it come up (`then`), and with it a way on: to where it is made, or, by `go`, to a thing that tells more of it, or to a layer where a hand can try the same, for the one who came.
   made: the step in the factory where such a thing comes from (fab/).
   pairs: it is not odd whenever one looks: at the layers of `at` the visitor chooses two numbers, and only some of them show it (engines/touch.js, kit/gauges.js).
   who: who comes with it, and for whom it goes on then (lab/needs.js).
   share: how many packages write a word together, where it is not all eight: the boy goes on with today's machine, which is one, so his is one too, and the numbers stay the same.
   passed: what its maker had tried before it was sold. All of it was right, and still is: a short test says little about what it left out.
   REPAIRS: what can be done at a layer, by the part it puts right.
   Their words: words/en/cases.js. To add one: a line here and its words. */

import { FAULTS, brokenBy, mended, wrongAt } from '../engines/wrong.js';
import { PAIRS, readAt, wiresOf } from '../engines/touch.js';
import { caseKept } from '../kit/visit.js';
import { needOf } from './needs.js';
import { word } from '../words/index.js';

export const CASES = [
  { id: 'late', who: 'nurse', at: { mind: 'words', blocks: 'one', gate: 'out', switch: 'pull' }, off: ['blocks', 'gate', 'switch'], shows: ['switch'], go: 'switch/stack.pull' },
  { id: 'coarse', who: 'again', share: 1, at: { mind: 'words', package: 'memory' }, off: [], shows: ['package'], go: 'mind/stack' },
  { id: 'alarm', who: 'farm', at: { mind: 'next', blocks: 'one', gate: 'out' }, off: ['blocks', 'gate'], shows: ['gate'], pairs: true, passed: [0, 1, 27, 63, 7, 48, 36, 37], made: 'wire-fill-1' }];
export const caseOf = id => CASES.find(c => c.id === id) ?? null;
const REPAIRS = { mind: 'bits', machine: 'air', package: 'joint' }, partOf = c => (c.pairs ? 'touch' : FAULTS.find(f => f.id === c.id).part);
const work = c => ({ answers: needOf(c.who).n, ...(c.share && { share: c.share }) }), kept = new Map();
const judge = (c, parts) => { const key = `${c.id} ${parts}`; if (!kept.has(key)) kept.set(key, wrongAt(c.pairs ? {} : parts.reduce(mended, brokenBy(c.id)), work(c))); return kept.get(key); };

/* what of it can be seen on the plates before anything is measured (places/plates/mind.js), once these parts were put right: how long the numbers of its mind are */
export const drawnAt = (id, parts = []) => ({ bits: judge(caseOf(id), parts).down.find(d => d.id === 'bits').now });
/* and what is worn, which stays so where it is (places/plates/gate.js, switch.js): by how many % the gates of its worst adder are late, where that is odd, and by how many mV its switches are behind. seen: the layers where that was measured: there
   the story of the thing says it too (tells). timed: it is known, and the next gate still has to go on with what comes too late: once others do its work, nothing waits for it. found: it is known which of the adders is wrong, and it still has work (places/plates/block.js) */
export function wornAt(id, seen = [], parts = []) {
  const c = caseOf(id), of = k => judge(c, []).down.find(d => d.id === k), { now, odd } = of('later'), later = `${Math.round(now)}%`;
  return { late: odd ? now : 0, timed: odd && seen.includes('gate') && !well(c, parts), found: 'blocks' in c.at && seen.includes('blocks') && !well(c, parts), worn: of('behind').now, tells: Object.fromEntries(['gate', 'switch'].filter(p => odd && seen.includes(p)).map(p => [p, word(`lab.cases.${id}.${p}.takes`, { later })])) };
}
/* the same of the machine that is looked into on this visit (kit/visit.js), for its plates: they are given `idle` as long as it is this one that is seen (kit/app.js) */
export function wornNow(set) { const c = 'idle' in set ? caseKept() : null; return c && caseOf(c.id) ? wornAt(c.id, c.seen, c.tried) : {}; }
/* where that way led to a layer: what a hand can do there for whoever came, or '' */
export const handAt = (who, address) => { const c = CASES.find(x => x.who === who && x.go === address); return c ? word(`lab.cases.${c.id}.hand`) : ''; };
/* what can be repaired at a layer: the part, or null */
export const repairAt = (id, place) => { const c = caseOf(id); return c.off.includes(place) ? partOf(c) : REPAIRS[place] ?? null; };
/* whether what caused it has been seen, at these layers */
export const isKnown = (id, seen) => caseOf(id).shows.some(p => seen.includes(p));
/* two numbers, given to it at a layer: what comes out, { odd, big, wires, says }. The Mind is odd where the call is wrong, the Block where the sum is, the Gate where a wire says what it should not */
const PAIR = 9, well = (c, parts) => parts.includes(partOf(c));   // 1 and 1: the night she was woken
export function pairAt(id, place, i = PAIR, parts = []) {
  const c = caseOf(id); if (!c.pairs || !(place in c.at)) return null;
  const [a, b] = PAIRS[i], r = readAt(a, b, well(c, parts) ? 0 : 1), odd = place === 'mind' ? r.wolf : r.wrong, how = place !== 'mind' ? (r.wolf ? 'wolf' : odd ? 'luck' : 'fine') : odd ? 'wolf' : r.calls ? 'calls' : 'quiet', say = k => word(`lab.cases.${id}.${place}.${k}`, { a, b, sum: r.sum, reads: r.reads });
  return { odd, a, b, big: place === 'gate' ? null : say(place === 'mind' ? (r.calls ? 'called' : 'still') : 'gives'), wires: place === 'gate' ? wiresOf(r.reads) : null, says: say(how) };
}
/* what is seen where one measures: { odd, says, note }. The machine is measured as it stands there, once these parts were put right: a worn part stays worn where it is, also when it has no work any more, so one can still go down and see why */
export function seenAt(id, place, parts = []) {
  const pair = pairAt(id, place, undefined, parts); if (pair) return { ...pair, note: pair.odd ? word(`lab.cases.${id}.${place}.note`) : word('lab.cases.usual') };
  const c = caseOf(id), of = Object.fromEntries(judge(c, c.off.includes(place) ? [] : parts).down.map(d => [d.id, d])), odd = Object.values(of).some(d => d.at === place && d.odd), whole = v => String(Math.round(v));
  const bare = k => word(k).replace(/\W+$/, ''), fill = { right: bare('mind.words.h'), odd: bare('lab.cases.odd'), less: `${whole(of.watts.was - of.watts.now)} W`, fills: `${whole(100 * of.bits.now / of.bits.was)}%`, supplies: whole(of.supplies.now), out: `${whole(of.out.now)} °C`, watts: `${whole(of.watts.now)} W`, warm: `${whole(of.warm.now)} °C`, later: `${whole(of.later.now)}%`, behind: `${whole(of.behind.now)} mV` };
  const was = !odd && c.shows.includes(place) && well(c, parts) ? judge(c, []).down.find(d => d.id === 'bits') : null;   // it is right again, and what it had been like is still known
  if (was) return { odd, says: word(`lab.cases.${id}.${place}.after`, { filled: `${whole(100 * was.now / was.was)}%` }), note: word('lab.cases.usual') };
  return { odd, says: word(`lab.cases.${odd ? id : 'look'}.${place}${odd ? '.says' : '.fine'}`, fill), note: odd ? word(`lab.cases.${id}.${place}.note`, fill) : word('lab.cases.usual') };
}
/* how the machine does after these parts were put right: { met, asks: [{ want, now, ok }] }, as lab/needs.js says it */
export function complaint(id, parts = []) {
  const c = caseOf(id);
  if (c.pairs) { const met = well(c, parts), k = met ? 'right' : 'wrong'; return { met, off: 0, asks: ['want', 'never'].map((w, i) => ({ want: word(`lab.cases.${id}.${w}`), now: word(`lab.cases.${id}.${i ? 'none_' : k}`), ok: met || !!i })) }; }
  const r = judge(c, parts), off = Math.round(r.whole.off.now), met = !r.says.length, a = r.whole.words, had = judge(c, []).whole.words.now, quick = had > a.was * 1.05, slower = quick && a.now < had / 1.05, rate = w => Math.round(w * work(c).answers).toLocaleString('en-US');
  return { met, off, asks: [{ want: word(`lab.cases.${id}.want`), now: met ? word('lab.cases.right') : word('lab.cases.strange', { n: off }), ok: met }, { want: word(`lab.cases.${!quick ? 'fast' : slower ? 'before' : 'quicker'}`), now: word(`lab.cases.${slower ? 'slower' : 'asEver'}`, { v: rate(a.now), had: rate(had) }), ok: true }] };
}
