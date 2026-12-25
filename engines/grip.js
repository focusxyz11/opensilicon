/* A hand closing on a thing. Its fingers push in from all round, each to where the hand thinks the thing begins and a
   little further (`squeeze`); what is pushed too far gives way, and presses back by as much as it is stiff. A stiff finger
   that is told a little wrong does not touch, or crushes; a soft one goes on touching, and presses little. The hand has
   felt its way along some share of the edge, from FROM on: there it knows it, and for the rest it takes the thing to be round.

   Where it knows the edge a finger presses as much as is meant, and never too much, so to feel more is never worse.

   Worked out: springs against a fixed outline, given as its distance from the middle in so many directions. What all fingers
   press together carries the thing, or does not; and one that presses over a limit crushes it, and leaves its share of the weight lying. The limits are another
   thing's in every case: a fruit is light and is soon crushed, a wet stone has to be pressed more to be carried. After a gripper that is a bag of
   ground coffee, and takes hold of nearly anything without knowing what it is (Brown and others, 2010). */

export const FINGERS = 10, POINTS = 24, SOFT = [0.025, 0.25], SQUEEZE = [-0.15, 0.5], RADII = [0.55, 1.42], LITTLE = 1 / 3;   // LITTLE: how much of the shape the challenge lets the hand know
/* most: a finger crushes over it; lift: what all of them must press on average; waves: its outline, [how many bumps, how high, where] */
export const KINDS = [
  { id: 'stone', most: 2.4, lift: 0.74, waves: [[2, 0.2, 0.7], [3, 0.13, 2.6], [4, 0.05, 4.4], [5, 0.04, 1.1]] },
  { id: 'fruit', most: 1.5, lift: 0.36, waves: [[1, 0.12, 2.6], [2, 0.17, 5.4], [3, 0.08, 1.4]] },
  { id: 'wet', most: 2.7, lift: 0.8, waves: [[2, 0.13, 3.9], [3, 0.1, 0.4], [4, 0.07, 2.2], [6, 0.03, 1.2]] }
];
export const outlineOf = kind => Array.from({ length: POINTS }, (_, p) => 1 + KINDS[kind].waves.reduce((s, [k, h, at]) => s + h * Math.cos(k * 2 * Math.PI * p / POINTS + at), 0));
/* the edge in any direction, smooth through its points */
export function edgeAt(points, a) {
  const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * POINTS, k = Math.floor(x), t = x - k, [p, q, r, s] = [-1, 0, 1, 2].map(d => points[(k + d + POINTS) % POINTS]);
  return 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3);
}
export const FROM = 0.8 * Math.PI;
/* how well the hand knows the edge in a direction, 1 where it has felt it; under 0 it went the other way round */
export const feltAt = (a, way) => { const knows = Math.abs(way), one = (((a - FROM) / (2 * Math.PI)) % 1 + 1) % 1, d = way < 0 ? (1 - one) % 1 : one, soft = 0.012; return knows >= 1 ? 1 : knows <= 0 ? 0 : Math.max(0, Math.min(1, (knows - d) / soft)); };
const NAME = p => `r${p}`;
export const asInput = points => Object.fromEntries(points.map((r, p) => [NAME(p), r]));

export default {
  id: 'grip',
  about: 'How much of a thing\'s weight a hand carries, and how many fingers press it too hard, against how soft they are, how hard they close and how well the hand knows its shape',
  source: 'worked out: springs against a fixed outline; the idea after Brown et al., PNAS 107 (2010)',
  inputs: {
    soft: { unit: 'how far a finger gives for one push', range: SOFT, default: 0.05 }, squeeze: { unit: 'how far past the edge it closes, of the size of the thing', range: SQUEEZE, default: 0.16 }, knows: { unit: 'of the edge felt', range: [-1, 1], default: 0 }, kind: { unit: 'which thing', range: [0, KINDS.length - 1], default: 0 },
    ...Object.fromEntries(outlineOf(0).map((r, p) => [NAME(p), { unit: 'from the middle to the edge', range: RADII, default: r }]))
  },
  outputs: { carried: { unit: 'of its weight', kind: 'modeled' }, hard: { unit: 'fingers that press too hard', kind: 'modeled' } },
  run(i) {
    const { most, lift } = KINDS[Math.round(i.kind)], points = Array.from({ length: POINTS }, (_, p) => i[NAME(p)]), round = points.reduce((s, r) => s + r, 0) / POINTS;
    const fingers = Array.from({ length: FINGERS }, (_, k) => {
      const a = 2 * Math.PI * k / FINGERS - Math.PI / 2, edge = edgeAt(points, a), felt = feltAt(a, i.knows), blind = Math.max(0, edge - round + i.squeeze) / i.soft / 4, press = blind + (Math.min(most, Math.max(blind, Math.max(0, i.squeeze) / i.soft / 4)) - blind) * felt;
      return { a, edge, press, told: press > 0 ? edge - press * 4 * i.soft : round - i.squeeze, is: press <= 0 ? 'misses' : press > most + 1e-9 ? 'crushes' : 'holds' };
    });
    const hard = fingers.filter(f => f.is === 'crushes').length, carried = Math.min(fingers.reduce((s, f) => s + (f.is === 'crushes' ? 0 : f.press), 0) / FINGERS / lift, hard ? 1 - hard / FINGERS : Infinity), held = !hard && carried >= 1, passes = held && Math.abs(i.knows) <= LITTLE + 1e-9;
    return { values: { carried, hard }, verdict: passes ? 'It rises, and the hand knows little of it.' : held ? 'It rises, and the hand has to know it well.' : hard ? 'It is pressed too hard.' : 'It is too heavy for this grip.', tradeoffs: ['Soft fingers forgive, and carry less.', 'Closing harder carries more, and crushes sooner.', 'What the hand does not know, its fingers or the thing have to put up with.'], passes, held, fingers, points, round };
  }
};
