/* The machines, each carried through the same eight layers (lab/atlas.js). troubles: what its engine may say holds it up
   (engines/wait.js), and the layer where that lies; answers: which trouble of a machine before it this one takes away;
   asks: a big question, at the end of its pages; changes: the layers with a plate of their own (places/stack/<id>.js); says: what each layer says, by its place, with its sources and where it leads; inside: what is
   built of it inside. Its words are in words/en/<id>.js. */

export const MACHINES = [
  { id: 'today', troubles: { road: 'package', full: 'package', lost: 'package', talk: 'machine', sums: 'chip', rest: 'chip', dim: 'switch', dies: 'switch', slows: 'chip' }, changes: [] },
  {
    id: 'adds', answers: 'road', asks: 'copy', troubles: { rest: 'package', slow: 'switch', forgets: 'switch', gives: 'switch' }, changes: ['package', 'chip', 'blocks', 'switch'], inside: { blocks: { larger: { from: ['aim', 'row'], leads: ['switch/stack~adds', 'blocks/larger', 'blocks/larger~beneath'] } }, switch: { cutaway: { from: ['recipe', 'skins', 'stands', 'keeps', 'skin'], leads: ['switch/cutaway', 'package/stack~adds', 'atom/real'] } } }, says: {
      whole: { from: ['aim', 'samsung', 'busy', 'takes'], leads: ['package/stack~adds', 'switch/stack~adds', 'whole/stack'] },
      mind: { from: ['busy'], leads: ['package/stack~adds', 'mind/stack'] },
      machine: { from: ['aim'], leads: ['package/stack~adds', 'machine/stack'] },
      package: { from: ['aim', 'samsung'], leads: ['chip/stack~adds', 'package/stack'] },
      chip: { from: ['aim', 'recipe'], leads: ['blocks/stack~adds', 'chip/stack', 'chip/stack~beneath'] },
      blocks: { from: ['aim', 'energy'], leads: ['switch/stack~adds', 'blocks/stack'] },
      gate: { from: ['recipe'], leads: ['switch/stack~adds', 'gate/larger'] },
      switch: { from: ['recipe'], leads: ['switch/cutaway~adds', 'atom/stack~adds', 'whole/stack~adds', 'whole/stack~beneath'] },
      atom: { from: ['recipe'], leads: ['switch/stack~adds', 'mind/stack~adds'] }
    }
  },
  /* made in the fab (engines/made.js): the adders leave the memory for a chip of their own beneath it */
  {
    id: 'beneath', answers: 'slow', asks: 'compute', troubles: { rest: 'package', road: 'blocks', sums: 'blocks', full: 'package', hot: 'package' }, changes: ['package', 'chip', 'blocks'], inside: { blocks: { larger: { from: ['under', 'aim', 'row'], leads: ['blocks/larger~adds', 'package/stack~beneath', 'blocks/larger'] } } }, says: {
      whole: { from: ['takes', 'under'], leads: ['package/stack~beneath', 'chip/stack~beneath', 'whole/stack~adds'] },
      mind: { from: ['busy'], leads: ['package/stack~beneath', 'mind/stack'] },
      machine: { from: ['joined', 'pile'], leads: ['package/stack~beneath', 'machine/stack'] },
      package: { from: ['under', 'joined', 'pile', 'keeping'], leads: ['chip/stack~beneath', 'package/stack~adds', 'package/stack~flows'] },
      chip: { from: ['under', 'joined'], leads: ['blocks/stack~beneath', 'chip/stack~adds'] },
      blocks: { from: ['under'], leads: ['gate/stack~beneath', 'blocks/larger~beneath'] },
      gate: { from: ['word'], leads: ['switch/stack~beneath', 'gate/larger'] },
      switch: { from: ['under'], leads: ['atom/stack~beneath', 'switch/stack~adds', 'switch/cutaway'] },
      atom: { from: ['under'], leads: ['mind/stack~beneath', 'atom/stack~adds'] }
    }
  },
  /* the mind lies on the chips themselves (engines/flows.js). never: a measure by which it is never ahead of today's */
  {
    id: 'flows', answers: 'road', asks: 'time', never: 'energy', troubles: { idle: 'machine', full: 'machine', rest: 'chip' }, changes: ['machine', 'package', 'chip', 'blocks'], inside: { chip: { larger: { from: ['strips', 'alone', 'along'], leads: ['blocks/larger~flows', 'chip/larger', 'machine/stack~flows'] } }, blocks: { larger: { from: ['handed'], leads: ['blocks/stack', 'blocks/larger', 'blocks/larger~beneath'] } } }, says: {
      whole: { from: ['along', 'alongSpeed', 'takes'], leads: ['machine/stack~flows', 'chip/stack~flows', 'whole/stack~beneath'] },
      mind: { from: ['along', 'gemma'], leads: ['machine/stack~flows', 'blocks/stack~flows'] },
      machine: { from: ['along', 'alongSpeed'], leads: ['package/stack~flows', 'mind/stack~flows', 'machine/stack'] },
      package: { from: ['alone', 'along'], leads: ['chip/stack~flows', 'machine/stack~flows', 'package/stack'] },
      chip: { from: ['strips', 'alone'], leads: ['blocks/stack~flows', 'machine/stack~flows', 'chip/stack'] },
      blocks: { from: ['strips'], leads: ['gate/stack~flows', 'blocks/larger~flows', 'blocks/stack'] },
      gate: { from: ['word'], leads: ['switch/stack~flows', 'gate/larger'] },
      switch: { from: ['strips', 'alongSpeed'], leads: ['atom/stack~flows', 'switch/stack~adds'] },
      atom: { from: ['strips'], leads: ['mind/stack~flows', 'atom/stack~beneath'] }
    }
  }
];
