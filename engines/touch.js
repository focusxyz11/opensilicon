/* Two wires that touch. Two gauges in a river each read 0 to 7; a small adder adds them, and from FLOOD together on the machine calls.
   Its answer leaves on four wires. If the two in the middle touch, both read 1 as soon as one of them is: 0010 comes out as 0110.
   So nothing is ever too small, and a flood is never missed; but some sums come out too large, and some of those call for nothing.

   That both read the one or the other is the simplest model of such a touch: which of the two wins depends on how strongly each is driven.
   The gauges, FLOOD and that a single adder decides are ours, and so is the task: Codex, 26 December 2026 (issue #132), after the old lab. */

export const MOST = 7, FLOOD = 5, WIRES = 4, MIDDLE = 0b0110;
export const wiresOf = n => Array.from({ length: WIRES }, (_, i) => (n >> (WIRES - 1 - i)) & 1);
/* one pair: the sum, what is read, whether it calls, and whether it should */
export function readAt(a, b, touch = 1) {
  const sum = a + b, reads = touch && sum & MIDDLE ? sum | MIDDLE : sum;
  return { sum, reads, wrong: reads !== sum, calls: reads >= FLOOD, flood: sum >= FLOOD, wolf: reads >= FLOOD && sum < FLOOD };
}
export const PAIRS = Array.from({ length: (MOST + 1) ** 2 }, (_, i) => [i % (MOST + 1), Math.floor(i / (MOST + 1))]);

export default {
  id: 'touch',
  about: 'What a small adder says when two of the wires its answer leaves on touch, and which of its alarms are false',
  source: 'Codex, the third experiment in issue #132 of focusxyz11/opensilicon; that both wires read the one or the other is a simple model',
  inputs: { a: { unit: 'the one gauge', range: [0, MOST], default: 1 }, b: { unit: 'the other', range: [0, MOST], default: 1 }, touch: { unit: '1 if the wires touch', range: [0, 1], default: 1 } },
  outputs: { reads: { unit: 'what is read for the sum', kind: 'modeled' }, wrong: { unit: 'of all pairs, those whose sum is wrong', kind: 'modeled' }, wolf: { unit: 'of all pairs, those that call for nothing', kind: 'modeled' }, missed: { unit: 'floods that are missed', kind: 'modeled' } },
  run({ a, b, touch }) {
    const all = PAIRS.map(([x, y]) => readAt(x, y, touch)), count = f => all.filter(f).length, one = readAt(a, b, touch);
    return { values: { reads: one.reads, wrong: count(r => r.wrong), wolf: count(r => r.wolf), missed: count(r => r.flood && !r.calls) }, passes: !one.wolf, verdict: one.wolf ? 'It calls for nothing.' : one.wrong ? 'The sum is wrong, and the call is right.' : 'As it should be.' };
  }
};
