/* A hand closing on a thing. Its fingers push in from all round, each to where the hand thinks the thing begins and a
   little further (`squeeze`); what is pushed too far gives way, and presses back by as much as it is stiff. A stiff finger
   that is told a little wrong does not touch, or crushes; a soft one goes on touching, and presses little. The hand has
   felt its way along some share of the edge, from FROM on, one way round and maybe the other as well (`also`): there it knows it,
   and for the rest it takes the thing to be round.

   There it finds the edge by itself and presses as much as is meant, never too much: to feel more is never worse.

   It is to be lifted twice, in any order: with fingers that count as hard (HARD), and with softer ones that had to feel at most
   so much of what those had to (SHARE). Each time the least counts with which it rose.

   Worked out: springs against a fixed outline, given as its distance from the middle in so many directions. The softer a
   finger, the fuller its end (PAD): it touches earlier, and gives way more. One finger can carry only so much, however hard
   it presses (`share`), so that it takes many of them; and one that presses over a limit crushes the thing, and slips off it
   little by little, until at so much more (YIELDS) it carries nothing: so the weight that is carried never jumps, and a hand
   can feel its way. The limits are another
   thing's in every case: a fruit is light and is soon crushed, a wet stone has to be pressed more to be carried. After a gripper that is a bag of
   ground coffee, and takes hold of nearly anything without knowing what it is (Brown and others, 2010). */

import { runEngine } from './contract.js';

export const FINGERS = 10, POINTS = 24, SOFT = [0.025, 0.25], SQUEEZE = [-0.15, 0.5], RADII = [0.55, 1.42], HARD = 0.025 * 10 ** 0.15, SHARE = 1 / 4, PAD = 0.2, FINDS = 0.35, YIELDS = 0.4;   // PAD: how much fuller the end of the softest is; YIELDS: how far over its limit, of it, a finger that crushes still carries something; FINDS: how far a finger that knows the edge reaches for it; HARD: up to here a finger counts as hard; SHARE: as much of what hard ones had to feel may soft ones feel
/* most: a finger crushes over it; share: the press that carries as much as one finger can; need: how many of them it takes, of all; waves: its outline, [how many bumps, how high, where] */
export const KINDS = [
  { id: 'stone', most: 2.4, share: 0.7, need: 0.8, waves: [[2, 0.2, 5.73], [3, 0.13, 3.86], [4, 0.05, 1.89], [5, 0.04, 1.1]] },
  { id: 'fruit', most: 1.4, share: 0.35, need: 0.86, waves: [[1, 0.12, 5.11], [2, 0.17, 4.14], [3, 0.08, 2.66]] },
  { id: 'wet', most: 2.4, share: 0.85, need: 0.8, waves: [[2, 0.19, 2.64], [3, 0.1, 1.66], [4, 0.07, 5.97], [6, 0.03, 3.71]] }
];
export const outlineOf = kind => Array.from({ length: POINTS }, (_, p) => 1 + KINDS[kind].waves.reduce((s, [k, h, at]) => s + h * Math.cos(k * 2 * Math.PI * p / POINTS + at), 0));
/* the edge in any direction, smooth through its points */
export function edgeAt(points, a) {
  const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * POINTS, k = Math.floor(x), t = x - k, [p, q, r, s] = [-1, 0, 1, 2].map(d => points[(k + d + POINTS) % POINTS]);
  return 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3);
}
export const FROM = 0.5 * Math.PI;   // at the back, where no thumb lies over it
/* how well the hand knows the edge in a direction, 1 where it has felt it; under 0 it went the other way round */
export const feltAt = (a, way) => { const knows = Math.abs(way), one = (((a - FROM) / (2 * Math.PI)) % 1 + 1) % 1, d = way < 0 ? (1 - one) % 1 : one, soft = 0.024; return knows >= 1 ? 1 : knows <= 0 ? 0 : Math.max(0, Math.min(1, (knows - d) / soft)); };
const NAME = p => `r${p}`;
export const asInput = points => Object.fromEntries(points.map((r, p) => [NAME(p), r]));

const grip = {
  id: 'grip',
  about: 'How much of a thing\'s weight a hand carries, and how many fingers press it too hard, against how soft they are, how hard they close and how well the hand knows its shape',
  source: 'worked out: springs against a fixed outline; the idea after Brown et al., PNAS 107 (2010)',
  inputs: {
    soft: { unit: 'how far a finger gives for one push', range: SOFT, default: 0.05 }, squeeze: { unit: 'how far past the edge it closes, of the size of the thing', range: SQUEEZE, default: 0.16 }, knows: { unit: 'of the edge felt', range: [-1, 1], default: 0 }, also: { unit: 'of the edge felt the other way round', range: [0, 1], default: 0 }, hardly: { unit: 'of the edge, the least that hard fingers had felt when they lifted it before; -1: they have not', range: [-1, 1], default: -1 }, softly: { unit: 'and the least that soft ones had', range: [-1, 1], default: -1 }, turned: { unit: 'how far the thing was turned', range: [-Math.PI, Math.PI], default: 0 }, kind: { unit: 'which thing', range: [0, KINDS.length - 1], default: 0 },
    ...Object.fromEntries(outlineOf(0).map((r, p) => [NAME(p), { unit: 'from the middle to the edge', range: RADII, default: r }]))
  },
  outputs: { carried: { unit: 'of its weight', kind: 'modeled' }, hard: { unit: 'fingers that press too hard', kind: 'modeled' } },
  run(i) {
    const { most, share, need } = KINDS[Math.round(i.kind)], points = Array.from({ length: POINTS }, (_, p) => i[NAME(p)]), round = points.reduce((s, r) => s + r, 0) / POINTS, other = (i.knows < 0 ? 1 : -1) * i.also, felt = Math.min(1, Math.abs(i.knows) + i.also);
    const fingers = Array.from({ length: FINGERS }, (_, k) => {
      const a = 2 * Math.PI * k / FINGERS - Math.PI / 2, edge = edgeAt(points, a - i.turned), reach = i.squeeze + PAD * Math.log(i.soft / SOFT[0]) / Math.log(SOFT[1] / SOFT[0]), blind = Math.max(0, edge - round + reach) / i.soft / 4;
      const press = blind + (Math.min(most, Math.max(blind, Math.min(share, FINDS / i.soft / 4))) - blind) * (felt >= 1 ? 1 : Math.max(feltAt(a - i.turned, i.knows), feltAt(a - i.turned, other)));
      return { a, edge, press, bears: Math.min(1, press / share) * Math.max(0, 1 - Math.max(0, press / most - 1) / YIELDS), told: press > 0 ? edge - press * 4 * i.soft : round - reach, is: press <= 0 ? 'misses' : press > most + 1e-9 ? 'crushes' : 'holds' };
    });
    const hard = fingers.filter(f => f.is === 'crushes').length, carried = Math.min(fingers.reduce((s, f) => s + f.bears, 0) / FINGERS / need, hard ? 0.99 : Infinity), held = !hard && carried >= 1, stiff = i.soft <= HARD + 1e-12, least = (was, now) => (!held || !now ? was : was < 0 ? felt : Math.min(was, felt)), hardly = least(i.hardly, stiff), softly = least(i.softly, !stiff), may = hardly < 0 ? null : hardly * SHARE, passes = held && may !== null && softly >= 0 && softly <= may + 1e-9;   // may: how much soft ones may feel, once that is known
    return { values: { carried, hard }, verdict: passes ? 'It rises, and soft fingers had to know little of it.' : held ? 'It rises, and the two are still to be compared.' : hard ? 'It is pressed too hard.' : 'It is too heavy for this grip.', tradeoffs: ['Soft fingers forgive, and carry less.', 'Closing harder carries more, and crushes sooner.', 'What the hand does not know, its fingers or the thing have to put up with.'], passes, held, felt, stiff, hardly, softly, may, fingers, points, round };
  }
};

export default grip;

/* whether it is for want of stiffness that it is not carried: every finger touches, none presses too hard, and stiffer ones would carry more */
export const tooSoft = i => { const at = soft => runEngine(grip, { ...i, soft: Math.max(SOFT[0], soft) }), now = at(i.soft); return now.values.carried < 1 && !now.values.hard && now.fingers.every(f => f.is === 'holds') && at(i.soft * 0.85).values.carried > now.values.carried + 1e-6; };
