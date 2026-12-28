/* Memory that adds. The mind is never brought: it is read inside the memory, and again for every answer, by adders only as quick as a
   switch from a memory factory; what other switches make of it: engines/hurry.js. The rest stays with the big chip. */
import { figure } from '../engines/data/facts.js';
import { runEngine } from '../engines/contract.js';
import { KEPT, MIND, READ, REST, ROAD, SAID } from '../engines/today.js';
import hurry from '../engines/hurry.js';

const F = (id, k) => figure(id, k).value, A = k => F('memory-with-adders', k);
/* reading and adding inside: how fast a memory as large as today's does it, in GB a second, and what a GB takes, in J */
export const INSIDE = A('inside') * (F('h100-measured', 'holds') / A('holds')) * F('adds-simulated', 'reached') / 100, TAKES = F('adding-inside', 'perBit') / (F('adding-inside', 'share') / 100) * 8 / 1000;

export default {
  id: 'adds', answers: 'road', asks: 'copy',
  whole: { from: ['aim', 'samsung', 'busy', 'takes'], leads: ['package/stack~adds', 'switch/stack~adds', 'whole/stack'] },
  layers: {
    mind: { is: 'same', known: 'built', from: ['busy'], leads: ['package/stack~adds', 'mind/stack'] },
    machine: { is: 'same', known: 'built', from: ['aim'], leads: ['package/stack~adds', 'machine/stack'] },
    package: { is: 'new', known: 'worked out', stops: ['rest'], from: ['aim', 'samsung'], leads: ['chip/stack~adds', 'package/stack'], gives: () => ({ reads: INSIDE, perGB: TAKES }) },
    chip: { is: 'new', known: 'built', from: ['aim', 'recipe'], leads: ['blocks/stack~adds', 'chip/stack', 'chip/stack~beneath'] },
    blocks: { is: 'new', known: 'built', from: ['aim', 'energy'], leads: ['switch/stack~adds', 'blocks/stack'], inside: { blocks: { larger: { from: ['aim', 'row'], leads: ['switch/stack~adds', 'blocks/larger', 'blocks/larger~beneath'] } } } },
    gate: { is: 'same', known: 'built', from: ['recipe'], leads: ['switch/stack~adds', 'gate/larger'] },
    switch: { is: 'new', known: 'built', stops: ['slow', 'forgets', 'gives'], from: ['recipe'], leads: ['switch/cutaway~adds', 'atom/stack~adds', 'whole/stack~adds', 'whole/stack~beneath'], inside: { switch: { cutaway: { from: ['recipe', 'skins', 'stands', 'keeps', 'skin'], leads: ['switch/cutaway', 'package/stack~adds', 'atom/real'] } } } },
    atom: { is: 'same', known: 'built', from: ['recipe'], leads: ['switch/stack~adds', 'mind/stack~adds'] }
  },
  costs: { more: F('price-of-adding', 'modules') / F('price-of-adding', 'holds') * F('h100-measured', 'holds') }, checks: false,
  hand: hurry.inputs,
  law({ answers: n, glass, reach }, { reads, perGB }) {
    const h = runEngine(hurry, { glass, reach });
    return { n, part: { road: n * SAID / (ROAD * 1000), slow: n * MIND / reads * h.values.takes, rest: REST }, busy: 'slow', kept: KEPT * SAID, leaves: READ * SAID + perGB * MIND, inside: perGB * MIND, works: h.passes, limit: most => (h.passes && most !== 'slow' ? most : h.limit ?? most) };
  }
};
