/* A line of machines, each built by the one before it. A machine has one life to spend: on setting parts, twice as many
   as it has itself if it does nothing else, or on checking them. Its hands set a part wrong now and then, and a part that
   is wrong itself builds only wrong ones. A check costs a third of setting a part, and finds a wrong one every other time.
   A machine with more than one part in ten wrong does not work, and builds nothing.

   Von Neumann lectured on this in 1949, and asked what threshold of complexity machines must cross to be able to evolve
   (Theory of Self-Reproducing Automata, finished by Burks in 1966). These rules are ours, a small set that has one. */

export const FIRST = 8, LINE = 8, ALIVE = 0.1;   // parts in the first machine; machines in the line; the share of wrong parts a machine can bear
const TWICE = 2, CHECKS = 3, FINDS = 0.5, GOAL = 10;

export default {
  id: 'line',
  about: 'How large and how sound each machine is, in a line where each builds the next, against how clumsy they are and how much they check',
  source: 'a model of ours, after the question von Neumann asked in 1949',
  inputs: { checking: { unit: 'of its life spent checking', range: [0, 0.9], default: 0.3 }, slip: { unit: 'of the parts set wrong', range: [0.001, 0.3], default: 0.03 } },
  outputs: { grew: { unit: "times the first one's parts, in the last that works", kind: 'modeled' }, works: { unit: 'machines that work', kind: 'modeled' }, wrong: { unit: 'of the last one\'s parts wrong', kind: 'modeled' } },
  run({ checking, slip }) {
    const made = [{ parts: FIRST, wrong: 0, works: true }], never = [];   // never: how large the ones would have been that nobody was left to build
    let size = FIRST, wrong = 0;
    while (made.length + never.length < LINE) {
      size *= TWICE * (1 - checking);
      if (Math.round(size) < 1) break;
      if (!made.at(-1).works) { never.push({ parts: Math.round(size) }); continue; }
      const looks = CHECKS * checking / (1 - checking) * (1 - wrong);
      wrong = (wrong + (1 - wrong) * slip) * (1 - FINDS) ** looks;
      made.push({ parts: Math.round(size), wrong, works: wrong <= ALIVE });
    }
    const good = made.filter(m => m.works), all = good.length === LINE, grew = good.at(-1).parts / FIRST;
    return { values: { grew, works: good.length, wrong: made.at(-1).wrong }, verdict: all ? `The last has ${grew.toFixed(1)} times the parts of the first.` : `Only ${good.length} of ${LINE} work.`, tradeoffs: ['Every check is a part not built.'], passes: all && grew >= GOAL, made, never };
  }
};
