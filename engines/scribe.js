/* One mind that has learned to write its name, and its copy in another body. The name is a line made of a few turning
   arms, and what is learned is how far and which way to push each arm. In exact parts every body answers a push alike, so
   what one has learned any other can use. In loose parts every body answers in its own way; the first learned with its own
   and the copy has others. Practice puts that right: it writes, sees how each arm was off, and corrects a tenth of it.

   Run, not guessed: the bodies are drawn once by chance, and the practice is really done. How the energy falls is a rule:
   parts that differ by twice as much can be a quarter as large, for the spread between two parts goes as one over the root
   of their size (Pelgrom's rule, engines/copies.js), and a small part takes less to move. */

import { mulberry } from './copies.js';

const ARMS = [[1, 1, 0], [-1, 0.42, 0.9], [2, 0.36, 2.2], [-3, 0.3, 0.4], [4, 0.2, 1.7], [-5, 0.13, 2.9], [7, 0.09, 0.3]];   // drawn: how often each turns, how long it is, and where it begins
const LEARNS = 0.1, SHAKE = 0.12, TIGHT = 0.01;   // how much of what is off one lesson puts right; how far each go differs from the last, in shares of the looseness; the spread of exact parts
export const COPIES = 5, LESSONS = 60;
const normal = r => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
const BODY = Array.from({ length: COPIES + 1 }, (_, b) => { const r = mulberry(40 + b); return ARMS.map(() => [normal(r), normal(r)]); }), NOISE = Array.from({ length: COPIES }, (_, b) => { const r = mulberry(900 + b); return Array.from({ length: LESSONS + 1 }, () => ARMS.map(() => [normal(r), normal(r)])); });
const times = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], over = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const NAME = ARMS.map(([, long, at]) => [long * Math.cos(at), long * Math.sin(at)]), SIZE = Math.hypot(...NAME.flat());
/* the line that some arms draw */
export const lineOf = (arms, n = 220) => Array.from({ length: n + 1 }, (_, i) => { const t = 2 * Math.PI * i / n; return arms.reduce((p, a, k) => { const w = ARMS[k][0] * t, [x, y] = times(a, [Math.cos(w), Math.sin(w)]); return [p[0] + x, p[1] + y]; }, [0, 0]); });

export default {
  id: 'scribe',
  about: 'How far off a copied mind writes in another body, against how loosely bodies are made and how long the copy practises',
  source: "run, not modeled: seven arms, five bodies, a tenth of each error put right a lesson; the energy from Pelgrom's rule",
  inputs: { loose: { unit: 'how far a part answers off, typically', range: [TIGHT, 0.6], default: 0.2 }, lessons: { unit: 'lessons', range: [0, LESSONS], default: 0 } },
  outputs: { off: { unit: 'of the name', kind: 'modeled' }, energy: { unit: "of an exact body's energy", kind: 'modeled' } },
  run({ loose, lessons }) {
    const n = Math.round(lessons), answers = b => BODY[b].map(([x, y]) => [1 + loose * x, loose * y]), own = answers(0), knows = NAME.map((c, k) => over(c, own[k]));
    const written = NOISE.map((noise, b) => {
      const body = answers(b + 1), push = knows.map(k => [...k]);
      const go = l => push.map((p, k) => { const [x, y] = times(p, body[k]), s = loose * SHAKE * ARMS[k][1]; return [x + s * noise[l][k][0], y + s * noise[l][k][1]]; });
      for (let l = 0; l < n; l++) go(l).forEach((a, k) => { const fix = over([NAME[k][0] - a[0], NAME[k][1] - a[1]], body[k]); push[k][0] += LEARNS * fix[0]; push[k][1] += LEARNS * fix[1]; });
      return go(n);
    });
    const off = written.reduce((s, w) => s + Math.hypot(...w.flatMap((a, k) => [a[0] - NAME[k][0], a[1] - NAME[k][1]])) / SIZE, 0) / COPIES, energy = (TIGHT / loose) ** 2 * (1 + 0.05 * n), passes = off <= 0.05;
    return { values: { off, energy }, verdict: passes ? 'The copies still write the name.' : 'The copies write something else.', tradeoffs: ['Loose parts take little energy, and every body has to learn for itself.', 'A lesson takes energy too.'], passes, first: NAME, written };
  }
};
