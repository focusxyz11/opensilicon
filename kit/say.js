/* Numbers said the way a person would, for the pictures of the questions. */

import { stillOf, word } from '../words/index.js';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const whole = n => Math.round(n).toLocaleString('en');
export const pct = (x, d = x < 0.1 ? 1 : 0) => `${(x * 100).toFixed(d)}%`;
export const times = x => `${x >= 100 ? whole(Number(x.toPrecision(2))) : x >= 10 ? whole(x) : x.toFixed(2)}×`;   // nobody knows more than two digits of a large one
/* how many times as much, with no more digits than one can hear; what is counted, such as 125 beads, is said as it is */
export const fold = x => { const n = Number.isInteger(x) && x < 1000 ? x : Number(x.toPrecision(2)); return n === 2 ? word('lab.numbers.foldTwo') : word('lab.numbers.fold', { n: n >= 1000 ? big(n) : String(n) }); };
export function big(n) {
  if (n < 1e6) return whole(n);
  for (const [v, k] of [[1e12, 'trillion'], [1e9, 'billions'], [1e6, 'millions']]) if (n >= v && n < 1e15) { const x = n / v; return word(`lab.numbers.${k}`, { n: x < 10 ? Number(x.toFixed(1)) : whole(x) }); }
  const e = Math.floor(Math.log10(n));
  return `${(n / 10 ** e).toFixed(1)} × 10${String(e).split('').map(d => SUP[d]).join('')}`;
}
/* one in how many, once it is rare */
export const oneIn = p => (p >= 0.095 ? pct(p) : p < 1e-12 ? word('lab.numbers.none') : word('lab.numbers.oneIn', { n: big(1 / p) }));
export function howLong(s) {
  const [k, v] = s < 1 ? ['moment', 0] : s < 90 ? ['seconds', s] : s < 5400 ? ['minutes', s / 60] : s < 172800 ? ['hours', s / 3600] : s < 3.156e7 ? ['days', s / 86400] : ['years', s / 3.15576e7];
  return word(`lab.numbers.${k}`, { n: v < 10 ? Number(v.toFixed(1)) : big(v) });
}
/* what the hand has done to the numbers of a scene, as a sentence; what is as it was is not named, unless that is the point of it */
export function against(id, now, first) {
  const all = Object.entries(now).map(([n, v]) => (Math.abs(v - 1) < 0.05 ? stillOf(id)[n] : `${fold(v)} ${word(`cards.${id}.reads.${n}`)}`)).filter(Boolean);
  return `${first}: ${all.join(', ') || word('lab.numbers.same')}`;
}
