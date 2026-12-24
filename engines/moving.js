/* What moving costs beside calculating, in a brain and in today's machine: for every part of energy spent on calculating, how
   many go into moving. And how that falls when everything lies nearer. The two are not in a race: they do different work, and
   only their own two shares are compared, each inside itself.

   The brain: its thinking part, at rest. What it sends costs most on the way, and a little at the contact points, which stays.
   The machine: one word of one answer. All it has learned is read once, at what a GB takes from its memory to its sums; part of
   that the memory takes itself, however near it lies. What it takes just to be on is left out. */

import { figure } from './data/facts.js';
import { ofBrain } from './data/brain.js';

const F = (id, k) => figure(id, k).value, SEND = ofBrain('brain-spends', 'send'), THERE = ofBrain('brain-spends', 'there'), THINK = ofBrain('brain-spends', 'sums');
const MIND = F('one-mind', 'size'), ANSWER = F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6;   // GB
const READ = F('word-measured', 'read'), OWN = F('h100-measured', 'memoryPower') / F('h100-measured', 'road');   // J a GB: all the way, and in the memory itself
const SUMS = MIND * 1e9 * F('sums-measured', 'perSum') * 1e-12;   // J: a multiply and an add for every number of 16 bits

export default {
  id: 'moving',
  about: 'How much energy goes into moving for each part that goes into calculating, in a brain and in today\'s machine',
  source: 'Levy and Calvert 2021 (engines/data/brain.js); the energy of a word, as engines/wait.js has it (facts.js)',
  inputs: { far: { unit: 'of today\'s way', range: [0, 1], default: 1 }, cheap: { unit: 'of what the switches of the machine take today (engines/borrow.js)', range: [0, 1], default: 1 } },
  outputs: { brain: { unit: 'to 1', kind: 'modeled' }, machine: { unit: 'to 1', kind: 'modeled' } },
  run({ far, cheap }) {
    const brain = (THERE + (SEND - THERE) * far) / THINK, machine = (MIND + ANSWER) * (OWN + (READ - OWN) * far * cheap) / (SUMS * Math.max(cheap, 1e-3));
    return { values: { brain, machine }, verdict: `Moving takes ${brain.toFixed(0)} parts for one of calculating in the brain, and ${machine.toFixed(0)} in the machine.`, tradeoffs: ['A shorter way saves what is lost on the way, and nothing of what the memory itself takes.'] };
  }
};
/* how large a push makes e times as many electrons cross a transistor, at best, in mV: only warmth sets it, for each is alone */
export const PUSH = 1000 * 1.380649e-23 * 310 / 1.602176634e-19;   // at the warmth of a body, 37 °C
