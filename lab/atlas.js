/* The atlas: the one register of the lab. Everything it shows has an address, `place/level`, listed here and nowhere else
   (the things in each picture: lab/things.js), and everything else reads it.

   A place is one of the layers of the stack, each made of the one below it (LAYERS), the whole of it, or a stop between two:
   id; layer, which of the eight, from the top (the whole and the wires have none); zoom, where it stands on the way down
   at Real, and until, where the next one takes over; levels, `stack` and those of kit/levels.js that are built, each with
   from, where its numbers come from (named in words/en/lab.js), leads, the addresses its smaller questions lead to, in the
   order its words ask them, pull, what the one control changes there if it is not the voltage, and cold, where no heat is drawn.
   At Real a place may also be followed through: `follow` lists what (FOLLOWS), and the levels with words of their own
   there, `place/level+heat`; at the others it says what it says at Real.
   asks: the big questions met there, one at a time, another each time; one that fits what the visitor is doing comes first
   (`when`).

   Every machine (MACHINES) but today's answers one of its problems, carried through the same eight layers:
   `place/stack~machine`. */

import { LEVEL_IDS } from '../kit/levels.js';

export const FOLLOWS = ['heat'];
export const STACK = 'stack', HOME = 'whole/stack';

export const PLACES = [
  { id: 'whole', levels: { stack: { from: ['gpu', 'busy', 'takes', 'word'], leads: ['package/stack', 'mind/stack', 'atom/stack'] } } },
  { id: 'mind', layer: 0, zoom: -0.3, until: -0.22, asks: ['trust', 'copy', 'humans', 'emergence'], levels: { stack: { from: ['busy'], leads: ['mind/larger', 'package/stack', 'machine/stack'] }, larger: { from: ['tiny', 'gemma'], leads: ['mind/stack', 'package/stack', 'machine/real'], pull: 'daring' } } },
  { id: 'machine', layer: 1, zoom: -0.14, until: -0.05, asks: ['efficiency', 'whole', 'body', 'compute'], levels: { stack: { from: ['server'], leads: ['machine/real', 'package/stack', 'chip/real+heat'] }, real: { from: ['server', 'air'], leads: ['package/real', 'machine/real+heat'], pull: 'answers' } }, follow: { heat: { real: { from: ['air', 'takes'], leads: ['chip/real+heat', 'machine/real', 'mind/larger'] } } } },
  { id: 'package', layer: 2, zoom: 0, until: 0.07, asks: ['geometry', 'moore', 'efficiency', 'time'], levels: { stack: { from: ['gpu', 'busy', 'growth'], leads: ['package/stack~adds', 'chip/stack', 'mind/stack'] }, real: { from: ['gpu', 'stacks', 'under', 'edge'], leads: ['package/cutaway', 'chip/real', 'package/stack'] }, cutaway: { from: ['stacks', 'apart', 'under', 'edge', 'bumps'], leads: ['package/stack~adds', 'chip/real'] } },
    follow: { heat: { real: { from: ['energy'], leads: ['chip/real+heat', 'package/stack'] } } } },
  { id: 'chip', layer: 3, zoom: 0.12, until: 0.2, asks: ['whole', 'perfect', 'trust', 'geometry'], levels: { stack: { from: ['gpu', 'plan', 'busy'], leads: ['blocks/stack', 'chip/real'] }, real: { from: ['gpu', 'plan', 'sky'], leads: ['package/stack', 'blocks/real', 'chip/real+heat'] }, cutaway: { from: ['gpu', 'intel', 'ibm', 'under'], leads: ['wiring/real', 'switch/cutaway', 'package/cutaway'] }, larger: { from: ['way', 'asked', 'plan'], leads: ['blocks/larger', 'package/stack', 'wiring/real+heat'] } }, follow: { heat: { real: { from: ['energy', 'sky'], leads: ['blocks/real+heat', 'switch/real+heat'] }, larger: { from: ['way'], leads: ['wiring/real+heat', 'blocks/real+heat'] } } } },
  { id: 'blocks', layer: 4, zoom: 0.25, until: 0.34, asks: ['fluid', 'efficiency', 'geometry', 'time'], levels: { stack: { from: ['energy'], leads: ['blocks/larger', 'blocks/real+heat'] }, real: { from: ['plan', 'energy'], leads: ['blocks/larger', 'wiring/real'] }, larger: { from: ['word', 'volts'], leads: ['gate/larger', 'blocks/idea'] }, idea: { from: [], leads: ['package/stack'], cold: true } },
    follow: { heat: { real: { from: ['energy'], leads: ['wiring/real+heat', 'package/stack'] }, larger: { from: ['word'], leads: ['gate/real+heat', 'blocks/real+heat'] } } } },
  { id: 'topwires', zoom: 0.41, until: 0.5, asks: ['geometry', 'moore', 'humans'], levels: { real: { from: ['intel'], leads: ['lowwires/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['wiring/real+heat'] } } } },
  { id: 'wiring', zoom: 0.58, until: 0.66, asks: ['geometry', 'emergence', 'trust', 'build'], levels: { real: { from: ['intel'], leads: ['blocks/real', 'lowwires/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['chip/real+heat', 'gate/real+heat'] } } } },
  { id: 'lowwires', zoom: 0.74, until: 0.848, asks: ['emergence', 'perfect', 'compute', 'body'], levels: { real: { from: ['intel'], leads: ['gate/real'] } }, follow: { heat: { real: { from: ['wire'], leads: ['gate/real+heat'] } } } },
  {
    id: 'gate', layer: 5, zoom: 0.86, until: 0.93, asks: ['digital', 'physics', 'emergence', 'copy'], levels: {
      stack: { from: ['word'], leads: ['switch/stack', 'gate/larger'] },
      real: { from: ['ibm'], leads: ['gate/larger'] },
      cutaway: { from: ['ibm'], leads: ['gate/larger'] },
      larger: { from: ['sky'], leads: ['gate/idea'] },
      idea: { from: ['sky'], leads: ['switch/larger', 'switch/idea'] }
    },
    follow: { heat: { real: { from: [], leads: ['gate/idea', 'switch/real+heat'] } } }
  },
  {
    id: 'switch', layer: 6, zoom: 1, until: 1.17, asks: ['physics', 'digital', 'nature', 'moore'], levels: {
      stack: { from: ['ibm', 'volts', 'busy', 'sky'], leads: ['atom/stack', 'switch/larger'] },
      real: { from: ['sky', 'ibm'], leads: ['switch/cutaway'] },
      cutaway: { from: ['sky', 'ibm'], leads: ['switch/larger'] },
      larger: { from: ['sky'], leads: ['chip/real', 'switch/idea'] },
      idea: { from: ['sky'], leads: ['chip/real', 'blocks/real+heat'] }
    },
    follow: { heat: { real: { from: ['sky'], leads: ['switch/idea+heat', 'chip/real+heat'] }, idea: { from: [], leads: ['switch/idea', 'chip/real+heat'] } } }
  },
  { id: 'atom', layer: 7, zoom: 1.3, until: 1.3, asks: ['nature', 'physics', 'digital', 'build'], levels: { stack: { from: ['crystal'], leads: ['switch/stack', 'atom/real', 'mind/stack'] }, real: { from: ['crystal', 'ibm'], leads: ['chip/real', 'switch/cutaway'] } },
    follow: { heat: { real: { from: [], leads: ['switch/idea+heat', 'chip/real+heat'] } } } }
];
/* the layers, from the top; the places that can be gone into; and those on the way down at Real, in its order. The Mind has
   no size and so no Real: the way into it is its plate */
export const LAYERS = PLACES.filter(p => p.layer !== undefined), INSIDE = PLACES.filter(p => p.zoom !== undefined), DIVE = INSIDE.filter(p => p.levels.real);

/* The machines. answers: the trouble of today's machine it is an answer to; troubles: what can hold a machine up, as its
   engine says it (engines/wait.js), and the layer where that lies; changes: the layers it exchanges, drawn in
   places/stack/<id>.js, all others being today's; says: the whole of it and every layer, with from and
   leads as above; inside: what is built inside it. */
/* what a hand can change in today's machine */
export const SLIDERS = { package: 'road', switch: 'supply' };
export const MACHINES = [
  { id: 'today', troubles: { road: 'package', full: 'package', sums: 'chip', rest: 'chip', dim: 'switch', dies: 'switch' }, changes: [] },
  {
    id: 'adds', answers: 'road', troubles: { rest: 'package', slow: 'switch' }, changes: ['package', 'chip', 'blocks', 'switch'], inside: { blocks: { larger: { from: ['aim', 'row'], leads: ['switch/stack~adds', 'blocks/larger'] } } }, says: {
      whole: { from: ['aim', 'samsung', 'busy', 'takes'], leads: ['package/stack~adds', 'switch/stack~adds', 'whole/stack'] },
      mind: { from: ['busy'], leads: ['package/stack~adds', 'mind/stack'] },
      machine: { from: ['aim'], leads: ['package/stack~adds', 'machine/stack'] },
      package: { from: ['aim', 'samsung'], leads: ['chip/stack~adds', 'package/stack'] },
      chip: { from: ['aim'], leads: ['blocks/stack~adds', 'chip/stack'] },
      blocks: { from: ['aim', 'energy'], leads: ['switch/stack~adds', 'blocks/stack'] },
      gate: { from: ['recipe'], leads: ['switch/stack~adds', 'gate/larger'] },
      switch: { from: ['recipe'], leads: ['atom/stack~adds', 'switch/stack', 'whole/stack~adds'] },
      atom: { from: ['recipe'], leads: ['switch/stack~adds', 'mind/stack~adds'] }
    }
  }
];

/* The big questions. Each opens on a picture of its own, moved by hand (questions/<id>.js). when: what a visitor may be
   doing that brings it up, following the heat or having broken chips; meets: the questions it runs into. */
export const QUESTIONS = [
  { id: 'perfect', when: 'broken', meets: ['whole', 'trust', 'moore'] },
  { id: 'digital', meets: ['physics', 'fluid', 'time'] },
  { id: 'whole', when: 'broken', meets: ['perfect', 'trust', 'emergence'] },
  { id: 'physics', meets: ['digital', 'nature', 'moore'] },
  { id: 'geometry', when: 'heat', meets: ['efficiency', 'fluid', 'perfect'] },
  { id: 'fluid', meets: ['geometry', 'efficiency', 'digital'] },
  { id: 'efficiency', when: 'heat', meets: ['geometry', 'moore'] },
  { id: 'trust', meets: ['whole', 'nature', 'build'] },
  { id: 'nature', meets: ['physics', 'emergence'] },
  { id: 'emergence', meets: ['whole', 'nature', 'build'] },
  { id: 'moore', meets: ['efficiency', 'physics', 'compute'] },
  { id: 'compute', meets: ['moore', 'efficiency', 'build'] },
  { id: 'time', meets: ['fluid', 'digital', 'perfect'] },
  { id: 'build', meets: ['trust', 'emergence', 'compute'] },
  { id: 'copy', meets: ['physics', 'efficiency', 'fluid'] },
  { id: 'body', meets: ['nature', 'fluid', 'emergence'] },
  { id: 'humans', meets: ['compute', 'trust', 'build'] }
];
export const asksOf = place => PLACES.find(p => p.id === place).asks ?? [];
export const placesOf = q => PLACES.filter(p => p.asks?.includes(q)).map(p => p.id);

/* where an address is, on every dial (kit/app.js): up, 1 on the stack and 0 inside a place; open, 0
   the whole pile and 1 one plate; deep, which layer; zoom and level, where inside; made, which machine. Wires count with the layer over them */
function where(p, l, m = 0) {
  const over = INSIDE.findLast(d => d.layer !== undefined && d.zoom <= (p.zoom ?? -1));
  return { up: l === STACK ? 1 : 0, open: p.id === 'whole' ? 0 : 1, deep: p.layer ?? over?.layer ?? 0, zoom: p.zoom ?? null, level: Math.max(0, LEVEL_IDS.indexOf(l)), made: m };
}
/* every address: { address, place, level, follow, machine, at, from, leads } */
const said = (p, l, follow, own, m = 0) => ({ address: `${p.id}/${l}${follow ? `+${follow}` : ''}${m ? `~${MACHINES[m].id}` : ''}`, place: p.id, level: l, follow, machine: MACHINES[m].id, at: where(p, l, m), ...own });
const ALL_LEVELS = [STACK, ...LEVEL_IDS];
export const ADDRESSES = PLACES.flatMap(p => ALL_LEVELS.filter(l => p.levels[l]).map(l => said(p, l, null, p.levels[l])));
/* and those with words of their own while something is followed */
export const FOLLOWED = DIVE.flatMap(p => FOLLOWS.flatMap(f => LEVEL_IDS.filter(l => p.follow?.[f]?.[l]).map(l => said(p, l, f, p.follow[f][l]))));
/* and those of every other machine: the whole of it, then its layers */
export const MADE = MACHINES.flatMap((x, m) => (m ? PLACES.filter(p => x.says[p.id]).flatMap(p => Object.entries({ [STACK]: x.says[p.id], ...x.inside?.[p.id] }).map(([l, own]) => said(p, l, null, own, m))) : []));
export const FINDINGS = [...ADDRESSES, ...FOLLOWED, ...MADE];
const byAddress = new Map(FINDINGS.map(a => [a.address, a]));
export const has = address => byAddress.has(address);
export function find(address) { const a = byAddress.get(address); if (!a) throw new RangeError(`nothing stands at "${address}" (lab/atlas.js)`); return a; }

/* what stands at a zoom and a level inside, and what it says while `follow` is followed */
export const placeAt = zoom => INSIDE.find(p => zoom < p.until) ?? DIVE.at(-1);
export function standing(zoom, level = 0, follow = null, made = 0) {
  const p = placeAt(zoom), at = LEVEL_IDS[Math.round(level)], l = at in p.levels ? at : LEVEL_IDS.find(l => l in p.levels), own = of(`${p.id}/${at}`, made);
  if (made && has(own)) return find(own);
  return follow && p.follow?.[follow] ? find(`${p.id}/${p.follow[follow][l] ? l : 'real'}+${follow}`) : find(`${p.id}/${l}`);
}
/* and what stands on the stack of a machine */
export const onStack = (open, deep, made = 0) => find(of(open < 0.5 ? HOME : `${LAYERS[Math.max(0, Math.min(LAYERS.length - 1, Math.round(deep)))].id}/${STACK}`, made));
/* an address in a machine, by its number */
export const of = (address, made) => (made ? `${address}~${MACHINES[made].id}` : address);
/* the same way of looking, at another layer, if that is built; else its plate */
export const alike = (layer, level) => find(has(`${LAYERS[layer].id}/${level}`) ? `${LAYERS[layer].id}/${level}` : `${LAYERS[layer].id}/${STACK}`);

/* the question to meet at a place now: one that what is happening brings up, else the one heard longest ago */
export function askAt(place, doing, heard) {
  const all = asksOf(place), near = all.filter(q => QUESTIONS.find(x => x.id === q).when === doing), pool = near.length ? near : all;
  return pool.length ? pool.reduce((a, q) => (heard.lastIndexOf(q) < heard.lastIndexOf(a) ? q : a)) : null;
}
