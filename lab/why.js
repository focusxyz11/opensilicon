/* What a move did, and why: the lab's answer to a hand. A word takes its time in parts (engines/swap.js): it waits for its numbers, it is
   added up, a chip does all its other work, packages meet. A change shortens one part and may lengthen another; what it is good for depends
   on what else was changed. All of it is asked of the law as it stands, the words are only filled in (lab.why in words/en/lab.js).

   A move: { made: the machine, by its number, k: the slider, before and now: { answers, change } as waitAt takes them }. It lasts for as long as
   the same slider is pulled at the same place, so before is how things were when the hand came. */

import { MACHINES } from '../machines/index.js';
import { PULL } from './sliders.js';
import { SAME, apart, judgedBeside, MEASURES } from './measures.js';
import { waitAt } from './numbers.js';
import { layerOf } from './limits.js';
import { partsOf } from '../engines/swap.js';
import { word } from '../words/index.js';

const PARTS = ['road', 'sums', 'rest', 'hot', 'talk'];
/* a machine that adds in its memory does nothing else for so long: there it is the slow adding (lab/limits.js says the same of it) */
const nameOf = (made, id) => (id === 'sums' && 'slow' in MACHINES[made].troubles ? 'slow' : id === 'hot' && !('hot' in MACHINES[made].troubles) ? 'slows' : id);
const speed = (made, s) => waitAt(s.answers, made, s.change).words;
const without = (change, k) => Object.fromEntries(Object.entries(change).filter(([x]) => x !== k));

/* how much sooner a word comes by this change, 1 for not at all: by itself, and beside all else that was changed; and the other change that makes the difference */
export function together({ made, k, now }) {
  if (!(k in now.change)) return null;
  const { answers, change } = now, rest = without(change, k), one = { [k]: change[k] }, gain = (a, b) => speed(made, { answers, change: a }) / speed(made, { answers, change: b });
  const others = Object.keys(rest); if (!others.length) return null;
  const alone = gain(one, {}), here = gain(change, rest), far = Math.abs(Math.log(alone / here));
  if (far < Math.log(1.25)) return null;
  const by = others.map(o => ({ o, off: Math.abs(Math.log(alone / gain(without(change, o), without(rest, o)))) })).sort((a, b) => a.off - b.off)[0].o;   // without that one it would do what it does alone
  return { alone, here, by };
}

/* { ms, was: ms before, parts: [{ id, ms, was, layer, longest: the one that holds it up }], says: a sentence, or two; all, strip: that time and the one before, to be read and to be heard } or null where nothing is written */
export function whyAt(move) {
  const { made, k, before, now } = move, a = partsOf(before.answers, made, before.change), b = partsOf(now.answers, made, now.change), w = waitAt(now.answers, made, now.change), w0 = waitAt(before.answers, made, before.change);
  if (w.none || w0.none || w.limit === 'lost') return null;
  const sure = w.guess ? '≈ ' : '', num = x => `${x > 0 && x < 0.095 ? Number(x.toPrecision(1)) : x < 9.95 ? x.toFixed(1) : Math.round(x).toLocaleString('en-US')}`, n = x => sure + num(x), pair = (now, was) => { const [a, b] = apart(now, was, num); return { now: sure + a, was: b }; }, sum = p => PARTS.reduce((s, id) => s + p[id], 0), ms = sum(b.part), was = sum(a.part);
  const longest = PARTS.reduce((x, id) => (b.part[id] > b.part[x] ? id : x)), of = id => word(`lab.why.parts.${nameOf(made, id)}`), at = id => of(id).charAt(0).toUpperCase() + of(id).slice(1);
  const red = w.limit === 'slows' && b.part.hot > 0.002 * ms ? 'hot' : longest;   // what stands in red is the problem that is named, not what only takes longer
  const parts = k === 'months' ? null : PARTS.filter(id => b.part[id] > 0.002 * ms || a.part[id] > 0.002 * was).map(id => ({ id, name: of(id), ms: b.part[id], was: a.part[id], layer: layerOf(made, nameOf(made, id)) ?? null, longest: id === red }));
  const by = PARTS.map(id => ({ id, d: b.part[id] - a.part[id] })), less = by.reduce((x, y) => (y.d < x.d ? y : x)), more = by.reduce((x, y) => (y.d > x.d ? y : x)), rel = ms / was - 1, both = (x, y) => -y.d > 0.05 && x.d > 0.05 && -y.d > 0.12 * x.d && x.d > 0.12 * -y.d;
  const T = (id, fill = {}) => word(`lab.why.${id}`, fill), says = [];
  if (k === 'answers') {
    const many = now.answers / before.answers, one = pair(ms, was), alike = Math.abs(rel) < SAME || num(ms) === num(was), fill = { n: now.answers, ms: alike ? n(ms) : one.now, was: one.was, now: w.written };
    says.push(T(w.written < now.answers ? 'only' : alike && now.answers === 1 ? 'alone' : alike && (made || now.answers < before.answers) ? 'alike' : now.answers < before.answers ? 'fewer' : rel < 1 || rel < 0.2 * (many - 1) ? (made ? 'still' : 'shared') : 'each', fill));
  } else if (k === 'months') { const [cost, had] = judgedBeside(MEASURES.find(m => m.id === 'cost'), [w, w0]); says.push(T(now.change.months > (before.change.months ?? 0) ? 'later' : 'sooner', { many: word(`lab.numbers.${w.newer === 1 ? 'newerOne' : 'newer'}`, { n: w.newer }), now: cost.said, was: had.said })); }   // time makes nothing quicker or slower
  else if (w.written !== w0.written) says.push(T('room', { now: w.written, was: w0.written, n: now.answers }));
  else if (Math.abs(rel) < SAME) {
    const e = w.energy / w0.energy;
    says.push(Math.abs(e - 1) < 0.03 ? T('same', { part: of(longest) }) : T(e < 1 ? 'cheaper' : 'dearer', pair(w.energy, w0.energy)));
  } else if (both(more, less)) { const { now: by, was: back } = pair(-less.d, more.d); says.push(T(rel < 0 ? 'worth' : 'worse', { less: at(less.id), by, more: of(more.id), back })); }
  else { const it = rel < 0 ? less.id : more.id; says.push(T(b.part[it] < 0.002 * was ? 'gone' : 'part', { part: at(it), ...pair(b.part[it], a.part[it]) })); }
  if (k !== 'answers' && rel > SAME) says[0] = T('slower', { why: says[0] });   // a change that harms is called that first of all
  const saves = w.energy / w0.energy;
  if (k !== 'answers' && rel > SAME && saves < 0.97) says.push(T('saves', pair(w.energy, w0.energy)));
  const t = together(move), x = v => (v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
  if (t && (t.alone > 1 + SAME || t.here > 1 + SAME)) says.splice(1, 1, T(t.here < 1 + 3 * SAME && t.alone > 1 + SAME ? (t.here < 1 - SAME ? 'onlyAlone' : 'hardly') : t.alone < 1 + SAME && t.here > 1 + SAME ? 'onlyWith' : t.here > t.alone ? 'moreWith' : 'lessWith', { alone: x(t.alone), here: x(t.here), by: word(`lab.why.beside.${t.by}`) }));
  const all = Math.abs(rel) < SAME ? { all: T('allSame', { now: n(ms) }), strip: T('stripSame', { ms: n(ms) }) } : { all: T('all', pair(ms, was)), strip: T('strip', { ms: pair(ms, was).now, was: pair(ms, was).was }) };
  return { ms, was, parts, says, ...all, guess: !!w.guess };
}
