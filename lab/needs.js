/* Somebody needs a machine. On a visit there is one person, another the next time, and what they need is two things at once that pull against
   each other, for so many answers. The law judges it, as everything else (lab/numbers.js, lab/measures.js), at any machine and with whatever a
   hand has changed; it is never told how, and there is always more than one way (tests/needs.test.js). Nobody has to: it is an invitation,
   and may be left. Their words: words/en/needs.js; what stands for them at the Mind: places/plates/caller.js.

   An ask is a kind and how much: at the most, for all of these. What is shown is what is judged, so nothing fails by what nobody can see.
   THINKS: so many words are written before one is said. That is a guess of ours, and said so on the page.
   unknown: what nobody can say of such a machine yet, by its kind; that never counts as enough.
   DEAR: from so many dollars for a million words on, whoever did not ask what it costs is told.
   AGAIN: somebody whose machine was put right (who, lab/cases.js) and who then wants another thing than whoever comes for the first time. as: who they are; they come only with their machine, never by themselves.
   To add a person: a line here, their words, and a few boxes. */

import { MACHINES } from '../machines/index.js';
import { MEASURES, judged } from './measures.js';
import { ROOM } from '../engines/warm.js';
import { PULL, changes, valueAt } from './sliders.js';
import { waitAt } from './numbers.js';
import { word } from '../words/index.js';

export const THINKS = 500, DEAR = 10;
const cost = () => MEASURES.find(m => m.id === 'cost'), round = (v, n) => Number(v.toFixed(n));
export const KINDS = {
  answer: { of: w => round(THINKS / w.words, 1), show: v => word('lab.needs.now.answer', { v: v < 9.95 ? v.toFixed(1) : String(Math.round(v)) }) },
  changed: { of: w => round(w.off ?? 0, 1), show: v => word(v ? 'lab.needs.now.changed' : 'lab.needs.now.same', { v: v.toFixed(1) }) },
  warm: { of: w => Math.round(w.warmest), show: v => word('lab.needs.now.warm', { v }) },
  power: { of: w => Number((w.all * w.energy).toPrecision(2)), show: v => word('lab.needs.now.power', { v: v.toLocaleString('en-US') }) },
  cost: { of: w => Number(judged(cost(), w).v.toPrecision(2)), show: v => word('lab.needs.now.cost', { v: v < 1 ? String(Number((v * 100).toPrecision(2))) : v < DEAR ? v.toFixed(2) : v.toLocaleString('en-US'), unit: word(`lab.needs.now.${v < 1 ? 'cents' : 'dollars'}`) }) }
};
export const NEEDS = [
  { id: 'nurse', n: 14, asks: [['answer', 3.5], ['changed', 1]] },
  { id: 'voice', n: 1, asks: [['answer', 3], ['cost', 2]] },
  { id: 'library', n: 14, asks: [['warm', 40], ['answer', 8]] },
  { id: 'rescue', n: 95, asks: [['answer', 6], ['changed', 4]] },
  { id: 'school', n: 64, asks: [['cost', 0.07], ['power', 400]] },
  { id: 'farm', n: 1, asks: [['power', 200], ['answer', 12]] }
];
export const AGAIN = [{ id: 'again', as: 'voice', n: 1, asks: [['answer', 3.5], ['changed', 1]] }];
export const needOf = id => [...NEEDS, ...AGAIN].find(x => x.id === id) ?? null, whoIs = id => needOf(id)?.as ?? id;

/* who comes on this visit: whoever has not been helped yet, or longest ago; batch turns the order, so that not everybody meets the same one first.
   has: whether the machine as it is serves them already; then somebody else comes, as long as there is one */
export function whoComes(helped, batch = 1, has = () => false) {
  const from = batch % NEEDS.length, order = [...NEEDS.slice(from), ...NEEDS.slice(0, from)], open = order.filter(x => !has(x) && !AGAIN.some(a => a.as === x.id && has(a))), was = helped.map(whoIs);
  return (open.length ? open : order).reduce((a, x) => (was.lastIndexOf(x.id) < was.lastIndexOf(a.id) ? x : a)).id;
}
/* where to look, for whoever has a machine that is quick enough and still too warm, or takes too much: what of its work makes most of that, by the joules of a word (engines/wait.js); and the layers
   where a hand can take a good part of it away, up to three, from the top. The law is asked for them, slider by slider, at the machine as it is. Which way to pull is not said, nor what it costs.
   { is, layers, made }, or null */
const PART = 0.1, known = new Map();
function layersFor(kind, made, answers) {
  const key = `${kind} ${made} ${answers}`; if (known.has(key)) return known.get(key);
  const least = kind === 'warm' ? ROOM : 0, of = w => KINDS[kind].of(w) - least, now = of(waitAt(answers, made)), best = {};
  for (const [k, layer] of Object.entries(changes(MACHINES[made].id))) for (const v of PULL[k].among ?? Array.from({ length: 9 }, (_, i) => valueAt(k, i / 8))) { const w = waitAt(answers, made, { [k]: v }); if (!w.none && w.limit !== 'dies' && w.written >= answers) best[layer] = Math.min(best[layer] ?? Infinity, of(w)); }
  const layers = Object.keys(best).filter(l => best[l] < now * (1 - PART)).sort((a, b) => best[a] - best[b]).slice(0, 3), all = Object.keys(MACHINES[made].layers);
  known.set(key, layers.sort((a, b) => all.indexOf(a) - all.indexOf(b))); return known.get(key);
}
export function lookAt(kind, w) {
  if (w.machine === undefined || w.none) return null;   // one made of a brain's parts has a place of its own (brain/)
  if (kind === 'changed') return { is: word('lab.needs.look.changed'), layers: ['mind'], made: w.machine };
  if (!['warm', 'power'].includes(kind)) return null;
  const work = w.energy - w.being, adds = w.summing > work - w.summing, top = w.summing === undefined ? work : Math.max(w.summing, work - w.summing), pile = kind === 'warm' && w.hottest !== undefined;   // what a pile bears is only what is done in it
  const on = !pile && w.being > top; if (!on && w.summing === undefined) return null;
  return { is: word(`lab.needs.look.${kind}`, { part: on ? word('lab.needs.look.on') : word(`lab.why.parts.${adds ? 'sums' : 'road'}`) }), layers: layersFor(kind, w.machine, w.answers), made: w.machine };
}
/* what they ask for, in one line */
export const wantsOf = id => needOf(id).asks.map(([kind]) => word(`lab.needs.who.${id}.${kind}`)).join(word('lab.needs.and'));
/* how a machine does for them: w, as waitAt tells it. { met, quick, asks: [{ want, now, ok }], but }; quick: nothing they still lack comes from more words a second, so what holds those up is no matter of theirs; but: what it gave up for that and nobody asked about, or '', the worst of it; look: where quick and not met, where that comes from; that all of them are served is asked for only where they are not */
export function serves(id, w) {
  const { n, asks } = needOf(id), dead = w.none || w.limit === 'dies' || w.limit === 'lost', all = dead ? 0 : Math.min(w.answers, w.written ?? w.answers);
  const said = asks.map(([kind, most]) => { const k = KINDS[kind], v = dead ? null : k.of(w); if (!dead && w.unknown?.includes(kind)) return { want: word(`lab.needs.who.${id}.${kind}`), now: word('lab.needs.now.unknown'), ok: false }; return { want: word(`lab.needs.who.${id}.${kind}`), now: dead ? word(`lab.needs.now.${w.limit === 'dies' && !w.none ? 'dies' : 'none'}`) : `${w.guess || w.machine || kind === 'warm' ? (kind === 'changed' && !v ? '' : '≈ ') : ''}${k.show(v)}`, ok: !dead && v <= most }; });
  if (dead) said.splice(0, said.length, { want: wantsOf(id), now: said[0].now, ok: false });   // said once, and not beside each of them
  if (all < n && !dead) said.unshift({ want: word('lab.needs.all', { n }), now: word('lab.needs.now.all', { v: all }), ok: false });
  const other = Math.round(w.off ?? 0), met = said.every(a => a.ok), asked = k => asks.some(([a]) => a === k), costs = met && !asked('cost') ? KINDS.cost.of(w) : 0;
  const quick = !dead && all >= n && asks.every(([kind], i) => !['answer', 'cost'].includes(kind) || said[i].ok), lacks = quick && asks.find((_, i) => !said[i].ok);
  return { met, quick, asks: said, ...(lacks && { look: lookAt(lacks[0], w) }), but: met && w.wrong >= 0.5 ? word('lab.needs.quiet', { n: Math.round(w.wrong) }) : met && w.newer ? word('lab.needs.stays') : costs >= DEAR ? word('lab.needs.dear', { costs: KINDS.cost.show(costs) }) : met && other >= 1 && !asked('changed') ? word('lab.needs.but', { n: other }) : '' };
}
