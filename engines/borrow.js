/* Today's machine with one part from a brain: a switch whose charges move as one, as those of a nerve's gate do. It takes so much
   less of a push to turn on (engines/moving.js: PUSH, and the nerve's own step), so everything its voltage drives can do with
   less, and what that costs falls with the square of it. What it saves and what it does not is judged by the law of the race
   (engines/wait.js): the memory does not notice, a machine that is on takes power, and a word still waits for the road.

   How low the voltage may go is judged as today's is (engines/copies.js): no two switches of a chip are quite alike, and that does
   not get less by joining charges. So the push falls, the difference stays, and it is what ends it. Simulated switches of another steep kind
   ended the same way (engines/data/brain.js, steep-and-unlike).

   Ours: that the joined switch is as quick as today's at the same share of its voltage, and differs as much. Nobody has made one so steep that
   is also quick, small and alike. */

import { figure } from './data/facts.js';
import { ofBrain } from './data/brain.js';
import { runEngine } from './contract.js';
import wait, { NUMBERS, FITS } from './wait.js';
import copies, { GOAL } from './copies.js';
import clock, { V_TOP, V_LOW } from './clock.js';
import { PUSH } from './moving.js';

export const JOINED = PUSH / ofBrain('steep-gate', 'step');   // how many times less push, and so how many charges move as one
export const LOWEST = 0.1;   // V: as low as the slider goes
const F = (id, k) => figure(id, k).value, OWN = F('h100-measured', 'memoryPower') / F('h100-measured', 'road');   // J a GB: the memory's own part of reading
const SENT = n => (F('word-measured', 'read') - OWN) * (F('one-mind', 'size') / n + F('answer-in-memory', 'word') * F('answer-in-memory', 'words') / 1e6), SUMS = 2 * NUMBERS * F('sums-measured', 'perSum') * 1e-12;   // J a word, at today's voltage, with n answers at once: what its switches drive

export default {
  id: 'borrow',
  about: "What today's machine does with a switch whose charges move as one, at a voltage: how many chips work, what a word takes, how fast it writes",
  source: 'The law of engines/wait.js and the chips of engines/copies.js; how steep a nerve opens, after Hodgkin and Huxley (engines/data/brain.js)',
  inputs: { supply: { unit: 'V', range: [LOWEST, V_TOP], default: V_TOP }, joined: { unit: 'charges that move as one', range: [1, JOINED], default: JOINED }, batch: { unit: 'which 240 chips', range: [1, 9999], default: 1 }, answers: { unit: 'answers at once', range: [1, FITS], default: 1 } },
  outputs: { alive: { unit: '% of the chips', kind: 'modeled' }, energy: { unit: 'J for a word', kind: 'modeled' }, words: { unit: 'words a second for each answer', kind: 'modeled' }, all: { unit: 'words a second for all of them', kind: 'modeled' }, busy: { unit: '% of its sums', kind: 'modeled' }, waits: { unit: '% of the time', kind: 'modeled' }, cheap: { unit: "of what today's switches take", kind: 'modeled' }, pace: { unit: 'of its fastest', kind: 'modeled' } },
  run({ supply, joined, batch, answers }) {
    /* it goes as fast as today's switch would at so many times the voltage */
    const like = Math.max(V_LOW, Math.min(V_TOP, supply * joined)), { pace } = runEngine(clock, { supply: like }).values, r = runEngine(wait, { supply: like, answers }), { values: w } = r, now = (like / V_TOP) ** 2, cheap = (supply / V_TOP) ** 2;
    const c = runEngine(copies, { supply, joined, batch, copies: GOAL.copies, years: GOAL.years });
    return { values: { alive: c.values.alive, energy: w.energy - (SENT(answers) + SUMS) * (now - cheap), words: w.words, all: w.all, busy: w.busy, waits: w.waits, cheap, pace }, fates: c.fates, limit: c.passes ? r.limit : 'dies', passes: c.passes, verdict: c.passes ? `99 of 100 chips live, and a word waits for: ${r.limit}.` : 'Too many chips have a switch that is too different.', tradeoffs: ['The push falls, the difference between two switches does not.', 'What the memory takes, and what a machine takes for being on, stays.'] };
  }
};
/* the lowest voltage at which 99 of 100 chips live */
export const lowestFor = (joined, batch = 1) => { for (let v = LOWEST; v < V_TOP; v += 0.005) if (runEngine(copies, { supply: v, joined, batch }).passes) return v; return V_TOP; };
