/* The dare on the stack: twice as good, by whatever the machines are judged by just now (lab/measures.js), at the same work. Twice
   the words, half the joules, half the money. It is met by a change a hand makes at one layer (lab/sliders.js) and judged by the same
   law as the race. It is only put where it can be met; which layers do it is never told, only that there is another one, and whether
   less would do, for every bit more of a change has its price. What a change gives up stands under its slider: what that one says itself (tells), else the measure that got worse the most.

   It says what is reached, then what is asked, and the same at every layer: only where the hand that did it is, it counts as met there.
   Changes add up: whoever has met it is asked for twice as much again by every further layer, as long as the law finds a way there.
   At another machine it is that machine that has to be twice as good as it was. */

import { MACHINES } from '../machines/index.js';
import { MEASURES, judged, reads } from './measures.js';
import { PULL, changeOf, changes, placeOf, steps, valueAt } from './sliders.js';
import { waitAt } from './numbers.js';
import { word } from '../words/index.js';

export const TIMES = 2;
const measureOf = id => MEASURES.find(m => m.id === id);
/* where the mark lies: the number that has to be reached. was: the machine with nothing changed, as waitAt tells it */
export const goalOf = (id, was, times = TIMES) => { const m = measureOf(id); return judged(m, was).v * (m.less ? 1 / times : times); };
/* the same work is all of it: answers that find no room are not done */
const servesAll = w => w.written >= w.answers;
export function isMet(id, now, was, times = TIMES) {
  const m = measureOf(id), { v, said } = judged(m, now), goal = goalOf(id, was, times);
  return !m.undared && said !== null && now.limit !== 'dies' && servesAll(now) && (m.less ? v <= goal : v >= goal);
}
/* how many times as good it is, rounded down */
const timesOf = (id, now, was) => { const m = measureOf(id), a = judged(m, now).v, b = judged(m, was).v, t = m.less ? b / a : a / b; return String(t < 3 ? Math.floor(t * 10) / 10 : Math.floor(t)); };
/* the layers of a machine where one change is enough, at so much work */
const known = new Map();
export function waysTo(id, made, answers) {
  const key = `${id} ${made} ${answers}`;
  if (!known.has(key)) {
    const was = waitAt(answers, made), all = k => PULL[k].among ?? Array.from({ length: steps(k) + 1 }, (_, i) => valueAt(k, i / steps(k)));
    known.set(key, [...new Set(Object.entries(changes(MACHINES[made].id)).filter(([k]) => all(k).some(v => isMet(id, waitAt(answers, made, { [k]: v }), was))).map(([, layer]) => layer))]);
  }
  return known.get(key);
}
/* how many times as good all its layers together can make a machine, as far as a simple search finds it: one slider after another to where it does best,
   until none helps any more. The voltage and the guests are left out, for how low a chip lives at is not known here */
const best = new Map(), TIRED = ['supply', 'guests'];
export function reach(id, made, answers) {
  const key = `${id} ${made} ${answers}`;
  if (!best.has(key)) {
    const m = measureOf(id), was = waitAt(answers, made), good = c => { const now = waitAt(answers, made, c), a = judged(m, now), b = judged(m, was).v; return now.none || !servesAll(now) || a.said === null ? 0 : m.less ? b / a.v : a.v / b; };
    let change = {}, top = 1;
    for (let round = 0, more = true; more && round < 5; round++) { more = false; for (const k of Object.keys(changes(MACHINES[made].id)).filter(k => !TIRED.includes(k))) for (const v of PULL[k].among ?? Array.from({ length: 9 }, (_, i) => valueAt(k, i / 8))) { const g = good({ ...change, [k]: v }); if (g > top * 1.001) { top = g; change = { ...change, [k]: v }; more = true; } } }
    best.set(key, top);
  }
  return best.get(key);
}
/* what a full line stands for where today's machine stands beside itself, changed, and nothing else: the most that the slider in view can make of it beside all else that is set,
   or the furthest mark that may be put on the way there, so that the scale stays while a hand pulls. Where less is better not over three times today's: what goes past that is as long as can be */
const spans = new Map();
export function spanOf(id, answers, set, k) {
  const { [k]: _, ...rest } = changeOf('today', set), key = `${id} ${answers} ${k} ${JSON.stringify(rest)}`;
  if (!spans.has(key)) {
    const m = measureOf(id), was = judged(m, waitAt(answers, 0)).v, last = PULL[k].among ? steps(k) : 12, most = Math.max(was, ...Array.from({ length: last + 1 }, (_, i) => judged(m, waitAt(answers, 0, { ...rest, [k]: valueAt(k, i / last) })).v).filter(Number.isFinite));
    let mark = TIMES * was; if (Object.keys(rest).length) while (mark <= most && mark < 16 * was) mark *= 2;   // whoever has met the dare with two layers is asked for twice as much again
    spans.set(key, m.less ? Math.min(3 * was, most) : m.undared ? most : Math.max(1.02 * mark, most));
  }
  return spans.get(key);
}
/* what else got worse, by the measure that did so the most: in words, or null where nothing did */
export function pricePaid(id, now, was) {
  const worse = MEASURES.filter(m => m.id !== id).map(m => { const a = judged(m, now), b = judged(m, was); return { m, a, b, by: m.less ? a.v / b.v : b.v / a.v }; }).filter(x => x.by > 1.05 && !reads(x.a, x.b)).sort((x, y) => y.by - x.by)[0];
  return worse ? word(`lab.dare.price.${worse.m.id}`, { now: worse.a.said, was: worse.b.said }) : null;
}
/* whether a slider was moved further than it takes: where the same is met nearer to how things are today */
const BY = 0.04;
function tooFar(id, made, answers, k, v) {
  const { start, among } = PULL[k], at = placeOf(k, v), from = placeOf(k, start), less = at + Math.sign(from - at) * (among ? 1 / steps(k) : BY), nearer = valueAt(k, Math.max(0, Math.min(1, less)), 0);
  return nearer !== start && (from - at) * (from - less) > 0 && isMet(id, waitAt(answers, made, { [k]: nearer }), waitAt(answers, made));
}
/* what stands over the race: { text, goal, met, won: whether this change has met it, price }, or null where it cannot be met. moved: what a hand has changed, { road: 10 },
   and by: the layer that is, or the layers; tells: whether it has to say how many answers that work is, for no slider there does; won: the layers by which this visitor has met it already, as `measure.machine.layer`;
   here: whether what was changed is what the slider in view does: one that nobody has touched has not met anything, whatever the machine has reached, and is asked what it can add; before: the machine as it was before the last move, or null:
   where that made it worse this is said first, and the mark shows where it had been */
export const wonAs = (id, made, layers) => `${id}.${MACHINES[made].id}.${[layers].flat().sort().join('+')}`;
const HARM = 0.985;
export function dareAt({ id, made, now, was, moved, by: layers, won, tells, here = true, before = null }) {
  const by = [layers ?? []].flat(), n = was.answers, ways = waysTo(id, made, n);
  if (!ways.length) return null;
  const met = by.length > 0 && isMet(id, now, was), left = ways.some(l => !(by.length === 1 && by[0] === l) && !won.includes(wonAs(id, made, l))), begun = ways.some(l => won.includes(wonAs(id, made, l))), changes_ = Object.entries(moved);
  if (before && !before.none) {
    const m = measureOf(id), a = judged(m, now), b = judged(m, before);
    if (a.said === null && b.said !== null) return { goal: b.v, met: false, won: met, price: null, text: word('lab.dare.worse', { was: b.said }) };   // nothing at all is worse than anything
    if (a.said !== null && b.said !== null && (m.less ? b.v / a.v : a.v / b.v) < HARM) return { goal: b.v, met: false, won: met, price: null, text: reads(a, b) ? word('lab.dare.little') : word('lab.dare.worse', { was: b.said }) };
  }
  if (!met && here && by.length && !servesAll(now)) { const m = measureOf(id), v = judged(m, now).v, goal = goalOf(id, was); if (m.less ? v <= goal : v >= goal) return { goal, met: false, won: false, price: null, text: word('lab.dare.short', { now: now.written, n }) }; }
  const has = word(`lab.dare.has.${id}`);
  if (met && (!here || by.length > 1)) {
    let times = TIMES; while (isMet(id, now, was, times * 2)) times *= 2;
    const next = times * 2 <= Math.min(16, reach(id, made, n)) ? times * 2 : 0, much = t => word(`lab.dare.times.${measureOf(id).less ? 'part' : 'of'}.${t}`);
    return { goal: goalOf(id, was, next || times), met: here && !next, won: true, price: here ? pricePaid(id, now, was) : null, text: next ? word('lab.dare.next', { has: times === TIMES ? has : word(`lab.dare.on.${id}`, { n: much(times) }), n: much(next) }) : word(`lab.dare.far.${id}`, { n: timesOf(id, now, was) }) };
  }
  const say = !met ? (begun && left && !by.length ? 'elsewhere' : `${tells && n > 1 ? 'asked' : 'ask'}.${id}`) : changes_.length === 1 && tooFar(id, made, n, ...changes_[0]) ? 'less' : left ? 'more' : 'done';
  return { goal: goalOf(id, was), met, won: met, price: met ? pricePaid(id, now, was) : null, text: word(`lab.dare.${say}`, { n, has }) };
}
