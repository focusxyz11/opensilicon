/* The things. Whatever has a name in a picture can be looked at closely, and has an address of its own: `switch/larger.oxide`.
   Here stands which things are at which address, by the key of their words (parts, in the words of the place; those of
   another machine in its own). Where a thing lies is said by its place, in its `spots` (kit/things.js). On the stack a machine
   lists only the layers it changes. What is followed changes nothing: it is the same things */
export const THINGS = {
  'mind/stack': 'words layers looks next machine',
  'mind/larger': 'words looks chances next',
  'machine/stack': 'cooler supply between package',
  'machine/real': 'cooler supply between package fans board computer',
  'package/stack': 'memory road chip blank',
  'package/real': 'chip memory road blank silicon board frame charge',
  'package/cutaway': 'memory chip skin road silicon through power smallBumps largeBumps board',
  'chip/stack': 'logic memory io blocks',
  'chip/real': 'chip',
  'chip/cutaway': 'skin silicon switches layer coat bumps',
  'chip/larger': 'number station shared logic memory io',
  'chip/idea': 'cluster work cooler best',
  'blocks/stack': 'memory road adder gate',
  'blocks/real': 'logic memory io other bump',
  'blocks/larger': 'digit answer carry step',
  'blocks/idea': 'lanes room adders out',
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
  'switch/larger': 'gate source drain sheet oxide electrons heat spacer contact copper silicon',
  'switch/idea': 'gate hill electrons source drain',
  'atom/stack': 'silicon other',
  'atom/real': 'skin silicon other',
  'atom/larger': 'silicon other three electron hole warmth',
  'atom/idea': 'held road gap warmth',
  'package/stack~adds': 'memory road rest die',
  'chip/stack~adds': 'banks hands io bank',
  'blocks/stack~adds': 'memory store adders total answer gate',
  'blocks/larger~adds': 'memory row store times adder total time',
  'switch/stack~adds': 'pull skin from to atoms',
  'switch/cutaway~adds': 'pull skin from to atoms store wire fast',
  'package/stack~beneath': 'memory lowest road rest piece',
  'chip/stack~beneath': 'banks ways adders bank',
  'blocks/stack~beneath': 'ways controls adders answer gate'
};
/* What a thing leads to, by its place and key, only where there is something to say. tries: what can be done to it, one of
   the sliders (kit/frame.js); asks: the big question it raises, if it is another than the one that stands at its place;
   also: the same thing met elsewhere under another key. The same key at another level of a place is found by itself, and
   what it touches is named in its story */
export const LINKS = {
  'mind.words': { asks: 'time' },
  'mind.layers': { also: ['mind/larger.looks'], asks: 'emergence' },
  'mind.looks': { asks: 'emergence' },
  'mind.chances': { tries: 'daring', asks: 'humans' },
  'mind.next': { also: ['mind/larger.chances'], asks: 'trust' },
  'mind.machine': { also: ['machine/real.package'], asks: 'copy' },
  'machine.cooler': { tries: 'answers', asks: 'geometry' },
  'machine.fans': { tries: 'answers' },
  'machine.supply': { also: ['topwires/real.power'], asks: 'efficiency' },
  'machine.between': { also: ['package/stack.road', 'chip/stack.io'] },
  'machine.package': { also: ['package/stack.chip'] },
  'machine.board': { also: ['wiring/real.published'] },
  'machine.computer': { also: ['mind/stack.words'], asks: 'body' },
  'package.road': { tries: 'road', asks: 'geometry' },
  'package.memory': { tries: 'answers' },
  'package.chip': { also: ['chip/stack.logic'] },
  'package.skin': { also: ['wiring/real.published', 'blocks/stack.adder'], asks: 'moore' },
  'package.power': { also: ['blocks/real.bump', 'topwires/real.power'] },
  'package.largeBumps': { also: ['blocks/real.bump'] },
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
  'gate.groundRail': { also: ['topwires/real.power', 'gate/stack.rails'] },
  'gate.rails': { also: ['gate/real.supplyRail', 'gate/real.groundRail'] },
  'atom.skin': { also: ['switch/larger.oxide'], asks: 'physics' },
  'atom.silicon': { also: ['switch/larger.sheet'], asks: 'nature' },
  'atom.other': { also: ['switch/larger.electrons', 'switch/cutaway.source'], asks: 'nature' },
  'atom.three': { also: ['gate/larger.p', 'atom/stack.other'], asks: 'physics' },
  'atom.electron': { tries: 'supply', also: ['switch/larger.electrons', 'atom/idea.road'], asks: 'physics' },
  'atom.hole': { also: ['gate/larger.p', 'atom/idea.held'], asks: 'digital' },
  'atom.warmth': { also: ['machine/real.cooler', 'switch/larger.heat'], asks: 'geometry' },
  'atom.held': { also: ['atom/larger.silicon'] },
  'atom.road': { also: ['atom/larger.electron', 'switch/idea.hill'], asks: 'nature' },
  'atom.gap': { also: ['switch/idea.hill', 'atom/real.skin'], asks: 'physics' },
  'blocks.adder': { also: ['blocks/larger.step', 'blocks/idea.adders'] },
  'blocks.step': { also: ['blocks/stack.adder', 'blocks/idea.adders'] },
  'blocks.road': { asks: 'geometry', also: ['blocks/stack~adds.adders', 'package/stack.road'] },
  'blocks.memory': { also: ['blocks/idea.room', 'chip/stack.memory'] },
  'blocks.logic': { also: ['chip/stack.logic', 'blocks/larger.step'] },
  'blocks.gate': { also: ['gate/larger.output'] },
  'blocks.carry': { asks: 'time' },
  'blocks.lanes': { asks: 'geometry', also: ['package/stack.road', 'blocks/stack.road'] },
  'blocks.room': { also: ['blocks/stack.memory', 'blocks/real.memory'] },
  'blocks.adders': { tries: 'supply', asks: 'efficiency', also: ['blocks/larger.step', 'chip/stack.logic'] },
  'blocks.out': { also: ['blocks/larger.answer'] },
  'blocks.bump': { also: ['topwires/real.power', 'wiring/real.supply', 'gate/real.supplyRail'] },
  'chip.skin': { also: ['wiring/real.supply', 'lowwires/real.published'], asks: 'geometry' },
  'chip.silicon': { also: ['atom/real.silicon', 'switch/cutaway.silicon'] },
  'chip.switches': { also: ['switch/cutaway.gate', 'gate/cutaway.n'] },
  'chip.layer': { also: ['wiring/real.guessed', 'lowwires/real.published', 'topwires/real.power'] },
  'chip.coat': { also: ['chip/real.chip', 'topwires/real.power'] },
  'chip.bumps': { also: ['package/stack.chip', 'blocks/real.bump', 'gate/real.supplyRail'] },
  'chip.number': { tries: 'supply', also: ['blocks/larger.digit', 'package/stack.road'], asks: 'efficiency' },
  'chip.cluster': { tries: 'carries', also: ['chip/stack.logic'], asks: 'efficiency' },
  'chip.work': { also: ['blocks/idea.adders'], asks: 'emergence' },
  'chip.cooler': { tries: 'carries', also: ['machine/real.cooler'], asks: 'moore' },
  'chip.station': { also: ['topwires/real.signal', 'gate/real.output'], asks: 'time' },
  'chip.shared': { also: ['package/stack.memory', 'blocks/stack.memory'], asks: 'geometry' },
  'chip.memory': { also: ['blocks/real.memory', 'blocks/stack.memory'] },
  'chip.chip': { tries: 'supply', also: ['package/stack.chip'], asks: 'perfect' },
  'chip.blocks': { also: ['blocks/real.logic', 'blocks/stack.adder'] },
  'chip.logic': { also: ['blocks/real.logic', 'blocks/larger.step'] },
  'chip.io': { also: ['blocks/real.io', 'package/stack.road'] },
  'blocks.io': { also: ['chip/stack.io', 'package/stack.road'] },
  'topwires.power': { also: ['wiring/real.supply', 'blocks/real.bump', 'gate/real.supplyRail'] },
  'topwires.signal': { also: ['wiring/real.guessed', 'package/stack.road', 'gate/real.output'] },
  'wiring.supply': { tries: 'supply', also: ['topwires/real.power', 'gate/real.supplyRail', 'blocks/real.bump'] },
  'wiring.published': { also: ['switch/cutaway.copper', 'gate/real.output'] },
  'lowwires.supply': { tries: 'supply', also: ['gate/real.supplyRail', 'wiring/real.supply', 'topwires/real.power'] },
  'lowwires.published': { also: ['gate/real.output', 'switch/cutaway.copper', 'wiring/real.published'] },
  'wiring.guessed': { also: ['topwires/real.signal', 'lowwires/real.published'] },
  'adds.package.memory': { also: ['package/stack.memory', 'chip/stack~adds.bank'] },
  'adds.package.road': { also: ['package/stack.road'] },
  'adds.blocks.adder': { also: ['blocks/larger.step', 'blocks/idea.adders'] },
  'adds.blocks.memory': { also: ['blocks/stack.memory', 'chip/stack~adds.banks'] },
  'adds.blocks.row': { asks: 'efficiency', also: ['chip/stack~adds.banks'] },
  'adds.blocks.store': { also: ['blocks/idea.room'] },
  'adds.blocks.times': { also: ['chip/stack.logic'] },
  'adds.blocks.total': { also: ['blocks/larger.answer'] },
  'adds.blocks.time': { asks: 'time', also: ['blocks/idea.adders'] },
  'adds.blocks.answer': { also: ['package/stack~adds.road'] },
  'adds.blocks.gate': { also: ['gate/larger.output'] },
  'adds.blocks.adders': { also: ['blocks/larger~adds.adder', 'blocks/larger.step'] },
  'adds.switch.skin': { also: ['switch/larger.oxide', 'atom/real.skin'] },
  'adds.switch.pull': { also: ['switch/stack.pull'] },
  'adds.switch.from': { also: ['switch/cutaway.source'] },
  'adds.switch.to': { also: ['switch/cutaway.drain'] },
  'adds.switch.atoms': { also: ['switch/cutaway.sheet', 'atom/real.silicon'] },
  'adds.switch.store': { also: ['blocks/larger~adds.memory', 'package/stack.memory'], asks: 'time' },
  'adds.switch.wire': { also: ['gate/larger.output', 'lowwires/real.published'] },
  'adds.switch.fast': { also: ['switch/cutaway.gate', 'gate/cutaway.n'], asks: 'digital' },
  'beneath.package.memory': { also: ['package/stack~adds.memory', 'chip/stack~beneath.bank'] },
  'beneath.package.lowest': { tries: 'high', also: ['machine/stack.cooler'], asks: 'geometry' },
  'beneath.chip.banks': { also: ['chip/stack~adds.banks'] },
  'beneath.chip.adders': { also: ['chip/stack~adds.hands', 'blocks/stack~beneath.adders'] },
  'beneath.blocks.ways': { asks: 'geometry', also: ['blocks/stack.road'] },
  'beneath.blocks.adders': { also: ['blocks/stack~adds.adders'] },
  'beneath.blocks.controls': { asks: 'efficiency', also: ['chip/stack~beneath.ways'] }
};

import { ADDRESSES, FINDINGS, find } from './atlas.js';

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
/* where a thing that is named at an address lies: there, else in another picture of the same place, the nearest way of drawing it first; or null */
export function whereIs(id, a) {
  if (thingsAt(a.address).includes(id)) return `${a.address}.${id}`;
  const all = FINDINGS.filter(b => b.place === a.place && !b.follow), i = all.findIndex(b => b.level === a.level && b.machine === a.machine), near = all.map((b, k) => ({ b, k: Math.abs(k - i) + (b.machine === a.machine ? 0 : 100) })).sort((x, y) => x.k - y.k).find(({ b }) => thingsAt(b.address).includes(id));
  return near ? `${near.b.address}.${id}` : null;
}
