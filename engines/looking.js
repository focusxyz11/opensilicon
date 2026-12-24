/* Many vases, made for nothing, and somebody who has to look at them. Making one more costs nothing here; looking at one
   costs a look, and in the time there is a person has only so many. Together people see more, for each looks at others;
   but they have to tell each other what they saw, and to listen to one other person takes as long as a look. The first of
   them is the visitor, whose looks are not worked out: they are really had, and counted (`own`).

   A wish is a vase and how far another may differ from it (`halo`): what does not fit is ruled out, and nobody looks at it.
   But what somebody would choose is never all in what they said: it lies near it, some way off in every measure (UNSAID).
   So the chance that it was seen is the chance that it was not ruled out, times the share looked at of all that is left.
   Where two people wish, one vase has to fit both, and what they would choose together lies near the middle of the two.

   The vases are really made and really counted. What is left out: that people who look begin to wish for something else. */

import { mulberry } from './copies.js';

export const LOOKS = 60, MOST = 20000, LEAST = 6, CROWD = 40, ASKED = 3000;   // looks a person has in the time there is; how many are made at most and at least; people; how many the challenge asks for
const UNSAID = 0.033;
/* the measures of a vase, against its height: how wide its foot is, its belly, how high that sits, and its neck; from, to */
export const SIZES = { foot: [0.12, 0.36], belly: [0.24, 0.5], high: [0.24, 0.6], neck: [0.06, 0.26] }, NAMES = Object.keys(SIZES);
const ROOM = { foot: 1, belly: 1, high: 1.5, neck: 1 };   // how high the belly sits is judged less strictly than how wide it is
export const WIDEST = 0.22;
const made = (() => { const r = mulberry(4711), all = Object.fromEntries(NAMES.map(k => [k, new Float32Array(MOST)])), lip = new Float32Array(MOST); for (let n = 0; n < MOST; n++) { for (const k of NAMES) all[k][n] = SIZES[k][0] + (SIZES[k][1] - SIZES[k][0]) * r(); lip[n] = 0.02 + 0.09 * r(); } return { ...all, lip }; })();
export const vaseAt = n => ({ ...Object.fromEntries(NAMES.map(k => [k, made[k][n]])), lip: made.lip[n] });
/* half of the outline of one, from its foot to its lip: [width, height], both against its height; wider by `more` */
export const NECK = 0.84;
export const outline = ({ foot, belly, high, neck, lip = 0.03 }, more = 0) => Array.from({ length: 25 }, (_, k) => { const t = k / 24, e = x => (1 - Math.cos(Math.PI * x)) / 2; return [Math.max(0.01, more + (t < high ? foot + (belly - foot) * Math.sin(Math.PI / 2 * t / high) : t < NECK ? belly + (neck - belly) * e((t - high) / (NECK - high)) : neck + lip * e((t - NECK) / (1 - NECK)))), t]; });
export const seenBy = people => { const others = people - 1; return others * Math.max(0, LOOKS - others); };
const second = k => `${k}2`, wishes = i => (i.two >= 0.5 ? [k => i[k], k => i[second(k)]] : [k => i[k]]);
/* whether one of them fits what was wished */
export const fits = (n, i) => wishes(i).every(w => NAMES.every(k => Math.abs(made[k][n] - w(k)) <= i.halo * ROOM[k]));
const erf = x => { const t = 1 / (1 + 0.3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return Math.max(0, y); };
const MIDDLE = { foot: 0.17, belly: 0.4, high: 0.44, neck: 0.12 }, OTHER = { foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 };
const measures = (set, name) => Object.fromEntries(NAMES.map(k => [name(k), { unit: 'of its height', range: SIZES[k], default: set[k] }]));

export default {
  id: 'looking',
  about: 'How likely it is that anybody sees the one they would choose, against how many are made, how much is said about it, and how many people look',
  source: 'counting: 20,000 vases drawn by chance; nobody measured how long it takes to tell another, or how much of a wish goes unsaid',
  inputs: {
    made: { unit: 'vases made', range: [LEAST, MOST], default: 400 }, people: { unit: 'people, with the visitor', range: [1, CROWD], default: 1 }, own: { unit: 'vases that fit, looked at by the visitor', range: [0, MOST], default: 0 },
    halo: { unit: 'how far one may differ, of its height', range: [0.02, WIDEST], default: WIDEST }, ...measures(MIDDLE, k => k), two: { unit: '1 if two people wish', range: [0, 1], default: 0 }, ...measures(OTHER, second)
  },
  outputs: { left: { unit: 'vases that fit the wish', kind: 'modeled' }, seen: { unit: 'vases somebody looked at', kind: 'modeled' }, unseen: { unit: 'vases nobody looked at', kind: 'modeled' }, found: { unit: 'the chance that the one they would choose is among those seen', kind: 'modeled' } },
  run(i) {
    const n = Math.round(i.made), ok = new Uint8Array(n), ws = wishes(i).map(w => NAMES.map(w)), sizes = NAMES.map(k => made[k]), room = NAMES.map(k => i.halo * ROOM[k]);
    let left = 0;
    for (let k = 0; k < n; k++) { let yes = 1; for (const w of ws) for (let j = 0; j < 4; j++) if (Math.abs(sizes[j][k] - w[j]) > room[j]) { yes = 0; break; } ok[k] = yes; left += yes; }
    const others = Math.min(left, seenBy(Math.round(i.people))), seen = Math.min(left, others + Math.round(i.own));
    const kept = NAMES.reduce((p, k, j) => { const x = room[j] - (ws[1] ? Math.abs(ws[0][j] - ws[1][j]) / 2 : 0); return x > 0 ? p * erf(x / (UNSAID * Math.SQRT2)) : 0; }, 1);   // that the one they would choose was not ruled out
    const found = left ? kept * seen / left : 0, passes = found >= 0.5 && n >= ASKED;
    return { values: { left, seen, unseen: n - seen, found }, verdict: passes ? 'It was probably seen.' : found >= 0.5 ? 'It was probably seen, among few.' : 'Probably nobody saw it.', tradeoffs: ['More to choose from is more to look at.', 'More people see more, and have more to tell each other.', 'The more is said, the less has to be looked at, and the more is ruled out unseen.'], passes, fits: ok, others, kept };
  }
};
