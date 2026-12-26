/* One wire and its noise: how often a bit is read wrong, and what a bit costs. The hand that sends it chooses how far apart a
   0 and a 1 are kept (its energy goes with the square of that), where the line between them lies, and how long each bit is
   listened to: noise averages out while one listens, by the root of the time, so half as fast is as good as 1.4 times as
   loud. A neighbour that is high lifts this wire too, by a share of the swing they both have, less the farther it is away: more
   voltage does not help against that. The noise is drawn far larger than a real wire's, so it can be seen, and how strongly a
   neighbour pulls is ours. Old repo: src/engines/lens.js wire. */

/* NOISE, of today's swing: drawn. PULL, how much of the swing a neighbour right beside it adds: ours. In the challenge a bit may take
   MOST energy and must keep LEAST of the pace, judged as they are said, in whole percents (ROUND), and FEW of all are misread */
export const NOISE = 0.12, PULL = 0.3, MOST = 0.8, LEAST = 0.75, FEW = 1 / 500, ROUND = 0.005;
export const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
/* the share read wrong when noise (as a share of the swing) carries a level over the line halfway */
export const misread = noise => 0.5 * erfc(0.5 / (noise * Math.SQRT2));
/* the noise that is left after listening for a while, and how far a neighbour lifts the wire; gap 0: there is none */
export const noiseAt = time => NOISE / Math.sqrt(time), liftOf = (swing, gap) => (gap ? PULL * swing / gap : 0);

export default {
  id: 'signal',
  about: 'How often a bit on a noisy wire is read wrong, and the energy to send it, against the swing between a 0 and a 1, the line between them and the time for each',
  source: 'exact for noise with a normal spread that averages out over time; the size of the noise and the pull of a neighbour are drawn',
  inputs: { swing: { unit: "times today's", range: [0.28, 1.5], default: 1 }, line: { unit: "of today's swing, off the middle", range: [-0.5, 0.5], default: 0 }, time: { unit: "times today's, for each bit", range: [0.5, 2], default: 1 }, gap: { unit: 'steps to the neighbour, 0 for none', range: [0, 4], default: 0 } },
  outputs: { wrong: { unit: 'of all bits', kind: 'modeled' }, energy: { unit: "times today's", kind: 'modeled' }, pace: { unit: "times today's bits a second", kind: 'modeled' } },
  run({ swing, line, time, gap }) {
    const noise = noiseAt(time), lift = liftOf(swing, gap), over = room => 0.5 * erfc(room / (noise * Math.SQRT2)), half = swing / 2;
    /* a 1 falls under the line, a 0 rises over it; with the neighbour low, and high */
    const wrong = [0, lift].reduce((s, l) => s + over(half + l - line) + over(half - l + line), 0) / 4;
    return { values: { wrong, energy: swing * swing, pace: 1 / time }, verdict: `${(wrong * 100).toFixed(3)}% are read wrong.`, tradeoffs: ['A cleaner bit costs more energy, or more time.'], passes: wrong < FEW && swing * swing < MOST + ROUND && 1 / time >= LEAST - ROUND };
  }
};
