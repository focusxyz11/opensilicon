/* How long a machine takes for a word, what of that it waits for, and what the word costs in energy. A mind writes a word
   by reading all it has learned once, and doing two small sums with each number. Every answer it is writing also has to be
   read back, as far as it has come. And there is the rest: all a chip does between those sums.

   One law judges every machine: a word takes the time of all four, one after the other,
     the mind over the road + the answers over the road + the sums + the rest,
   and the longest of them is what holds the machine up. Read once, the mind serves every answer that is being written; the
   others grow with each of them. For real minds on a real H100 and H200 it comes within about a tenth (tests/engines.test.js).

   What a machine is, what a hand can change in it, and how long each part takes, its own file says (machines/); how warm it
   gets: engines/warm.js.

   So with energy: a long way costs more, and being on takes power. */

import { AWAKE, FITS } from './today.js';
import { warmestOf } from './warm.js';
import { MACHINES, promises } from '../machines/index.js';

export default {
  id: 'wait',
  about: 'How long a machine takes for a word and what it waits for, how fast it writes, and what a word costs in energy',
  source: "Measured on NVIDIA's H100 (Ma and others, 2026); SK hynix's GDDR6-AiM, and machines simulated around it (facts.js); the law is ours, a sum of four times",
  inputs: {
    answers: { unit: 'answers at once', range: [1, FITS], default: 1 }, machine: { unit: 'which machine, counted as in machines/index.js', range: [0, MACHINES.length - 1], default: 0 },
    ...Object.assign({}, ...MACHINES.map(m => m.hand))
  },
  outputs: Object.fromEntries(Object.entries({
    ms: 'ms for a word', waits: '% of the time', busy: '% of its sums', adds: '% of the time', talks: '% of the time', cools: '% of the time', words: 'words a second for each answer', all: 'words a second for all of them', written: 'answers that are written', room: 'answers that would find room',
    energy: 'J for a word', summing: 'J for its sums', being: 'J for being on', pace: 'of its fastest', off: '% of the words are others', share: 'packages', bits: 'bits', warmest: '°C where it is warmest', hottest: '°C in the lowest chip under memory', idle: '% of the chips that wait, where numbers flow', used: 'months it is paid off over', newer: 'better minds it cannot take in', wrong: 'of 100 hard sums that come out wrong'
  }).map(([k, unit]) => [k, { unit, kind: 'modeled' }])),
  run(input) {
    const m = MACHINES[input.machine], { n, room = FITS, part, sum, pace = 1, packages = 1, off = 0, kept, leaves, summing, inside = 0, more = 0, limit, hottest, warm, idle, used, newer, wrong, unknown, works = true, busy = 'sums' } = m.law(input, promises(m, input).mind);
    const time = Object.values(part).reduce((a, b) => a + b, 0), most = Object.keys(part).reduce((a, b) => (part[b] > part[a] ? b : a)), all = n / time, holds = limit?.(most) ?? most;
    const being = (AWAKE + more) * packages / all, warmest = warm ?? hottest ?? warmestOf((all * (leaves - kept - inside) + (AWAKE + more) * packages) / packages, inside * all), of = t => t / time * 100;
    return { values: { ms: time * 1000, waits: of(part.road), busy: of(sum ?? part[busy]), adds: of(part[busy] ?? sum), talks: of(part.talk ?? 0), cools: of(part.hot ?? 0), words: 1 / time, all, written: n, room, energy: leaves + being, being, ...(summing && { summing }), pace, off, share: packages, bits: input.bits, warmest, ...(hottest && { hottest }), ...(idle !== undefined && { idle }), ...(used && { used, newer }), ...(wrong !== undefined && { wrong }) }, limit: holds, unknown, passes: works, verdict: `It waits longest for: ${holds}.`, tradeoffs: ['More answers at once share what is read, and need more memory.'] };
  }
};
