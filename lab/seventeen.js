/* The seventeen big questions and the stack: at which layer each of them bites first, and where else it is met. Never an answer. Which choice each belongs to: lab/choices.js.

   HOME: the layer where it bites first; there it is told of in the layer's own page (kit/leaf.js). LIT: of each, [layer, the piece of its plate, the thing itself]: a thing that raises
   that question (`asks` in lab/things.js, or lab/stuck.js), where the small stack on its page leads (kit/worlds.js). tests/seventeen.test.js holds both. */

import { LAYERS } from './atlas.js';
import { STUCK } from './stuck.js';
import { raisedBy } from './things.js';

export const HOME = {
  emergence: 'mind', copy: 'mind', body: 'mind', humans: 'mind', whole: 'machine', efficiency: 'machine', compute: 'machine', geometry: 'package', time: 'package',
  trust: 'chip', build: 'chip', fluid: 'blocks', digital: 'gate', physics: 'switch', moore: 'switch', perfect: 'atom', nature: 'atom'
};
export const homeOf = i => Object.keys(HOME).filter(id => HOME[id] === LAYERS[i].id);

export const LIT = {
  perfect: [['chip', 'blocks', 'chip/real.chip'], ['atom', 'other', 'atom/stack.other']],
  whole: [['machine', 'supply', 'machine/stack.supply'], ['package', 'memory', 'package/stack.memory'], ['blocks', 'adder', 'blocks/larger.carry']],
  trust: [['mind', 'next', 'mind/stack.next'], ['chip', 'io', 'chip/stack.io'], ['blocks', 'adder', 'blocks/real.other']],
  nature: [['gate', 'inputs', 'gate/stack.inputs'], ['atom', 'silicon', 'atom/stack.silicon']],
  body: [['mind', 'words', 'mind/stack.words'], ['machine', 'package', 'machine/real.computer'], ['chip', 'io', 'chip/stack.io']],
  emergence: [['mind', 'layers', 'mind/stack.layers'], ['blocks', 'gate', 'blocks/stack.gate'], ['atom', 'silicon', 'atom/larger.hole']],
  build: [['chip', 'logic', 'chip/stack.blocks']],
  humans: [['mind', 'next', 'mind/larger.chances'], ['chip', 'logic', 'chip/idea.work']],
  compute: [['mind', 'looks', 'mind/stack.looks'], ['chip', 'logic', 'chip/idea.best']],
  moore: [['package', 'chip', 'package/cutaway.skin'], ['chip', 'blocks', 'chip/idea.cooler'], ['switch', 'atoms', 'switch/stack.atoms']],
  physics: [['switch', 'from', 'switch/larger.electrons'], ['atom', 'silicon', 'atom/real.skin']],
  digital: [['gate', 'out', 'gate/real.output'], ['atom', 'silicon', 'atom/idea.gap']],
  time: [['package', 'chip', 'package/stack.chip'], ['chip', 'memory', 'chip/stack.memory'], ['switch', 'pull', 'switch/stack.pull']],
  fluid: [['chip', 'logic', 'chip/stack.logic'], ['blocks', 'memory', 'blocks/stack~flows.learned']],
  geometry: [['machine', 'cooler', 'machine/stack.cooler'], ['package', 'road', 'package/stack.road'], ['blocks', 'road', 'blocks/stack.road']],
  efficiency: [['machine', 'cooler', 'machine/real.fans'], ['chip', 'logic', 'chip/larger.number'], ['blocks', 'adder', 'blocks/idea.adders']],
  copy: [['mind', 'machine', 'mind/stack.machine'], ['gate', 'switch', 'gate/stack.switch']]
};

/* what lies between two layers belongs to the one above */
const BETWEEN = { topwires: 'blocks', wiring: 'blocks', lowwires: 'gate' }, layerOf = place => LAYERS.findIndex(l => l.id === (BETWEEN[place] ?? place));
/* what people were once stuck on at a layer, each with its thing */
export const stuckOn = i => Object.entries(STUCK).filter(([at]) => layerOf(at.split('.')[0]) === i).map(([at, s]) => ({ ...s, at }));
/* and what they were stuck on that belongs to a big one */
export const stuckIn = id => Object.entries(STUCK).filter(([, s]) => s.q.includes(id)).sort(([, a], [, b]) => a.q.indexOf(id) - b.q.indexOf(id)).map(([at, s]) => ({ ...s, at }));
/* the layers a question reaches, by their numbers: where a thing raises it, or where somebody was stuck on a small one of it */
export const livesIn = id => [...new Set([...raisedBy(id).map(to => layerOf(to.split(/[/~.]/)[0])), ...Object.entries(STUCK).filter(([, s]) => s.q.includes(id)).map(([at]) => layerOf(at.split('.')[0]))])].filter(i => i >= 0).sort((a, b) => a - b);
/* of every layer, from the top: where a question is met there, { to } a thing, or { to, stuck } a thing that somebody was stuck on, or null */
export const metAt = id => LAYERS.map((l, i) => { const lit = LIT[id].find(([p]) => p === l.id)?.[2] ?? raisedBy(id).find(to => layerOf(to.split(/[/~.]/)[0]) === i), s = stuckIn(id).find(s => layerOf(s.at.split('.')[0]) === i); return lit ? { to: lit } : s ? { to: s.at.replace('.', '/stack.'), stuck: s.at } : null; });
