/* All the big questions beside the stack (kit/seventeen.js; the owner, 26 December 2026). Each lights the things of the pile that raise it, so
   it can be seen where in the machine a question lives; that is all that is ever said of it here, never an answer.

   CHAIN: the order they are read in. It is no rank and no way to go: every one of them truly runs into the next (`meets` in lab/atlas.js),
   and the last into the first, so that one can wander round and round. LIT: of each, [layer, the piece of its plate that is lit, the thing itself]: a thing that raises
   that question (`asks` in lab/things.js, or lab/stuck.js), which is where its name leads. tests/seventeen.test.js holds both. */

export const CHAIN = ['perfect', 'whole', 'trust', 'nature', 'body', 'emergence', 'build', 'humans', 'compute', 'moore', 'physics', 'digital', 'time', 'fluid', 'copy', 'efficiency', 'geometry'];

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

/* the ones on either side of it in the chain, round to the first after the last */
export const besides = id => { const i = CHAIN.indexOf(id), n = CHAIN.length; return [CHAIN[(i + n - 1) % n], CHAIN[(i + 1) % n]]; };
