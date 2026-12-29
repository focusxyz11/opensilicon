/* Two parts that hold each other down, as the two gates of a memory do. Each has a level, from 0 to 1. Left alone, each comes to rest halfway. The lower one is, the higher the other may stand; how
   strongly one hears the other is the hand. Both are pushed once, one all the way up and the other all the way down. Then the push is gone, and three times as long goes by as a part alone needs to
   lose most of it. What is still there of the push is what the two of them know. d is how far a part is from halfway: d' = -d + tanh(2 · hears · d) / 2. Up to 1 it always dies away, only slower and
   slower; above that one of the two stays up for good. In a real chip they hear each other far more strongly than here. Left out: chance, which can turn it over. */

export const HEARS = 2, LATER = 3;

export default {
  id: 'loop',
  about: 'What two parts that hold each other down still know of a push, a while after it, against how strongly they hear each other',
  source: 'the two gates of a memory cell, worked out as the simplest loop that can stay on either side',
  inputs: { hears: { unit: 'how strongly each hears the other, 1 where it begins to stay', range: [0, HEARS], default: 1.5 } },
  outputs: { left: { unit: 'of the push is still there', kind: 'modeled' }, high: { unit: 'the level of the one that was pushed up', kind: 'modeled' }, low: { unit: 'the level of the other', kind: 'modeled' } },
  run({ hears }) {
    let d = 0.5; const step = 0.002; for (let t = 0; t < LATER - 1e-9; t += step) d += step * (Math.tanh(2 * hears * d) / 2 - d);
    return { values: { left: 2 * d, high: 0.5 + d, low: 0.5 - d }, verdict: hears > 1 ? 'It stays as it was pushed.' : 'It forgets.', tradeoffs: ['What holds on to the last push is as hard to change again.'] };
  }
};
