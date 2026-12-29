/* Many vases, made for nothing, and somebody who has to look at them. Making one more costs nothing here; looking at one
   costs a look, and in the time there is a person has only so many. Together people see more, for each looks at others;
   but they have to tell each other what they saw, and to listen to one other person takes as long as a look. The first of
   them is the visitor, whose looks are not worked out: they are really had, and counted (`own`).

   One of them is the one the visitor would choose (`yours`). A wish is a vase and how far another may differ from it
   (`halo`): what does not fit is ruled out, and nobody looks at it, also where that was the one. Nobody but the visitor
   knows which it is, so the others come to it when they see half of all that fit and that the visitor has not looked at
   already: that is drawn once, and the same for everybody; and once the visitor has looked at it (`met`), it was seen. Whoever
   looks alone has to come to it. Where two people wish, one vase has to fit both.

   The vases are really made and really counted. What is left out: that people who look begin to wish for something else. */

import { mulberry } from './copies.js';

export const LOOKS = 60, MOST = 8000, LEAST = 6, CROWD = 40, ASKED = 3000;   // looks a person has in the time there is; how many are made at most and at least; people; how many the challenge asks for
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
export const MIDDLE = { foot: 0.17, belly: 0.4, high: 0.44, neck: 0.12 }, OTHER = { foot: 0.29, belly: 0.29, high: 0.36, neck: 0.2 };
const measures = (set, name) => Object.fromEntries(NAMES.map(k => [name(k), { unit: 'of its height', range: SIZES[k], default: set[k] }]));

/* the one: among the first forty, so that it is there from the start; near the wish, and not quite it */
const off = (n, set) => Math.max(...NAMES.map(k => Math.abs(made[k][n] - set[k]) / ROOM[k]));
/* the one of the first so many that comes nearest to the wish, and how far its worst measure is off */
export const nearestOf = (many, set = MIDDLE) => { let one = 0; for (let k = 1; k < many; k++) if (off(k, set) < off(one, set)) one = k; return { one, off: off(one, set) }; };
export const yoursFor = other => { const all = [...Array(40).keys()], far = n => (other ? Math.max(off(n, MIDDLE), off(n, other)) : off(n, MIDDLE)), want = other ? 0 : 0.07; return all.reduce((a, b) => (Math.abs(far(b) - want) < Math.abs(far(a) - want) ? b : a)); };

export default {
  id: 'looking',
  about: 'How much of what fits a wish anybody sees, and whether the one is among it, against how many are made, how much is said about it, and how many people look',
  source: 'counting: 8,000 vases drawn by chance; nobody measured how long it takes to tell another',
  inputs: {
    made: { unit: 'vases made', range: [LEAST, MOST], default: 400 }, people: { unit: 'people, with the visitor', range: [1, CROWD], default: 1 }, own: { unit: 'vases that fit, looked at by the visitor', range: [0, MOST], default: 0 }, yours: { unit: 'which one it is', range: [0, MOST - 1], default: yoursFor() }, met: { unit: '1 once the visitor has looked at it', range: [0, 1], default: 0 },
    halo: { unit: 'how far one may differ, of its height', range: [0.02, WIDEST], default: WIDEST }, ...measures(MIDDLE, k => k), two: { unit: '1 if two people wish', range: [0, 1], default: 0 }, ...measures(OTHER, second)
  },
  outputs: { left: { unit: 'vases that fit the wish', kind: 'modeled' }, seen: { unit: 'vases somebody looked at', kind: 'modeled' }, unseen: { unit: 'vases nobody looked at', kind: 'modeled' }, found: { unit: 'of those that fit, seen', kind: 'modeled' } },
  run(i) {
    const n = Math.round(i.made), ok = new Uint8Array(n), ws = wishes(i).map(w => NAMES.map(w)), sizes = NAMES.map(k => made[k]), room = NAMES.map(k => i.halo * ROOM[k]);
    let left = 0;
    for (let k = 0; k < n; k++) { let yes = 1; for (const w of ws) for (let j = 0; j < 4; j++) if (Math.abs(sizes[j][k] - w[j]) > room[j]) { yes = 0; break; } ok[k] = yes; left += yes; }
    const others = Math.min(left, seenBy(Math.round(i.people))), seen = Math.min(left, others + Math.round(i.own));
    const there = Math.round(i.yours) < n, inside = there && !!ok[Math.round(i.yours)], met = inside && i.met >= 0.5, found = left ? seen / left : 0, known = met || inside && others > 0 && others >= (left - Math.min(left, Math.round(i.own))) / 2, passes = n >= ASKED && known;
    return { values: { left, seen, unseen: n - seen, found }, verdict: passes ? (met ? 'The visitor saw it.' : 'Somebody saw it.') : !there ? 'It has not been made yet.' : !inside ? 'The wish rules it out.' : known ? 'It was seen, among few.' : 'It is there, and too few were looked at.', tradeoffs: ['More to choose from is more to look at.', 'More people see more, and have more to tell each other.', 'The more is said, the less has to be looked at, and the more is ruled out unseen.'], passes, fits: ok, others, there, inside, met, known };
  }
};
