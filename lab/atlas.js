/* The atlas: the one register of the lab. Everything it shows has an address, `place/level`, and is listed here and
   nowhere else. The page, the spine, the level dial, search, the tests and MAP.md all read it.

   The computer is a stack of layers, each made of the one below it, from Mind down to Atom (LAYERS). A place is one of
   them, or the whole stack, or a stop on the way between two of them.

   A place: id; layer, which of the eight it is, from the top (the whole stack and the wires have none); zoom, where it
   stands on the way down at Real, and until, where the next one takes over; levels, the ones that are built, each with
   from, where its numbers come from (named in words/en/lab.js), and leads, the addresses its smaller questions lead to,
   in the order its words ask them. `stack` is how a layer looks on the stack; the other four are kit/levels.js.
   At Real a place may also be followed through: `follow` lists what (FOLLOWS), and the levels where it has its own words
   there; at the others it says what it says at Real. That is `place/level+heat`.
   asks: the big questions that can be met at a place, one at a time, in words, another the next time; one that is
   touched by what the visitor is doing comes first (`when`, below). No question owns a place, and there is no route.
   What a place says is in words/en/<id>.js; how it is drawn, in places/.

   And there is more than one machine (MACHINES). Today's computer is the first. Every other is an answer to one of its
   problems, carried through the same eight layers: `place/stack~machine`. */

import { LEVEL_IDS } from '../kit/levels.js';

/* what a visitor can take along through every place at Real */
export const FOLLOWS = ['heat'];
export const STACK = 'stack', HOME = 'whole/stack';

export const PLACES = [
  { id: 'whole', levels: { stack: { from: ['gpu', 'busy', 'takes', 'word'], leads: ['package/stack', 'mind/stack', 'atom/stack'] } } },
  { id: 'mind', layer: 0, asks: ['emergence', 'trust', 'copy', 'humans'], levels: { stack: { from: ['busy'], leads: ['package/stack', 'machine/stack'] } } },
  { id: 'machine', layer: 1, asks: ['efficiency', 'whole', 'body', 'compute'], levels: { stack: { from: ['server'], leads: ['package/stack', 'chip/real+heat'] } } },
  { id: 'package', layer: 2, asks: ['geometry', 'moore', 'efficiency', 'time'], levels: { stack: { from: ['gpu', 'busy', 'growth'], leads: ['package/stack~adds', 'chip/stack', 'mind/stack'] } } },
  { id: 'chip', layer: 3, zoom: 0.12, until: 0.2, asks: ['whole', 'perfect', 'trust', 'geometry'], levels: { stack: { from: ['gpu', 'plan', 'busy'], leads: ['blocks/stack', 'chip/real'] }, real: { from: ['gpu', 'plan', 'sky'], leads: ['package/stack', 'blocks/real', 'chip/real+heat'] } }, follow: { heat: { real: { from: ['energy', 'sky'], leads: ['blocks/real+heat', 'switch/real+heat'] } } } },
  { id: 'blocks', layer: 4, zoom: 0.25, until: 0.34, asks: ['fluid', 'efficiency', 'geometry', 'time'], levels: { stack: { from: ['energy'], leads: ['blocks/larger', 'blocks/real+heat'] }, real: { from: ['plan', 'energy'], leads: ['blocks/larger', 'wiring/real'] }, larger: { from: ['word', 'volts'], leads: ['gate/larger', 'blocks/real+heat'] } },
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
/* the eight layers, from the top; and the ones that lie on the way down at Real, in the order it meets them */
export const LAYERS = PLACES.filter(p => p.layer !== undefined), DIVE = PLACES.filter(p => p.zoom !== undefined);

/* The machines. answers: the trouble of today's machine it is an answer to; troubles: what can hold a machine up, as its
   engine says it (engines/wait.js), and the layer where that lies; changes: the layers it exchanges, drawn in
   places/stack/<id>.js, all others being today's; says: the whole of it and every layer, changed or not, with from and
   leads as above. Its words are in one file, words/en/<id>.js. To add a machine: a line here, its words, its plates, and
   its figures in the engine. */
/* what a hand can change in today's machine, one layer at a time */
export const SLIDERS = { package: 'road', switch: 'supply' };
export const MACHINES = [
  { id: 'today', troubles: { road: 'package', full: 'package', sums: 'chip', rest: 'chip', dim: 'switch', dies: 'switch' }, changes: [] },
  {
    id: 'adds', answers: 'road', troubles: { rest: 'package', slow: 'switch' }, changes: ['package', 'chip', 'blocks', 'switch'], says: {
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

/* The things. Whatever has a name in a picture can be looked at closely, and has an address of its own: `switch/larger.oxide`.
   Here stands which things are at which address, by the key of their words (parts, in the words of the place; those of
   another machine in its own). Where a thing lies is said by its place, in `spots` (kit/things.js). On the stack a machine
   lists only the layers it changes. What is followed changes nothing: it is the same things */
export const THINGS = {
  'mind/stack': 'words layers looks next machine',
  'machine/stack': 'cooler supply between package',
  'package/stack': 'memory road chip',
  'chip/stack': 'logic memory io blocks',
  'chip/real': 'chip',
  'blocks/stack': 'memory road adder gate',
  'blocks/real': 'logic memory io other bump',
  'blocks/larger': 'digit answer carry step',
  'topwires/real': 'power signal',
  'wiring/real': 'supply published guessed',
  'lowwires/real': 'supply published',
  'gate/stack': 'inputs out rails switch',
  'gate/real': 'input output groundRail supplyRail',
  'gate/cutaway': 'input output n p',
  'gate/larger': 'input output n p groundRail supplyRail',
  'gate/idea': 'beam output groundRail supplyRail',
  'switch/stack': 'pull from to atoms',
  'switch/real': 'gate contact copper ends spacer',
  'switch/cutaway': 'gate source drain sheet oxide spacer contact copper silicon',
  'switch/larger': 'gate source drain sheet oxide electrons heat spacer contact',
  'switch/idea': 'hill electrons',
  'atom/stack': 'silicon other',
  'atom/real': 'skin silicon other',
  'package/stack~adds': 'memory road rest die',
  'chip/stack~adds': 'banks hands io bank',
  'blocks/stack~adds': 'memory adders answer gate',
  'switch/stack~adds': 'pull skin from to atoms'
};
/* What a thing leads to, by its place and key, only where there is something to say. tries: what can be done to it, one of
   the sliders (kit/frame.js); asks: the big question it raises, if it is another than the one that stands at its place;
   also: the same thing met elsewhere under another key. The same key at another level of a place is found by itself, and
   what it touches is named in its story */
export const LINKS = {
  'package.road': { tries: 'road', asks: 'geometry' },
  'package.memory': { tries: 'answers' },
  'switch.pull': { tries: 'supply', also: ['switch/larger.gate', 'gate/larger.input'] },
  'switch.gate': { tries: 'supply', asks: 'physics', also: ['gate/larger.input'] },
  'switch.hill': { tries: 'supply', asks: 'physics', also: ['switch/larger.gate'] },
  'switch.electrons': { tries: 'supply' },
  'switch.oxide': { also: ['atom/real.skin', 'switch/stack~adds.skin'] },
  'switch.sheet': { also: ['switch/stack.atoms', 'atom/real.silicon'] },
  'switch.source': { also: ['switch/stack.from'] },
  'switch.drain': { also: ['switch/stack.to'] },
  'switch.from': { also: ['switch/larger.source'] },
  'switch.to': { also: ['switch/larger.drain'] },
  'switch.atoms': { also: ['switch/larger.sheet', 'atom/real.silicon'] },
  'switch.copper': { also: ['lowwires/real.published'] },
  'switch.contact': { also: ['lowwires/real.supply'] },
  'switch.silicon': { also: ['atom/real.silicon'] },
  'gate.input': { tries: 'supply', also: ['switch/larger.gate', 'gate/stack.inputs', 'gate/idea.beam'] },
  'gate.beam': { also: ['gate/larger.input', 'switch/idea.hill'] },
  'gate.output': { also: ['gate/stack.out'], asks: 'digital' },
  'gate.out': { also: ['gate/larger.output'] },
  'gate.inputs': { also: ['gate/larger.input'] },
  'gate.supplyRail': { also: ['wiring/real.supply', 'blocks/real.bump'] },
  'gate.rails': { also: ['gate/real.supplyRail', 'gate/real.groundRail'] },
  'atom.skin': { also: ['switch/larger.oxide'], asks: 'physics' },
  'atom.silicon': { also: ['switch/larger.sheet'], asks: 'nature' },
  'atom.other': { also: ['switch/larger.electrons'], asks: 'nature' },
  'blocks.adder': { also: ['blocks/larger.step'] },
  'blocks.step': { also: ['blocks/stack.adder'] },
  'blocks.bump': { also: ['topwires/real.power', 'wiring/real.supply', 'gate/real.supplyRail'] },
  'chip.memory': { also: ['blocks/real.memory', 'blocks/stack.memory'] },
  'chip.logic': { also: ['blocks/real.logic'] },
  'chip.io': { also: ['blocks/real.io', 'package/stack.road'] },
  'blocks.io': { also: ['chip/stack.io', 'package/stack.road'] },
  'topwires.power': { also: ['wiring/real.supply', 'blocks/real.bump'] },
  'wiring.supply': { also: ['topwires/real.power', 'gate/real.supplyRail'] },
  'adds.package.memory': { also: ['package/stack.memory', 'chip/stack~adds.bank'] },
  'adds.package.road': { also: ['package/stack.road'] },
  'adds.blocks.adders': { also: ['blocks/larger.step', 'blocks/stack.adder'] },
  'adds.switch.skin': { also: ['switch/larger.oxide', 'atom/real.skin'] },
  'adds.switch.pull': { also: ['switch/stack.pull'] }
};
/* The big questions. Each opens on a picture of its own that is moved by hand (questions/<id>.js), and is never
   answered. when: what a visitor may be doing that brings it up, following the heat or having broken chips; meets: the
   questions it runs into. More are added as they are good enough to show, and no page ever lists them all. */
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

/* where an address is, on every dial of the world at once (kit/app.js): up, 1 on the stack and 0 inside a place; open, 0
   the whole pile and 1 one plate; deep, which layer; zoom and level, where inside; made, which machine. Wires count with the layer over them */
function where(p, l, m = 0) {
  const over = DIVE.findLast(d => d.layer !== undefined && d.zoom <= (p.zoom ?? -1));
  return { up: l === STACK ? 1 : 0, open: p.id === 'whole' ? 0 : 1, deep: p.layer ?? over?.layer ?? 0, zoom: p.zoom ?? null, level: Math.max(0, LEVEL_IDS.indexOf(l)), made: m };
}
/* every address, from the outside in: { address, place, level, follow, machine, at, from, leads } */
const said = (p, l, follow, own, m = 0) => ({ address: `${p.id}/${l}${follow ? `+${follow}` : ''}${m ? `~${MACHINES[m].id}` : ''}`, place: p.id, level: l, follow, machine: MACHINES[m].id, at: where(p, l, m), ...own });
const ALL_LEVELS = [STACK, ...LEVEL_IDS];
export const ADDRESSES = PLACES.flatMap(p => ALL_LEVELS.filter(l => p.levels[l]).map(l => said(p, l, null, p.levels[l])));
/* and every one that has its own words while something is followed */
export const FOLLOWED = DIVE.flatMap(p => FOLLOWS.flatMap(f => LEVEL_IDS.filter(l => p.follow?.[f]?.[l]).map(l => said(p, l, f, p.follow[f][l]))));
/* and every one of a machine other than today's: the whole of it, then its layers from the top */
export const MADE = MACHINES.flatMap((x, m) => (m ? PLACES.filter(p => x.says[p.id]).map(p => said(p, STACK, null, x.says[p.id], m)) : []));
export const FINDINGS = [...ADDRESSES, ...FOLLOWED, ...MADE];
const byAddress = new Map(FINDINGS.map(a => [a.address, a]));
export const has = address => byAddress.has(address);
export function find(address) { const a = byAddress.get(address); if (!a) throw new RangeError(`nothing stands at "${address}" (lab/atlas.js)`); return a; }

/* an address and the thing in it: `gate/larger.input` is { address, id } */
export const splitThing = to => { const [address, id = null] = to.split('.'); return { address, id }; };
/* the things at an address, by their keys, whatever is followed and whichever machine lies there */
export function thingsAt(address) {
  const a = find(address), own = a.machine === 'today' ? null : THINGS[`${a.place}/${a.level}~${a.machine}`];
  return (own ?? THINGS[`${a.place}/${a.level}`] ?? '').split(' ').filter(Boolean);
}
/* where a thing's words are, as the key of LINKS: `gate.input`, or `adds.package.road` where a machine has its own */
export const linkKey = (address, id) => { const a = find(address); return a.machine !== 'today' && THINGS[`${a.place}/${a.level}~${a.machine}`] ? `${a.machine}.${a.place}.${id}` : `${a.place}.${id}`; };
export const linksOf = (address, id) => LINKS[linkKey(address, id)] ?? {};
/* the same thing met elsewhere: under the same key at the other levels of its place, and where LINKS says so */
export function alsoAt(address, id) {
  const a = find(address), same = a.machine === 'today' ? ADDRESSES.filter(b => b.place === a.place && b.level !== a.level && thingsAt(b.address).includes(id)).map(b => `${b.address}.${id}`) : [];
  return [...new Set([...same, ...(linksOf(address, id).also ?? [])])].filter(to => to !== `${a.place}/${a.level}.${id}`);
}

/* what stands at a zoom and a level inside the computer, and what it says while `follow` is followed */
export const placeAt = zoom => DIVE.find(p => zoom < p.until) ?? DIVE.at(-1);
export function standing(zoom, level = 0, follow = null) {
  const p = placeAt(zoom), l = LEVEL_IDS[Math.round(level)] in p.levels ? LEVEL_IDS[Math.round(level)] : 'real';
  return follow && p.follow?.[follow] ? find(`${p.id}/${p.follow[follow][l] ? l : 'real'}+${follow}`) : find(`${p.id}/${l}`);
}
/* and what stands on the stack of a machine: a plate, or the whole of it */
export const onStack = (open, deep, made = 0) => find(of(open < 0.5 ? HOME : `${LAYERS[Math.max(0, Math.min(LAYERS.length - 1, Math.round(deep)))].id}/${STACK}`, made));
/* an address on the stack, for a machine by its number */
export const of = (address, made) => (made ? `${address}~${MACHINES[made].id}` : address);
/* the same way of looking, at another layer, if that is built; else how it looks on the stack */
export const alike = (layer, level) => find(has(`${LAYERS[layer].id}/${level}`) ? `${LAYERS[layer].id}/${level}` : `${LAYERS[layer].id}/${STACK}`);

/* the question to meet at a place now: one that what is happening brings up, else any; the one heard longest ago first */
export function askAt(place, doing, heard) {
  const all = asksOf(place), near = all.filter(q => QUESTIONS.find(x => x.id === q).when === doing), pool = near.length ? near : all;
  return pool.length ? pool.reduce((a, q) => (heard.lastIndexOf(q) < heard.lastIndexOf(a) ? q : a)) : null;
}
