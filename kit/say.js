/* Numbers said the way a person would, for the pictures of the questions. */

import { word } from '../words/index.js';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const whole = n => Math.round(n).toLocaleString('en');
export const pct = (x, d = x < 0.1 ? 1 : 0) => `${(x * 100).toFixed(d)}%`;
export const times = x => `${x >= 100 ? whole(Number(x.toPrecision(2))) : x >= 10 ? whole(x) : x.toFixed(2)}×`;   // nobody knows more than two digits of a large one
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
